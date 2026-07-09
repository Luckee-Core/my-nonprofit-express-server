import type { Request, Response } from 'express';
import { getManagedSupabaseClient } from '../../managed';
import { processGenerateFormationCaseField } from '../process-generate-formation-case-field';

/**
 * POST /api/formation-case-fields/generate
 */
export const generateFormationCaseFieldHandler = async (req: Request, res: Response) => {
  console.log('📥 Generate formation case field');
  try {
    const supabase = getManagedSupabaseClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Supabase not configured' });
    }

    const formationCaseId =
      typeof req.body?.formationCaseId === 'string' ? req.body.formationCaseId.trim() : '';
    const fieldKey = typeof req.body?.fieldKey === 'string' ? req.body.fieldKey.trim() : '';

    if (!formationCaseId || !fieldKey) {
      return res.status(400).json({
        success: false,
        error: 'formationCaseId and fieldKey are required',
      });
    }

    const data = await processGenerateFormationCaseField(supabase, {
      formationCaseId,
      fieldKey,
    });

    console.log('📤 Generated formation case field', fieldKey);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Generate failed';
    console.error('❌ Generate formation case field:', message);
    return res.status(500).json({ success: false, error: message });
  }
};
