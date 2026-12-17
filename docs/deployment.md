# Environment variables & deployment

## Variables

| Name | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | client + server | `sb_publishable_…` (or legacy anon key in `NEXT_PUBLIC_SUPABASE_ANON_KEY`) |
| `NEXT_PUBLIC_SITE_URL` | server | Canonical origin used in auth email links, e.g. `https://pixeljobs.site` |

There are **no secret keys** in the app. Never add the service-role/secret key to a `NEXT_PUBLIC_*` variable.
If an admin job ever needs it, use a server-only variable in a separate route with its own authorization.

## CI needs the two public Supabase values

`.github/workflows/ci.yml` passes `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the build and the end-to-end tests.
Add them as **repository variables** (Settings → Secrets and variables → Actions → Variables), not secrets: both are public values.
Without them the app answers "The service is not configured yet." and the end-to-end test "sign-in shows an error for wrong credentials" fails, because it needs a real Supabase to reject the password.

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

The domain is `pixeljobs.site` (registered at Namecheap). The Vercel project `pixeljobs` is linked to `Shish9/pixeljobs`
and has both `pixeljobs.site` (the main address) and `www.pixeljobs.site` (a permanent redirect to it) attached.
Production deploys the repository's default branch; every other branch gets a preview deployment on its own Vercel address.

Variables on the Vercel project: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Production and Preview),
and `NEXT_PUBLIC_SITE_URL=https://pixeljobs.site` (Production only; previews fall back to their own address, see `getSiteUrl`).

DNS stays at Namecheap (Domain List, Manage, Advanced DNS). Remove the parking records, then add the values Vercel shows for the
project (Settings, Domains):

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `216.198.79.1` (Vercel's recommended address; `76.76.21.21` is the older one that also works) |
| CNAME | `www` | `b11029047529a84a.vercel-dns-017.com.` (or `cname.vercel-dns.com.`) |

HTTPS certificates are issued by Vercel once the records resolve. The site sends a strict-HTTPS header (`next.config.ts`), so
check the address over HTTPS before sharing it.

After the DNS change, in the Supabase dashboard (Authentication, URL Configuration) set the Site URL to `https://pixeljobs.site` and add the
redirect URLs `https://pixeljobs.site/auth/callback`, `https://pixeljobs.site/auth/confirm` and the `www` versions. Email needs
custom SMTP with a sender on this domain (SPF, DKIM and DMARC records at Namecheap). No `@pixeljobs.site` address is shown in the UI
until it works.

## Daily keep-alive (`.github/workflows/keep-alive.yml`)

Free Supabase projects pause after a week without activity. A scheduled GitHub Actions workflow runs every day at 05:17 UTC
(and on demand: Actions tab → Keep alive → Run workflow). It runs `scripts/keep-alive.sh`, which requests `<site>/en` and makes
one `limit=1` read of the public Jobs list with the publishable key. Any non-2xx answer fails the run, and so does a missing setting.
A failed run shows red in the Actions tab and GitHub emails the people watching the repository.

Add these under Settings → Secrets and variables → Actions (as **secrets**; the workflow also accepts repository **variables** of the same name):

| Name | Value |
| --- | --- |
| `SITE_URL` | The production origin, e.g. `https://pixeljobs.site` (`https://pixeljobs.site`) |
| `SUPABASE_URL` | `https://<ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | The `sb_publishable_…` key. It is public by design; it can read only what any visitor can read |

Never put the service-role/secret key here. The script never prints these values.
GitHub switches scheduled workflows off after 60 days without any repository activity. If the repository goes quiet, re-enable
the workflow in the Actions tab.


## Weekly backup (`.github/workflows/backup.yml`)

Free Supabase projects have no point-in-time backups you control, so a scheduled GitHub Actions workflow takes one every Sunday
at 03:41 UTC (and on demand: Actions tab → Backup → Run workflow). `scripts/backup.sh` dumps the `public` schema (tables, data,
policies, grants, functions) plus the sign-in accounts (`auth.users`, `auth.identities`) and **encrypts the dump while it is being
written**, with GPG (AES-256) and a passphrase. A plaintext dump never touches disk, and the workflow uploads only the
`*.sql.gpg` file. The repository is public and so are its artifacts, which is why the passphrase matters. The file is kept as the
artifact `pixeljobs-backup-encrypted` for 90 days, the longest GitHub allows.

Add these under Settings → Secrets and variables → Actions, as **secrets** (never variables):

| Name | Value |
| --- | --- |
| `BACKUP_DATABASE_URL` | The Supabase **Session pooler** connection string (Project → Connect), with the database password filled in. Use the pooler, not the direct connection: GitHub's runners only have IPv4 and the free direct connection is IPv6 only |
| `BACKUP_PASSPHRASE` | A long random passphrase (say 6 or more random words). **Keep a copy somewhere that is not this repository, such as a password manager. If it is lost, every backup is unreadable** |

A missing secret, a failed dump, a dump with no tables or a file that does not open with the passphrase fails the run, so it
shows red in the Actions tab. The script never prints the secrets. After adding them, run the workflow once by hand and then do a
trial restore (below) into a throwaway project, so you know it works before you need it.

### Restore

1. Actions tab → Backup → pick a green run → download the artifact `pixeljobs-backup-encrypted` and unzip it.
2. Decrypt it (it asks for the passphrase): `gpg --output restore.sql --decrypt pixeljobs-<time>.sql.gpg`
3. Create a new, empty Supabase project (or reset a staging one). Its `auth` schema and API roles already exist; the backup only brings the data and the `public` schema.
4. Load it with the new project's **direct or session pooler** connection string: `psql "<connection string>" -v ON_ERROR_STOP=1 -f restore.sql`. The file starts by switching triggers off for the session, so profile rows come back exactly as they were instead of being created twice.
5. Check it: row counts of `profiles`, `jobs`, `services`, `projects`; sign in with a known account; open the admin screen.
6. Point the site at the new project (the Supabase URL and publishable key in Vercel, and the keep-alive and backup secrets here), then delete `restore.sql`: it is the unencrypted data.

What a backup does **not** contain: files in Storage (profile photos and portfolio images; the database only keeps their paths), the
project's settings (auth providers, SMTP, redirect URLs: see #28), and edge function code. Passwords are stored as hashes in
`auth.users` and stay hashed. Treat the decrypted file as sensitive, as it holds every Member's email address and messages.
