#!/usr/bin/env bash
# Runs the signed-in Playwright journeys against the SEPARATE test project (pixeljobs-test), never the live one.
#
#   scripts/e2e-signed-in.sh [playwright args...]
#
# Reads .env.test.local (git-ignored: the test project's URL and publishable key, the test accounts' password).
# Builds the app for that project, then runs Playwright. tests/e2e/global-setup.ts re-checks the built app and
# refuses the run if it points at the live project. See docs/testing.md.
set -euo pipefail
cd "$(dirname "$0")/.."

LIVE_REF="qguhqutloktoxbkgjhty"
PORT="${E2E_PORT:-3100}"

[ -f .env.test.local ] || { echo "Missing .env.test.local. See docs/testing.md ('Signed-in tests')." >&2; exit 2; }
set -a
# shellcheck disable=SC1091
. ./.env.test.local
set +a

for v in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY E2E_SUPABASE_URL E2E_PASSWORD; do
  [ -n "${!v:-}" ] || { echo "Refusing: $v is not set in .env.test.local." >&2; exit 2; }
done
case "$NEXT_PUBLIC_SUPABASE_URL$E2E_SUPABASE_URL" in
  *"$LIVE_REF"*) echo "Refusing: .env.test.local points at the LIVE project ($LIVE_REF)." >&2; exit 2 ;;
esac
[ "$NEXT_PUBLIC_SUPABASE_URL" = "$E2E_SUPABASE_URL" ] || { echo "Refusing: NEXT_PUBLIC_SUPABASE_URL and E2E_SUPABASE_URL differ." >&2; exit 2; }

# A server already on the port may be built for the live project; never reuse it.
if curl -s -o /dev/null -m 3 "http://localhost:$PORT/en"; then
  echo "Refusing: something is already serving on port $PORT. Stop it (it may be built for the live project) and run again." >&2
  exit 2
fi

echo "Building for the test project ($(printf '%s' "$E2E_SUPABASE_URL" | sed 's#https://##; s#\..*##'))..."
npm run build >/dev/null
exec npx playwright test --project=desktop --trace off "$@"
