import type { Request, Response } from 'express';
import type { FormationFilingStatus } from '../../../db/types';
import { requireSupabaseClient } from '../../managed';
import {
  processListFormationFilingsForCase,
  processUpdateFormationFiling,
} from '../process-formation-filings';

const STATUSES: FormationFilingStatus[] = [
  'not_started',
  'in_progress',
  'submitted',
  'confirmed',
  'not_applicable',
];

/**
 * GET /api/formation-filings/list-for-case?formationCaseId=
 */
export const listFormationFilingsHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-filings/list-for-case');
  try {
    const formationCaseId =
      typeof req.query.formationCaseId === 'string' ? req.query.formationCaseId.trim() : '';
    if (!formationCaseId) {
      res.status(400).json({ success: false, error: 'formationCaseId is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processListFormationFilingsForCase(supabase, formationCaseId);
    console.log('📤 200 GET /api/formation-filings/list-for-case');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to list filings';
    console.error('❌ listFormationFilingsHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * PATCH /api/formation-filings/update
 */
export const updateFormationFilingHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 PATCH /api/formation-filings/update');
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'id is required' });
      return;
    }

    const status =
      typeof req.body?.status === 'string' && STATUSES.includes(req.body.status as FormationFilingStatus)
        ? (req.body.status as FormationFilingStatus)
        : undefined;

    const supabase = requireSupabaseClient();
    const data = await processUpdateFormationFiling(supabase, {
      id,
      status,
      filed_at:
        req.body?.filed_at === null
          ? null
          : typeof req.body?.filed_at === 'string'
            ? req.body.filed_at
            : undefined,
      confirmation_ref:
        typeof req.body?.confirmation_ref === 'string' ? req.body.confirmation_ref : undefined,
      notes: typeof req.body?.notes === 'string' ? req.body.notes : undefined,
    });

    console.log('📤 200 PATCH /api/formation-filings/update');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update filing';
    console.error('❌ updateFormationFilingHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
