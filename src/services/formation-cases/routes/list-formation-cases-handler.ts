import type { Request, Response } from 'express';
import { requireSupabaseClient } from '../../managed';
import { processListFormationCases } from '../process-list-formation-cases';

/**
 * GET /api/formation-cases/list
 */
export const listFormationCasesHandler = async (_req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-cases/list');
  try {
    const supabase = requireSupabaseClient();
    const data = await processListFormationCases(supabase);
    console.log('📤 200 GET /api/formation-cases/list');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to list formation cases';
    console.error('❌ listFormationCasesHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
