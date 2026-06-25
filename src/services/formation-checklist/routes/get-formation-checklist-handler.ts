import type { Request, Response } from 'express';
import { requireSupabaseClient } from '../../managed';
import { processGetFormationChecklistForCase } from '../process-formation-checklist';

/**
 * GET /api/formation-checklist/get-for-case?formationCaseId=
 */
export const getFormationChecklistHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-checklist/get-for-case');
  try {
    const formationCaseId =
      typeof req.query.formationCaseId === 'string' ? req.query.formationCaseId.trim() : '';
    if (!formationCaseId) {
      res.status(400).json({ success: false, error: 'formationCaseId is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processGetFormationChecklistForCase(supabase, formationCaseId);
    console.log('📤 200 GET /api/formation-checklist/get-for-case');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to get checklist';
    console.error('❌ getFormationChecklistHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
