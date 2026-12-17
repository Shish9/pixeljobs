# Launch roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| 1–4 | Audit, assessment, plan, approval | ✅ |
| 5 | Design system, i18n/RTL, auth, roles, schema + RLS, settings, CI | ✅ |
| 6 | Freelancer profiles, public profile pages, Services with Basic/Standard/Premium packages, Service requests, Projects, Proposals, saved items | ✅ |
| 7 | Messaging, Engagements, two-sided Reviews and ratings, Reports, moderation queues and actions, account suspension, policy pages (drafts) | ✅ |
| Beta | Public beta spec ([#16](https://github.com/Shish9/pixeljobs/issues/16)): Employer and Job seeker modes, Jobs posted by Employers with staff approval, sourced Jobs, reporting with auto-hide at 3 reporters, Job filters and saving, moderator role screen, guided Service request and trust details, scam-rule and appeal policy text, daily keep-alive, weekly encrypted backup, English fallback for untranslated strings | ✅ built; owner steps below |
| Later | Accessibility audit, performance (static shells, caching), CSP, CAPTCHA, load tests, monitoring | not started |
| Later | Payments and monetisation, in the order decided on the [wayfinder map](https://github.com/Shish9/pixeljobs/issues/1) (see `docs/payments-plan.md`) | not started; nothing is charged in the beta |

## Before public launch (owner steps, blocking)

1. Point `pixeljobs.site` at Vercel (DNS at Namecheap, see `docs/deployment.md`), and publish a contact email (the terms promise an email appeal).
2. Configure custom SMTP and auth URLs, so sign-up and reset emails reach people.
3. Add the GitHub secrets the scheduled workflows need: `SITE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (keep-alive) and `BACKUP_DATABASE_URL`, `BACKUP_PASSPHRASE` (backup); run the backup once and try a restore.
4. Review the Arabic, Sorani and Badini text listed in `docs/needs-owner-review.md` (Badini needs a native speaker).
5. Have a lawyer licensed in Iraq / the Kurdistan Region review the terms, privacy policy, guidelines and safety tips, then remove the draft banner.
6. Bootstrap the first admin account.

Out of scope for the beta: payments, escrow, ID verification and a verified badge, ads, in-app Job applications, SMS sign-in, real-time messaging, attachments.
