import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationFiling, FormationFilingStatus } from '../../db/types';

export type UpdateFormationFilingInput = {
  id: string;
  status?: FormationFilingStatus;
  filed_at?: string | null;
  confirmation_ref?: string;
  notes?: string;
};

/**
 * Update a filing tracker row.
 */
export const updateFormationFiling = async (
  supabase: SupabaseClient,
  input: UpdateFormationFilingInput,
): Promise<FormationFiling> => {
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.status !== undefined) patch.status = input.status;
  if (input.filed_at !== undefined) patch.filed_at = input.filed_at;
  if (input.confirmation_ref !== undefined) patch.confirmation_ref = input.confirmation_ref;
  if (input.notes !== undefined) patch.notes = input.notes;

  const { data, error } = await supabase
    .from('formation_filings')
    .update(patch)
    .eq('id', input.id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationFiling;
};
