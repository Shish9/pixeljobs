-- RLS / trigger tests for the Employer and Job seeker modes (issue #17). Same contract as the other files:
-- one DO block that always ends with an exception, so everything rolls back.
-- Expected: ERROR: RLS_TESTS_PASSED (<n> checks)
do $tests$
declare
  e uuid := gen_random_uuid();  -- will become an Employer
  s uuid := gen_random_uuid();  -- will become a Job seeker
  o uuid := gen_random_uuid();  -- bystander Member
  n int; checks int := 0; denied boolean;
begin
  insert into auth.users (id, email, aud, role, email_confirmed_at) values
    (e, e || '@test.local', 'authenticated', 'authenticated', now()),
    (s, s || '@test.local', 'authenticated', 'authenticated', now()),
    (o, o || '@test.local', 'authenticated', 'authenticated', now());

  -- new Members start with every mode off
  select count(*) into n from public.profiles
    where id in (e, s, o) and is_employer = false and is_job_seeker = false;
  if n <> 3 then raise exception 'RLS_TEST_FAILED: new profiles do not default both new modes to false'; end if;
  checks := checks + 1;

  set local role authenticated;

  -- Employer mode alone completes onboarding
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  update public.profiles set is_employer = true where id = e;
  if (select onboarded_at from public.profiles where id = e) is null then
    raise exception 'RLS_TEST_FAILED: Employer mode did not complete onboarding';
  end if;
  checks := checks + 1;

  -- Job seeker mode alone completes onboarding
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
  update public.profiles set is_job_seeker = true where id = s;
  if (select onboarded_at from public.profiles where id = s) is null then
    raise exception 'RLS_TEST_FAILED: Job seeker mode did not complete onboarding';
  end if;
  checks := checks + 1;

  -- all four modes can be on together, and switched off again
  update public.profiles set is_freelancer = true, is_client = true, is_employer = true where id = s;
  select count(*) into n from public.profiles
    where id = s and is_freelancer and is_client and is_employer and is_job_seeker;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: a Member cannot hold all four modes at once'; end if;
  update public.profiles set is_employer = false, is_job_seeker = false where id = s;
  select count(*) into n from public.profiles where id = s and not is_employer and not is_job_seeker;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: modes cannot be switched off'; end if;
  checks := checks + 2;

  -- existing behaviour: Freelancer/Client toggling still works and still completes onboarding
  perform set_config('request.jwt.claims', json_build_object('sub', o, 'role', 'authenticated')::text, true);
  update public.profiles set is_client = true where id = o;
  if (select onboarded_at from public.profiles where id = o) is null then
    raise exception 'RLS_TEST_FAILED: Client mode no longer completes onboarding';
  end if;
  checks := checks + 1;

  -- a Member cannot change another Member's modes (RLS makes the row invisible to the update)
  perform set_config('request.jwt.claims', json_build_object('sub', o, 'role', 'authenticated')::text, true);
  update public.profiles set is_job_seeker = true where id = e;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: updated another Member''s Job seeker mode'; end if;
  checks := checks + 1;
  reset role;
  if (select is_job_seeker from public.profiles where id = e) then
    raise exception 'RLS_TEST_FAILED: another Member''s mode was changed';
  end if;
  checks := checks + 1;

  -- anon cannot write modes
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  denied := false;
  begin update public.profiles set is_employer = true where id = o; exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'RLS_TEST_FAILED: anon can write is_employer'; end if;
  checks := checks + 1;
  reset role;

  raise exception 'RLS_TESTS_PASSED (% checks)', checks;
end
$tests$;
