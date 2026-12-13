-- RLS tests for #22 (Job seekers save Jobs). Same contract as the other files: one DO block that always ends with
-- an exception so everything rolls back. Expected: ERROR: RLS_TESTS_PASSED (<n> checks)
do $tests$
declare
  e  uuid := gen_random_uuid();   -- Employer who owns the Jobs
  js uuid := gen_random_uuid();   -- Job seeker (mode on)
  js2 uuid := gen_random_uuid();  -- another Job seeker
  nm uuid := gen_random_uuid();   -- plain Member (Job seeker mode off)
  j_live bigint; j_pend bigint; r_live uuid; r_pend uuid; r_live2 uuid; j_live2 bigint;
  n int; checks int := 0;
begin
  insert into auth.users (id, email, aud, role, email_confirmed_at) values
    (e,   e   || '@test.local', 'authenticated', 'authenticated', now()),
    (js,  js  || '@test.local', 'authenticated', 'authenticated', now()),
    (js2, js2 || '@test.local', 'authenticated', 'authenticated', now()),
    (nm,  nm  || '@test.local', 'authenticated', 'authenticated', now());
  update public.profiles set is_employer = true where id = e;
  update public.profiles set is_job_seeker = true where id in (js, js2);
  update public.profiles set is_client = true where id = nm;

  -- the Employer posts three Jobs; two are made live the way staff approval does it
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Accountant wanted', 'Test Office', 'Full-time', 'erbil', 'business', repeat('Keep the books and prepare monthly reports. ', 3), 'https://example.com/a', now())
    returning id, ref into j_live, r_live;
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Sales assistant', 'Test Office', 'Part-time', 'duhok', 'business', repeat('Help customers in the shop every afternoon. ', 3), 'https://example.com/b', now())
    returning id, ref into j_live2, r_live2;
  insert into public.jobs (job_title, company_name, job_type, city, category, job_description, apply_url, rules_accepted_at)
    values ('Still waiting', 'Test Office', 'Full-time', 'erbil', 'business', repeat('This one is never approved in the test. ', 3), 'https://example.com/c', now())
    returning id, ref into j_pend, r_pend;
  reset role;
  perform set_config('pixeljobs.system_update', 'on', true);
  update public.jobs set review_status = 'published', approved_at = now(), expires_at = now() + interval '30 days' where id in (j_live, j_live2);
  perform set_config('pixeljobs.system_update', 'off', true);

  -------------------------------------------------------------------- a Job seeker saves a live Job
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', js, 'role', 'authenticated')::text, true);
  insert into public.saved_items (item_type, item_id) values ('job', r_live);
  select count(*) into n from public.saved_items where item_type = 'job';
  if n <> 1 then raise exception 'RLS_TEST_FAILED: saved Job not stored (%)', n; end if;
  begin
    insert into public.saved_items (item_type, item_id) values ('job', r_live);
    raise exception 'RLS_TEST_FAILED: saved the same Job twice';
  exception when unique_violation then null; end;
  begin
    insert into public.saved_items (item_type, item_id) values ('vacancy', r_live);
    raise exception 'RLS_TEST_FAILED: saved an unknown item type';
  exception when check_violation then null; end;
  checks := checks + 3;

  -- not a Job that is waiting for review, and not an id that is no Job at all
  begin
    insert into public.saved_items (item_type, item_id) values ('job', r_pend);
    raise exception 'RLS_TEST_FAILED: saved a Job that is not public';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.saved_items (item_type, item_id) values ('job', gen_random_uuid());
    raise exception 'RLS_TEST_FAILED: saved an id that is no Job';
  exception when insufficient_privilege then null; end;
  -- and never on behalf of someone else
  begin
    insert into public.saved_items (user_id, item_type, item_id) values (js2, 'job', r_live2);
    raise exception 'RLS_TEST_FAILED: saved a Job for another Member';
  exception when insufficient_privilege then null; end;
  checks := checks + 3;
  reset role;

  -------------------------------------------------------------------- Job seeker mode is required to save a Job
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', nm, 'role', 'authenticated')::text, true);
  begin
    insert into public.saved_items (item_type, item_id) values ('job', r_live);
    raise exception 'RLS_TEST_FAILED: a Member without Job seeker mode saved a Job';
  exception when insufficient_privilege then null; end;
  -- the other kinds of saved item are unchanged: anyone signed in can still save a freelancer
  insert into public.saved_items (item_type, item_id) values ('freelancer', js);
  select count(*) into n from public.saved_items;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: saving a freelancer broke (%)', n; end if;
  checks := checks + 2;
  reset role;

  -------------------------------------------------------------------- privacy
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', js2, 'role', 'authenticated')::text, true);
  select count(*) into n from public.saved_items;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: another Member sees % saved items', n; end if;
  delete from public.saved_items where item_type = 'job';
  reset role;
  if (select count(*) from public.saved_items where user_id = js and item_type = 'job') <> 1 then
    raise exception 'RLS_TEST_FAILED: another Member deleted a saved Job';
  end if;
  checks := checks + 2;

  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin perform 1 from public.saved_items; raise exception 'RLS_TEST_FAILED: anon read saved items';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  reset role;

  -------------------------------------------------------------------- a saved Job that staff hide stops being readable, and the row can still be removed
  perform set_config('pixeljobs.system_update', 'on', true);
  update public.jobs set review_status = 'suspended' where id = j_live;
  perform set_config('pixeljobs.system_update', 'off', true);
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', js, 'role', 'authenticated')::text, true);
  select count(*) into n from public.jobs where ref = r_live;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: a hidden Job is still readable through the saved list'; end if;
  select count(*) into n from public.saved_items where item_type = 'job' and item_id = r_live;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: the saved row vanished when the Job was hidden'; end if;
  delete from public.saved_items where item_type = 'job' and item_id = r_live;
  select count(*) into n from public.saved_items where item_type = 'job';
  if n <> 0 then raise exception 'RLS_TEST_FAILED: could not unsave'; end if;
  checks := checks + 3;
  reset role;

  -------------------------------------------------------------------- turning the mode off keeps old rows removable but blocks new saves
  insert into public.saved_items (user_id, item_type, item_id) values (js, 'job', r_live2);
  update public.profiles set is_job_seeker = false where id = js;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', js, 'role', 'authenticated')::text, true);
  select count(*) into n from public.saved_items where item_type = 'job';
  if n <> 1 then raise exception 'RLS_TEST_FAILED: saved Job lost when the mode went off'; end if;
  delete from public.saved_items where item_type = 'job';
  select count(*) into n from public.saved_items where item_type = 'job';
  if n <> 0 then raise exception 'RLS_TEST_FAILED: could not unsave after the mode went off'; end if;
  begin
    insert into public.saved_items (item_type, item_id) values ('job', r_live2);
    raise exception 'RLS_TEST_FAILED: saved a Job with the mode off';
  exception when insufficient_privilege then null; end;
  checks := checks + 3;
  reset role;

  raise exception 'RLS_TESTS_PASSED (% checks)', checks;
end
$tests$;
