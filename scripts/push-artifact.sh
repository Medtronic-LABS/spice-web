#!/usr/bin/env bash
# Pushes a build to GHCR under its commit SHA, once (UHIS-2650). An existing tag is never
# overwritten, so every environment promoting that SHA gets the same bytes even if the
# build pipeline is re-run. Run after install-oras.sh and ghcr-auth.sh.
#
# Usage: scripts/push-artifact.sh <app-prefix> <sha> <build-dir>
set -euo pipefail

APP_PREFIX="${1:?app-prefix required}"
SHA="${2:?sha required}"
BUILD_DIR="${3:?build-dir required}"

GHCR_REF="ghcr.io/medtronic-labs/uhis-frontend-artifacts:${APP_PREFIX}-${SHA}"

if lookup="$(oras manifest fetch "${GHCR_REF}" 2>&1)"; then
  echo "Artifact ${GHCR_REF} already exists - keeping it, not pushing again."
  exit 0
fi

# Push only when the registry says the tag is missing. Any other failure (auth, network)
# stops here, because it does not prove there is nothing to overwrite.
if ! grep -qiE 'not found|manifest unknown' <<<"$lookup"; then
  echo "ERROR: could not check whether ${GHCR_REF} exists:"
  echo "$lookup"
  exit 1
fi

cd "$BUILD_DIR"
oras push "${GHCR_REF}" .
