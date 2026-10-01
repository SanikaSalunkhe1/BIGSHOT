import { Router } from 'express';
import { PublicController } from '../controllers/publicController.js';

export const publicRoutes = Router();

publicRoutes.get('/events/:slug', PublicController.getEvent);
publicRoutes.get('/events/:slug/leaderboard', PublicController.getLeaderboard);
