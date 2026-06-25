import type { Request, Response } from 'express';
import type { FormationChecklistStepStatus } from '../../../db/types';
import { requireSupabaseClient } from '../../managed';
import { processUpdateFormationChecklistStep } from '../process-formation-checklist';

const STATUSES: FormationChecklistStepStatus[] = ['not_started', 'in_progress', 'complete', 'skipped'];

/**
 * PATCH /api/formation-checklist/update-step
 */
export const updateFormationChecklistStepHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 PATCH /api/formation-checklist/update-step');
  try {
    const formation_case_id =
      typeof req.body?.formation_case_id === 'string' ? req.body.formation_case_id.trim() : '';
    const checklist_step_id =
      typeof req.body?.checklist_step_id === 'string' ? req.body.checklist_step_id.trim() : '';
    const status =
      typeof req.body?.status === 'string' &&
      STATUSES.includes(req.body.status as FormationChecklistStepStatus)
        ? (req.body.status as FormationChecklistStepStatus)
        : null;

    if (!formation_case_id || !checklist_step_id || !status) {
      res.status(400).json({ success: false, error: 'formation_case_id, checklist_step_id, and status are required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processUpdateFormationChecklistStep(supabase, {
      formation_case_id,
      checklist_step_id,
      status,
      notes: typeof req.body?.notes === 'string' ? req.body.notes : undefined,
    });

    console.log('📤 200 PATCH /api/formation-checklist/update-step');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update checklist step';
    console.error('❌ updateFormationChecklistStepHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
