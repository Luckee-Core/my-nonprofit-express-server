import { Router } from 'express';
import {
  createAiPromptVersionHandler,
  getAiPromptByIdHandler,
  listAiPromptsHandler,
} from './routes/ai-prompts-handlers';

/**
 * Tenant-scoped ai_prompts admin API.
 */
export const createAiPromptsRouter = (): Router => {
  const router = Router();
  router.get('/list', listAiPromptsHandler);
  router.post('/create-version', createAiPromptVersionHandler);
  router.get('/:id', getAiPromptByIdHandler);
  return router;
};
