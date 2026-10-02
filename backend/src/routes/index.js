import { Router } from 'express';
import { publicRoutes } from './publicRoutes.js';
import { authRoutes } from './authRoutes.js';
import { joinRoutes } from './joinRoutes.js';
import { playerRoutes } from './playerRoutes.js';
import { sessionRoutes } from './sessionRoutes.js';
import { adminRoutes } from './adminRoutes.js';

export const apiRouter = Router();

apiRouter.use('/public', publicRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/join', joinRoutes);
apiRouter.use('/player', playerRoutes);
apiRouter.use('/sessions', sessionRoutes);
apiRouter.use('/admin', adminRoutes);
