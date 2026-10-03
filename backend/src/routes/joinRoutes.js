import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { playerLoginSchema } from '../validators/schemas.js';
import { joinClaimLimiter } from '../middleware/rateLimiter.js';

export const joinRoutes = Router();

joinRoutes.post('/claim', joinClaimLimiter, validateBody(playerLoginSchema), AuthController.claimSeat);
joinRoutes.post('/login', joinClaimLimiter, validateBody(playerLoginSchema), AuthController.playerLogin);
