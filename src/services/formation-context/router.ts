import { Router } from 'express';
import {
  deleteFormationContextFactHandler,
  listFormationContextHandler,
  upsertFormationContextFactHandler,
} from './routes/formation-workspace-handlers';

/**
 * Formation context (facts) API router.
 */
export const createFormationContextRouter = (): Router => {
  const router = Router();
  router.get('/list', listFormationContextHandler);
  router.post('/upsert-fact', upsertFormationContextFactHandler);
  router.delete('/fact/:id', deleteFormationContextFactHandler);
  return router;
};
