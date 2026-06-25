import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationCase } from '../../db/types';

/**
 * List all formation cases ordered by most recently updated.
 */
export const listFormationCases = async (supabase: SupabaseClient): Promise<FormationCase[]> => {
  const { data, error } = await supabase
    .from('formation_cases')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationCase[];
};
