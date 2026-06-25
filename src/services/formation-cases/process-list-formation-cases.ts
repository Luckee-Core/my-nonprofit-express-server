import type { SupabaseClient } from '@supabase/supabase-js';
import { listFormationCases } from '../../data/formation-cases/list';
import type { FormationCase } from '../../db/types';

/**
 * List all formation cases.
 */
export const processListFormationCases = async (supabase: SupabaseClient): Promise<FormationCase[]> => {
  return listFormationCases(supabase);
};
