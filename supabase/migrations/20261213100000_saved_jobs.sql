-- #22: Job seekers can save Jobs into their private saved items.
-- 1. saved_items.item_type also accepts 'job' (item_id is the Job's uuid `ref`).
-- 2. Saving a Job is checked in the database, not only in the UI: the Member must have Job seeker mode on and an
--    active account, and the Job must be one they can read (live, or their own). A Job that is waiting for review,
--    hidden, expired or not a Job at all cannot be saved.
--    Reading and deleting saved rows stay as before (private to the Member). Other item types are unchanged.

alter table public.saved_items drop constraint saved_items_item_type_check;
alter table public.saved_items add constraint saved_items_item_type_check
  check (item_type in ('service', 'freelancer', 'project', 'job'));

drop policy "Users manage their saved items" on public.saved_items;
create policy "Users manage their saved items" on public.saved_items for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      item_type <> 'job'
      or (
        exists (select 1 from public.profiles p
                 where p.id = (select auth.uid()) and p.is_job_seeker and p.account_status = 'active')
        and exists (select 1 from public.jobs j where j.ref = saved_items.item_id)   -- runs under the Member's RLS on jobs
      )
    )
  );
