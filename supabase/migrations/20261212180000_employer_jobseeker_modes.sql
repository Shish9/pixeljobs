-- Issue #17: Employer and Job seeker modes, alongside Freelancer and Client.
-- Additive only: two boolean columns (default false), a wider column grant, and an onboarding trigger that
-- counts any of the four modes. No existing data is changed.

alter table public.profiles
  add column is_employer boolean not null default false,
  add column is_job_seeker boolean not null default false;

-- Same pattern as is_freelancer / is_client: a Member may change their own mode flags (RLS limits the row to
-- their own profile; this grant limits the columns). Nothing is granted to anon.
grant update (is_employer, is_job_seeker) on table public.profiles to authenticated;

-- Any mode now counts as onboarded.
create or replace function private.profiles_before_update()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.onboarded_at is null
     and (new.is_freelancer or new.is_client or new.is_employer or new.is_job_seeker) then
    new.onboarded_at := now();
  end if;
  return new;
end;
$$;
