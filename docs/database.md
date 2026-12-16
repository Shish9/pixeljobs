# Database & migrations

Supabase project: `qguhqutloktoxbkgjhty` (eu-west-1). Migrations in `supabase/migrations` are named with the version
under which they were applied, so `supabase db push` / `supabase migration list` line up with the remote history.

| Migration | Purpose |
| --- | --- |
| `20261107141849_harden_legacy_jobs` | Removes the two `jobs` policies that let **anyone** insert/update jobs; revokes API write privileges; pins `search_path`; blocks RPC access to `rls_auto_enable()`. No data changed. |
| `20261107141935_foundation_accounts` | Enums, `private` schema helpers, `currencies` (IQD default, USD), `profiles`, `account_settings`, `user_roles`, triggers, RLS + column grants. |
| `20261107141942_storage_avatars` | Public `avatars` bucket (2 MB, jpeg/png/webp) with owner-folder write policies, no listing. |
| `20261107142252_policy_consolidation` | Merges SELECT policies (linter 0006), indexes `profiles.preferred_currency`, hides GraphQL from API roles. |
| `20261107212122_marketplace_core` | Profile details (skills, languages, availability, rate, website) + `profile_entries`; `portfolio_items`; `services` + `service_packages`; `service_requests`; `projects`; `proposals`; `saved_items`; public `media` bucket. Status-transition triggers, daily anti-spam limits, email-confirmation gates, full RLS. |
| `20261107205730_digit_style_and_quick_onboarding` | Adds `account_settings.digit_style` (`native` ١٢٣ / `latin` 123). Onboarding now completes once a marketplace mode is chosen; the username is optional and set later in Settings. |

Rollbacks live in `supabase/rollbacks/` (`*.down.sql`). `foundation_accounts.down.sql` destroys account data — only
with explicit approval.

## Model (Phase 5)

- `profiles` — 1:1 with `auth.users`, created by the `on_auth_user_created` trigger. Public fields only; email stays in
  `auth.users`. `is_freelancer` / `is_client` / `is_employer` / `is_job_seeker` are *modes* (a Member can hold any combination). `onboarded_at` is set by
  trigger as soon as a mode is chosen; `username` is optional until the user sets it in Settings. `account_status` (active/suspended/deactivated) is staff-controlled.
- `account_settings` — private per-user preferences (`marketing_emails`, `digit_style`).
- `user_roles` — staff roles only (`admin`, `moderator`).
- `currencies` — amounts elsewhere will be **integers in minor units + ISO code** (IQD has 0 minor units).
- `content_status` enum (draft → pending_review → published / rejected / suspended / archived) is created now for the
  listings added in Phase 6.
- `jobs` — legacy table (16 rows from an April 2026 Telegram import, all expired). Read-only in the app.

## Marketplace model (Phase 6)

| Table | Who can read | Who can write | Notes |
| --- | --- | --- | --- |
| `profile_entries` | wherever the profile is visible | owner | experience / education / certification |
| `portfolio_items` | published items of visible profiles; owner; staff | owner | `content_status`; staff-only statuses blocked by trigger |
| `services` | published services of visible profiles; owner; staff | freelancers (insert), owner | publishing needs ≥1 package, a 50-char description and a confirmed email; max 10 new/day |
| `service_packages` | with their service | service owner | tiers `basic`/`standard`/`premium`; prices in minor units + currency |
| `service_requests` | the two parties; staff | clients insert `service_id, tier, message` only; parties update `status` | price/delivery snapshotted from the package by trigger; transitions: freelancer pending→accepted/declined, accepted→completed; client pending/accepted→cancelled; max 20/day |
| `projects` | listed (open…completed, not suspended, active client, public or members-only); owner; staff | clients | lifecycle trigger (draft→open→in_review⇄open→closed/cancelled; assigned only via an accepted proposal; assigned→in_progress→completed); confirmed email to open; max 10/day |
| `proposals` | the freelancer and the project's client; staff | freelancers insert; parties update `status` | one per freelancer per project; only own published portfolio items may be attached; accepting assigns the project; max 30/day |
| `user_roles` | self, admins (all) | admins (`granted_by` = themselves) | admins, never their own role; every insert/delete is logged to `moderation_actions` by trigger `user_roles_log_change` (`20261214100000_staff_role_log`) |
| `saved_items` | owner | owner | services, projects, freelancers, Jobs (saving a Job needs Job seeker mode and a Job the Member can read; enforced by the policy, `20261213100000_saved_jobs`) |

Trigger errors surface as short codes (`email_not_confirmed`, `service_needs_package`, `rate_limited`,
`transition_not_allowed`, …) and are mapped to translated messages in `src/lib/db-errors.ts`.

## Regenerating types

```bash
npx supabase gen types typescript --project-id qguhqutloktoxbkgjhty > src/lib/database.types.ts
```

## Phase 7 tables (migrations `20261107215949_trust_and_safety`, `20261107220207_trust_and_safety_clock`)

`conversations` (one per request or proposal, created by triggers), `messages` (insert `conversation_id, body` only), `conversation_reads`, `reviews` (+ views `review_stats`, `service_review_stats`), `reports` (with snapshot), `moderation_actions`, `private.hidden_message_bodies`. RPCs: `mark_conversation_read`, `unread_conversation_count`, `moderate`. Undo script: `supabase/rollbacks/20261107215949_trust_and_safety.down.sql` (destructive; backup first). Tests: `supabase/tests/rls_trust.sql`.

## Jobs by Employers (migration `20261212190000_jobs_employer_lifecycle`)

`public.jobs` now holds member-posted Jobs next to the 16 legacy imported rows.

- Legacy rows have `review_status IS NULL`. The old public policy is gone, so legacy rows are hidden from everyone but staff and are read-only. (Before this migration all 16 expired imports were readable through the API.)
- New columns: `ref` (uuid, used by the moderation log because `jobs.id` is a bigint), `owner_id`, `review_status` (the `content_status` enum), `city`, `category`, `salary_min_iqd`, `salary_max_iqd`, `contact_phone`, `rejection_reason`, `approved_at`, `rules_accepted_at`, `source_name`, `source_url`.
- Lifecycle: insert -> `pending_review`; staff approve -> `published` for 30 days; reject -> `rejected` with a reason; an Employer edit of a published, rejected or closed Job -> `pending_review`; Employer close -> `archived`; `renew_job(id)` reopens or renews approved content (only when 7 days or fewer are left, or closed/expired).
- Public visibility is `review_status = 'published' AND expires_at > now()`, enforced by the select policy, not only by the app queries.
- Column grants: Employers can write only the content columns (title, company, type, city, category, description, salary, apply link, phone) and `review_status` (the trigger allows only `archived`). `ref`, `owner_id`, `slug`, `approved_at`, `expires_at`, `rejection_reason` and `featured` are never writable by members.
- Tests: `supabase/tests/rls_jobs.sql` (62 checks). Rollback: `supabase/rollbacks/20261212190000_jobs_employer_lifecycle.down.sql` (destructive, needs a backup).

## Sourced Jobs (migrations `20261212200000_jobs_sourced`, `20261212201000_sourced_jobs_hideable`)

- `public.post_sourced_job(...)` (security definer) lets staff post a Job found elsewhere. It needs staff, an active account and a confirmed email; requires `source_name` (2+ characters) and an http(s) `source_url`; caps each staff member at 50 a day; publishes at once for 30 days with the poster as `owner_id`; logs `post_sourced` in `moderation_actions`.
- Members still cannot write `source_name` or `source_url` (no column grant). The public reads them to show "Posted by PixelJobs, source: X".
- `moderate()`: for a Job with `source_name` set, an admin skips the `own_content` and `target_protected` checks, so any admin can suspend or restore any sourced Job. Moderators keep every limit; all other targets are unchanged.
- Tests: `supabase/tests/rls_jobs_sourced.sql` (25 checks). Rollbacks: `supabase/rollbacks/20261212200000_jobs_sourced.down.sql`, `supabase/rollbacks/20261212201000_sourced_jobs_hideable.down.sql`.

## Reporting Jobs (migration `20261212210000_report_jobs`)

- `reports.target_type` now allows `job`; `target_id` is the Job's `ref`. A Member can report only a live Job (published, not expired, owner active) that isn't theirs; the report stores a snapshot (title, company, first 1,500 characters of the description).
- `private.reports_auto_hide_job()` runs after each Job report. When 3 **different** Members have open or reviewing reports on a published Job, it sets `review_status = 'suspended'` and writes a system row to `moderation_actions` (`actor_id` null, `action = 'auto_hide'`, `report_id` = the third report). One Member can report a Job only once (unique key), so 3 reports from one Member can't hide it.
- `moderate('job', ref, 'suspend', …)` also works on an already-suspended Job ("Keep hidden" in the queue) and closes its reports. `moderate('job', ref, 'restore', …)` closes the Job's open and reviewing reports too (status `actioned`), so a restored Job needs 3 new reporters to be hidden again. Both are logged.
- Rollback: `supabase/rollbacks/20261212210000_report_jobs.down.sql` (deletes Job reports).
