import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { loginSchema, playerLoginSchema } from '../validators/schemas.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { loginLimiter, joinClaimLimiter } from '../middleware/rateLimiter.js';

export const authRoutes = Router();

authRoutes.post('/login', loginLimiter, validateBody(loginSchema), AuthController.login);
authRoutes.post('/admin-login', loginLimiter, AuthController.adminLogin);
authRoutes.post('/admin', loginLimiter, AuthController.adminLogin);
authRoutes.post('/player-login', joinClaimLimiter, validateBody(playerLoginSchema), AuthController.playerLogin);
authRoutes.get('/me', requireAuth, AuthController.getMe);
authRoutes.post('/logout', requireAuth, AuthController.logout);
