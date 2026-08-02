#!/usr/bin/env bash
# Applies the Supabase migrations to a throwaway PostgreSQL database and runs
# the RLS regression suite against them.
#
#   ./scripts/db-test.sh                       # uses $DATABASE_URL
#   PGHOST=... PGPORT=... ./scripts/db-test.sh
#
# The database is DROPPED and recreated on every run.
set -euo pipefail

DB_NAME="${CJENIKSYNC_TEST_DB:-cjeniksync_test}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ -n "${DATABASE_URL:-}" ]]; then
  ADMIN_PSQL=(psql "$DATABASE_URL" -v ON_ERROR_STOP=1)
  # Swap the database name in the connection string for the test database.
  TARGET_URL="${DATABASE_URL%/*}/$DB_NAME"
  TEST_PSQL=(psql "$TARGET_URL" -v ON_ERROR_STOP=1)
else
  ADMIN_PSQL=(psql -U "${PGUSER:-postgres}" -v ON_ERROR_STOP=1)
  TEST_PSQL=(psql -U "${PGUSER:-postgres}" -d "$DB_NAME" -v ON_ERROR_STOP=1)
fi

echo "==> recreating database $DB_NAME"
"${ADMIN_PSQL[@]}" -q -c "drop database if exists $DB_NAME;" >/dev/null
"${ADMIN_PSQL[@]}" -q -c "create database $DB_NAME;" >/dev/null

echo "==> applying local auth shim"
"${TEST_PSQL[@]}" -q -f "$ROOT/supabase/tests/00_local_auth_shim.sql"

for migration in "$ROOT"/supabase/migrations/*.sql; do
  echo "==> applying $(basename "$migration")"
  "${TEST_PSQL[@]}" -q -f "$migration"
done

echo "==> running RLS regression suite"
"${TEST_PSQL[@]}" -f "$ROOT/supabase/tests/01_rls_isolation.sql"
