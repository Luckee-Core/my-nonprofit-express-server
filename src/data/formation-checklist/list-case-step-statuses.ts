import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationCaseStepStatus } from '../../db/types';

/**
 * List step status rows for a formation case.
 */
export const listFormationCaseStepStatuses = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationCaseStepStatus[]> => {
  const { data, error } = await supabase
    .from('formation_case_step_status')
    .select('*')
    .eq('formation_case_id', formationCaseId);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationCaseStepStatus[];
};
