# Testing

| Layer | Command | Covers |
| --- | --- | --- |
| Types | `npx next typegen && npm run typecheck` | strict TS, typed routes, dictionary completeness |
| Lint | `npm run lint` | Next + TS rules |
| Unit | `npm test` | Arabic-Indic digit and Arabic-comma input parsing, package/project/proposal schemas, status rules mirroring DB triggers, browse-filter whitelisting, DB error mapping, locale matching, path localization, IQD/number/date formatting incl. Western-digit preference, every non-English key exists in English + English fallback and awaiting-translation report, zod schemas (quick onboarding, optional username), open-redirect guard, image magic-byte sniffing, HTML→text sanitizer, profile completion |
| E2E | `npm run test:e2e` | all 4 locales render with correct `lang`/`dir`, locale redirect, language switcher, protected-route redirects, bad auth-callback handling, city picker (keyboard, filter, empty state, Escape), search submit + invalid city fallback, mobile tab bar, localized server-side validation, wrong-password error from real Supabase, no horizontal overflow in all 4 languages (desktop + Pixel 7), **axe WCAG 2.1 AA** on 11 pages, policy pages in all 4 languages |
| E2E (signed in) | `E2E_EMAIL=… E2E_PASSWORD=… npm run test:e2e -- tests/e2e/account.spec.ts --project=desktop` | sign-in → quick onboarding (mode + city) → dashboard next steps + mode tabs → username/profile save → avatar upload → spoofed-file rejection → Western digits on a Kurdish page → privacy → guest-page bounce → admin 404 (or admin view with `E2E_EXPECT_ADMIN=1`) → sign-out |
| E2E (marketplace) | `E2E_FREELANCER_EMAIL=… E2E_CLIENT_EMAIL=… E2E_PASSWORD=… E2E_FREELANCER_USERNAME=… npm run test:e2e -- tests/e2e/marketplace.spec.ts --project=desktop` | two people, one run: publish refused without a package (values kept), service with Arabic-Indic price, portfolio, profile details, client search → save → request, project with budget validation (values kept), freelancer accepts request and proposes with portfolio, client shortlists and accepts → project Assigned, saved list, public profile |
| E2E (trust & safety) | `E2E_FREELANCER_EMAIL=… E2E_CLIENT_EMAIL=… E2E_MODERATOR_EMAIL=… E2E_PASSWORD=… E2E_FREELANCER_USERNAME=… npm run test:e2e -- tests/e2e/trust.spec.ts --project=desktop` | three people: request opens a conversation, unread badge, reply, completion, blind two-sided reviews (hidden until both written), public rating, report a message, moderator sees only the reported copy (conversation itself is 404), hides it, action log, client sees it removed, non-staff 404 on admin |
| RLS (trust) | paste `supabase/tests/rls_trust.sql` into the SQL editor | 56 checks: auto-created conversations, participant-only messages, no sender spoofing/editing, proposal first-message rule, unread counts, closed threads, staff cannot browse messages, review gating + blindness + stats, report snapshots/duplicates/self-report, moderate() permissions (moderators cannot act on admins or themselves), hide/restore message, owner cannot re-publish a suspended listing |
| RLS (marketplace) | paste `supabase/tests/rls_marketplace.sql` into the SQL editor | 34 checks: publishing gates, staff-only statuses, unconfirmed-email block, anon visibility, party-only requests/proposals, snapshot pricing, own-service/own-project blocks, portfolio ownership, duplicate proposals, accept → assigned, illegal transitions, daily limit, media folder isolation |
| RLS | paste `supabase/tests/rls_foundation.sql` into the SQL editor | 38 checks as anon, client, private user, new user, moderator, admin. Always ends with `RLS_TESTS_PASSED (38 checks)` and rolls everything back. |

Layout specs (`home-layout`, `jobs-layout`, `services-layout`, `shell`, `theme`) need no accounts: they render the real components with fixture rows, or check the public pages, in English, Arabic and Sorani, light and dark, at 390 and 1280 (overflow, axe, tap targets). See `docs/design.md`.

Sandboxes without Playwright's pinned browser: `PW_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

## Signed-in tests: the separate test project

**Signed-in tests never run against the live project.** They create accounts, Jobs and Services, and a Job that staff approve is public on the live site. Everything signed-in runs against `pixeljobs-test`, a second free Supabase project in the same organization (project ref `gpvmlucqzdnbezazqswt`). The live project's ref is `qguhqutloktoxbkgjhty`.

**Setup (once per machine).**

1. Create `.env.test.local` in the repository root. It is git-ignored (`.env*`) and must never be committed, printed or added to GitHub. It holds: `NEXT_PUBLIC_SUPABASE_URL` and `E2E_SUPABASE_URL` (both the test project's URL, identical), `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the test project's publishable key), `NEXT_PUBLIC_SITE_URL=http://localhost:3100`, `E2E_PASSWORD`, the `E2E_*_EMAIL` addresses (use `@example.test`, which can never receive mail), `E2E_FREELANCER_USERNAME=e2e.freelancer`, and optionally `PW_CHROMIUM_PATH`. Never use the service-role or secret key.
2. The test project's schema is `supabase/test-baseline/00_legacy_jobs_baseline.sql` (a structure-only stand-in for the legacy `jobs` table that the live project has) followed by every file in `supabase/migrations` in order. The baseline is not in `supabase/migrations`, so it never runs on the live project.
3. Create the test accounts in the test project (confirmed, `@example.test`): fresh (not onboarded), employer, moderator, admin, member (`e2e.member`), freelancer, client; give the moderator and admin their roles. The names the specs expect are in each spec's header.

**Run.** `scripts/e2e-signed-in.sh [playwright args]` builds the app for the test project and runs the desktop signed-in journeys, for example `scripts/e2e-signed-in.sh tests/e2e/jobs.spec.ts`. Use exact spec paths. It refuses to start if `.env.test.local` is missing, names the live project, or something is already serving on the port.

**The guard.** `tests/e2e/global-setup.ts` runs before every Playwright run. If the run is signed in (any `E2E_PASSWORD` or `E2E_*_EMAIL` is set), it refuses unless `E2E_SUPABASE_URL` is a Supabase URL that is not the live project, and unless the app being tested was really built for that URL (it asks the running app's image endpoint, which only accepts the one Supabase host the app was built with, so a stale server built for the live project is caught). The decision is unit-tested in `tests/unit/e2e-guard.test.ts`. The public suite needs no accounts and is unaffected.

**Cleanup.** The test project is disposable, so a crashed run costs nothing public. Delete its test rows and accounts whenever you like (everything is keyed on `@example.test`). The 24-hour limit on posting Jobs and Services applies there too: for repeated runs, delete the test accounts' Jobs and Services first, or recreate the accounts.

The older notes below that say to use "a dev/staging project" mean this one. Do not keep test accounts in production.

## Jobs journey (`tests/e2e/jobs.spec.ts`)

Needs two confirmed, onboarded accounts: `E2E_EMPLOYER_EMAIL` (Employer mode on) and `E2E_MODERATOR_EMAIL` (holds the `moderator` role), both with `E2E_PASSWORD`. Each run posts one Job as the Employer, so a run is limited by the 5 Jobs a day rule: delete the test Employer's Jobs (and their `moderation_actions` rows) before the sixth run of a day. The "Earlier rejected or hidden jobs" count comes from the moderation log, so the test reads its own baseline instead of assuming 0.

The i18n unit tests also check that every translated string uses the same `{placeholders}` as the English one.

## Sourced Jobs journey (`tests/e2e/jobs-sourced.spec.ts`)

Needs `E2E_MODERATOR_EMAIL` and `E2E_PASSWORD`. The moderator posts a Job found elsewhere from `/admin/jobs` (a missing source name is refused), it is Live at once, the public list and Job page show "Posted by PixelJobs, source: X" with the source link, the label renders in Arabic, Sorani and Badini, and closing it makes the Job page 404. RLS: `supabase/tests/rls_jobs_sourced.sql` (25 checks).

## Reporting a Job (`tests/e2e/jobs-report.spec.ts`)

Needs `E2E_EMPLOYER_EMAIL`, `E2E_MODERATOR_EMAIL` and `E2E_PASSWORD`. The employer posts a Job and staff approve it; visitors and the owner see no Report button; the moderator reports it; the queue shows it as a "Job" with its copy and a link; staff hide it (the page 404s, the employer sees "Hidden by staff"); staff restore it from "Hidden jobs" on `/admin/jobs`; the log shows no raw dictionary keys. The auto-hide at 3 different reporters is covered by `supabase/tests/rls_reports_jobs.sql` (35 checks).

## Saving and finding Jobs (`tests/e2e/jobs-save.spec.ts`)

Needs `E2E_EMPLOYER_EMAIL`, `E2E_MODERATOR_EMAIL` and `E2E_PASSWORD`. Filters (city, category, employment type) show in the URL and unknown values are ignored; a visitor sees "Sign in to save jobs"; a Member without Job seeker mode who taps Save is told to turn the mode on and does so with one tap that also saves; the dashboard lists saved Jobs and unsaves them; a Job seeker saves in one tap. A second test checks that Freelance and Jobs have equal weight in navigation, the home page and search. The rule itself (Job seeker mode, readable Job, own rows only) is covered by `supabase/tests/rls_saved_jobs.sql` (17 checks). Posting Jobs is rate limited, so repeated runs in a short time can hit "Too many attempts".

## Moderator role (`tests/e2e/staff-roles.spec.ts`)

Needs `E2E_ADMIN_EMAIL`, `E2E_MODERATOR_EMAIL`, `E2E_MEMBER_EMAIL` (username `e2e.member`) and `E2E_PASSWORD`. A moderator sees no role buttons; the admin sees them for others but not on their own row; granting and revoking change the badge and button and show in the moderation log with who did it. The database rules are in `supabase/tests/rls_staff_roles.sql` (21 checks). Scripts that count the whole moderation log delete the setup role-grant rows first, because since #24 those inserts are logged.

## Backup script (`tests/unit/backup.test.ts`)

Runs `scripts/backup.sh` with a stand-in `pg_dump` on `PATH` (no real database). Checks that a missing secret fails and is named without printing values; that a run leaves exactly one `.sql.gpg` file with no plaintext in it and none beside it; that only the passphrase opens it; that triggers are switched off in the restore script; and that a failed dump or a dump with no tables fails and leaves nothing behind. It does not test the dump against the real database or a restore into a project; see `docs/known-limitations.md`.

## Guided Service request (#23)

`tests/e2e/service-request-guided.spec.ts` needs `E2E_FREELANCER_EMAIL` (freelancer mode, has a username), `E2E_CLIENT_EMAIL` (client mode) and `E2E_PASSWORD`. It publishes one Service, checks the trust details (no numbers when there are no reviews), walks the three steps, checks that a past deadline and a junk budget are refused and nothing typed is lost, and checks the freelancer receives one normal Service request. It also runs axe and an overflow check in Arabic, Sorani and Badini. Delete the test Service and requests afterwards.
