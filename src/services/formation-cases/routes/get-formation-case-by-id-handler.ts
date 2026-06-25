import type { Request, Response } from 'express';
import { requireSupabaseClient } from '../../managed';
import { processGetFormationCaseBundle } from '../process-get-formation-case-bundle';

/**
 * GET /api/formation-cases/get-by-id?id=
 */
export const getFormationCaseByIdHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-cases/get-by-id');
  try {
    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'id query param is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processGetFormationCaseBundle(supabase, id);
    if (!data) {
      res.status(404).json({ success: false, error: 'Formation case not found' });
      return;
    }

    console.log('📤 200 GET /api/formation-cases/get-by-id');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to get formation case';
    console.error('❌ getFormationCaseByIdHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
