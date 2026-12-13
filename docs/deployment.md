# Environment variables & deployment

## Variables

| Name | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | client + server | `sb_publishable_…` (or legacy anon key in `NEXT_PUBLIC_SUPABASE_ANON_KEY`) |
| `NEXT_PUBLIC_SITE_URL` | server | Canonical origin used in auth email links, e.g. `https://pixeljobs.co` |

There are **no secret keys** in the app. Never add the service-role/secret key to a `NEXT_PUBLIC_*` variable.
If an admin job ever needs it, use a server-only variable in a separate route with its own authorization.

## Supabase dashboard settings (required before launch)

Authentication → URL Configuration
- **Site URL**: the production origin (`NEXT_PUBLIC_SITE_URL`).
- **Redirect URLs**: `https://<prod>/auth/callback`, `https://<prod>/auth/confirm`, and the same for preview
  (`https://*-<team>.vercel.app/auth/callback`) and `http://localhost:3000/auth/callback`.

Authentication → Emails
- **Custom SMTP is required.** Supabase's built-in sender only delivers to project team members and is heavily
  rate-limited, so real users will not receive confirmation/reset emails without it. The old site used Brevo
  (`smtp-relay.brevo.com:587`) — configure it here (sender on a domain you control).
- Optional, recommended (works across devices): change the templates to the token-hash flow:
  - Confirm signup: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/en/onboarding`
  - Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/en/reset-password`
- Keep **Confirm email** enabled. Consider enabling **Secure password change** and leaked-password protection.
- Review Auth **rate limits** (sign-ups, OTP/email sends per hour) — they are the main brute-force/spam control today.

## Vercel

1. Point the Vercel project at `Shish9/pixeljobs` (root directory `/`, framework Next.js, Node 22).
2. Add the three variables above for Production and Preview.
3. Deploy. Security headers (HSTS, `X-Frame-Options: DENY`, `nosniff`, referrer and permissions policy) are set in
   `next.config.ts`. A Content-Security-Policy is planned (see roadmap).

## Domain

`pixeljobs.co` currently shows a registrar "recently registered" parking page. Confirm ownership before pointing it at
Vercel or configuring email on it. Until then, no `@pixeljobs.co` address is shown in the UI.

## Daily keep-alive (`.github/workflows/keep-alive.yml`)

Free Supabase projects pause after a week without activity. A scheduled GitHub Actions workflow runs every day at 05:17 UTC
(and on demand: Actions tab → Keep alive → Run workflow). It runs `scripts/keep-alive.sh`, which requests `<site>/en` and makes
one `limit=1` read of the public Jobs list with the publishable key. Any non-2xx answer fails the run, and so does a missing setting.
A failed run shows red in the Actions tab and GitHub emails the people watching the repository.

Add these under Settings → Secrets and variables → Actions (as **secrets**; the workflow also accepts repository **variables** of the same name):

| Name | Value |
| --- | --- |
| `SITE_URL` | The production origin, e.g. `https://pixeljobs.co` once it points at Vercel (until then the Vercel URL) |
| `SUPABASE_URL` | `https://<ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | The `sb_publishable_…` key. It is public by design; it can read only what any visitor can read |

Never put the service-role/secret key here. The script never prints these values.
GitHub switches scheduled workflows off after 60 days without any repository activity. If the repository goes quiet, re-enable
the workflow in the Actions tab.
