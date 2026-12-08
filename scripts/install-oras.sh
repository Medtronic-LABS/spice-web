#!/usr/bin/env bash
# Installs the oras CLI (UHIS-2650) - used to push/pull the build artifact as a
# generic OCI artifact to/from GHCR. Pinned version for reproducibility; verified
# locally that push/pull round-trips a directory exactly (nested folders, no
# corruption) before wiring this into the pipeline.
set -euo pipefail

ORAS_VERSION="1.2.0"
# From oras_1.2.0_checksums.txt on the GitHub release. Update it together with the version.
ORAS_SHA256="5b3f1cbb86d869eee68120b9b45b9be983f3738442f87ee5f06b00edd0bab336"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

curl -fsSL -o "${TMP_DIR}/oras.tar.gz" \
  "https://github.com/oras-project/oras/releases/download/v${ORAS_VERSION}/oras_${ORAS_VERSION}_linux_amd64.tar.gz"
echo "${ORAS_SHA256}  ${TMP_DIR}/oras.tar.gz" | sha256sum -c -
tar -zxf "${TMP_DIR}/oras.tar.gz" -C "${TMP_DIR}"
install -m 0755 "${TMP_DIR}/oras" /usr/local/bin/oras

oras version
