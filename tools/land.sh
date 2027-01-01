#!/usr/bin/env bash
# LAND FINISHED, COMMITTED WORK ON MASTER: bash tools/land.sh
# Rebase first, push second, wait for green Checks on that exact commit, then
# fast-forward master. It never forces, never merges, and stops at the first
# thing that is not right, saying what to do. Safe to run again after a stop.
# Written 2027-01-01, after a push went out behind a failed rebase (docs/history.md:
# TWO CHATS, ONE HISTORY FILE).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
REPO=Ismaelnrj/subscription-trimmer-mobile
stop() { echo "STOPPED, master untouched: $*" >&2; exit 1; }

B=$(git branch --show-current)
case "$B" in claude/*) ;; *) stop "not on a claude/ branch (a rebase in progress has none: git status)";; esac
[ -z "$(git status --porcelain)" ] || stop "commit or remove what git status shows first"
git fetch -q origin
git merge-base origin/master HEAD >/dev/null || stop "this clone is too shallow to compare: git fetch --unshallow origin"
PUSHED=$(git rev-parse -q --verify "refs/remotes/origin/$B" || true)
FORCE="a force push of $B is needed, and the owner says yes to each one first"

if ! git merge-base --is-ancestor origin/master HEAD; then
  echo "master moved, rebasing:"; git log --oneline HEAD..origin/master
  # Once my own commits are on GitHub, rebasing them cannot be pushed without force.
  [ -z "$PUSHED" ] || [ "$(git rev-list --count "origin/master..$PUSHED")" = 0 ] || stop "$B is pushed already and master moved: $FORCE"
  if ! git rebase -q origin/master; then
    FILES=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
    git rebase --abort
    stop "both sides changed $FILES: run git rebase origin/master, keep both texts, then run this again. Nothing was pushed"
  fi
fi
[ -z "$PUSHED" ] || git merge-base --is-ancestor "$PUSHED" HEAD || stop "origin/$B has commits this copy lacks. Another chat's: git pull --ff-only. My own, rebased: $FORCE"

SHA=$(git rev-parse HEAD)
[ "$SHA" != "$(git rev-parse origin/master)" ] || { echo "master is already at $SHA"; exit 0; }
git push -q origin "HEAD:refs/heads/$B"
echo "pushed ${SHA:0:8}, waiting for Checks"
R=""
for _ in $(seq 1 "${TRIES:-65}"); do
  R=$(gh api "repos/$REPO/actions/runs?head_sha=$SHA&per_page=10" --jq '[.workflow_runs[]|select(.name=="Checks")][0]|"\(.status) \(.conclusion)"' || true)
  case "$R" in completed*) break;; esac
  sleep "${WAIT:-8}"
done
[ "$R" = "completed success" ] || stop "Checks on ${SHA:0:8}: ${R:-no answer}. Still running: run this again. Red: fix it first"
# Without force GitHub takes this only as a fast-forward: what git merge --ff-only does.
git push -q origin "$SHA:refs/heads/master" || stop "master moved while Checks ran. Run this again"
git fetch -q origin
[ "$(git rev-parse origin/master)" = "$SHA" ] && [ "$(git rev-parse "origin/$B")" = "$SHA" ] || stop "read back: master $(git rev-parse --short origin/master), $B $(git rev-parse --short "origin/$B")"
echo "LANDED: master and $B are both at $SHA. Say what it deploys: Railway rebuilds the backend on every push."
