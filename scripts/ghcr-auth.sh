#!/usr/bin/env bash
# GHCR auth for pushing/pulling the build artifact via oras (UHIS-2650). Expects
# GHCR_USERNAME and GHCR_TOKEN (a GitHub PAT with write:packages + read:packages)
# already set as deployment variables. Run after install-oras.sh.
set -euo pipefail

: "${GHCR_USERNAME:?GHCR_USERNAME not set}"
: "${GHCR_TOKEN:?GHCR_TOKEN not set}"

echo "${GHCR_TOKEN}" | oras login ghcr.io -u "${GHCR_USERNAME}" --password-stdin
