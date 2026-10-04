const fs = require('fs');
const file = 'd:/Code/BIGSHOT/backend/src/sockets/socketServer.js';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(
  '    return;\r\n  }\r\n\r\n  // Load session',
  `    return;
  }

  if (eventType === 'PLAYER_CREDENTIAL_REVOKED') {
    const { participantId } = outboxEvent.payload;
    io.to(\`session:\${aggregateId}:player:\${participantId}\`).emit('credential.revoked', { reason: 'Credentials rotated' });
    io.in(\`session:\${aggregateId}:player:\${participantId}\`).disconnectSockets(true);
    return;
  }

  // Load session`
);
content = content.replace(
  '    return;\n  }\n\n  // Load session',
  `    return;
  }

  if (eventType === 'PLAYER_CREDENTIAL_REVOKED') {
    const { participantId } = outboxEvent.payload;
    io.to(\`session:\${aggregateId}:player:\${participantId}\`).emit('credential.revoked', { reason: 'Credentials rotated' });
    io.in(\`session:\${aggregateId}:player:\${participantId}\`).disconnectSockets(true);
    return;
  }

  // Load session`
);
fs.writeFileSync(file, content);
console.log('patched socket');
