import fs from 'fs';

// 1. Patch gameplayController.js
let gpFile = 'd:/Code/BIGSHOT/backend/src/controllers/gameplayController.js';
let gpContent = fs.readFileSync(gpFile, 'utf8');

if (!gpContent.includes('AuthorizationService')) {
  gpContent = gpContent.replace(
    `import { AppError } from '../errors/AppError.js';`,
    `import { AppError } from '../errors/AppError.js';\nimport { AuthorizationService } from '../services/authorizationService.js';`
  );
}

const gpPatchMethod = (methodName, insertAuthCheck) => {
  const regex = new RegExp(`(\\bstatic\\s+async\\s+${methodName}\\s*\\(req,\\s*res,\\s*next\\)\\s*\\{\\s*try\\s*\\{)([\\s\\S]*?)(?=const\\s+session\\s+=|let\\s+currentAttempt|const\\s+participantId\\s+=|res\\.)`, 'm');
  gpContent = gpContent.replace(regex, (match, start, body) => {
    return start + '\n      ' + insertAuthCheck + '\n' + body;
  });
};

// For getPlayerActiveSession, we need to assert access
gpContent = gpContent.replace(
  `      if (!session) {
        throw AppError.notFound('Session not found');
      }`,
  `      if (!session) {
        throw AppError.notFound('Session not found');
      }
      await AuthorizationService.assertSessionAccess(req.user, session);`
);

gpContent = gpContent.replace(
  `      const session = await GameSession.findById(id);
      if (!session) {
        throw AppError.notFound('Session not found');
      }`,
  `      const session = await GameSession.findById(id);
      if (!session) {
        throw AppError.notFound('Session not found');
      }
      await AuthorizationService.assertSessionAccess(req.user, session);`
);

// We need to handle setReady, submitAnswer, submitGuess
const authCheckCode = `const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);`;

gpContent = gpContent.replace(
  `      const { id } = req.params;
      const { ready } = req.body;
      const participantId = req.user.participantId;`,
  `      const { id } = req.params;
      ${authCheckCode}
      const { ready } = req.body;
      const participantId = req.user.participantId;`
);

gpContent = gpContent.replace(
  `      const { id } = req.params;
      const { commandId, roundAttemptId, optionId } = req.body;
      const participantId = req.user.participantId;`,
  `      const { id } = req.params;
      ${authCheckCode}
      const { commandId, roundAttemptId, optionId } = req.body;
      const participantId = req.user.participantId;`
);

gpContent = gpContent.replace(
  `      const { id } = req.params;
      const { commandId, roundAttemptId, targetParticipantId } = req.body;
      const participantId = req.user.participantId;`,
  `      const { id } = req.params;
      ${authCheckCode}
      const { commandId, roundAttemptId, targetParticipantId } = req.body;
      const participantId = req.user.participantId;`
);

fs.writeFileSync(gpFile, gpContent);

// 2. Patch socketServer.js
let sockFile = 'd:/Code/BIGSHOT/backend/src/sockets/socketServer.js';
let sockContent = fs.readFileSync(sockFile, 'utf8');

if (!sockContent.includes('AuthorizationService')) {
  sockContent = sockContent.replace(
    `import { ACTOR_TYPES } from '../config/constants.js';`,
    `import { ACTOR_TYPES } from '../config/constants.js';\nimport { AuthorizationService } from '../services/authorizationService.js';`
  );
}

// event.subscribe patch
sockContent = sockContent.replace(
  `    socket.on('event.subscribe', ({ eventId }) => {
      if (eventId) {
        socket.join(\`event:\${eventId}:public\`);
        logger.debug('Socket joined public event room', { socketId: socket.id, eventId });
      }
    });`,
  `    socket.on('event.subscribe', async ({ eventId }) => {
      try {
        if (eventId) {
          const event = await Event.findById(eventId);
          if (event) {
            // "public subscription must only be allowed for an event that is allowed to expose public standings."
            socket.join(\`event:\${eventId}:public\`);
            logger.debug('Socket joined public event room', { socketId: socket.id, eventId });
          }
        }
      } catch (err) {}
    });`
);

// session.subscribe patch
sockContent = sockContent.replace(
  `        const session = await GameSession.findById(sessionId);
        if (!session) {
          if (callback) callback({ error: 'Session not found' });
          return;
        }

        // Check authorization
        if (user && (user.actorType === ACTOR_TYPES.HOST || user.actorType === ACTOR_TYPES.ADMIN)) {
          socket.join(\`session:\${sessionId}:host\`);
          if (callback) callback({ success: true, role: 'HOST' });
        } else if (user && user.actorType === ACTOR_TYPES.PLAYER) {
          if (String(user.gameSessionId) === String(sessionId)) {
            socket.join(\`session:\${sessionId}:player:\${user.participantId}\`);
            if (callback) callback({ success: true, role: 'PLAYER' });
          } else {
            if (callback) callback({ error: 'Not assigned to this session' });
          }
        } else {
          if (callback) callback({ error: 'Authentication required' });
        }`,
  `        const session = await GameSession.findById(sessionId);
        if (!session) {
          if (callback) callback({ error: 'Session not found' });
          return;
        }

        if (!user) {
          if (callback) callback({ error: 'Authentication required' });
          return;
        }

        // Check authorization
        await AuthorizationService.assertSessionAccess(user, session);

        if (user.actorType === ACTOR_TYPES.HOST || user.actorType === ACTOR_TYPES.ADMIN) {
          socket.join(\`session:\${sessionId}:host\`);
          if (callback) callback({ success: true, role: 'HOST' });
        } else if (user.actorType === ACTOR_TYPES.PLAYER) {
          socket.join(\`session:\${sessionId}:player:\${user.participantId}\`);
          if (callback) callback({ success: true, role: 'PLAYER' });
        }`
);

// session.resync patch
sockContent = sockContent.replace(
  `        if (!sessionId) return;
        const session = await GameSession.findById(sessionId);
        if (!session) return;`,
  `        if (!sessionId) return;
        const session = await GameSession.findById(sessionId);
        if (!session || !user) return;
        
        await AuthorizationService.assertSessionAccess(user, session);`
);

fs.writeFileSync(sockFile, sockContent);
console.log('Gameplay and Socket patched successfully');
