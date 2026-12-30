#!/usr/bin/env bash
# Update the live leaderboard from the benchmark database.
# Works on a copy of the build in use, so the website version stays the same. If the
# data changed, builds the copy, points "current" to it and restarts the copies of the
# website one at a time. Run as root, normally by openvals-leaderboard.timer.
# See docs/leaderboard-data.md.
set -euo pipefail

base="${OPENVALS_BASE:-/srv/openvals-website}"
user="${OPENVALS_USER:-openvals}"
data=(modelBenchmarkData leaderboardData valsIndexData reportsFeedData)

old="$(readlink -f "$base/current")"
new="$base/releases/leaderboard-$(date -u +%Y%m%d-%H%M%S)"
as_user() { (cd "$new" && runuser -u "$user" -- "$@"); }

if ! grep -qE '^BENCHMARK_DB_HOST=.+' "$old/.env.local"; then
  echo "BENCHMARK_DB_HOST is not set in $old/.env.local" >&2
  exit 1
fi

# Until the new build is in use, remove it if anything fails
trap 'rm -rf "$new"' EXIT
cp -a "$old" "$new"
as_user node scripts/syncTracker.js

changed=no
for name in "${data[@]}"; do
  cmp -s "$old/src/components/$name.ts" "$new/src/components/$name.ts" || changed=yes
done
if [ "$changed" = no ]; then
  echo "The leaderboard is already up to date."
  exit 0
fi

as_user node node_modules/next/dist/bin/next build
trap - EXIT
ln -sfn "$new" "$base/current"

if ! "$new/deploy/rolling-restart.sh"; then
  echo "The new build did not start. Going back to $old" >&2
  ln -sfn "$old" "$base/current"
  "$old/deploy/rolling-restart.sh"
  exit 1
fi

# Keep the three newest leaderboard builds; builds made by hand are never removed
ls -1d "$base"/releases/leaderboard-* | sort -r | tail -n +4 | while IFS= read -r dir; do
  [ "$dir" = "$old" ] || rm -rf "$dir"
done
echo "Leaderboard updated."
