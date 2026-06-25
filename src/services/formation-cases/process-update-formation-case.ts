import type { SupabaseClient } from '@supabase/supabase-js';
import { updateFormationCase, type UpdateFormationCaseInput } from '../../data/formation-cases/update';
import type { FormationCase } from '../../db/types';

/**
 * Patch a formation case.
 */
export const processUpdateFormationCase = async (
  supabase: SupabaseClient,
  input: UpdateFormationCaseInput,
): Promise<FormationCase> => {
  return updateFormationCase(supabase, input);
};
