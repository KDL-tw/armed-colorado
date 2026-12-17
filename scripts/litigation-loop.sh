#!/usr/bin/env bash
# Litigation tracker freshness loop — runs Mondays + Fridays.
#
# Sources the CourtListener token from ~/.hermes/.env (cron has no env), then
# runs scripts/update-litigation.ts from the repo root. The job monitors the
# existing CO + SCOTUS cases, discovers new 2A cases, rewrites decision
# summaries via LOCAL ollama, and commits+pushes data/litigation/*.json ONLY on
# a real content change. Clean no-op runs write nothing and exit 0 (no-flood
# rule). Local-first: every LLM call hits localhost ollama; no cloud.
#
# Cron (noether's crontab):
#   0 8 * * 1,5   litigation   (Mon + Fri, 08:00)
set -euo pipefail
cd /home/noether/renhorne/armed-colorado
set -a; . "$HOME/.hermes/.env"; set +a
exec npx tsx scripts/update-litigation.ts