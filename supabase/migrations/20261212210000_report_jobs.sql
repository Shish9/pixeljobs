-- #21: Members report Jobs; a Job is hidden automatically when 3 different Members have unresolved reports on it.
-- 1. reports accept target_type 'job' (target_id = jobs.ref). Only a publicly visible Job can be reported.
-- 2. An AFTER INSERT trigger counts DISTINCT reporters with open or reviewing reports on the Job. At 3 it suspends the
--    Job directly (system update, no moderate() call, so it works whoever owns the Job, staff included) and writes a
--    system entry to the moderation log (actor_id null, action 'auto_hide').
--    One Member can file only one report per Job (existing unique constraint). Dismissed or actioned reports do not count.
-- 3. moderate() 'job:suspend' also accepts a Job that is already suspended, so staff can "remove" an auto-hidden Job
--    (keep it hidden, close its reports, log the decision). 'job:restore' also closes the Job's open and reviewing
--    reports (status 'actioned'), from any screen. Everything else in moderate() is unchanged.

alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type = any (array['user', 'service', 'project', 'portfolio', 'message', 'review', 'job']));

-- Full replacement of private.reports_before_insert(); the only difference from 20261107215949 is the 'job' branch.
create or replace function private.reports_before_insert()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  owner uuid;
  snap text;
begin
  new.reporter_id := me;
  new.status := 'open';
  new.resolution_note := null;
  new.handled_by := null;
  new.handled_at := null;
  new.created_at := now();
  case new.target_type
    when 'user' then
      select p.id, coalesce(p.display_name, '') || ' @' || coalesce(p.username, '') || E'\n' || coalesce(left(p.bio, 1000), '')
        into owner, snap from public.profiles p where p.id = new.target_id;
    when 'service' then
      select s.owner_id, s.title || E'\n' || left(s.description, 1500) into owner, snap
        from public.services s where s.id = new.target_id and s.status = 'published';
    when 'project' then
      select p.client_id, p.title || E'\n' || left(p.description, 1500) into owner, snap
        from public.projects p where p.id = new.target_id and p.status <> 'draft';
    when 'portfolio' then
      select pi.owner_id, pi.title || E'\n' || coalesce(left(pi.description, 1500), '') into owner, snap
        from public.portfolio_items pi where pi.id = new.target_id and pi.status = 'published';
    when 'message' then
      select m.sender_id, m.body into owner, snap
        from public.messages m join public.conversations c on c.id = m.conversation_id
        where m.id = new.target_id and me in (c.client_id, c.freelancer_id) and m.hidden_at is null;
    when 'review' then
      select r.reviewer_id, r.rating || '/5' || E'\n' || coalesce(r.body, '') into owner, snap
        from public.reviews r
        where r.id = new.target_id and r.status = 'published' and (r.visible_at <= now() or r.reviewee_id = me);
    when 'job' then
      -- only a Job the public can see (same rule as the jobs select policy)
      select j.owner_id, j.job_title || ' · ' || coalesce(j.company_name, '') || E'\n' || left(coalesce(j.job_description, ''), 1500)
        into owner, snap from public.jobs j
        where j.ref = new.target_id and j.review_status = 'published' and j.expires_at > now()
          and (select private.is_active_profile(j.owner_id));
    else
      raise exception 'not_found' using errcode = 'P0001';
  end case;
  if owner is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if owner = me then raise exception 'own_content' using errcode = 'P0001'; end if;
  perform private.enforce_daily_limit('public.reports', 'reporter_id', 20);
  new.target_owner := owner;
  new.snapshot := left(snap, 4200);
  return new;
end;
$$;
revoke all on function private.reports_before_insert() from public, anon, authenticated;

create function private.reports_auto_hide_job()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  st public.content_status;
  n int;
begin
  -- lock the Job so two reports filed at the same moment are counted one after the other
  select review_status into st from public.jobs where ref = new.target_id for update;
  if st is distinct from 'published' then return null; end if;
  select count(distinct reporter_id) into n from public.reports
   where target_type = 'job' and target_id = new.target_id and status in ('open', 'reviewing');
  if n < 3 then return null; end if;

  perform set_config('pixeljobs.system_update', 'on', true);
  update public.jobs set review_status = 'suspended' where ref = new.target_id and review_status = 'published';
  perform set_config('pixeljobs.system_update', 'off', true);
  insert into public.moderation_actions (actor_id, action, target_type, target_id, report_id, note)
    values (null, 'auto_hide', 'job', new.target_id, new.id, 'Hidden automatically: ' || n || ' different Members reported it');
  return null;
end;
$$;
revoke all on function private.reports_auto_hide_job() from public, anon, authenticated;
create trigger reports_auto_hide_job after insert on public.reports
  for each row when (new.target_type = 'job') execute function private.reports_auto_hide_job();

-- Full replacement of public.moderate(); the only differences from 20261212201000 are the 'job:suspend' status list
-- and closing the Job's reports in 'job:restore'.
create or replace function public.moderate(
  p_target_type text, p_target_id uuid, p_action text, p_note text default null, p_report_id uuid default null
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  owner uuid;
  hidden_body text;
  sourced boolean;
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
  -- A sourced Job ("Posted by PixelJobs") belongs to the platform, not to the staff member who typed it in:
  -- any admin may act on it, including their own and other admins'. Every other target keeps the protections.
  sourced := p_target_type = 'job' and exists (select 1 from public.jobs where ref = p_target_id and source_name is not null);
  if not (sourced and (select private.has_role('admin'))) then
    if owner = me then raise exception 'own_content' using errcode = 'P0001'; end if;
    if exists (select 1 from public.user_roles where user_id = owner and role = 'admin')
       or (not (select private.has_role('admin')) and exists (select 1 from public.user_roles where user_id = owner)) then
      raise exception 'target_protected' using errcode = 'P0001';
    end if;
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
       where ref = p_target_id and review_status in ('pending_review', 'published', 'suspended');   -- 'suspended': keep an auto-hidden Job hidden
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
      -- a restored Job starts clean: its unresolved reports are closed, so one new report cannot re-hide it
      update public.reports set status = 'actioned', resolution_note = coalesce(p_note, resolution_note),
             handled_by = me, handled_at = now()
       where target_type = 'job' and target_id = p_target_id and status in ('open', 'reviewing');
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
