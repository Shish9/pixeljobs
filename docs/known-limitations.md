# Known limitations (end of Phase 5)

- **Domain:** `pixeljobs.co` serves a registrar parking page; ownership must be confirmed.
- **Email delivery:** custom SMTP is not configured in Supabase yet → real users won't receive confirmation or reset
  emails. Blocking for public launch.
- **Not built yet (Phase 7):** messaging, two-sided reviews and ratings, reports, moderation queues and staff actions
  (e.g. suspending a service or project — the database already reserves those statuses), legal/safety pages.
- **Project attachments** are not supported yet (need private storage with signed links and a malware-scanning
  decision). Clients describe work in text for now.
- **Search** uses Postgres `simple` full-text search over titles and descriptions; there is no ranking, fuzzy matching
  or Kurdish/Arabic stemming yet.
- **Account deletion:** a service with request history cannot be deleted (history is kept on purpose), so deleting a
  freelancer's account needs those requests removed first. A proper account-deletion flow is planned.
- **Ratings/response time** are not shown on cards because there is no review data yet — nothing is invented.
- **Not yet built from the UX review:** guided request form and trust details on service pages (need Phase 6),
  phone-number sign-in (needs an SMS provider — a cost decision), WhatsApp/SMS notifications, real photography.
- **No payments.** Nothing in the app processes money or implies escrow/guarantees.
- **Badini translation** needs native review; Badini dates/numbers use Sorani ICU data.
- **Abuse controls** rely on Supabase Auth rate limits; there is no CAPTCHA yet (planned before opening sign-ups widely).
- **Change password** uses the current session (no current-password prompt) unless Supabase "Secure password change"
  is enabled.
- **Legacy job board:** all 16 imported jobs expired in May 2026, so the board shows an empty state. The Telegram/Tally
  ingestion is not in this repo; if revived it must write with the service role (anon writes are now blocked).
- Pages render dynamically (the header reads the session). Caching/static shells are a Phase 8 optimisation.
- No Content-Security-Policy header yet; no dark mode.
- The old `pixeljobs-site` repo is untouched and still references the old `/api/send/*` email routes, which are open
  relays — do not redeploy it as-is.

## Phase 7 (trust & safety)

- **Legal and safety pages are drafts** (`src/content/legal/*`), marked as such on every page. A lawyer licensed in Iraq / the Kurdistan Region must review them, and the Badini text needs a native reviewer, before launch.
- **No payments or escrow**: messages, terms and safety tips say so explicitly. Reviews are not tied to verified payments.
- **Messaging is polled** (page refresh every 10–30 s while the tab is visible), not real-time; there are no email or push notifications, and no attachments.
- **Moderators cannot read conversations by design.** They see only a copy of a message when someone reports it; unreported abuse in private threads is not visible to staff.
- **Reviews cannot be edited or deleted by their authors**; only staff can hide one. There is no appeal flow yet beyond contacting us.
- **No automated spam/abuse detection** beyond daily rate limits (300 messages, 20 reports per user per day).
- Staff roles are granted in the database (`user_roles`); there is no UI for that yet.
- Deleting an account with open requests/reviews is still blocked by existing foreign keys; test cleanup deletes them first.

## Jobs (#19)

- Staff review is manual. There is no automatic scam detection; the job posting rules and safety tips are warnings, not a guarantee. PixelJobs does not check who an Employer is.
- Applications happen outside PixelJobs (apply link, phone or WhatsApp). There is no in-app application yet.
- Job text is plain text (no formatting). Salary is optional and in IQD only.
- The 16 legacy imported Jobs are hidden. They are kept in the database but never shown.

## Sourced Jobs (#20)

- Staff copy sourced Jobs by hand. PixelJobs does not check that the original post is still open or that the source allows copying; the label names the source so readers can check it.
- A sourced Job belongs to the staff member who posted it. If that account is suspended, its sourced Jobs are hidden with it.

## Reporting Jobs (#21)

- Auto-hide counts open and reviewing reports from 3 different Members. Several accounts run by one person can still hide a Job until staff restore it; restoring closes those reports.
- The owner isn't told who reported, and gets no message when a Job is hidden; they see "Hidden by staff" on their Jobs page.
- An admin's ordinary Employer Job can't be approved by anyone (moderate() protects admins), so it never goes public and can't be reported.

## Keep-alive (#26)

- The keep-alive keeps the free Supabase project from pausing, but GitHub disables scheduled workflows after 60 days with no repository activity; someone must re-enable it then. The workflow only runs once its three secrets are added.
- It proves the site and the database answer. It is not monitoring: nobody is paged, and the only alert is GitHub's failed-run email.

## Saved Jobs (#22)

- A saved Job stays in the database when staff hide it or it expires, but it leaves the saved list because the Member can no longer read it. It comes back if staff restore the Job.
- Turning Job seeker mode off does not remove saved Jobs and they stay listed; the mode only gates saving a new one.

## Moderator role (#24)

- The screen only grants and revokes the moderator role. Making someone an admin, or removing an admin, is still done in SQL; the database would allow an admin to do it through the API, and the change would be logged.
- A role change made in SQL or by deleting an account is logged with no actor and shows as "System".
- The log says which role changed and for whom, not why; there is no note field on role changes yet.

## Backups (#27)

- Backups cover the database only. Photos and portfolio images in Storage are not included, and a restore brings back their paths, not the files.
- The workflow has not yet run against the real database: it needs `BACKUP_DATABASE_URL` and `BACKUP_PASSPHRASE` added by the owner (#28). Run it once by hand and do a trial restore into a throwaway project before relying on it.
- The restore steps are untested against a fresh Supabase project. They are written from how `pg_dump` and Supabase behave; the first trial restore may need small changes, which should go into `docs/deployment.md`.
- Backups are weekly, so up to a week of data can be lost. Artifacts are kept for 90 days; older ones are deleted by GitHub.
- GitHub switches scheduled workflows off after 60 days without repository activity, like the keep-alive.
- Anyone with the passphrase and read access to the artifact can read all data. Keep the passphrase out of the repository.

## Service page trust details (#23)

- "Completed Engagements with a review" counts the freelancer's published reviews. Completed Engagements nobody reviewed are not counted, because Service requests are visible only to the two people involved. A true public count would need a database change.
- The guided request stores its deadline and budget as lines inside the one message (no new columns), so they can't be filtered or sorted.

## Policy text (#25)

- The terms promise "one appeal by email, answered within 7 days", but no public contact email exists yet (the footer shows WhatsApp and Instagram only, until ownership of the domain is confirmed). Publish an address before launch, or change the sentence.
- There is no verified badge in the app. The terms say so, and say what the badge would mean if it is added.
- The new sections are English in Arabic, Sorani and Badini until the owner reviews translations (`getLegal` appends sections marked with a key). All four pages are still marked as drafts and still need a lawyer.
