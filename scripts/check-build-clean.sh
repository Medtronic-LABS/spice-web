#!/usr/bin/env bash
# Acceptance criterion (UHIS-2648/2650): no environment-specific hostname is compiled
# into the build output. Extracts every hostname from deploy/config/*.json (the real,
# non-placeholder values once they're filled in) and fails if any shows up in build/.
set -euo pipefail

BUILD_DIR="${1:-build}"
CONFIG_DIR="$(dirname "$0")/../deploy/config"

if [ ! -d "$BUILD_DIR" ]; then
  echo "ERROR: $BUILD_DIR does not exist - run the build first."
  exit 1
fi

leaked=""
for config_file in "$CONFIG_DIR"/*.json; do
  [ "$(basename "$config_file")" = "config.schema.json" ] && continue

  hosts="$(grep -oE 'https?://[^"]+' "$config_file" \
    | sed -E 's#https?://([^/]+).*#\1#' \
    | grep -v '^REPLACE_WITH_' \
    | sort -u || true)"

  for host in $hosts; do
    if grep -rlq -- "$host" "$BUILD_DIR" --include="*.js" --include="*.html" 2>/dev/null; then
      leaked="$leaked $host(from $(basename "$config_file"))"
    fi
  done
done

if [ -n "$leaked" ]; then
  echo "ERROR: environment-specific hostname(s) found baked into $BUILD_DIR:$leaked"
  echo "The build must be environment-agnostic - see deploy/config/README.md."
  exit 1
fi

echo "[check-build-clean] OK - no environment hostnames found in $BUILD_DIR"
