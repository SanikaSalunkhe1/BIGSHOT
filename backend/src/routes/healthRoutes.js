import { Router } from 'express';
import { HealthController } from '../controllers/healthController.js';

export const healthRoutes = Router();

healthRoutes.get('/', HealthController.getLive);
healthRoutes.get('/live', HealthController.getLive);
healthRoutes.get('/ready', HealthController.getReady);
