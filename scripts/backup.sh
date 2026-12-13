#!/usr/bin/env bash
# Weekly database backup (#27): dump the database and encrypt it in one stream, so a plaintext dump never touches disk.
# The only file this leaves is <BACKUP_OUT_DIR>/pixeljobs-<UTC time>.sql.gpg, encrypted with the passphrase (AES-256).
# Settings come from the environment (the workflow passes them in). Values are never printed.
# Exit code 1 on any missing secret, a failed dump, a dump with no tables, or an encrypted file that does not open.
set -u -o pipefail

missing=0
for name in BACKUP_DATABASE_URL BACKUP_PASSPHRASE; do
  if [ -z "${!name:-}" ]; then
    echo "::error::${name} is missing. Add it as a repository secret (see docs/deployment.md)."
    missing=1
  fi
done
[ "$missing" -eq 0 ] || exit 1

out_dir="${BACKUP_OUT_DIR:-backup-out}"
mkdir -p "$out_dir" || exit 1
final="$out_dir/pixeljobs-$(date -u +%Y%m%dT%H%M%SZ).sql.gpg"
partial="$final.partial"
trap 'rm -f "$partial"' EXIT   # a failed run leaves nothing behind

# Everything in the public schema (tables, data, policies, grants, functions) plus the sign-in accounts, which the
# Members' rows point at. Triggers are switched off while restoring so the profile rows come back as they were.
# Uploaded files in Storage are not in a database dump (see docs/deployment.md).
(
  set -e -o pipefail
  echo "-- PixelJobs backup, $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "set session_replication_role = replica;"
  pg_dump --dbname="$BACKUP_DATABASE_URL" --schema=public --no-owner
  pg_dump --dbname="$BACKUP_DATABASE_URL" --data-only --table=auth.users --table=auth.identities --no-owner
) | gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 -o "$partial" 3< <(printf '%s' "$BACKUP_PASSPHRASE")
status=("${PIPESTATUS[@]}")
if [ "${status[0]}" -ne 0 ] || [ "${status[1]}" -ne 0 ]; then
  echo "::error::The dump or the encryption failed; nothing was saved."
  exit 1
fi

# Prove the file opens with the passphrase and is a real dump before anything is uploaded.
if ! gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 --decrypt "$partial" 3< <(printf '%s' "$BACKUP_PASSPHRASE") 2>/dev/null | grep -q 'CREATE TABLE'; then
  echo "::error::The encrypted file did not open, or the dump has no tables (empty); nothing was saved."
  exit 1
fi

mv "$partial" "$final"
echo "Backup written: $(basename "$final") ($(wc -c < "$final") bytes, encrypted)"
