const { scan } = require('sonarqube-scanner');

scan({
  serverUrl: 'http://localhost:9000/',
  token: 'REMOVED',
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
