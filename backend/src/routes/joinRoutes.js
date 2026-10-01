import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { claimSeatSchema } from '../validators/schemas.js';
import { joinClaimLimiter } from '../middleware/rateLimiter.js';

export const joinRoutes = Router();

joinRoutes.post('/claim', joinClaimLimiter, validateBody(claimSeatSchema), AuthController.claimSeat);
