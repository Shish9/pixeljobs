-- #20: staff post Jobs found elsewhere, labelled with their source ("Posted by PixelJobs, source: X").
--
-- No new columns: source_name and source_url were added by 20261212190000 and no member has a column grant on
-- them, so only this staff-only function can set them. The function creates a Job that is already published (staff
-- are the reviewers), owned by the staff member who posted it, and writes a row to the moderation log.
--
-- What it does NOT change: the Employer lifecycle, RLS policies and column grants. Staff close and reopen their own
-- sourced Jobs the same way Employers do (update review_status = 'archived', renew_job).

create function public.post_sourced_job(
  p_title text, p_company text, p_city text, p_category text, p_job_type text, p_description text,
  p_apply_url text, p_phone text, p_salary_min bigint, p_salary_max bigint, p_source_name text, p_source_url text
)
returns bigint language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  new_id bigint;
  new_ref uuid;
begin
  if me is null or not (select private.is_staff()) or not (select private.is_active_profile(me)) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not (select private.email_confirmed()) then raise exception 'email_not_confirmed' using errcode = 'P0001'; end if;
  if p_source_name is null or char_length(btrim(p_source_name)) < 2
     or p_source_url is null or p_source_url !~ '^https?://[^\s]+$' then
    raise exception 'source_required' using errcode = 'P0001';
  end if;
  perform private.enforce_daily_limit('public.jobs', 'owner_id', 50);

  perform set_config('pixeljobs.system_update', 'on', true);
  insert into public.jobs (
    slug, job_title, company_name, job_type, remote_policy, city, category, job_description, apply_url, contact_phone,
    salary_min_iqd, salary_max_iqd, owner_id, review_status, approved_at, expires_at, published_date, rules_accepted_at,
    source_name, source_url
  ) values (
    'job-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
    btrim(p_title), btrim(p_company), p_job_type, 'On-site', p_city, p_category, p_description, coalesce(btrim(p_apply_url), ''),
    nullif(btrim(p_phone), ''), p_salary_min, p_salary_max, me, 'published', now(), now() + interval '30 days', current_date, now(),
    btrim(p_source_name), btrim(p_source_url)
  ) returning id, ref into new_id, new_ref;
  perform set_config('pixeljobs.system_update', 'off', true);

  insert into public.moderation_actions (actor_id, action, target_type, target_id, note)
    values (me, 'post_sourced', 'job', new_ref, btrim(p_source_name));
  return new_id;
end;
$$;
revoke all on function public.post_sourced_job(text, text, text, text, text, text, text, text, bigint, bigint, text, text) from public, anon;
grant execute on function public.post_sourced_job(text, text, text, text, text, text, text, text, bigint, bigint, text, text) to authenticated;

comment on function public.post_sourced_job is
  'Staff only. Creates a published Job labelled with its source (source_name, source_url). Members cannot write those columns.';
