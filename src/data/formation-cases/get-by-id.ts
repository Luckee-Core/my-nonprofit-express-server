import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationCase } from '../../db/types';

/**
 * Fetch one formation case by id.
 */
export const getFormationCaseById = async (
  supabase: SupabaseClient,
  id: string,
): Promise<FormationCase | null> => {
  const { data, error } = await supabase.from('formation_cases').select('*').eq('id', id).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as FormationCase | null) ?? null;
};
