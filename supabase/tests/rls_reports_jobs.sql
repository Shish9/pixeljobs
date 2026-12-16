-- RLS / trigger tests for #21 (report a Job; auto-hide at 3 distinct reporters). Same contract as the other files:
-- one DO block that always ends with an exception, so everything rolls back.
-- Expected: ERROR: RLS_TESTS_PASSED (<n> checks)
do $tests$
declare
  e   uuid := gen_random_uuid();   -- Employer
  m   uuid := gen_random_uuid();   -- moderator (reviews Jobs)
  m2  uuid := gen_random_uuid();   -- moderator who also posts: a sourced Job and an ordinary Employer Job
  ad  uuid := gen_random_uuid();   -- admin who posts a sourced Job
  ad2 uuid := gen_random_uuid();   -- second admin
  r1 uuid := gen_random_uuid(); r2 uuid := gen_random_uuid(); r3 uuid := gen_random_uuid();
  r4 uuid := gen_random_uuid(); r5 uuid := gen_random_uuid();                          -- reporters (plain Members)
  je bigint; je2 bigint; jp bigint; js_m bigint; js_a bigint; jm bigint;
  rje uuid; rje2 uuid; rjp uuid; rjs_m uuid; rjs_a uuid; rjm uuid;
  rep uuid; rep3 uuid; repd uuid; tgt uuid; who uuid;
  n int; checks int := 0; v text;
begin
  insert into auth.users (id, email, aud, role, email_confirmed_at) values
    (e,   e   || '@test.local', 'authenticated', 'authenticated', now()),
    (m,   m   || '@test.local', 'authenticated', 'authenticated', now()),
    (m2,  m2  || '@test.local', 'authenticated', 'authenticated', now()),
    (ad,  ad  || '@test.local', 'authenticated', 'authenticated', now()),
    (ad2, ad2 || '@test.local', 'authenticated', 'authenticated', now()),
    (r1,  r1  || '@test.local', 'authenticated', 'authenticated', now()),
    (r2,  r2  || '@test.local', 'authenticated', 'authenticated', now()),
    (r3,  r3  || '@test.local', 'authenticated', 'authenticated', now()),
    (r4,  r4  || '@test.local', 'authenticated', 'authenticated', now()),
    (r5,  r5  || '@test.local', 'authenticated', 'authenticated', now());
  update public.profiles set is_employer = true, display_name = 'Test Employer' where id in (e, m2);
  update public.profiles set is_client = true where id in (m, ad, ad2);
  update public.profiles set is_job_seeker = true where id in (r1, r2, r3, r4, r5);
  insert into public.user_roles (user_id, role) values (m, 'moderator'), (m2, 'moderator'), (ad, 'admin'), (ad2, 'admin');
  -- setup grants staff roles as postgres; since #24 each grant is logged, and this script counts log rows, so drop that setup noise
  delete from public.moderation_actions where action = 'role_grant';

  -------------------------------------------------------------------- setup: published Jobs with different owners
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Accountant wanted', 'Test Office', 'Full-time', 'erbil', 'business', repeat('Keep the books and prepare monthly reports. ', 3), 'https://example.com/a', now())
    returning id, ref into je, rje;
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Sales assistant', 'Test Office', 'Part-time', 'duhok', 'business', repeat('Help customers in the shop every afternoon. ', 3), 'https://example.com/b', now())
    returning id, ref into je2, rje2;
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Still waiting for review', 'Test Office', 'Full-time', 'erbil', 'business', repeat('This one is never approved in the test. ', 3), 'https://example.com/c', now())
    returning id, ref into jp, rjp;
  perform set_config('request.jwt.claims', json_build_object('sub', m2, 'role', 'authenticated')::text, true);
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Office cleaner', 'Staff Own Co', 'Part-time', 'erbil', 'business', repeat('Clean the office three mornings a week. ', 3), 'https://example.com/d', now())
    returning id, ref into jm, rjm;
  js_m := public.post_sourced_job('Driver (sourced by a moderator)', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/p1');
  perform set_config('request.jwt.claims', json_build_object('sub', ad, 'role', 'authenticated')::text, true);
  js_a := public.post_sourced_job('Cook (sourced by an admin)', 'Co', 'erbil', 'business', 'Full-time', repeat('Long enough description text here. ', 3), 'https://example.com/a', null, null, null, 'Facebook', 'https://example.com/p2');
  perform public.moderate('job', rjm, 'approve');                    -- an admin approves the moderator's own Employer Job
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  perform public.moderate('job', rje, 'approve');
  perform public.moderate('job', rje2, 'approve');
  reset role;
  select ref into rjs_m from public.jobs where id = js_m;
  select ref into rjs_a from public.jobs where id = js_a;
  select count(*) into n from public.jobs where id in (je, je2, jm, js_m, js_a) and review_status = 'published';
  if n <> 5 then raise exception 'RLS_TEST_SETUP_FAILED: % of 5 Jobs published', n; end if;

  -------------------------------------------------------------------- who can report a Job
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin
    insert into public.reports (target_type, target_id, reason) values ('job', rje, 'scam');
    raise exception 'RLS_TEST_FAILED: anon reported a Job';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  reset role;

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  begin
    insert into public.reports (target_type, target_id, reason) values ('job', rje, 'scam');
    raise exception 'RLS_TEST_FAILED: owner reported their own Job';
  exception when raise_exception then
    if sqlerrm <> 'own_content' then raise exception 'RLS_TEST_FAILED: expected own_content, got %', sqlerrm; end if;
  end;
  checks := checks + 1;

  perform set_config('request.jwt.claims', json_build_object('sub', r1, 'role', 'authenticated')::text, true);
  begin
    insert into public.reports (target_type, target_id, reason) values ('job', rjp, 'scam');
    raise exception 'RLS_TEST_FAILED: reported a Job that is not public';
  exception when raise_exception then
    if sqlerrm <> 'not_found' then raise exception 'RLS_TEST_FAILED: expected not_found, got %', sqlerrm; end if;
  end;
  checks := checks + 1;
  reset role;
  tgt := (select ref from public.jobs where review_status is null limit 1);   -- a legacy import, looked up as postgres (RLS hides it)
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r1, 'role', 'authenticated')::text, true);
  begin
    insert into public.reports (target_type, target_id, reason) values ('job', tgt, 'scam');
    raise exception 'RLS_TEST_FAILED: reported a legacy imported Job';
  exception when raise_exception then
    if sqlerrm <> 'not_found' then raise exception 'RLS_TEST_FAILED: expected not_found, got %', sqlerrm; end if;
  end;
  checks := checks + 1;

  -- a valid report stores a snapshot and the owner
  insert into public.reports (target_type, target_id, reason, details) values ('job', rje, 'scam', 'Asks for a fee before the interview') returning id into rep;
  select snapshot into v from public.reports where id = rep;
  if v not like 'Accountant wanted%' then raise exception 'RLS_TEST_FAILED: Job snapshot missing (%)', v; end if;
  if (select target_owner from public.reports where id = rep) is distinct from e then raise exception 'RLS_TEST_FAILED: Job report owner not set'; end if;
  checks := checks + 2;

  -------------------------------------------------------------------- 3 reports from ONE Member do not hide a Job
  begin
    insert into public.reports (target_type, target_id, reason) values ('job', rje, 'spam');
    raise exception 'RLS_TEST_FAILED: second report on the same Job by the same Member';
  exception when unique_violation then null; end;
  begin
    insert into public.reports (target_type, target_id, reason) values ('job', rje, 'fake');
    raise exception 'RLS_TEST_FAILED: third report on the same Job by the same Member';
  exception when unique_violation then null; end;
  reset role;
  select count(*) into n from public.reports where target_type = 'job' and target_id = rje;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: one Member has % reports on one Job', n; end if;
  if (select review_status from public.jobs where id = je) <> 'published' then raise exception 'RLS_TEST_FAILED: one Member''s repeated reports hid a Job'; end if;
  checks := checks + 3;

  -------------------------------------------------------------------- 3 DISTINCT reporters hide it
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r2, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje, 'scam');
  reset role;
  if (select review_status from public.jobs where id = je) <> 'published' then raise exception 'RLS_TEST_FAILED: Job hidden after 2 reporters'; end if;
  if exists (select 1 from public.moderation_actions where action = 'auto_hide' and target_id = rje) then
    raise exception 'RLS_TEST_FAILED: auto-hide logged after 2 reporters';
  end if;
  checks := checks + 2;

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r3, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje, 'fake') returning id into rep3;
  reset role;
  if (select review_status from public.jobs where id = je) <> 'suspended' then raise exception 'RLS_TEST_FAILED: Job not hidden at 3 distinct reporters'; end if;
  select count(*) into n from public.moderation_actions
    where action = 'auto_hide' and target_type = 'job' and target_id = rje and actor_id is null and report_id = rep3 and note is not null;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: auto-hide not logged as a system entry (% rows)', n; end if;
  checks := checks + 2;

  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  if exists (select 1 from public.jobs where id = je) then raise exception 'RLS_TEST_FAILED: auto-hidden Job still public'; end if;
  checks := checks + 1;
  reset role;

  -- a hidden Job can no longer be reported, and is hidden only once
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r4, 'role', 'authenticated')::text, true);
  begin
    insert into public.reports (target_type, target_id, reason) values ('job', rje, 'scam');
    raise exception 'RLS_TEST_FAILED: reported a hidden Job';
  exception when raise_exception then
    if sqlerrm <> 'not_found' then raise exception 'RLS_TEST_FAILED: expected not_found, got %', sqlerrm; end if;
  end;
  select count(*) into n from public.moderation_actions;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: a Member reads the moderation log'; end if;
  checks := checks + 2;
  reset role;
  select count(*) into n from public.moderation_actions where action = 'auto_hide' and target_id = rje;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: % auto-hide entries for one Job', n; end if;
  checks := checks + 1;

  -- the Employer cannot bring it back
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  begin
    perform public.renew_job(je);
    raise exception 'RLS_TEST_FAILED: owner reopened an auto-hidden Job';
  exception when raise_exception then
    if sqlerrm <> 'renew_not_allowed' then raise exception 'RLS_TEST_FAILED: expected renew_not_allowed, got %', sqlerrm; end if;
  end;
  begin
    update public.jobs set job_title = 'Accountant wanted urgently' where id = je;
    raise exception 'RLS_TEST_FAILED: owner edited an auto-hidden Job';
  exception when raise_exception then
    if sqlerrm <> 'status_locked' then raise exception 'RLS_TEST_FAILED: expected status_locked, got %', sqlerrm; end if;
  end;
  checks := checks + 2;
  reset role;

  -------------------------------------------------------------------- staff-owned Jobs are hidden too
  -- moderator-owned sourced Job, admin-owned sourced Job, and a moderator's own ordinary Employer Job
  foreach tgt in array array[rjs_m, rjs_a, rjm] loop
    foreach who in array array[r1, r2, r3] loop
      set local role authenticated;
      perform set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true);
      insert into public.reports (target_type, target_id, reason) values ('job', tgt, 'scam');
      reset role;
    end loop;
  end loop;
  select count(*) into n from public.jobs where ref in (rjs_m, rjs_a, rjm) and review_status = 'suspended';
  if n <> 3 then raise exception 'RLS_TEST_FAILED: only % of 3 staff-owned Jobs were auto-hidden', n; end if;
  select count(*) into n from public.moderation_actions where action = 'auto_hide' and actor_id is null and target_id in (rjs_m, rjs_a, rjm);
  if n <> 3 then raise exception 'RLS_TEST_FAILED: % system log entries for 3 staff-owned Jobs', n; end if;
  checks := checks + 2;

  -------------------------------------------------------------------- only OPEN reports count
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r1, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje2, 'spam') returning id into repd;
  perform set_config('request.jwt.claims', json_build_object('sub', r2, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje2, 'spam');
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  perform public.moderate('job', rje2, 'dismiss', 'Not spam', repd);
  perform set_config('request.jwt.claims', json_build_object('sub', r3, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje2, 'spam');
  reset role;
  if (select review_status from public.jobs where id = je2) <> 'published' then raise exception 'RLS_TEST_FAILED: a dismissed report counted toward auto-hide'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r4, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje2, 'spam');
  reset role;
  if (select review_status from public.jobs where id = je2) <> 'suspended' then raise exception 'RLS_TEST_FAILED: 3 open reporters did not hide the Job'; end if;
  checks := checks + 2;

  -------------------------------------------------------------------- staff remove (keep hidden) and restore: logged and reversible
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  perform public.moderate('job', rje, 'suspend', 'Confirmed: asks for a fee', rep3);
  if (select review_status from public.jobs where id = je) <> 'suspended' then raise exception 'RLS_TEST_FAILED: remove did not keep the Job hidden'; end if;
  select count(*) into n from public.reports where target_type = 'job' and target_id = rje and status <> 'actioned';
  if n <> 0 then raise exception 'RLS_TEST_FAILED: % reports left open after remove', n; end if;
  select count(*) into n from public.moderation_actions where action = 'suspend' and target_id = rje and actor_id = m and report_id = rep3;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: remove not logged'; end if;
  checks := checks + 3;

  perform public.moderate('job', rje, 'restore', 'Employer showed it is real');
  if (select review_status from public.jobs where id = je) <> 'published' then raise exception 'RLS_TEST_FAILED: restore did not publish the Job'; end if;
  select count(*) into n from public.moderation_actions where action = 'restore' and target_id = rje and actor_id = m;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: restore not logged'; end if;
  checks := checks + 2;
  reset role;
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  if not exists (select 1 from public.jobs where id = je) then raise exception 'RLS_TEST_FAILED: restored Job not public'; end if;
  checks := checks + 1;
  reset role;

  -- handled reports do not count again: one new reporter does not re-hide the restored Job
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r5, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje, 'scam');
  reset role;
  if (select review_status from public.jobs where id = je) <> 'published' then raise exception 'RLS_TEST_FAILED: handled reports re-hid a restored Job'; end if;
  checks := checks + 1;

  -- staff-owned Jobs: moderators keep their limits; admins restore
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  begin
    perform public.moderate('job', rjs_a, 'restore');
    raise exception 'RLS_TEST_FAILED: moderator restored an admin''s sourced Job';
  exception when raise_exception then
    if sqlerrm <> 'target_protected' then raise exception 'RLS_TEST_FAILED: expected target_protected, got %', sqlerrm; end if;
  end;
  begin
    perform public.moderate('job', rjm, 'restore');
    raise exception 'RLS_TEST_FAILED: moderator restored another moderator''s Job';
  exception when raise_exception then
    if sqlerrm <> 'target_protected' then raise exception 'RLS_TEST_FAILED: expected target_protected, got %', sqlerrm; end if;
  end;
  checks := checks + 2;
  perform set_config('request.jwt.claims', json_build_object('sub', ad2, 'role', 'authenticated')::text, true);
  perform public.moderate('job', rjs_a, 'restore');
  perform public.moderate('job', rjs_m, 'restore');
  perform public.moderate('job', rjm, 'restore');
  reset role;
  select count(*) into n from public.jobs where ref in (rjs_m, rjs_a, rjm) and review_status = 'published';
  if n <> 3 then raise exception 'RLS_TEST_FAILED: admin restored only % of 3 staff-owned Jobs', n; end if;
  checks := checks + 1;

  -------------------------------------------------------------------- restore straight from moderate() (not the queue) closes the reports
  -- je2 was auto-hidden with 3 open reports (r2, r3, r4); restore it with no report id
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  perform public.moderate('job', rje2, 'restore', 'Checked from the Jobs page');
  reset role;
  if (select review_status from public.jobs where id = je2) <> 'published' then raise exception 'RLS_TEST_FAILED: direct restore did not publish the Job'; end if;
  select count(*) into n from public.reports where target_type = 'job' and target_id = rje2 and status in ('open', 'reviewing');
  if n <> 0 then raise exception 'RLS_TEST_FAILED: direct restore left % open reports', n; end if;
  checks := checks + 1;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', r5, 'role', 'authenticated')::text, true);
  insert into public.reports (target_type, target_id, reason) values ('job', rje2, 'scam');
  reset role;
  if (select review_status from public.jobs where id = je2) <> 'published' then raise exception 'RLS_TEST_FAILED: one new report re-hid a Job restored directly'; end if;
  checks := checks + 1;

  raise exception 'RLS_TESTS_PASSED (% checks)', checks;
end
$tests$;
