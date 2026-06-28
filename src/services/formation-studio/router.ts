import { Router } from 'express';
import {
  getFormationStudioLedgerHandler,
  postFormationStudioApplyHandler,
  postFormationStudioMessageHandler,
} from '../formation-context/routes/formation-workspace-handlers';

/**
 * Formation AI studio API router (all domains via :domain param).
 */
export const createFormationStudioRouter = (): Router => {
  const router = Router();
  router.get('/:domain/ledger', getFormationStudioLedgerHandler);
  router.post('/:domain/message', postFormationStudioMessageHandler);
  router.post('/:domain/apply', postFormationStudioApplyHandler);
  return router;
};
