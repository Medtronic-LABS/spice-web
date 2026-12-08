# Per-environment runtime config

Each file here (`dev.json`, `qa.json`, `training.json`, `staging.json`, `prod.json`) is
uploaded as `/config.json` by the promote pipeline for that environment (UHIS-2650). It is
the **only** thing that differs between environments — the JS/CSS build is identical
everywhere.

**No secrets.** These files are served publicly, unauthenticated, to any browser. Client IDs
and public URLs are fine; anything that must stay server-side does not belong here.
(`REACT_APP_PASSWORD_HASH_KEY` was already compiled into the public JS bundle before this
change, so moving it here doesn't newly expose anything — but it's worth a separate hardening
pass at some point.)

Keys are validated against `config.schema.json` by `scripts/validate-deploy-config.js`
(`npm run validate:config`). `AppConfig.ts` is the typed version of the same contract. All
three must stay in sync with each other and with the keys `src/config/env.ts`'s `appEnv`
actually reads.

`staging`/`prod` are deployed via a separate GitLab CI / AWS pipeline (BRAC), not yet updated
for this approach - their files exist so the contract covers all five environments, but the
pipeline-side work to actually use them is a follow-up, not part of UHIS-2650's Bitbucket/GCP
scope (dev/QA/training).

## Adding a new config key
1. Add the key to `config.schema.json` (`properties`, plus `required` if it's mandatory) and
   to `AppConfig.ts`.
2. Add it to every file in this directory (`dev.json`, `qa.json`, `training.json`,
   `staging.json`, `prod.json`).
3. Add a getter for it on `appEnv` in `src/config/env.ts`, reusing the existing `readEnv`
   helper, and read the value through `appEnv` wherever it's needed - never read
   `window.__APP_CONFIG__` directly outside that file.
4. Run `npm run validate:config` to confirm every environment file satisfies the schema.
5. Share the new key and its values with DevOps so they land in the Bitbucket deployment
   variables / promote-job inputs for each environment.

## Environment values
All five files (`dev`, `qa`, `training`, `staging`, `prod`) hold real values. `staging.json` and
`prod.json` are read by the GitLab staging and prod builds, which copy the file into the upload as
`config.json`. CI validates `dev qa training staging prod` on every build, so an edit that leaves a
placeholder or an invalid URL fails the build before it can be promoted.
