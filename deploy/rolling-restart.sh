#!/usr/bin/env bash
# Restart the copies of the website one at a time, so the site stays up.
# Run it on the server once "current" points to the new build:
#   sudo deploy/rolling-restart.sh              # ports 3101 3102 3103
#   sudo deploy/rolling-restart.sh 3101 3102    # other ports
set -euo pipefail

ports=("$@")
[ ${#ports[@]} -gt 0 ] || ports=(3101 3102 3103)

for port in "${ports[@]}"; do
  echo "Restarting the copy on port $port"
  systemctl restart "openvals-web@$port"

  ready=no
  for _ in $(seq 60); do
    if curl -fsS -m 2 -o /dev/null "http://127.0.0.1:$port/api/health" 2>/dev/null; then
      ready=yes
      break
    fi
    sleep 1
  done

  if [ "$ready" = no ]; then
    echo "Port $port did not come back within a minute. Stopped here, so the other copies keep running." >&2
    echo "See: journalctl -u openvals-web@$port" >&2
    exit 1
  fi
done

echo "All copies restarted."
