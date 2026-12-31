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

`staging`/`prod` are promoted from `deploy-scripts` (BRAC GitLab pipeline), which builds their
`config.json` from GitLab CI/CD variables listed in `frontend/config/spice-web.keys`, not from
the files here.

## Adding a new config key
1. Add the key to `config.schema.json` (`properties`, plus `required` if it's mandatory) and
   to `AppConfig.ts`.
2. Add it to every file in this directory (`dev.json`, `qa.json`, `training.json`,
   `staging.json`, `prod.json`).
3. Add a getter for it on `appEnv` in `src/config/env.ts`, reusing the existing `readEnv`
   helper, and read the value through `appEnv` wherever it's needed - never read
   `window.__APP_CONFIG__` directly outside that file.
4. Run `npm run validate:config` to confirm every environment file satisfies the schema.
5. For staging and prod, add the key to `frontend/config/spice-web.keys` in `deploy-scripts` and set
   its `STAGING_`/`PROD_` GitLab variables. Every key listed there is required.

## Environment values
All five files (`dev`, `qa`, `training`, `staging`, `prod`) hold real values. `staging.json` and
`prod.json` are copied into the upload as `config.json` only by the older GitLab build in this repo
(`.gitlab/build.yml`). CI validates `dev qa training staging prod` on every build, so an edit that leaves a
placeholder or an invalid URL fails the build before it can be promoted.
