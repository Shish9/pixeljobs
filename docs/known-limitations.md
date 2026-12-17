# Known limitations

- **Domain:** `pixeljobs.site` is attached to the Vercel project and its DNS records are added (see `docs/deployment.md`). Which branch production deploys from is a setting in Vercel; production should follow the reviewed main line only.
- **Email delivery:** custom SMTP is not configured in Supabase yet → real users won't receive confirmation or reset
  emails. Blocking for public launch.
- **Project attachments** are not supported yet (need private storage with signed links and a malware-scanning
  decision). Clients describe work in text for now.
- **Search** uses Postgres `simple` full-text search over titles and descriptions; there is no ranking, fuzzy matching
  or Kurdish/Arabic stemming yet.
- **Account deletion:** a service with request history cannot be deleted (history is kept on purpose), so deleting a
  freelancer's account needs those requests removed first. A proper account-deletion flow is planned.
- **No payments.** Nothing in the app processes money or implies escrow/guarantees.
- **Not built, by decision:** phone-number sign-in (needs a paid SMS provider), WhatsApp/SMS notifications, ID verification and a verified badge, in-app Job applications, real photography. The old Telegram/Tally Job ingestion is not in this repo; if revived it must write with the service role (anon writes are blocked).
- **Badini translation** needs native review; Badini dates/numbers use Sorani ICU data. New redesign strings fall back to English in Badini until a reviewer supplies text.
- **Arabic and Sorani redesign copy are drafts** until the owner reviews them (`docs/needs-owner-review.md`). Sorani sentence order in the home search sentence is unconfirmed.
- **Abuse controls** rely on Supabase Auth rate limits; there is no CAPTCHA yet (planned before opening sign-ups widely).
- **Change password** uses the current session (no current-password prompt) unless Supabase "Secure password change"
  is enabled.
- Pages render dynamically (the header reads the session). Caching/static shells are a later optimisation.
- No Content-Security-Policy header yet.
- **Dark mode** follows the device until a visitor chooses; the choice is remembered in that browser only, not on the account.
- The old `pixeljobs-site` repo is untouched and still references the old `/api/send/*` email routes, which are open
  relays — do not redeploy it as-is.

## Trust & safety

- **Legal and safety pages are drafts** (`src/content/legal/*`), marked as such on every page. A lawyer licensed in Iraq / the Kurdistan Region must review them, and the Badini text needs a native reviewer, before launch.
- **No payments or escrow**: messages, terms and safety tips say so explicitly. Reviews are not tied to verified payments.
- **Messaging is polled** (page refresh every 10–30 s while the tab is visible), not real-time; there are no email or push notifications, and no attachments.
- **Moderators cannot read conversations by design.** They see only a copy of a message when someone reports it; unreported abuse in private threads is not visible to staff.
- **Reviews cannot be edited or deleted by their authors**; only staff can hide one. Appeals are by email (see Policy text), not in the app.
- **No automated spam/abuse detection** beyond daily rate limits (300 messages, 20 reports per user per day).
- The admin screen grants the moderator role (see Moderator role). The admin role itself is still granted in the database.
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

## Redesign (#32)

- The dashboard, messages, post-a-Job and Service forms, settings and admin area are not redesigned yet (see `docs/design.md`).
- Lists show no pictures by decision, so a Service in a list has no thumbnail; its uploaded cover shows on its own page.
- Counts below 10 are hidden on purpose, so a small marketplace shows no numbers rather than small ones.
- The search results page and the dashboard Saved page still use the older Service tile with a category placeholder; they move to the new rows when the dashboard is redesigned.

- **Held-back strings.** Rule, payment, review/moderation and policy strings, and the four legal pages, show English in Arabic, Sorani and Badini until the owner marks them reviewed. The single list is `src/i18n/owner-review.ts`; delete a key's line to release its draft. See `docs/needs-owner-review.md`.
