#!/usr/bin/env bash
# Sync the sandbox working tree to the GitHub backup mirror.
#
# Usage:   bash scripts/backup.sh ["commit message"]
#
# Standing rule (worklog BAK-1): run at the end of EVERY work session.
# Details: docs/08-backup-and-recovery.md
set -euo pipefail
cd "$(dirname "$0")/.."

REMOTE_URL="https://github.com/Random1495701/JM-Crowdfunding.git"
MSG="${1:-Update: $(date -u '+%Y-%m-%d %H:%M UTC')}"

git add -A
if git diff --cached --quiet; then
  echo "• Nothing new to commit."
else
  git commit -m "$MSG"
  echo "• Committed: $MSG"
fi

if out=$(git push origin main 2>&1); then
  echo "$out" | tail -3
  echo "✓ Backup synced → github.com/Random1495701/JM-Crowdfunding"
else
  echo "• Direct push failed — retrying after pull --rebase…"
  echo "$out" | tail -4
  git pull --rebase origin main
  git push origin main
  echo "✓ Backup synced → github.com/Random1495701/JM-Crowdfunding"
fi

git log --oneline -1
