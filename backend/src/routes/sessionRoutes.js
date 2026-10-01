import { Router } from 'express';
import { GameplayController } from '../controllers/gameplayController.js';
import { requireAuth, requireSeatOwnership } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { readyToggleSchema, submitAnswerSchema, submitGuessSchema } from '../validators/schemas.js';

export const sessionRoutes = Router();

sessionRoutes.use(requireAuth);

sessionRoutes.get('/:id/snapshot', requireSeatOwnership('id'), GameplayController.getSessionSnapshot);
sessionRoutes.post('/:id/ready', requireSeatOwnership('id'), validateBody(readyToggleSchema), GameplayController.setReady);
sessionRoutes.post('/:id/answers', requireSeatOwnership('id'), validateBody(submitAnswerSchema), GameplayController.submitAnswer);
sessionRoutes.post('/:id/guesses', requireSeatOwnership('id'), validateBody(submitGuessSchema), GameplayController.submitGuess);
