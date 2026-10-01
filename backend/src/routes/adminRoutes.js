import { Router } from 'express';
import { AdminController } from '../controllers/adminController.js';
import { requireAuth, requireHost, requireAdmin } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import {
  registerParticipantSchema,
  updateParticipantSchema,
  createSessionSchema,
  startSessionSchema,
  pauseSessionSchema,
  resumeSessionSchema,
  nextRoundSchema,
  proxyGuessSchema,
  voidRoundSchema,
  restartSessionSchema,
  cancelSessionSchema,
  voidResultsSchema,
  createQuestionSchema,
  createQuestionSetSchema,
  awardResolutionSchema
} from '../validators/schemas.js';

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireHost);

// Participants
adminRoutes.get('/participants', AdminController.searchParticipants);
adminRoutes.post('/participants', validateBody(registerParticipantSchema), AdminController.createParticipant);
adminRoutes.patch('/participants/:id', validateBody(updateParticipantSchema), AdminController.updateParticipant);

// Sessions & Controls
adminRoutes.get('/sessions', AdminController.listSessions);
adminRoutes.post('/sessions', validateBody(createSessionSchema), AdminController.createSession);
adminRoutes.post('/sessions/:id/start', validateBody(startSessionSchema), AdminController.startSession);
adminRoutes.post('/sessions/:id/pause', validateBody(pauseSessionSchema), AdminController.pauseSession);
adminRoutes.post('/sessions/:id/resume', validateBody(resumeSessionSchema), AdminController.resumeSession);
adminRoutes.post('/sessions/:id/next', validateBody(nextRoundSchema), AdminController.nextRound);
adminRoutes.post('/sessions/:id/proxy-guess', validateBody(proxyGuessSchema), AdminController.proxyGuess);
adminRoutes.post('/sessions/:id/void-round', validateBody(voidRoundSchema), AdminController.voidRound);
adminRoutes.post('/sessions/:id/restart', validateBody(restartSessionSchema), AdminController.restartSession);
adminRoutes.post('/sessions/:id/cancel', validateBody(cancelSessionSchema), AdminController.cancelSession);
adminRoutes.post('/sessions/:id/void-results', requireAdmin, validateBody(voidResultsSchema), AdminController.voidResults);
adminRoutes.get('/sessions/:id/results', AdminController.getSessionResults);

// Question Sets & Questions
adminRoutes.get('/question-sets', AdminController.listQuestionSets);
adminRoutes.post('/question-sets', requireAdmin, validateBody(createQuestionSetSchema), AdminController.createQuestionSet);
adminRoutes.post('/questions', requireAdmin, validateBody(createQuestionSchema), AdminController.createQuestion);

// Audit & Export & Awards
adminRoutes.get('/audit', AdminController.getAuditLogs);
adminRoutes.get('/leaderboard.csv', AdminController.exportLeaderboardCsv);
adminRoutes.post('/award-resolutions', requireAdmin, validateBody(awardResolutionSchema), AdminController.createAwardResolution);
