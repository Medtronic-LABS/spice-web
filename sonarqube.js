const sonarqubeScanner = require('sonarqube-scanner');

sonarqubeScanner(
  {
    serverUrl: process.env.REACT_APP_SONAR_URL,
    token: process.env.REACT_APP_SONAR_TOKEN,
    options: {
      'sonar.sources': 'src/'
    }
  },
  () => {
    console.log('sucesss');
  }
);
