import { Router } from 'express';
import {
  generateFormationDocumentHandler,
  listFormationDocumentsHandler,
  updateFormationDocumentHandler,
} from './routes/formation-documents-handlers';

/**
 * Formation document routes.
 */
export const createFormationDocumentsRouter = (): Router => {
  const router = Router();
  router.get('/list-for-case', listFormationDocumentsHandler);
  router.post('/generate', generateFormationDocumentHandler);
  router.patch('/update', updateFormationDocumentHandler);
  return router;
};
