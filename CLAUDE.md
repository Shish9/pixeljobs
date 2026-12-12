# PixelJobs

A two-sided platform for Kurdistan and Iraq: a freelance marketplace and a job board, in English, Arabic, Sorani and Badini (RTL). Start with `README.md` and `docs/`.

## Working rules

- Run `npm run check` (typecheck, lint, unit tests) before calling any work done; run `npm run test:e2e` when UI changes.
- RLS policies and column grants are the authoritative security layer. Every new table or column needs policies and tests.
- Every user-facing string goes in all four dictionaries. New strings may fall back to English until the owner reviews them.
- Budget is zero: do not add paid services or dependencies that need a paid plan.
- Product decisions and their reasons live on the wayfinder map, GitHub issue #1. Don't reverse one without asking.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues on `Shish9/pixeljobs`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root, ADRs in `docs/adr/` when needed. See `docs/agents/domain.md`.
