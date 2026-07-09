import { Router } from 'express';
import { listExchangeRegistryHandler } from './routes/list-handler';

/**
 * Exchange registry costs API.
 */
export const createExchangeRegistryRouter = (): Router => {
  const router = Router();
  router.get('/list', listExchangeRegistryHandler);
  return router;
};
