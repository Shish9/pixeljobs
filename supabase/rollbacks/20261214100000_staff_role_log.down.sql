-- Removes the role-change logging trigger. Existing log rows are kept.
drop trigger if exists user_roles_log_change on public.user_roles;
drop function if exists private.log_staff_role_change();
