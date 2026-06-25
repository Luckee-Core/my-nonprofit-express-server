import { Router } from 'express';
import { getFormationChecklistHandler } from './routes/get-formation-checklist-handler';
import { updateFormationChecklistStepHandler } from './routes/update-formation-checklist-step-handler';

/**
 * Formation checklist routes.
 */
export const createFormationChecklistRouter = (): Router => {
  const router = Router();
  router.get('/get-for-case', getFormationChecklistHandler);
  router.patch('/update-step', updateFormationChecklistStepHandler);
  return router;
};
