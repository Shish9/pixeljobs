-- Rollback for 20261213100000_saved_jobs. DESTRUCTIVE: deletes every saved Job (the old constraint cannot hold them).
delete from public.saved_items where item_type = 'job';
drop policy "Users manage their saved items" on public.saved_items;
create policy "Users manage their saved items" on public.saved_items for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter table public.saved_items drop constraint saved_items_item_type_check;
alter table public.saved_items add constraint saved_items_item_type_check
  check (item_type in ('service', 'freelancer', 'project'));
