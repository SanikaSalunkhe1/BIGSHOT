const fs = require('fs');
const files = [
  'tests/unit/gameCancellation.test.js',
  'tests/unit/auditLogging.test.js',
  'tests/integration/operatorControls.test.js',
  'tests/integration/fullGameFlow.test.js',
  'tests/integration/crudAndAdmin.test.js',
  'tests/concurrency/raceConditions.test.js'
];
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/'host@technitude\.org'/g, "'host-technitude-test@technitude.org'");
  content = content.replace(/'admin@technitude\.org'/g, "'admin-technitude-test@technitude.org'");
  fs.writeFileSync(f, content);
});
console.log('Replaced all login emails');
