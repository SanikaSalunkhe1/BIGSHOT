const fs = require('fs');
let code = fs.readFileSync('src/services/hostControlService.js', 'utf8');
let lines = code.split(/\r?\n/);
let idx = lines.lastIndexOf("import { SessionService } from './sessionService.js';");
if (idx !== -1) {
    lines.splice(idx, 1);
    fs.writeFileSync('src/services/hostControlService.js', lines.join('\n'));
    console.log('fixed');
} else {
    console.log('not found');
}
