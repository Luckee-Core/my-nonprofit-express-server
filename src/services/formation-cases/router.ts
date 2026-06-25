import { Router } from 'express';
import { createFormationCaseHandler } from './routes/create-formation-case-handler';
import { getFormationCaseByIdHandler } from './routes/get-formation-case-by-id-handler';
import { listFormationCasesHandler } from './routes/list-formation-cases-handler';
import { updateFormationCaseHandler } from './routes/update-formation-case-handler';

/**
 * Formation case CRUD routes.
 */
export const createFormationCasesRouter = (): Router => {
  const router = Router();
  router.get('/list', listFormationCasesHandler);
  router.post('/create', createFormationCaseHandler);
  router.get('/get-by-id', getFormationCaseByIdHandler);
  router.patch('/update', updateFormationCaseHandler);
  return router;
};
