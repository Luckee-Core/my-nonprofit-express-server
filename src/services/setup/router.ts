import { Router } from 'express';
import { getSetupStatusHandler } from './routes/get-setup-status-handler';

/**
 * Setup and connectivity routes.
 */
export const createSetupRouter = (): Router => {
  const router = Router();
  router.get('/status', getSetupStatusHandler);
  return router;
};
