const fs = require('fs');
let code = fs.readFileSync('src/services/hostControlService.js', 'utf8');
let dup = `    }
    sessionId,
    expectedVersion,
    roundAttemptId,
    replacementQuestionVersionId = null,
    reason,
    actorId = 'HOST',
    commandId
  }) {`;

let replaced = code.replace(dup, "    }");
fs.writeFileSync('src/services/hostControlService.js', replaced);
console.log('fixed dup');
