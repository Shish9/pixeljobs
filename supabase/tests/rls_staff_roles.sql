-- RLS / privilege tests for granting and revoking the moderator role (#24).
--
-- Run with any SQL client connected as `postgres` (Supabase SQL editor, psql, or the MCP execute_sql tool).
-- One transaction-scoped DO block that always ends by raising an exception, so every test row is rolled back.
-- Expected final output:  ERROR: RLS_TESTS_PASSED (<n> checks)
-- Any failure aborts early with:  ERROR: RLS_TEST_FAILED: <description>
do $tests$
declare
  adm uuid := gen_random_uuid();  -- admin
  adm2 uuid := gen_random_uuid(); -- a second admin
  mod uuid := gen_random_uuid();  -- moderator
  usr uuid := gen_random_uuid();  -- ordinary Member
  usr2 uuid := gen_random_uuid(); -- another ordinary Member
  n int;
  checks int := 0;
  denied boolean;
  r record;
begin
  insert into auth.users (id, email, aud, role, raw_user_meta_data)
  values
    (adm, adm || '@test.local', 'authenticated', 'authenticated', '{}'),
    (adm2, adm2 || '@test.local', 'authenticated', 'authenticated', '{}'),
    (mod, mod || '@test.local', 'authenticated', 'authenticated', '{}'),
    (usr, usr || '@test.local', 'authenticated', 'authenticated', '{}'),
    (usr2, usr2 || '@test.local', 'authenticated', 'authenticated', '{}');
  insert into public.user_roles (user_id, role) values (adm, 'admin'), (adm2, 'admin'), (mod, 'moderator');
  -- setup rows made as postgres are logged too; start the count from a clean log
  delete from public.moderation_actions where target_type = 'user' and action in ('role_grant', 'role_revoke');

  ---------------------------------------------------------------------------
  -- A moderator cannot grant, revoke or even see other people's roles
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', mod, 'role', 'authenticated')::text, true);

  denied := false;
  begin insert into public.user_roles (user_id, role, granted_by) values (usr, 'moderator', mod);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'RLS_TEST_FAILED: moderator can grant the moderator role'; end if;

  denied := false;
  begin insert into public.user_roles (user_id, role, granted_by) values (mod, 'admin', mod);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'RLS_TEST_FAILED: moderator can make themselves admin'; end if;

  delete from public.user_roles where user_id = adm2;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: moderator can revoke an admin'; end if;

  select count(*) into n from public.user_roles;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: moderator sees % role rows (expected only their own)', n; end if;
  checks := checks + 4;
  reset role;

  ---------------------------------------------------------------------------
  -- An ordinary Member cannot grant or revoke either
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', usr, 'role', 'authenticated')::text, true);
  denied := false;
  begin insert into public.user_roles (user_id, role, granted_by) values (usr, 'moderator', usr);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'RLS_TEST_FAILED: Member can self-grant moderator'; end if;
  delete from public.user_roles where user_id = mod;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: Member can revoke a moderator'; end if;
  checks := checks + 2;
  reset role;

  select count(*) into n from public.moderation_actions where action in ('role_grant', 'role_revoke');
  if n <> 0 then raise exception 'RLS_TEST_FAILED: refused attempts were logged as % changes', n; end if;
  checks := checks + 1;

  ---------------------------------------------------------------------------
  -- An admin grants and revokes the moderator role; each change is logged with who, whom and which role
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);

  insert into public.user_roles (user_id, role, granted_by) values (usr, 'moderator', adm);
  reset role;
  select * into r from public.moderation_actions where action = 'role_grant' and target_id = usr;
  if not found then raise exception 'RLS_TEST_FAILED: grant was not logged'; end if;
  if r.actor_id is distinct from adm or r.target_type <> 'user' or r.note <> 'moderator' then
    raise exception 'RLS_TEST_FAILED: grant log has wrong actor/target/role (%, %, %)', r.actor_id, r.target_type, r.note;
  end if;
  checks := checks + 2;

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  delete from public.user_roles where user_id = usr and role = 'moderator';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'RLS_TEST_FAILED: admin cannot revoke the moderator role'; end if;
  reset role;
  select * into r from public.moderation_actions where action = 'role_revoke' and target_id = usr;
  if not found then raise exception 'RLS_TEST_FAILED: revoke was not logged'; end if;
  if r.actor_id is distinct from adm or r.note <> 'moderator' then
    raise exception 'RLS_TEST_FAILED: revoke log has wrong actor or role';
  end if;
  checks := checks + 2;

  ---------------------------------------------------------------------------
  -- An admin cannot remove their own admin role, and the attempt changes nothing and logs nothing
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  delete from public.user_roles where user_id = adm and role = 'admin';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: admin removed their own admin role'; end if;
  reset role;
  if not exists (select 1 from public.user_roles where user_id = adm and role = 'admin') then
    raise exception 'RLS_TEST_FAILED: admin role vanished';
  end if;
  select count(*) into n from public.moderation_actions where action = 'role_revoke' and target_id = adm;
  if n <> 0 then raise exception 'RLS_TEST_FAILED: refused self-revoke was logged'; end if;
  checks := checks + 3;

  ---------------------------------------------------------------------------
  -- A grant can't claim someone else granted it (existing rule), and the log can't be edited by an admin
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  denied := false;
  begin insert into public.user_roles (user_id, role, granted_by) values (usr2, 'moderator', adm2);
  exception when others then denied := true; end;
  if not denied then raise exception 'RLS_TEST_FAILED: admin granted a role in another admin''s name'; end if;

  denied := false;
  begin delete from public.moderation_actions where action = 'role_grant';
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'RLS_TEST_FAILED: admin can delete log rows'; end if;
  checks := checks + 2;
  reset role;

  -- (the claim set above outlives `reset role`; clear it so these run like the SQL editor, with nobody signed in)
  perform set_config('request.jwt.claims', '', true);

  -- a change made outside the app (no signed-in user, e.g. the SQL editor) is logged with no actor
  delete from public.moderation_actions where action in ('role_grant', 'role_revoke');
  insert into public.user_roles (user_id, role) values (usr2, 'moderator');
  select * into r from public.moderation_actions where action = 'role_grant' and target_id = usr2;
  if not found or r.actor_id is not null then raise exception 'RLS_TEST_FAILED: change outside the app not logged as system'; end if;
  checks := checks + 1;

  -- deleting a staff user's account works, and logs the loss of their role with no actor (nobody was signed in as them)
  delete from public.moderation_actions where action in ('role_grant', 'role_revoke');
  delete from auth.users where id = adm2;
  select * into r from public.moderation_actions where action = 'role_revoke' and target_id = adm2;
  if not found then raise exception 'RLS_TEST_FAILED: deleting a staff account did not log a role_revoke'; end if;
  if r.actor_id is not null or r.note <> 'admin' then
    raise exception 'RLS_TEST_FAILED: account-deletion revoke has an actor or the wrong role (%, %)', r.actor_id, r.note;
  end if;
  if exists (select 1 from public.user_roles where user_id = adm2) then
    raise exception 'RLS_TEST_FAILED: deleted account kept a role';
  end if;
  checks := checks + 3;

  -- test cleanup: log rows about the removed accounts can be deleted afterwards, leaving none behind
  delete from auth.users where id in (mod, usr2);
  delete from public.moderation_actions where target_type = 'user' and target_id in (adm, adm2, mod, usr, usr2);
  select count(*) into n from public.moderation_actions where target_type = 'user' and target_id in (adm, adm2, mod, usr, usr2);
  if n <> 0 then raise exception 'RLS_TEST_FAILED: % role log rows remain after cleanup', n; end if;
  checks := checks + 1;

  raise exception 'RLS_TESTS_PASSED (% checks)', checks;
end
$tests$;
