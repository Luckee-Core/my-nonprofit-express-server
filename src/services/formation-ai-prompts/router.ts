import { Router } from 'express';
import {
  createFormationAiPromptVersionHandler,
  getFormationAiPromptByIdHandler,
  listFormationAiPromptsHandler,
} from '../formation-context/routes/formation-workspace-handlers';

/**
 * Formation AI prompts admin API router.
 */
export const createFormationAiPromptsRouter = (): Router => {
  const router = Router();
  router.get('/list', listFormationAiPromptsHandler);
  router.post('/create-version', createFormationAiPromptVersionHandler);
  router.get('/:id', getFormationAiPromptByIdHandler);
  return router;
};
