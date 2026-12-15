# Promote / rollback runbook (UHIS-2650)

This covers the operational side of the build-once pipeline: how to promote a build to
an environment, how to roll back, and how to see what's deployed. For how to add or
change a config *value*, see `deploy/config/README.md` instead - this file is about
running the pipeline, not editing the config contract.

Covers `dev`, `qa` and `training`.

## How promotion works

Every push to `uhis-dev` builds once (no environment-specific values compiled in),
pushes that build to GHCR as `ghcr.io/medtronic-labs/uhis-frontend-artifacts:spice-web-<commit-sha>`,
and auto-promotes it to **dev**. Nothing is ever rebuilt after that - promoting to QA or
training pulls that same artifact from GHCR, syncs it into the environment's existing
hosting bucket, and swaps in that environment's `deploy/config/<env>.json`.

Pipelines need two Bitbucket **repository variables**: `GHCR_USERNAME` and `GHCR_TOKEN`
(a GitHub PAT with `write:packages` and `read:packages`).

Only `uhis-dev` builds. Training changes only through `promote-uhis-training`, using a SHA
that is already on QA, so training always runs the build QA tested.

Always enter the full 40-character SHA. An artifact is pushed once per SHA and is never
overwritten.

## Promote to dev

Dev is promoted automatically. To put an older SHA back on it, run the
**`promote-uhis-dev`** custom pipeline with that SHA as `GIT_SHA`. The next push to
`uhis-dev` replaces it again.

## Promote to QA

1. Get the commit SHA you want to promote - usually the one just auto-promoted to dev
   (see "Find the currently-deployed SHA" below), or any earlier SHA still present in GHCR.
2. In Bitbucket: **Pipelines -> Run pipeline -> Custom: `promote-uhis-qa`**.
3. When prompted, enter that SHA as `GIT_SHA`.
4. Run it. The job fails fast with a clear error if:
   - that SHA has no artifact in GHCR (never built, or removed), or
   - that SHA isn't the one currently deployed to **dev** (promotion is gated:
     QA can only take what's already proven on dev).

## Promote to training

Same as QA, but run the **`promote-uhis-training`** custom pipeline instead. It's
gated the same way, against **QA** - training can only take a SHA that's already the
one deployed to QA.

## Roll back an environment

There's no separate "rollback" pipeline - rollback *is* a promote, just with an older
SHA. Re-run the same promote pipeline with the previous good SHA. Nothing gets rebuilt.
Normally a promote is gated: QA only takes the SHA that is on dev, and training only the SHA
that is on QA. To roll an environment back to an older SHA, run `promote-uhis-qa` or
`promote-uhis-training` with **`ROLLBACK=yes`** and that SHA. That skips the gate for that
run, so you don't have to move the earlier environment back first. Dev is never gated:
use `promote-uhis-dev`.

Promotes copy files in and never delete (no `rsync -d`), so an older hashed file stays in the
bucket on purpose, and a file dropped from a later build is not removed.

## Find the currently-deployed SHA for an environment

Each environment's own bucket holds a `version.json` written by the last promote. Read
it directly:

```bash
gsutil cat gs://spice-web-uhis-dev/version.json
gsutil cat gs://spice-web-uhis-qa/version.json
```

(Needs `gcloud auth login` with access to the `uhis-gcp` project.)

You can also check what commit is live without any GCP access, by requesting the
app's own `/version.json` over HTTPS.

## Where artifacts live

`ghcr.io/medtronic-labs/uhis-frontend-artifacts:spice-web-<sha>` - the full build output
for that commit. GHCR does not expire these automatically; prune old package versions
from the GitHub package page if needed. A SHA that was never pushed has to be built
first (push a new commit, or re-run the `uhis-dev` branch pipeline for it).

## Staging and prod, and the version record

This file only covers `dev`, `qa` and `training`. **Staging and prod are not promoted from this
repo.** They are promoted from GitLab (`devops/bhp-uhis-deploy-scripts`, Run pipeline: pick `staging` or
`prod` and tick `spice_web` / `report_web`; prod needs approval) from the same GHCR artifact.

Every promote here ends with `scripts/record-version.sh`, which writes the SHA to
`frontend/versions/<env>/<app>.yaml` on `MDTLabs/deploy-scripts` `main` (needs the workspace variables
`CI_BOT_USER`, `CI_BOT_TOKEN`). Staging promotion takes its SHA from `training.yaml`, so check that file
if a promote log shows `WARNING: frontend version NOT recorded`. A recording problem never fails the deploy.
Rollbacks are recorded the same way, so the file always shows what is live.

## Leaving GIT_SHA empty

`promote-uhis-qa` and `promote-uhis-training` can be run with `GIT_SHA` empty. They then promote the SHA currently deployed to
the previous environment (QA takes dev's, training takes QA's) and print which SHA was used. Entering a SHA works as before.
An empty `GIT_SHA` is refused for `promote-uhis-dev` and for `ROLLBACK = yes`, where there is no previous environment to take it
from: enter the full 40-character SHA. During a release freeze, entering the SHA is the safer habit, because "latest on dev" is
whatever was merged last. The SHA actually promoted is the one recorded in deploy-scripts (`scripts/record-version.sh`).
