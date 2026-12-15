#!/usr/bin/env bash
# UHIS-2650: record the SHA just promoted to dev, qa or training in deploy-scripts
# (frontend/versions/<env>/<app>.yaml on main), so one place shows what every environment runs.
#
# Usage: scripts/record-version.sh <dev|qa|training> <spice-web|report-web> <40-hex sha>
#
# A recording problem never fails the deploy: it prints a WARNING line and exits 0. The only
# hard failure is calling it with an environment other than dev, qa or training. Staging and
# prod are promoted from GitLab (deploy-scripts) and record themselves there.
# Needs the workspace variables CI_BOT_USER, CI_BOT_TOKEN (and CI_BOT_EMAIL for the commit author).
set -uo pipefail

env_name="${1:-}"; app="${2:-}"; sha="${3:-}"
case "${env_name}" in
  dev|qa|training) ;;
  *) echo "ERROR: record-version.sh only handles dev, qa and training (got '${env_name}'). Staging/prod are promoted from GitLab deploy-scripts." >&2; exit 1 ;;
esac

warn() { echo "WARNING: frontend version NOT recorded in deploy-scripts for ${app} ${env_name} (${sha}): $*" >&2; echo "         The deploy itself succeeded. Fix the cause, then re-run the promote or record it by hand." >&2; exit 0; }

[ -n "${app}" ] && printf '%s' "${sha}" | grep -Eq '^[0-9a-f]{40}$' || warn "bad arguments"
[ -n "${CI_BOT_USER:-}" ] && [ -n "${CI_BOT_TOKEN:-}" ] || warn "CI_BOT_USER / CI_BOT_TOKEN are not available to this pipeline"
command -v git >/dev/null 2>&1 || { apt-get update -qq >/dev/null 2>&1 && apt-get install -y -qq git >/dev/null 2>&1; } || warn "git is not available in the build image"

export GIT_TERMINAL_PROMPT=0
dir="$(mktemp -d)/deploy-scripts"
# stderr is dropped on purpose: a failed clone message can contain the URL with the token
url="${DEPLOY_SCRIPTS_URL:-https://${CI_BOT_USER}:${CI_BOT_TOKEN}@bitbucket.org/MDTLabs/deploy-scripts.git}"   # override is for tests only
if ! git clone -q -b main "${url}" "${dir}" 2>/dev/null; then
  warn "cannot clone deploy-scripts main"
fi
cd "${dir}" || warn "clone directory missing"
[ -f scripts/ci/record-frontend-version.sh ] && [ -f "frontend/versions/${env_name}/${app}.yaml" ] \
  || warn "deploy-scripts main has no frontend/ folder yet (merge UHIS-2650 deploy-scripts PR first)"

export DEPLOY_SCRIPTS_BRANCH=main GIT_COMMIT_NAME="${CI_BOT_USER}" GIT_COMMIT_EMAIL="${CI_BOT_EMAIL:-${CI_BOT_USER}@users.noreply.bitbucket.org}"
out="$(bash scripts/ci/record-frontend-version.sh "${env_name}" "${app}" "${sha}" 2>&1)"
echo "${out//${CI_BOT_TOKEN}/***}"
# do not trust the exit status alone: confirm the SHA is really on main
git fetch -q origin main 2>/dev/null && git show "origin/main:frontend/versions/${env_name}/${app}.yaml" 2>/dev/null | grep -q "^sha: ${sha}$" \
  || warn "could not confirm ${app}: ${sha} on deploy-scripts main"
echo "Recorded ${app} ${sha} for ${env_name} in deploy-scripts frontend/versions/${env_name}/${app}.yaml"
