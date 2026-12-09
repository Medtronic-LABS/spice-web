#!/usr/bin/env bash
# Shared Workload Identity Federation auth for Bitbucket Pipelines (UHIS-2650).
# Source this (not execute) so the exported GOOGLE_APPLICATION_CREDENTIALS and the
# active gcloud project survive in the calling step's shell.
# oidc-token must outlive this script: the WIF cred file re-reads it on each token refresh,
# so callers delete it (and gcp-creds.json) at the end of their step.
# Expects GCP_PROJECT_ID, GCP_PROJECT_NUMBER, WIF_POOL_ID, WIF_PROVIDER_ID,
# GCP_SERVICE_ACCOUNT and BITBUCKET_STEP_OIDC_TOKEN already set (deployment vars + oidc: true).
set -euo pipefail

missing=""
for v in GCP_PROJECT_ID GCP_PROJECT_NUMBER WIF_POOL_ID WIF_PROVIDER_ID GCP_SERVICE_ACCOUNT; do
  eval "val=\${$v:-}"
  if [ -z "$val" ]; then
    missing="$missing $v"
  fi
done
if [ -n "$missing" ]; then
  echo "ERROR missing required deployment vars:$missing"
  exit 1
fi

echo "$BITBUCKET_STEP_OIDC_TOKEN" > oidc-token
gcloud iam workload-identity-pools create-cred-config \
  "projects/${GCP_PROJECT_NUMBER}/locations/global/workloadIdentityPools/${WIF_POOL_ID}/providers/${WIF_PROVIDER_ID}" \
  --service-account="${GCP_SERVICE_ACCOUNT}" \
  --credential-source-file=oidc-token \
  --output-file=gcp-creds.json
export GOOGLE_APPLICATION_CREDENTIALS="$(pwd)/gcp-creds.json"
gcloud auth login --cred-file=gcp-creds.json
gcloud config set project "${GCP_PROJECT_ID}"
