import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationChecklistStep } from '../../db/types';

/**
 * List all seeded checklist step definitions.
 */
export const listFormationChecklistSteps = async (
  supabase: SupabaseClient,
): Promise<FormationChecklistStep[]> => {
  const { data, error } = await supabase
    .from('formation_checklist_steps')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationChecklistStep[];
};
