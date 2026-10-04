const fs = require('fs');
const file = 'd:/Code/BIGSHOT/backend/src/controllers/gameplayController.js';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(
  `      const session = await GameSession.findById(id);\r
      if (!session) {\r
        throw AppError.notFound('Session not found');\r
      }`,
  `      const session = await GameSession.findById(id);
      if (!session) {
        throw AppError.notFound('Session not found');
      }
      await AuthorizationService.assertSessionAccess(req.user, session);`
);
content = content.replace(
  `      const session = await GameSession.findById(id);\n      if (!session) {\n        throw AppError.notFound('Session not found');\n      }`,
  `      const session = await GameSession.findById(id);\n      if (!session) {\n        throw AppError.notFound('Session not found');\n      }\n      await AuthorizationService.assertSessionAccess(req.user, session);`
);
fs.writeFileSync(file, content);
console.log('patched gameplayController');
