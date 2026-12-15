#!/usr/bin/env bash
# Promote a previously-built artifact to one environment, by commit SHA (UHIS-2650).
# No rebuild, no GCS artifact bucket: the artifact is pulled from GHCR (pushed once
# at build time - see bitbucket-pipelines.yml's build-once step) and synced straight
# into the environment's already-existing hosting bucket. Requires gcp-wif-auth.sh
# and ghcr-auth.sh already sourced/run (GCS_BUCKET, URL_MAP_NAME from deployment
# vars; oras already authenticated against ghcr.io).
#
# Usage: scripts/promote.sh <app-prefix> <env-name> <sha> [previous-env-gcs-bucket]
#   app-prefix:              spice-web | report-web (GHCR tag prefix for this app)
#   env-name:                dev | qa | training (which deploy/config/<env>.json to use)
#   sha:                     commit SHA to promote (must already be pushed to GHCR)
#   previous-env-gcs-bucket: if set, this SHA must match version.json already
#                            deployed at that bucket (dev's bucket for QA's gate,
#                            QA's bucket for training's gate)
#
# DRY_RUN=1: still checks the gate and pulls the artifact, but bucket syncs run with
# rsync -n and the config/version copies and CDN invalidation are only printed.
set -euo pipefail

APP_PREFIX="${1:?app-prefix required}"
ENV_NAME="${2:?env-name required}"
SHA="${3:-}"
PREVIOUS_ENV_BUCKET="${4:-}"

# SHA of the build currently deployed to the previous environment (the promote gate), read once.
prev_sha=""
if [ -n "$PREVIOUS_ENV_BUCKET" ]; then
  # gsutil's own error stays visible, so "no access" and "no version.json" differ.
  if ! prev_json="$(gsutil cat "gs://${PREVIOUS_ENV_BUCKET}/version.json")"; then
    echo "ERROR: could not read gs://${PREVIOUS_ENV_BUCKET}/version.json (see the gsutil message above)."
    exit 1
  fi
  prev_sha="$(printf '%s' "$prev_json" \
    | grep -o '"sha"[[:space:]]*:[[:space:]]*"[^"]*"' | sed -E 's/.*"([^"]*)"$/\1/' || true)"
fi

# No SHA entered: promote the build that is currently on the previous environment (dev for QA, QA for training).
# Not possible without a previous environment (dev, or a rollback that skips the gate): an explicit SHA is required there.
if [ -z "$SHA" ]; then
  if [ -z "$PREVIOUS_ENV_BUCKET" ]; then
    echo "ERROR: no GIT_SHA entered. Enter the full 40-character SHA to promote to ${ENV_NAME} (git rev-parse <short-sha>)."
    echo "       Leaving it empty only works when there is a previous environment to take it from (QA takes dev's, training takes QA's), not for dev or a ROLLBACK."
    exit 1
  fi
  if [ -z "$prev_sha" ]; then
    echo "ERROR: no GIT_SHA entered and gs://${PREVIOUS_ENV_BUCKET}/version.json has no SHA to use. Promote that environment first, or enter a SHA."
    exit 1
  fi
  SHA="$prev_sha"
  echo "No GIT_SHA entered: using the SHA currently deployed to gs://${PREVIOUS_ENV_BUCKET}: ${SHA}"
fi

if ! [[ "$SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "ERROR: '${SHA}' is not a full commit SHA. Use all 40 characters (git rev-parse <short-sha>)."
  exit 1
fi

: "${GCS_BUCKET:?GCS_BUCKET not set}"
: "${URL_MAP_NAME:?URL_MAP_NAME not set}"

DRY_RUN="${DRY_RUN:-0}"
RSYNC_FLAGS=()
[ "$DRY_RUN" = "1" ] && RSYNC_FLAGS=(-n)

# Runs a write command, or just prints it in dry-run mode.
write() {
  if [ "$DRY_RUN" = "1" ]; then
    echo "[dry-run] $*"
  else
    "$@"
  fi
}

GHCR_REF="ghcr.io/medtronic-labs/uhis-frontend-artifacts:${APP_PREFIX}-${SHA}"

if [ -n "$PREVIOUS_ENV_BUCKET" ] && [ "$prev_sha" != "$SHA" ]; then
  echo "ERROR: SHA ${SHA} is not the SHA currently deployed to gs://${PREVIOUS_ENV_BUCKET} (found: ${prev_sha:-none})."
  echo "Promote that environment first, or promote the SHA that's already there."
  exit 1
fi

rm -rf ./artifact
mkdir -p ./artifact
if ! (cd ./artifact && oras pull "${GHCR_REF}"); then
  echo "ERROR: no build artifact at ${GHCR_REF} (never built, wrong SHA, or cleaned up from GHCR)."
  exit 1
fi

echo "Promoting ${APP_PREFIX} SHA ${SHA} to ${ENV_NAME} (gs://${GCS_BUCKET})..."
[ "$DRY_RUN" = "1" ] && echo "DRY RUN: nothing will be written."

# Hashed assets are immutable and content-addressed - safe to leave old ones behind
# (no --delete/-d anywhere below, so config.json/version.json already in the bucket
# from a prior deploy are never wiped by this sync, only overwritten with this SHA's).
gsutil -m -h "Cache-Control:public,max-age=31536000,immutable" \
  rsync "${RSYNC_FLAGS[@]}" -r ./artifact/assets "gs://${GCS_BUCKET}/assets"

gsutil -m -h "Cache-Control:no-cache,max-age=0,must-revalidate" \
  rsync "${RSYNC_FLAGS[@]}" -r -x '^assets/.*$|^config\.json$|^version\.json$' \
  ./artifact "gs://${GCS_BUCKET}"

# Runtime config: never part of the artifact, written fresh from whatever's on this
# branch right now - so a config-only change takes effect without a rebuild.
write gsutil -h "Cache-Control:no-cache,max-age=0,must-revalidate" \
  cp "deploy/config/${ENV_NAME}.json" "gs://${GCS_BUCKET}/config.json"

# version.json (synced above as part of the artifact) now doubles as this
# environment's "what's deployed" marker - no separate bucket bookkeeping needed.
write gsutil -h "Cache-Control:no-cache,max-age=0,must-revalidate" \
  cp ./artifact/version.json "gs://${GCS_BUCKET}/version.json"

write gcloud compute url-maps invalidate-cdn-cache "${URL_MAP_NAME}" \
  --path="/index.html" --path="/config.json" --path="/version.json" --quiet

printf '%s\n' "$SHA" > promoted-sha.txt

if [ "$DRY_RUN" = "1" ]; then
  echo "Dry run complete for ${APP_PREFIX} SHA ${SHA} -> ${ENV_NAME}; nothing was written."
else
  echo "Promoted ${APP_PREFIX} SHA ${SHA} to ${ENV_NAME}."
fi
