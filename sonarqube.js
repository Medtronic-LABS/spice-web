const { scan } = require('sonarqube-scanner');

// Credentials come from the shell, never from source control. `npm run sonar` runs this file
// with plain node and does not load .env, so export the values before running it:
//
//   SONAR_TOKEN=<token> npm run sonar
//
// SONAR_TOKEN / SONAR_HOST_URL are the same names bitbucket-pipelines.yml already uses for the
// CI Sonar step. Do not rename them to REACT_APP_* - vite.config.mts inlines every REACT_APP_
// variable into the client bundle, which would publish the token.
const serverUrl = process.env.SONAR_HOST_URL || 'http://localhost:9000/';
const token = process.env.SONAR_TOKEN;

if (!token) {
  console.error(
    'SONAR_TOKEN is not set. Create a user token in SonarQube (My Account > Security) and run:\n' +
      '  SONAR_TOKEN=<token> npm run sonar\n' +
      `Set SONAR_HOST_URL as well if your server is not at ${serverUrl}`
  );
  process.exit(1);
}

scan({
  serverUrl,
  token,
  options: {
    'sonar.sources': './src',
    'sonar.tests': './src/',
    'sonar.test.inclusions': '*.test.{ts,tsx}',
    'sonar.typescript.lcov.reportPaths': 'coverage/lcov.info'
  }
})
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
