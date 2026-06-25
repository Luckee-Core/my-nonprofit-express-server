import type { Request, Response } from 'express';
import type { FormationCaseStatus, IrsExemptionStatus } from '../../../db/types';
import { requireSupabaseClient } from '../../managed';
import { processUpdateFormationCase } from '../process-update-formation-case';

const CASE_STATUSES: FormationCaseStatus[] = [
  'draft',
  'in_progress',
  'incorporated',
  'exempt_pending',
  'active',
  'archived',
];

const IRS_STATUSES: IrsExemptionStatus[] = ['not_started', 'submitted', 'approved', 'denied'];

/**
 * PATCH /api/formation-cases/update
 */
export const updateFormationCaseHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 PATCH /api/formation-cases/update');
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'id is required' });
      return;
    }

    const status =
      typeof req.body?.status === 'string' && CASE_STATUSES.includes(req.body.status as FormationCaseStatus)
        ? (req.body.status as FormationCaseStatus)
        : undefined;

    const irs_exemption_status =
      typeof req.body?.irs_exemption_status === 'string' &&
      IRS_STATUSES.includes(req.body.irs_exemption_status as IrsExemptionStatus)
        ? (req.body.irs_exemption_status as IrsExemptionStatus)
        : undefined;

    const supabase = requireSupabaseClient();
    const data = await processUpdateFormationCase(supabase, {
      id,
      working_name: typeof req.body?.working_name === 'string' ? req.body.working_name : undefined,
      legal_name: typeof req.body?.legal_name === 'string' ? req.body.legal_name : undefined,
      mission_statement:
        typeof req.body?.mission_statement === 'string' ? req.body.mission_statement : undefined,
      charitable_purpose_summary:
        typeof req.body?.charitable_purpose_summary === 'string'
          ? req.body.charitable_purpose_summary
          : undefined,
      status,
      registered_office_address:
        req.body?.registered_office_address && typeof req.body.registered_office_address === 'object'
          ? req.body.registered_office_address
          : undefined,
      ein: typeof req.body?.ein === 'string' ? req.body.ein : undefined,
      fiscal_year_end_month:
        typeof req.body?.fiscal_year_end_month === 'number' ? req.body.fiscal_year_end_month : undefined,
      irs_exemption_status,
    });

    console.log('📤 200 PATCH /api/formation-cases/update');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update formation case';
    console.error('❌ updateFormationCaseHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
