-- Rollback for 20261212200000_jobs_sourced. Removes the function only. Sourced Jobs already posted stay in
-- public.jobs (with their source columns); delete them separately if you want them gone:
--   delete from public.jobs where source_name is not null;
drop function if exists public.post_sourced_job(text, text, text, text, text, text, text, text, bigint, bigint, text, text);
