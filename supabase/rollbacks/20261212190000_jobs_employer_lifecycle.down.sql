-- Undo for 20261212190000_jobs_employer_lifecycle.sql.
-- DESTRUCTIVE: drops the new columns and every member-posted Job. Needs explicit owner approval and a backup first.
-- Restores the Phase 7 moderate() and the legacy public policy.
drop policy if exists "Employers update own jobs" on public.jobs;
drop policy if exists "Employers post jobs" on public.jobs;
drop policy if exists "Live jobs, own jobs, or staff" on public.jobs;

revoke insert, update on table public.jobs from authenticated;

drop trigger if exists jobs_lifecycle on public.jobs;
drop function if exists private.jobs_before_write();
drop function if exists public.renew_job(bigint);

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

delete from public.jobs where review_status is not null;

alter table public.jobs
  drop constraint jobs_owner_check, drop constraint jobs_place_check, drop constraint jobs_text_check,
  drop constraint jobs_contact_check, drop constraint jobs_apply_url_check, drop constraint jobs_phone_check,
  drop constraint jobs_salary_check, drop constraint jobs_reason_check, drop constraint jobs_published_check,
  drop constraint jobs_source_check2, drop constraint jobs_website_check;
drop index if exists public.jobs_public_idx, public.jobs_owner_idx, public.jobs_review_queue_idx;

alter table public.jobs
  drop column ref, drop column owner_id, drop column review_status, drop column city, drop column category,
  drop column salary_min_iqd, drop column salary_max_iqd, drop column contact_phone, drop column rejection_reason,
  drop column approved_at, drop column rules_accepted_at, drop column source_name, drop column source_url;
alter table public.jobs alter column remote_policy drop default;
-- role_category NOT NULL is not restored: member-posted rows are gone, but legacy rows were never null, so it is safe to run:
alter table public.jobs alter column role_category set not null;

create policy "Public can view active jobs" on public.jobs for select to anon, authenticated using (status = 'active');
comment on table public.jobs is
  'Legacy job board (read-only in the app). Written only with the service role / dashboard.';
