-- RLS / function tests for #20 (staff post sourced Jobs). Same contract as the other files: one DO block that
-- always ends with an exception so everything rolls back. Expected: ERROR: RLS_TESTS_PASSED (<n> checks)
do $tests$
declare
  s uuid := gen_random_uuid();   -- moderator
  u uuid := gen_random_uuid();   -- moderator with an unconfirmed email
  z uuid := gen_random_uuid();   -- moderator who is suspended
  e uuid := gen_random_uuid();   -- Employer
  x uuid := gen_random_uuid();   -- plain Member
  jid bigint; jid2 bigint; ejid bigint; n int; checks int := 0; v text;
  a1 uuid := gen_random_uuid(); a2 uuid := gen_random_uuid(); j_a1 bigint; j_a2 bigint; j_emp bigint;   -- admins (hideability checks)
begin
  insert into auth.users (id, email, aud, role, email_confirmed_at, raw_user_meta_data) values
    (s, s || '@test.local', 'authenticated', 'authenticated', now(), '{"display_name":"Staff One"}'),
    (u, u || '@test.local', 'authenticated', 'authenticated', null, '{"display_name":"Staff Two"}'),
    (z, z || '@test.local', 'authenticated', 'authenticated', now(), '{"display_name":"Staff Three"}'),
    (e, e || '@test.local', 'authenticated', 'authenticated', now(), '{"display_name":"Test Employer"}'),
    (x, x || '@test.local', 'authenticated', 'authenticated', now(), '{"display_name":"Plain Member"}');
  update public.profiles set is_client = true where id in (s, u, z, x);
  update public.profiles set is_employer = true where id = e;
  update public.profiles set account_status = 'suspended' where id = z;
  insert into public.user_roles (user_id, role) values (s, 'moderator'), (u, 'moderator'), (z, 'moderator');
  -- setup grants staff roles as postgres; since #24 each grant is logged, and this script counts log rows, so drop that setup noise
  delete from public.moderation_actions where action = 'role_grant';

  -- the Employer has an ordinary Job waiting for review
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Office assistant', 'Test Office', 'Full-time', 'erbil', 'business', repeat('Answer phones and keep the files in order. ', 3), 'https://example.com/a', now())
    returning id into ejid;
  -- members cannot write the source columns on insert or update
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at, source_name)
      values ('Forged label job', 'Test Office', 'Full-time', 'erbil', 'business', repeat('Answer phones and keep the files in order. ', 3), 'https://example.com/a', now(), 'PixelJobs');
    raise exception 'RLS_TEST_FAILED: Employer set source_name on insert';
  exception when insufficient_privilege then null; end;
  begin
    update public.jobs set source_name = 'PixelJobs', source_url = 'https://example.com' where id = ejid;
    raise exception 'RLS_TEST_FAILED: Employer set source fields on update';
  exception when insufficient_privilege then null; end;
  -- and cannot call the staff function
  begin
    perform public.post_sourced_job('Forged sourced job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: Employer posted a sourced Job';
  exception when insufficient_privilege then null; end;
  checks := checks + 3;
  reset role;

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
  begin
    perform public.post_sourced_job('Forged sourced job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: plain Member posted a sourced Job';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  reset role;

  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin
    perform public.post_sourced_job('Forged sourced job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: anon posted a sourced Job';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  reset role;

  -- an unconfirmed email and a suspended account cannot post, even with the role
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  begin
    perform public.post_sourced_job('Unconfirmed staff job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: staff with an unconfirmed email posted';
  exception when raise_exception then
    if sqlerrm <> 'email_not_confirmed' then raise exception 'RLS_TEST_FAILED: expected email_not_confirmed, got %', sqlerrm; end if;
  end;
  perform set_config('request.jwt.claims', json_build_object('sub', z, 'role', 'authenticated')::text, true);
  begin
    perform public.post_sourced_job('Suspended staff job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: suspended staff posted';
  exception when insufficient_privilege then null; end;
  checks := checks + 2;
  reset role;

  -- staff post a Job: it is live at once, owned by the poster, and carries its source
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
  jid := public.post_sourced_job('Accountant wanted', 'Rojava Trading', 'duhok', 'business', 'Full-time',
    repeat('Keep the books and prepare monthly reports for the owner. ', 2), 'https://example.com/apply', '0750 123 4567',
    700000, 900000, 'Duhok jobs group', 'https://example.com/group/post/1');
  select review_status || '/' || owner_id::text || '/' || source_name into v from public.jobs where id = jid;
  if v <> 'published/' || s::text || '/Duhok jobs group' then raise exception 'RLS_TEST_FAILED: sourced Job not published as expected (%)', v; end if;
  if not exists (select 1 from public.jobs where id = jid and expires_at between now() + interval '29 days' and now() + interval '31 days' and slug like 'job-%') then
    raise exception 'RLS_TEST_FAILED: sourced Job expiry or slug wrong';
  end if;
  checks := checks + 2;

  -- source fields are required and must be a real link
  begin
    perform public.post_sourced_job('No source job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, '', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: sourced Job without a source name accepted';
  exception when raise_exception then
    if sqlerrm <> 'source_required' then raise exception 'RLS_TEST_FAILED: expected source_required, got %', sqlerrm; end if;
  end;
  begin
    perform public.post_sourced_job('Bad link job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'javascript:alert(1)');
    raise exception 'RLS_TEST_FAILED: sourced Job with an unsafe source link accepted';
  exception when raise_exception then
    if sqlerrm <> 'source_required' then raise exception 'RLS_TEST_FAILED: expected source_required, got %', sqlerrm; end if;
  end;
  begin
    perform public.post_sourced_job('No contact job', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), '', null, null, null, 'Facebook', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: sourced Job with no contact accepted';
  exception when check_violation then null; end;
  checks := checks + 3;

  -- the moderation log records who posted it
  select count(*) into n from public.moderation_actions where action = 'post_sourced' and actor_id = s;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: sourced post not logged (%)', n; end if;
  checks := checks + 1;

  -- staff close their own sourced Job and reopen it
  update public.jobs set review_status = 'archived' where id = jid;
  reset role;
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  if exists (select 1 from public.jobs where id = jid) then raise exception 'RLS_TEST_FAILED: closed sourced Job still public'; end if;
  reset role;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
  perform public.renew_job(jid);
  reset role;
  checks := checks + 1;

  -- the public sees the label fields; an Employer's own Job has none
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  select source_name || ' | ' || source_url into v from public.jobs where id = jid;
  if v is distinct from 'Duhok jobs group | https://example.com/group/post/1' then raise exception 'RLS_TEST_FAILED: anon cannot read the source label (%)', v; end if;
  reset role;
  select count(*) into n from public.jobs where id = ejid and source_name is null and source_url is null;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: Employer Job has source fields'; end if;
  checks := checks + 2;

  -- the log is for staff only
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  select count(*) into n from public.moderation_actions;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: Employer reads the moderation log'; end if;
  checks := checks + 1;
  reset role;

  -- a staff member can post at most 50 Jobs a day
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
  for i in 2..50 loop
    jid2 := public.post_sourced_job('Bulk job number ' || i, 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/post');
  end loop;
  begin
    perform public.post_sourced_job('One too many jobs', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/post');
    raise exception 'RLS_TEST_FAILED: daily cap not enforced';
  exception when raise_exception then
    if sqlerrm <> 'rate_limited' then raise exception 'RLS_TEST_FAILED: expected rate_limited, got %', sqlerrm; end if;
  end;
  checks := checks + 1;
  reset role;

  -------------------------------------------------------------------- every sourced Job can be hidden by an admin
  insert into auth.users (id, email, aud, role, email_confirmed_at, raw_user_meta_data) values
    (a1, a1 || '@test.local', 'authenticated', 'authenticated', now(), '{"display_name":"Admin One"}'),
    (a2, a2 || '@test.local', 'authenticated', 'authenticated', now(), '{"display_name":"Admin Two"}');
  update public.profiles set is_employer = true where id = a1;
  insert into public.user_roles (user_id, role) values (a1, 'admin'), (a2, 'admin');
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', a2, 'role', 'authenticated')::text, true);
  j_a2 := public.post_sourced_job('Sourced by admin two', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/p');
  perform set_config('request.jwt.claims', json_build_object('sub', a1, 'role', 'authenticated')::text, true);
  j_a1 := public.post_sourced_job('Sourced by admin one', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/p');
  -- admin one also posts an ordinary Employer Job (not sourced)
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Admin as employer job', 'Co', 'Full-time', 'erbil', 'business', repeat('Long enough description text here. ', 3), 'https://example.com/a', now())
    returning id into j_emp;
  -- (a) an admin hides a moderator's, another admin's and their own sourced Job
  perform public.moderate('job', (select ref from public.jobs where id = jid), 'suspend', 'Copied without permission');
  perform public.moderate('job', (select ref from public.jobs where id = j_a2), 'suspend', 'Expired at the source');
  perform public.moderate('job', (select ref from public.jobs where id = j_a1), 'suspend', 'Posted by mistake');
  select count(*) into n from public.jobs where id in (jid, j_a1, j_a2) and review_status = 'suspended';
  if n <> 3 then raise exception 'RLS_TEST_FAILED: admin could hide only % of 3 sourced Jobs', n; end if;
  checks := checks + 1;
  reset role;
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  if exists (select 1 from public.jobs where id in (jid, j_a1, j_a2)) then raise exception 'RLS_TEST_FAILED: hidden sourced Job still public'; end if;
  checks := checks + 1;
  reset role;
  -- the owner cannot bring a hidden sourced Job back themselves
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
  begin
    perform public.renew_job(jid);
    raise exception 'RLS_TEST_FAILED: owner reopened a hidden sourced Job';
  exception when raise_exception then
    if sqlerrm <> 'renew_not_allowed' then raise exception 'RLS_TEST_FAILED: expected renew_not_allowed, got %', sqlerrm; end if;
  end;
  -- a moderator still cannot act on an admin's Job, sourced or not
  begin
    perform public.moderate('job', (select ref from public.jobs where id = j_a2), 'restore');
    raise exception 'RLS_TEST_FAILED: moderator restored an admin''s sourced Job';
  exception when raise_exception then
    if sqlerrm <> 'target_protected' then raise exception 'RLS_TEST_FAILED: expected target_protected, got %', sqlerrm; end if;
  end;
  checks := checks + 2;
  -- admins restore; the exemption covers sourced Jobs only: an admin's own Employer Job stays protected
  perform set_config('request.jwt.claims', json_build_object('sub', a2, 'role', 'authenticated')::text, true);
  perform public.moderate('job', (select ref from public.jobs where id = j_a2), 'restore');
  if (select review_status from public.jobs where id = j_a2) <> 'published' then raise exception 'RLS_TEST_FAILED: admin could not restore a sourced Job'; end if;
  begin
    perform public.moderate('job', (select ref from public.jobs where id = j_emp), 'suspend');
    raise exception 'RLS_TEST_FAILED: admin acted on another admin''s Employer Job';
  exception when raise_exception then
    if sqlerrm <> 'target_protected' then raise exception 'RLS_TEST_FAILED: expected target_protected, got %', sqlerrm; end if;
  end;
  perform set_config('request.jwt.claims', json_build_object('sub', a1, 'role', 'authenticated')::text, true);
  begin
    perform public.moderate('job', (select ref from public.jobs where id = j_emp), 'approve');
    raise exception 'RLS_TEST_FAILED: admin approved their own Employer Job';
  exception when raise_exception then
    if sqlerrm <> 'own_content' then raise exception 'RLS_TEST_FAILED: expected own_content, got %', sqlerrm; end if;
  end;
  checks := checks + 3;
  reset role;

  raise exception 'RLS_TESTS_PASSED (% checks)', checks;
end
$tests$;
