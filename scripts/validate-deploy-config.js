'use strict';

// Validates deploy/config/*.json against deploy/config/config.schema.json - the single
// declarative source of truth for the AppConfig contract (kept in sync with
// deploy/config/AppConfig.ts and the keys src/config/env.ts's appEnv reads; see
// deploy/config/README.md for how to add a new key).
// Optional args limit the check to named environments (e.g. `npm run validate:config -- dev qa training`);
// with none, every file is checked.
// Run explicitly via `npm run validate:config` (wired into the CI build job, UHIS-2650) -
// not part of the default `prebuild` chain, so today's still-active per-branch deploy
// builds aren't affected before the pipeline itself is updated.

const fs = require('fs');
const path = require('path');

const schema = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../deploy/config/config.schema.json'), 'utf8'));
const REQUIRED_KEYS = schema.required || [];
const ALLOWED_KEYS = new Set(Object.keys(schema.properties || {}));
const URL_KEYS = new Set(
  Object.entries(schema.properties || {})
    .filter(([, definition]) => definition.format === 'uri')
    .map(([key]) => key)
);
const ENUM_KEYS = new Map(
  Object.entries(schema.properties || {})
    .filter(([, definition]) => Array.isArray(definition.enum))
    .map(([key, definition]) => [key, definition.enum])
);
const PATTERN_KEYS = new Map(
  Object.entries(schema.properties || {})
    .filter(([, definition]) => typeof definition.pattern === 'string')
    .map(([key, definition]) => [key, new RegExp(definition.pattern)])
);

const isValidUrl = (value) => {
  try {
    // eslint-disable-next-line no-new
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

const configDir = path.resolve(__dirname, '../deploy/config');
const requestedEnvs = process.argv.slice(2);
const files = requestedEnvs.length > 0
  ? requestedEnvs.map((env) => `${env}.json`)
  : fs.readdirSync(configDir).filter((file) => file.endsWith('.json') && file !== 'config.schema.json');

let hasError = false;

for (const file of files) {
  const filePath = path.join(configDir, file);
  let config;

  try {
    config = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    console.error(`[config] ${file}: invalid JSON - ${error.message}`);
    hasError = true;
    continue;
  }

  for (const key of REQUIRED_KEYS) {
    if (typeof config[key] !== 'string' || config[key].trim() === '') {
      console.error(`[config] ${file}: missing required key "${key}"`);
      hasError = true;
    }
  }

  for (const key of Object.keys(config)) {
    if (!ALLOWED_KEYS.has(key)) {
      console.error(`[config] ${file}: unknown key "${key}" (not in the AppConfig contract)`);
      hasError = true;
    } else if (config[key] !== undefined && typeof config[key] !== 'string') {
      console.error(`[config] ${file}: key "${key}" must be a string`);
      hasError = true;
    } else if (config[key] && URL_KEYS.has(key) && !isValidUrl(config[key])) {
      console.error(`[config] ${file}: key "${key}" is not a valid URL ("${config[key]}")`);
      hasError = true;
    } else if (config[key] && ENUM_KEYS.has(key) && !ENUM_KEYS.get(key).includes(config[key])) {
      console.error(`[config] ${file}: key "${key}" must be one of ${JSON.stringify(ENUM_KEYS.get(key))}, got "${config[key]}"`);
      hasError = true;
    } else if (config[key] && PATTERN_KEYS.has(key) && !PATTERN_KEYS.get(key).test(config[key])) {
      console.error(`[config] ${file}: key "${key}" does not match the expected format ("${config[key]}")`);
      hasError = true;
    } else if (typeof config[key] === 'string' && config[key].startsWith('REPLACE_WITH_')) {
      console.error(`[config] ${file}: key "${key}" still has a placeholder value`);
      hasError = true;
    }
  }
}

if (hasError) {
  console.error('\nFix the errors above - see deploy/config/README.md.');
  process.exit(1);
}

console.log(`[config] validated ${files.length} file(s) in deploy/config/`);
