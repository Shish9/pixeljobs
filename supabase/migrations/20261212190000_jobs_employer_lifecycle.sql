-- Issue #19: Employers post Jobs, staff approve them, approved unexpired Jobs go live.
--
-- Extends the legacy `jobs` table (16 imported rows, all expired). Additive only: no row or existing column is
-- dropped or rewritten. Legacy rows keep `review_status` NULL, which means "legacy": they are hidden from every
-- public read and cannot be edited by anyone through the API.
--
-- Lifecycle of a member-posted Job (review_status uses the existing content_status enum):
--   insert -> pending_review ; staff approve -> published (expires after 30 days) ; staff reject -> rejected (reason)
--   employer edits content of a published/rejected/archived Job -> pending_review (approval is cleared)
--   employer closes -> archived ; employer renews (RPC) -> published again, only if the content is still approved
--   staff suspend -> suspended (locked for the employer) ; staff restore -> published
-- Only staff, through public.moderate() (logged in moderation_actions), can reach published/rejected/suspended.

-- ---------------------------------------------------------------------------
-- Columns
-- ---------------------------------------------------------------------------
alter table public.jobs
  add column ref uuid not null default gen_random_uuid(),          -- uuid handle used by reports and moderate()
  add column owner_id uuid references public.profiles (id) on delete cascade,
  add column review_status public.content_status,                  -- NULL = legacy row
  add column city public.city_key,
  add column category public.category_key,
  add column salary_min_iqd bigint,
  add column salary_max_iqd bigint,
  add column contact_phone text,
  add column rejection_reason text,
  add column approved_at timestamptz,
  add column rules_accepted_at timestamptz,
  add column source_name text,                                     -- staff-posted Jobs only (ticket #20)
  add column source_url text;                                      -- staff-posted Jobs only (ticket #20)

alter table public.jobs add constraint jobs_ref_key unique (ref);

-- Legacy-only vocabulary: new Jobs use `category`, so the design-only `role_category` may be empty.
alter table public.jobs alter column role_category drop not null;
alter table public.jobs alter column remote_policy set default 'On-site';
alter table public.jobs alter column review_status set default 'pending_review';  -- applies to new rows only

-- Rules for member-era rows. Every one is skipped for legacy rows (review_status IS NULL).
alter table public.jobs
  add constraint jobs_owner_check check (review_status is null or owner_id is not null),
  add constraint jobs_place_check check (review_status is null or (city is not null and category is not null)),
  add constraint jobs_text_check check (
    review_status is null or (
      char_length(btrim(job_title)) between 5 and 120
      and char_length(btrim(company_name)) between 2 and 120
      and char_length(job_description) between 50 and 5000)),
  add constraint jobs_contact_check check (review_status is null or apply_url <> '' or contact_phone is not null),
  add constraint jobs_apply_url_check check (
    review_status is null or apply_url = '' or (apply_url ~ '^https?://[^\s]+$' and char_length(apply_url) <= 500)),
  add constraint jobs_phone_check check (contact_phone is null or contact_phone ~ '^\+?[0-9 ()-]{7,20}$'),
  add constraint jobs_salary_check check (
    (salary_min_iqd is null) = (salary_max_iqd is null)
    and (salary_min_iqd is null or (salary_min_iqd > 0 and salary_max_iqd >= salary_min_iqd and salary_max_iqd <= 100000000000))),
  add constraint jobs_reason_check check (rejection_reason is null or (review_status = 'rejected' and char_length(rejection_reason) <= 1000)),
  add constraint jobs_published_check check (review_status is distinct from 'published' or (approved_at is not null and expires_at is not null)),
  add constraint jobs_source_check2 check (
    (source_name is null or char_length(source_name) between 2 and 120)
    and (source_url is null or (source_url ~ '^https?://[^\s]+$' and char_length(source_url) <= 500))),
  add constraint jobs_website_check check (
    review_status is null or company_website is null or company_website = ''
    or (company_website ~ '^https?://[^\s]+$' and char_length(company_website) <= 300));

create index jobs_public_idx on public.jobs (expires_at desc) where review_status = 'published';
create index jobs_owner_idx on public.jobs (owner_id, created_at desc);
create index jobs_review_queue_idx on public.jobs (created_at) where review_status = 'pending_review';

-- ---------------------------------------------------------------------------
-- Lifecycle trigger. Runs for API users (auth.uid() set); the service role and the SQL editor are unchanged.
-- The definer functions below (moderate, renew_job) set pixeljobs.system_update = 'on' for their own updates.
-- ---------------------------------------------------------------------------
create function private.jobs_before_write()
returns trigger language plpgsql set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  system boolean := coalesce(current_setting('pixeljobs.system_update', true), '') = 'on';
  content_changed boolean;
  display text;
begin
  if me is null or system then return new; end if;

  if tg_op = 'INSERT' then
    if not (select private.email_confirmed()) then raise exception 'email_not_confirmed' using errcode = 'P0001'; end if;
    if new.rules_accepted_at is null then raise exception 'rules_not_accepted' using errcode = 'P0001'; end if;
    perform private.enforce_daily_limit('public.jobs', 'owner_id', 5);
    select display_name into display from public.profiles where id = me;
    new.owner_id := me;
    new.slug := 'job-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
    new.company_name := coalesce(nullif(btrim(coalesce(new.company_name, '')), ''), display);
    new.rules_accepted_at := now();
    new.review_status := 'pending_review';
    new.approved_at := null;
    new.rejection_reason := null;
    new.expires_at := null;
    return new;
  end if;

  -- UPDATE by the owner
  if old.review_status is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  content_changed := (new.job_title, new.company_name, new.company_website, new.job_type, new.remote_policy, new.city,
                      new.category, new.job_description, new.salary_min_iqd, new.salary_max_iqd, new.apply_url, new.contact_phone)
    is distinct from
                     (old.job_title, old.company_name, old.company_website, old.job_type, old.remote_policy, old.city,
                      old.category, old.job_description, old.salary_min_iqd, old.salary_max_iqd, old.apply_url, old.contact_phone);

  if old.review_status = 'suspended' and (content_changed or new.review_status is distinct from old.review_status) then
    raise exception 'status_locked' using errcode = 'P0001';
  end if;

  if new.review_status is distinct from old.review_status and new.review_status <> 'pending_review' then
    -- the only status an Employer may choose is "closed"
    if new.review_status <> 'archived' or old.review_status = 'archived' then
      raise exception 'status_not_allowed' using errcode = 'P0001';
    end if;
  end if;

  if content_changed then
    if new.review_status is not distinct from old.review_status or new.review_status = 'pending_review' then
      -- any content edit sends an approved/rejected/closed Job back to review
      new.review_status := 'pending_review';
    end if;
    new.approved_at := null;
    new.rejection_reason := null;
    if new.review_status = 'pending_review' and not (select private.email_confirmed()) then
      raise exception 'email_not_confirmed' using errcode = 'P0001';
    end if;
  elsif new.review_status = 'pending_review' and old.review_status is distinct from 'pending_review' then
    raise exception 'status_not_allowed' using errcode = 'P0001';   -- cannot resubmit without changing anything
  end if;
  return new;
end;
$$;

create trigger jobs_lifecycle before insert or update on public.jobs
  for each row execute function private.jobs_before_write();

-- ---------------------------------------------------------------------------
-- Renew / reopen: owner only, only while the content is still approved. 30 days from now.
-- ---------------------------------------------------------------------------
create function public.renew_job(p_job_id bigint)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  j public.jobs;
begin
  if me is null then raise exception 'forbidden' using errcode = '42501'; end if;
  select * into j from public.jobs where id = p_job_id and owner_id = me;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if not (select private.is_active_profile(me)) then raise exception 'forbidden' using errcode = '42501'; end if;
  if not (select private.email_confirmed()) then raise exception 'email_not_confirmed' using errcode = 'P0001'; end if;
  if j.approved_at is null or j.review_status not in ('published', 'archived') then
    raise exception 'renew_not_allowed' using errcode = 'P0001';
  end if;
  if j.review_status = 'published' and j.expires_at > now() + interval '7 days' then
    raise exception 'renew_too_early' using errcode = 'P0001';
  end if;
  perform set_config('pixeljobs.system_update', 'on', true);
  update public.jobs set review_status = 'published', expires_at = now() + interval '30 days' where id = p_job_id;
  perform set_config('pixeljobs.system_update', 'off', true);
end;
$$;
revoke all on function public.renew_job(bigint) from public, anon;
grant execute on function public.renew_job(bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- Staff decisions: extend the existing logged moderation function with job:approve / reject / suspend / restore.
-- (Full replacement; everything outside the job cases is identical to the Phase 7 version.)
-- ---------------------------------------------------------------------------
create or replace function public.moderate(
  p_target_type text, p_target_id uuid, p_action text, p_note text default null, p_report_id uuid default null
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  owner uuid;
  hidden_body text;
  n int;
begin
  if not (select private.is_staff()) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_note is not null and char_length(p_note) > 1000 then raise exception 'note_too_long' using errcode = 'P0001'; end if;

  if p_action in ('dismiss', 'reviewing') then
    if p_report_id is null then raise exception 'report_required' using errcode = 'P0001'; end if;
    update public.reports
       set status = case when p_action = 'dismiss' then 'dismissed' else 'reviewing' end,
           resolution_note = coalesce(p_note, resolution_note),
           handled_by = me, handled_at = now()
     where id = p_report_id and status in ('open', 'reviewing');
    get diagnostics n = row_count;
    if n = 0 then raise exception 'not_found' using errcode = 'P0001'; end if;
    insert into public.moderation_actions (actor_id, action, target_type, target_id, report_id, note)
      values (me, p_action, p_target_type, p_target_id, p_report_id, p_note);
    return;
  end if;

  owner := case p_target_type
    when 'user' then (select id from public.profiles where id = p_target_id)
    when 'service' then (select owner_id from public.services where id = p_target_id)
    when 'project' then (select client_id from public.projects where id = p_target_id)
    when 'portfolio' then (select owner_id from public.portfolio_items where id = p_target_id)
    when 'message' then (select sender_id from public.messages where id = p_target_id)
    when 'review' then (select reviewer_id from public.reviews where id = p_target_id)
    when 'job' then (select owner_id from public.jobs where ref = p_target_id)
  end;
  if owner is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if owner = me then raise exception 'own_content' using errcode = 'P0001'; end if;
  if exists (select 1 from public.user_roles where user_id = owner and role = 'admin')
     or (not (select private.has_role('admin')) and exists (select 1 from public.user_roles where user_id = owner)) then
    raise exception 'target_protected' using errcode = 'P0001';
  end if;

  case p_target_type || ':' || p_action
    when 'user:suspend' then update public.profiles set account_status = 'suspended' where id = p_target_id;
    when 'user:reinstate' then update public.profiles set account_status = 'active' where id = p_target_id and account_status = 'suspended';
    when 'service:suspend' then update public.services set status = 'suspended' where id = p_target_id;
    when 'service:restore' then update public.services set status = 'published' where id = p_target_id and status = 'suspended';
    when 'portfolio:suspend' then update public.portfolio_items set status = 'suspended' where id = p_target_id;
    when 'portfolio:restore' then update public.portfolio_items set status = 'published' where id = p_target_id and status = 'suspended';
    when 'project:suspend' then update public.projects set moderation = 'suspended' where id = p_target_id;
    when 'project:restore' then update public.projects set moderation = 'ok' where id = p_target_id;
    when 'review:hide' then update public.reviews set status = 'hidden' where id = p_target_id;
    when 'review:restore' then update public.reviews set status = 'published' where id = p_target_id;
    when 'job:approve' then
      perform set_config('pixeljobs.system_update', 'on', true);
      update public.jobs set review_status = 'published', approved_at = now(), expires_at = now() + interval '30 days',
             published_date = current_date, rejection_reason = null
       where ref = p_target_id and review_status = 'pending_review';
      get diagnostics n = row_count;
      perform set_config('pixeljobs.system_update', 'off', true);
      if n = 0 then raise exception 'transition_not_allowed' using errcode = 'P0001'; end if;
    when 'job:reject' then
      if p_note is null or char_length(btrim(p_note)) = 0 then raise exception 'note_required' using errcode = 'P0001'; end if;
      perform set_config('pixeljobs.system_update', 'on', true);
      update public.jobs set review_status = 'rejected', rejection_reason = btrim(p_note), approved_at = null
       where ref = p_target_id and review_status = 'pending_review';
      get diagnostics n = row_count;
      perform set_config('pixeljobs.system_update', 'off', true);
      if n = 0 then raise exception 'transition_not_allowed' using errcode = 'P0001'; end if;
    when 'job:suspend' then
      perform set_config('pixeljobs.system_update', 'on', true);
      update public.jobs set review_status = 'suspended'
       where ref = p_target_id and review_status in ('pending_review', 'published');
      get diagnostics n = row_count;
      perform set_config('pixeljobs.system_update', 'off', true);
      if n = 0 then raise exception 'transition_not_allowed' using errcode = 'P0001'; end if;
    when 'job:restore' then
      perform set_config('pixeljobs.system_update', 'on', true);
      update public.jobs set review_status = 'published'
       where ref = p_target_id and review_status = 'suspended' and approved_at is not null;
      get diagnostics n = row_count;
      perform set_config('pixeljobs.system_update', 'off', true);
      if n = 0 then raise exception 'transition_not_allowed' using errcode = 'P0001'; end if;
    when 'message:hide' then
      select body into hidden_body from public.messages where id = p_target_id and hidden_at is null;
      if hidden_body is not null then
        insert into private.hidden_message_bodies (message_id, body) values (p_target_id, hidden_body)
          on conflict (message_id) do update set body = excluded.body, hidden_at = now();
        update public.messages set body = '', hidden_at = now() where id = p_target_id;
        update public.conversations c set last_message_preview = ''
          where c.id = (select conversation_id from public.messages where id = p_target_id)
            and c.last_message_at = (select created_at from public.messages where id = p_target_id);
      end if;
    when 'message:restore' then
      update public.messages m set body = h.body, hidden_at = null
        from private.hidden_message_bodies h where h.message_id = m.id and m.id = p_target_id;
      delete from private.hidden_message_bodies where message_id = p_target_id;
    else
      raise exception 'unknown_action' using errcode = 'P0001';
  end case;

  if p_report_id is not null then
    update public.reports set status = 'actioned', resolution_note = coalesce(p_note, resolution_note),
           handled_by = me, handled_at = now()
     where status in ('open', 'reviewing')
       and (id = p_report_id or (target_type = p_target_type and target_id = p_target_id));
  end if;
  insert into public.moderation_actions (actor_id, action, target_type, target_id, report_id, note)
    values (me, p_action, p_target_type, p_target_id, p_report_id, p_note);
end;
$$;
revoke all on function public.moderate(text, uuid, text, text, uuid) from public, anon;
grant execute on function public.moderate(text, uuid, text, text, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Privileges + RLS
-- ---------------------------------------------------------------------------
-- The legacy policy exposed every row with status = 'active' (all 16 expired imports). Replace it.
drop policy "Public can view active jobs" on public.jobs;

create policy "Live jobs, own jobs, or staff" on public.jobs for select to anon, authenticated
  using (
    (review_status = 'published' and expires_at > now() and (select private.is_active_profile(owner_id)))
    or owner_id = (select auth.uid())
    or (select private.is_staff())
  );

create policy "Employers post jobs" on public.jobs for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_employer and p.account_status = 'active')
  );

create policy "Employers update own jobs" on public.jobs for update to authenticated
  using (owner_id = (select auth.uid()) and (select private.is_active_profile(owner_id)))
  with check (owner_id = (select auth.uid()));

-- Members never write ref, owner_id, slug, approved_at, expires_at, rejection_reason, source_* or featured.
-- review_status is writable but the trigger only lets an Employer choose "archived".
grant insert (job_title, company_name, company_website, job_type, remote_policy, city, category, job_description,
              salary_min_iqd, salary_max_iqd, apply_url, contact_phone, rules_accepted_at)
  on table public.jobs to authenticated;
grant update (job_title, company_name, company_website, job_type, remote_policy, city, category, job_description,
              salary_min_iqd, salary_max_iqd, apply_url, contact_phone, review_status)
  on table public.jobs to authenticated;

comment on table public.jobs is
  'Job board. Legacy imported rows have review_status NULL (hidden, read-only). Member-posted rows follow the review lifecycle in 20261212190000.';
