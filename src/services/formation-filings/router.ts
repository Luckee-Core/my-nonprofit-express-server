import { Router } from 'express';
import {
  listFormationFilingsHandler,
  updateFormationFilingHandler,
} from './routes/formation-filings-handlers';

/**
 * Formation filing tracker routes.
 */
export const createFormationFilingsRouter = (): Router => {
  const router = Router();
  router.get('/list-for-case', listFormationFilingsHandler);
  router.patch('/update', updateFormationFilingHandler);
  return router;
};
