import { Router } from 'express';
import {
  createFormationBoardMemberHandler,
  deleteFormationBoardMemberHandler,
  getFormationBoardHandler,
  updateFormationBoardMemberHandler,
  upsertFormationOfficerHandler,
} from './routes/formation-board-handlers';

/**
 * Formation board and officer routes.
 */
export const createFormationBoardRouter = (): Router => {
  const router = Router();
  router.get('/get-for-case', getFormationBoardHandler);
  router.post('/create-member', createFormationBoardMemberHandler);
  router.patch('/update-member', updateFormationBoardMemberHandler);
  router.delete('/delete-member', deleteFormationBoardMemberHandler);
  router.post('/upsert-officer', upsertFormationOfficerHandler);
  return router;
};
