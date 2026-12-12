-- RLS / trigger tests for Employer-posted Jobs (issue #19). Same contract as the other files:
-- one DO block that always ends with an exception, so everything rolls back.
-- Expected: ERROR: RLS_TESTS_PASSED (<n> checks)
do $tests$
declare
  e uuid := gen_random_uuid();   -- Employer, confirmed email
  e2 uuid := gen_random_uuid();  -- second Employer
  u uuid := gen_random_uuid();   -- Employer with an UNCONFIRMED email
  s uuid := gen_random_uuid();   -- Job seeker only (not an Employer)
  m uuid := gen_random_uuid();   -- moderator
  j1 bigint; r1 uuid; e3 uuid := gen_random_uuid();
  n int; checks int := 0; v text; ts timestamptz; rsn text; slug1 text; owner1 uuid; cname text;
begin
  insert into auth.users (id, email, aud, role, email_confirmed_at) values
    (e,  e  || '@test.local', 'authenticated', 'authenticated', now()),
    (e2, e2 || '@test.local', 'authenticated', 'authenticated', now()),
    (u,  u  || '@test.local', 'authenticated', 'authenticated', null),
    (s,  s  || '@test.local', 'authenticated', 'authenticated', now()),
    (m,  m  || '@test.local', 'authenticated', 'authenticated', now());
  update public.profiles set is_employer = true, display_name = 'Test Employer' where id in (e, e2, u);   -- real sign-ups always have a name
  update public.profiles set is_job_seeker = true where id = s;
  update public.profiles set is_client = true where id = m;
  insert into public.user_roles (user_id, role) values (m, 'moderator');

  -------------------------------------------------------------------- legacy rows
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  select count(*) into n from public.jobs;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: anon sees % legacy/unpublished jobs (expected 0)', n; end if;
  checks := checks + 1;
  begin
    insert into public.jobs (job_title, company_name, job_type, job_description) values ('x', 'x', 'Full-time', 'x');
    raise exception 'RLS_TEST_FAILED: anon inserted a job';
  exception when insufficient_privilege then null; end;
  begin
    update public.jobs set job_title = 'hacked';
    raise exception 'RLS_TEST_FAILED: anon updated jobs';
  exception when insufficient_privilege then null; end;
  checks := checks + 2;
  reset role;

  -------------------------------------------------------------------- who may post
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', now());
    raise exception 'RLS_TEST_FAILED: a non-Employer posted a job';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;

  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', now());
    raise exception 'RLS_TEST_FAILED: unconfirmed email posted a job';
  exception when raise_exception then
    if sqlerrm <> 'email_not_confirmed' then raise; end if;
  end;
  checks := checks + 1;

  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply');
    raise exception 'RLS_TEST_FAILED: posted without accepting the scam rules';
  exception when raise_exception then
    if sqlerrm <> 'rules_not_accepted' then raise; end if;
  end;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), now());
    raise exception 'RLS_TEST_FAILED: posted without any contact';
  exception when check_violation then null; end;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'javascript:alert(1)', now());
    raise exception 'RLS_TEST_FAILED: non-http apply link accepted';
  exception when check_violation then null; end;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, salary_min_iqd, salary_max_iqd, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', 900000, 500000, now());
    raise exception 'RLS_TEST_FAILED: salary min above max accepted';
  exception when check_violation then null; end;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, salary_min_iqd, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', 500000, now());
    raise exception 'RLS_TEST_FAILED: half a salary range accepted';
  exception when check_violation then null; end;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, review_status, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', 'published', now());
    raise exception 'RLS_TEST_FAILED: member set review_status on insert';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, owner_id, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', e2, now());
    raise exception 'RLS_TEST_FAILED: member set owner_id on insert';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, source_name, rules_accepted_at)
      values ('Graphic designer needed', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', 'Telegram', now());
    raise exception 'RLS_TEST_FAILED: member set a source on insert';
  exception when insufficient_privilege then null; end;
  checks := checks + 8;

  -------------------------------------------------------------------- a valid post waits for review
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, salary_min_iqd, salary_max_iqd, rules_accepted_at)
    values ('Graphic designer needed', '', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', 500000, 900000, now())
    returning id into j1;
  select ref, review_status::text, owner_id, slug, company_name
    into r1, v, owner1, slug1, cname from public.jobs where id = j1;
  if v <> 'pending_review' then raise exception 'RLS_TEST_FAILED: new job is % (expected pending_review)', v; end if;
  if owner1 <> e then raise exception 'RLS_TEST_FAILED: owner_id not set to the poster'; end if;
  if slug1 !~ '^job-[0-9a-f]{10}$' then raise exception 'RLS_TEST_FAILED: slug not generated (%)', slug1; end if;
  if cname = '' or cname is null then raise exception 'RLS_TEST_FAILED: company_name not defaulted'; end if;
  if (select expires_at from public.jobs where id = j1) is not null then raise exception 'RLS_TEST_FAILED: pending job already has an expiry'; end if;
  if r1 is null then raise exception 'RLS_TEST_FAILED: ref missing'; end if;
  checks := checks + 5;

  -- the owner sees it, another employer does not
  select count(*) into n from public.jobs where id = j1;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: owner cannot see own pending job'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', e2, 'role', 'authenticated')::text, true);
  select count(*) into n from public.jobs where id = j1;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: another employer sees a pending job'; end if;
  update public.jobs set job_title = 'Stolen title here' where id = j1;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: another employer edited the job'; end if;
  checks := checks + 3;
  reset role;

  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  select count(*) into n from public.jobs;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: anon sees a pending job'; end if;
  checks := checks + 1;
  reset role;

  -------------------------------------------------------------------- an employer cannot publish or touch moderation fields
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  begin
    update public.jobs set review_status = 'published' where id = j1;
    raise exception 'RLS_TEST_FAILED: employer published their own job';
  exception when raise_exception then
    if sqlerrm <> 'status_not_allowed' then raise; end if;
  end;
  begin update public.jobs set expires_at = now() + interval '1 year' where id = j1;
    raise exception 'RLS_TEST_FAILED: employer wrote expires_at';
  exception when insufficient_privilege then null; end;
  begin update public.jobs set approved_at = now() where id = j1;
    raise exception 'RLS_TEST_FAILED: employer wrote approved_at';
  exception when insufficient_privilege then null; end;
  begin update public.jobs set owner_id = e2 where id = j1;
    raise exception 'RLS_TEST_FAILED: employer reassigned owner_id';
  exception when insufficient_privilege then null; end;
  begin update public.jobs set featured = true where id = j1;
    raise exception 'RLS_TEST_FAILED: employer set featured';
  exception when insufficient_privilege then null; end;
  begin perform public.moderate('job', r1, 'approve', null, null);
    raise exception 'RLS_TEST_FAILED: employer called moderate()';
  exception when insufficient_privilege then null; end;
  checks := checks + 6;
  reset role;

  -------------------------------------------------------------------- staff approve / reject
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  select count(*) into n from public.jobs where id = j1;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: staff cannot see the review queue'; end if;
  begin perform public.moderate('job', r1, 'reject', '   ', null);
    raise exception 'RLS_TEST_FAILED: rejected without a reason';
  exception when raise_exception then
    if sqlerrm <> 'note_required' then raise; end if;
  end;
  perform public.moderate('job', r1, 'reject', 'Please add a real company name and contact.', null);
  select review_status::text, rejection_reason into v, rsn from public.jobs where id = j1;
  if v <> 'rejected' or rsn <> 'Please add a real company name and contact.' then raise exception 'RLS_TEST_FAILED: reject did not store the reason'; end if;
  begin perform public.moderate('job', r1, 'approve', null, null);
    raise exception 'RLS_TEST_FAILED: approved a rejected job directly';
  exception when raise_exception then
    if sqlerrm <> 'transition_not_allowed' then raise; end if;
  end;
  checks := checks + 4;
  reset role;

  -- the employer sees the reason; the public does not see the job
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  select rejection_reason into rsn from public.jobs where id = j1;
  if rsn is null then raise exception 'RLS_TEST_FAILED: employer cannot read the rejection reason'; end if;
  -- fixing the content resubmits it and clears the reason
  update public.jobs set job_title = 'Senior graphic designer' where id = j1;
  select review_status::text, rejection_reason into v, rsn from public.jobs where id = j1;
  if v <> 'pending_review' or rsn is not null then raise exception 'RLS_TEST_FAILED: edit did not resubmit (% / %)', v, rsn; end if;
  checks := checks + 3;
  reset role;

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  perform public.moderate('job', r1, 'approve', null, null);
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'published' then raise exception 'RLS_TEST_FAILED: approve did not publish'; end if;
  if (select approved_at is null or expires_at <= now() + interval '29 days' or expires_at >= now() + interval '31 days' from public.jobs where id = j1) then
    raise exception 'RLS_TEST_FAILED: approval dates are wrong';
  end if;
  select count(*) into n from public.moderation_actions where target_type = 'job' and target_id = r1 and actor_id = m;
  if n <> 2 then raise exception 'RLS_TEST_FAILED: job moderation not logged (% rows, expected 2)', n; end if;
  checks := checks + 4;
  reset role;

  -------------------------------------------------------------------- public visibility
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  select count(*) into n from public.jobs;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: anon sees % jobs (expected exactly the published one)', n; end if;
  checks := checks + 1;
  reset role;
  update public.jobs set expires_at = now() - interval '1 minute' where id = j1;   -- postgres: simulate expiry
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  select count(*) into n from public.jobs;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: anon sees an expired job'; end if;
  checks := checks + 1;
  reset role;
  update public.jobs set expires_at = now() + interval '30 days' where id = j1;
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  select count(*) into n from public.jobs;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: published job not visible again'; end if;
  reset role;

  -- suspending the Employer's account hides their jobs
  update public.profiles set account_status = 'suspended' where id = e;
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  select count(*) into n from public.jobs;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: a suspended employer''s job is still public'; end if;
  reset role;
  update public.profiles set account_status = 'active' where id = e;
  checks := checks + 2;

  -------------------------------------------------------------------- editing, closing, renewing
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  begin perform public.renew_job(j1);
    raise exception 'RLS_TEST_FAILED: renewed a job that expires in 30 days';
  exception when raise_exception then
    if sqlerrm <> 'renew_too_early' then raise; end if;
  end;
  update public.jobs set review_status = 'archived' where id = j1;      -- close
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'archived' then raise exception 'RLS_TEST_FAILED: employer cannot close a job'; end if;
  begin update public.jobs set review_status = 'published' where id = j1;
    raise exception 'RLS_TEST_FAILED: reopened a closed job without the renew function';
  exception when raise_exception then
    if sqlerrm <> 'status_not_allowed' then raise; end if;
  end;
  perform public.renew_job(j1);                                         -- reopen: content still approved
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'published' then raise exception 'RLS_TEST_FAILED: renew did not reopen an approved job'; end if;
  checks := checks + 4;

  -- editing a published job sends it back for review and clears the approval
  update public.jobs set job_description = repeat('A completely different description now. ', 3) where id = j1;
  select review_status::text, approved_at into v, ts from public.jobs where id = j1;
  if v <> 'pending_review' or ts is not null then raise exception 'RLS_TEST_FAILED: editing a published job did not send it to review (%)', v; end if;
  begin perform public.renew_job(j1);
    raise exception 'RLS_TEST_FAILED: renewed unapproved content';
  exception when raise_exception then
    if sqlerrm <> 'renew_not_allowed' then raise; end if;
  end;
  checks := checks + 2;
  reset role;

  -------------------------------------------------------------------- suspend / restore locks the employer out
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  perform public.moderate('job', r1, 'approve', null, null);
  perform public.moderate('job', r1, 'suspend', 'Reported as a scam', null);
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'suspended' then raise exception 'RLS_TEST_FAILED: suspend failed'; end if;
  reset role;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  begin update public.jobs set job_title = 'Trying to edit while hidden' where id = j1;
    raise exception 'RLS_TEST_FAILED: employer edited a suspended job';
  exception when raise_exception then
    if sqlerrm <> 'status_locked' then raise; end if;
  end;
  begin update public.jobs set review_status = 'archived' where id = j1;
    raise exception 'RLS_TEST_FAILED: employer closed a suspended job';
  exception when raise_exception then
    if sqlerrm <> 'status_locked' then raise; end if;
  end;
  begin perform public.renew_job(j1);
    raise exception 'RLS_TEST_FAILED: employer renewed a suspended job';
  exception when raise_exception then
    if sqlerrm <> 'renew_not_allowed' then raise; end if;
  end;
  checks := checks + 4;
  reset role;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  perform public.moderate('job', r1, 'restore', null, null);
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'published' then raise exception 'RLS_TEST_FAILED: restore failed'; end if;
  checks := checks + 1;
  reset role;

  -------------------------------------------------------------------- daily limit (5 per Employer per day)
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e2, 'role', 'authenticated')::text, true);
  for n in 1..5 loop
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
      values ('Designer number ' || n, 'Acme', 'Part-time', 'duhok', 'design', repeat('We need a designer for a short project. ', 2), 'https://example.com/apply', now());
  end loop;
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
      values ('Designer number six', 'Acme', 'Part-time', 'duhok', 'design', repeat('We need a designer for a short project. ', 2), 'https://example.com/apply', now());
    raise exception 'RLS_TEST_FAILED: daily limit not enforced';
  exception when raise_exception then
    if sqlerrm <> 'rate_limited' then raise; end if;
  end;
  checks := checks + 1;
  reset role;

  -------------------------------------------------------------------- everyone else
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
  select count(*) into n from public.jobs;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: job seeker sees % jobs (expected the 1 published)', n; end if;
  begin perform public.moderate('job', r1, 'suspend', null, null);
    raise exception 'RLS_TEST_FAILED: non-staff moderated a job';
  exception when insufficient_privilege then null; end;
  checks := checks + 2;
  reset role;

  -------------------------------------------------------------------- an Employer whose mode is switched off (added with #19 decision 1)
  -- Rule: no NEW jobs, but they can still close, reopen/renew and edit (re-reviewed) the jobs they already have.
  update public.profiles set is_employer = false where id = e;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
      values ('Another designer wanted', 'Acme', 'Full-time', 'erbil', 'design', repeat('We need another graphic designer. ', 3), 'https://example.com/apply', now());
    raise exception 'RLS_TEST_FAILED: employer with the mode off posted a new job';
  exception when insufficient_privilege then null; end;
  update public.jobs set review_status = 'archived' where id = j1;
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'archived' then raise exception 'RLS_TEST_FAILED: mode-off employer cannot close their job'; end if;
  perform public.renew_job(j1);
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'published' then raise exception 'RLS_TEST_FAILED: mode-off employer cannot reopen their job'; end if;
  update public.jobs set job_title = 'Edited while the mode is off' where id = j1;
  select review_status::text into v from public.jobs where id = j1;
  if v <> 'pending_review' then raise exception 'RLS_TEST_FAILED: mode-off employer edit was not re-reviewed (%)', v; end if;
  checks := checks + 4;
  reset role;

  -------------------------------------------------------------------- no usable name: the database refuses an empty company name
  insert into auth.users (id, email, aud, role, email_confirmed_at) values (e3, e3 || '@test.local', 'authenticated', 'authenticated', now());
  update public.profiles set is_employer = true where id = e3;      -- display_name stays empty
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e3, 'role', 'authenticated')::text, true);
  begin
    insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
      values ('Graphic designer needed', '', 'Full-time', 'erbil', 'design', repeat('We need a graphic designer. ', 3), 'https://example.com/apply', now());
    raise exception 'RLS_TEST_FAILED: a job with no company name and no display name was accepted';
  exception when check_violation then null; end;
  checks := checks + 1;
  reset role;

  raise exception 'RLS_TESTS_PASSED (% checks)', checks;
end
$tests$;
