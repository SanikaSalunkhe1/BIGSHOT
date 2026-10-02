import { Router } from 'express';
import { GameplayController } from '../controllers/gameplayController.js';
import { requireAuth, requirePlayer } from '../middleware/authMiddleware.js';

export const playerRoutes = Router();

playerRoutes.get('/session', requireAuth, requirePlayer, GameplayController.getPlayerActiveSession);
