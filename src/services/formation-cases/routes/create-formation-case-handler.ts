import type { Request, Response } from 'express';
import { requireSupabaseClient } from '../../managed';
import { processCreateFormationCase } from '../process-create-formation-case';

/**
 * POST /api/formation-cases/create
 */
export const createFormationCaseHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 POST /api/formation-cases/create');
  try {
    const working_name = typeof req.body?.working_name === 'string' ? req.body.working_name.trim() : '';
    if (!working_name) {
      res.status(400).json({ success: false, error: 'working_name is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processCreateFormationCase(supabase, {
      working_name,
      legal_name: typeof req.body?.legal_name === 'string' ? req.body.legal_name : undefined,
      mission_statement:
        typeof req.body?.mission_statement === 'string' ? req.body.mission_statement : undefined,
      charitable_purpose_summary:
        typeof req.body?.charitable_purpose_summary === 'string'
          ? req.body.charitable_purpose_summary
          : undefined,
    });

    console.log('📤 200 POST /api/formation-cases/create');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create formation case';
    console.error('❌ createFormationCaseHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
