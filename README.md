# PixelJobs

A local-first freelance marketplace for Kurdistan and Iraq — fixed-price services, client projects and
proposals, in **English, Arabic, Sorani (ckb) and Badini (kmr)** with full right-to-left support.

> Status: **public beta, built and waiting on the owner's launch steps.** Both sides are in: the freelance
> marketplace (Services, Projects, Proposals, messaging, Reviews, a guided Service request) and the Jobs board (Employers
> post Jobs, staff approve each one, Job seekers filter and save them, Members report scams). Staff tools, policy
> pages (drafts), a daily keep-alive and an encrypted weekly backup are in place. PixelJobs does **not** process
> payments, hold money, offer escrow or guarantee payment between members. Remaining launch steps are in
> [the roadmap](docs/roadmap.md); the look and its rules are in [the design notes](docs/design.md); decisions and their reasons live on the
> [wayfinder map](https://github.com/Shish9/pixeljobs/issues/1) and the [beta spec](https://github.com/Shish9/pixeljobs/issues/16).

## Stack

Next.js 16 (App Router, `proxy.ts`) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Supabase (Auth, Postgres + RLS,
Storage) via `@supabase/ssr` · zod · Vitest · Playwright + axe.

## Quick start

```bash
cp .env.example .env.local   # fill in the public Supabase URL + publishable key
npm install
npm run dev                  # http://localhost:3000 → redirects to /en, /ar, /ckb or /kmr
```

| Command | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop / production build / serve |
| `npm run typecheck` | `tsc --noEmit` (run `npx next typegen` first on a fresh clone) |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript) |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end + accessibility tests |

## Documentation

- [Architecture](docs/architecture.md)
- [Environment variables & Supabase setup](docs/deployment.md)
- [Database, migrations & RLS](docs/database.md)
- [Roles & permissions](docs/roles-and-permissions.md)
- [Localization & RTL](docs/localization.md)
- [Testing](docs/testing.md)
- [Known limitations](docs/known-limitations.md)
- [Payment-provider integration plan](docs/payments-plan.md)
- [Launch roadmap](docs/roadmap.md)
