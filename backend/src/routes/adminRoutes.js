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
  updateQuestionSchema,
  createQuestionSetSchema,
  updateQuestionSetSchema,
  awardResolutionSchema,
  seatClaimSchema
} from '../validators/schemas.js';

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireHost);

// Participants
adminRoutes.get('/participants/next-code', AdminController.getNextParticipantCode);
adminRoutes.get('/participants', AdminController.searchParticipants);
adminRoutes.get('/participants/:id', AdminController.getParticipantById);
adminRoutes.post('/participants', validateBody(registerParticipantSchema), AdminController.createParticipant);
adminRoutes.patch('/participants/:id', validateBody(updateParticipantSchema), AdminController.updateParticipant);
adminRoutes.delete('/participants/:id', requireAdmin, AdminController.deleteParticipant);

// Sessions & Controls
adminRoutes.get('/sessions', AdminController.listSessions);
adminRoutes.get('/sessions/:id', AdminController.getSessionById);
adminRoutes.post('/sessions', validateBody(createSessionSchema), AdminController.createSession);
adminRoutes.post('/sessions/:id/seat-claims', validateBody(seatClaimSchema), AdminController.generateSeatClaims);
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
adminRoutes.get('/questions', AdminController.listQuestions);
adminRoutes.get('/questions/:id', AdminController.getQuestionById);
adminRoutes.post('/questions', requireAdmin, validateBody(createQuestionSchema), AdminController.createQuestion);
adminRoutes.patch('/questions/:id', requireAdmin, validateBody(updateQuestionSchema), AdminController.updateQuestion);
adminRoutes.delete('/questions/:id', requireAdmin, AdminController.deleteQuestion);

adminRoutes.get('/question-sets', AdminController.listQuestionSets);
adminRoutes.get('/question-sets/:id', AdminController.getQuestionSetById);
adminRoutes.post('/question-sets', requireAdmin, validateBody(createQuestionSetSchema), AdminController.createQuestionSet);
adminRoutes.patch('/question-sets/:id', requireAdmin, validateBody(updateQuestionSetSchema), AdminController.updateQuestionSet);
adminRoutes.post('/question-sets/:id/publish', requireAdmin, AdminController.publishQuestionSet);
adminRoutes.delete('/question-sets/:id', requireAdmin, AdminController.deleteQuestionSet);

// Audit & Export & Awards
adminRoutes.get('/audit', AdminController.getAuditLogs);
adminRoutes.get('/leaderboard.csv', AdminController.exportLeaderboardCsv);
adminRoutes.post('/award-resolutions', requireAdmin, validateBody(awardResolutionSchema), AdminController.createAwardResolution);
