#!/usr/bin/env bash
# Daily keep-alive (#26): request the site, then make one light read from Supabase so the free project never pauses.
# Settings come from the environment (the workflow passes them in). Values are never printed.
# Exit code 1 on any missing setting or any non-2xx answer, so the workflow run fails visibly.
set -u

missing=0
for name in SITE_URL SUPABASE_URL SUPABASE_PUBLISHABLE_KEY; do
  if [ -z "${!name:-}" ]; then
    echo "::error::${name} is missing. Add it as a repository secret (see docs/deployment.md)."
    missing=1
  fi
done
[ "$missing" -eq 0 ] || exit 1

# How often curl retries a transient failure (5xx, timeout), 5 seconds apart. The unit tests set this to 0 so a stand-in 503 fails at once.
retries="${KEEP_ALIVE_RETRIES:-2}"
site="${SITE_URL%/}"
api="${SUPABASE_URL%/}"
fail=0

code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 --retry "$retries" --retry-delay 5 "$site/en") || code="000"
case "$code" in
  2??) echo "Site answered $code" ;;
  *) echo "::error::The site did not answer 2xx (got $code)."; fail=1 ;;
esac

# One row of the public Jobs list: the publishable key can read only what any visitor can read (RLS).
code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 --retry "$retries" --retry-delay 5 \
  -H "apikey: ${SUPABASE_PUBLISHABLE_KEY}" \
  "$api/rest/v1/jobs?select=ref&limit=1") || code="000"
case "$code" in
  2??) echo "Supabase read answered $code" ;;
  *) echo "::error::The Supabase read did not answer 2xx (got $code). The project may be paused or the key wrong."; fail=1 ;;
esac

exit "$fail"
