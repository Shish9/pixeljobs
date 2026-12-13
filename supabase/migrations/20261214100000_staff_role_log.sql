-- #24: every grant and revoke of a staff role is written to the moderation log.
--
-- Who may grant or revoke is unchanged and already enforced by the user_roles policies: only admins, a grant must
-- name the admin who made it, and nobody can revoke their own role. This adds the missing record, in a trigger, so a
-- change is logged however it is made (the admin screen, the API, or SQL). A change with no signed-in user (the SQL
-- editor, or an account being deleted) is logged with no actor, which the log shows as "System".
--
-- Log rows: action 'role_grant' or 'role_revoke', target_type 'user', target_id the person affected, note the role.
-- Refused attempts change nothing, so they log nothing.

create function private.log_staff_role_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := (select auth.uid());
begin
  if tg_op = 'INSERT' then
    insert into public.moderation_actions (actor_id, action, target_type, target_id, note)
    values (actor, 'role_grant', 'user', new.user_id, new.role::text);
    return new;
  end if;
  insert into public.moderation_actions (actor_id, action, target_type, target_id, note)
  values (actor, 'role_revoke', 'user', old.user_id, old.role::text);
  return old;
end;
$$;
revoke all on function private.log_staff_role_change() from public, anon, authenticated;

create trigger user_roles_log_change
  after insert or delete on public.user_roles
  for each row execute function private.log_staff_role_change();
