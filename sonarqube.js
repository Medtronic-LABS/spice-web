const sonarqubeScanner = require('sonarqube-scanner');

sonarqubeScanner(
  {
    serverUrl: process.env.REACT_APP_SONAR_URL,
    token: process.env.REACT_APP_SONAR_TOKEN,
    options: {
      'sonar.sources': './src',
      'sonar.tests': './src/store/',
      'sonar.test.inclusions': './src/store/**/*.test.ts',
      'sonar.typescript.lcov.reportPaths': 'coverage/lcov.info'
    }
  },
  () => process.exit()
);
