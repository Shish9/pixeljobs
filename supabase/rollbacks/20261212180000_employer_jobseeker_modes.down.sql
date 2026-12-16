-- Undo for 20261212180000_employer_jobseeker_modes.sql.
-- DESTRUCTIVE: drops the two columns and the data in them. Needs explicit owner approval and a backup first.
revoke update (is_employer, is_job_seeker) on table public.profiles from authenticated;

create or replace function private.profiles_before_update()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.onboarded_at is null and (new.is_freelancer or new.is_client) then
    new.onboarded_at := now();
  end if;
  return new;
end;
$$;

alter table public.profiles drop column is_employer, drop column is_job_seeker;
