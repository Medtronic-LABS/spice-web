const sonarqubeScanner = require('sonarqube-scanner');

sonarqubeScanner(
  {
    serverUrl: 'http://localhost:9000/',
    token: 'REMOVED',
    options: {
      'sonar.sources': './src',
      'sonar.tests': './src/',
      'sonar.test.inclusions': '*.test.{ts,tsx}',
      'sonar.typescript.lcov.reportPaths': 'coverage/lcov.info'
    }
  },
  () => process.exit()
);
