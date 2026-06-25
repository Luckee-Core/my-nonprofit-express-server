import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationOfficer } from '../../db/types';

/**
 * List officers for a formation case.
 */
export const listFormationOfficersForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationOfficer[]> => {
  const { data, error } = await supabase
    .from('formation_officers')
    .select('*')
    .eq('formation_case_id', formationCaseId);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationOfficer[];
};
