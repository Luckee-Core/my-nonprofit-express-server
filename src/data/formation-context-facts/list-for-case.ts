import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationContextFact } from '../../db/types/formation-context';

/**
 * List formation context facts for a case.
 */
export const listFormationContextFactsForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationContextFact[]> => {
  const { data, error } = await supabase
    .from('formation_context_facts')
    .select('*')
    .eq('formation_case_id', formationCaseId)
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationContextFact[];
};
