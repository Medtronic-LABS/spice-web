'use strict';

// Local-dev convenience only: writes public/config.json (gitignored) from the same
// .env*/REACT_APP_* values developers already keep locally, so `npm run dev` keeps
// working without manual steps. Runs as `predev`/`prestart`. Production builds never
// generate or bundle public/config.json - the deploy pipeline (UHIS-2650) writes the real
// one from deploy/config/<env>.json after the build artifact is promoted.

process.env.NODE_ENV = process.env.NODE_ENV || 'development';

const fs = require('fs');
const path = require('path');
const getClientEnvironment = require('../config/env');

const { raw } = getClientEnvironment('');

const localConfig = Object.keys(raw)
  .filter((key) => key.startsWith('REACT_APP_') && raw[key] !== undefined)
  .reduce((config, key) => {
    config[key] = raw[key];
    return config;
  }, {});

fs.writeFileSync(path.resolve(__dirname, '../public/config.json'), JSON.stringify(localConfig, null, 2));

console.log(`[config] wrote public/config.json from local .env files (${Object.keys(localConfig).length} key(s))`);
