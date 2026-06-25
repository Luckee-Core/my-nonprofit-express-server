import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationCaseStepStatus, FormationChecklistStepStatus } from '../../db/types';

export type UpdateFormationCaseStepStatusInput = {
  formation_case_id: string;
  checklist_step_id: string;
  status: FormationChecklistStepStatus;
  notes?: string;
};

/**
 * Update one checklist step status for a case.
 */
export const updateFormationCaseStepStatus = async (
  supabase: SupabaseClient,
  input: UpdateFormationCaseStepStatusInput,
): Promise<FormationCaseStepStatus> => {
  const patch = {
    status: input.status,
    notes: input.notes ?? '',
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('formation_case_step_status')
    .update(patch)
    .eq('formation_case_id', input.formation_case_id)
    .eq('checklist_step_id', input.checklist_step_id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationCaseStepStatus;
};
