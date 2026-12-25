#!/usr/bin/env bash
# Sobe um Postgres temporário, aplica as migrations e testa as regras.
set -euo pipefail
cd "$(dirname "$0")/.."
B=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | tail -1 || true); [ -n "$B" ] && PATH="$B:$PATH"
D=$(mktemp -d); trap 'pg_ctl -D "$D/db" -m immediate stop >/dev/null 2>&1; rm -rf "$D"' EXIT
initdb -D "$D/db" -U postgres -A trust >/dev/null
pg_ctl -D "$D/db" -o "-k $D -h ''" -l "$D/log" -w start >/dev/null
psql -h "$D" -U postgres -q -f tests/banco.sql 2>&1 | grep -vE '^ *$|row\)|^-+$|^ *(sou|ok|falha|save_account|submit_score|answer_p2|logout_account|npc_leave)' 
