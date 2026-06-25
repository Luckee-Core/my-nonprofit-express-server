import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationChecklistStepStatus } from '../../db/types';

export type InsertFormationCaseStepStatusInput = {
  formation_case_id: string;
  checklist_step_id: string;
  status?: FormationChecklistStepStatus;
};

/**
 * Batch insert initial step status rows for a new case.
 */
export const insertFormationCaseStepStatusesBatch = async (
  supabase: SupabaseClient,
  rows: InsertFormationCaseStepStatusInput[],
): Promise<void> => {
  if (rows.length === 0) {
    return;
  }

  const payload = rows.map((row) => ({
    formation_case_id: row.formation_case_id,
    checklist_step_id: row.checklist_step_id,
    status: row.status ?? 'not_started',
    notes: '',
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from('formation_case_step_status').insert(payload);

  if (error) {
    throw new Error(error.message);
  }
};
