import type { SupabaseClient } from '@supabase/supabase-js';
import {
  listFormationFilingsForCase,
  updateFormationFiling,
  type UpdateFormationFilingInput,
} from '../../data/formation-filings';
import type { FormationFiling } from '../../db/types';

/**
 * List filing tracker rows for a case.
 */
export const processListFormationFilingsForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationFiling[]> => listFormationFilingsForCase(supabase, formationCaseId);

/**
 * Update a filing tracker row.
 */
export const processUpdateFormationFiling = async (
  supabase: SupabaseClient,
  input: UpdateFormationFilingInput,
): Promise<FormationFiling> => updateFormationFiling(supabase, input);
