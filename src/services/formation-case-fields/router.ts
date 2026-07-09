import { Router } from 'express';
import { generateFormationCaseFieldHandler } from './routes/generate-handler';

/**
 * Formation case profile field AI generate router.
 */
export const createFormationCaseFieldsRouter = (): Router => {
  const router = Router();
  router.post('/generate', generateFormationCaseFieldHandler);
  return router;
};
