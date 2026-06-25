import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationFiling, FormationFilingType } from '../../db/types';

export type InsertFormationFilingInput = {
  formation_case_id: string;
  filing_type: FormationFilingType;
};

/**
 * Batch insert initial filing tracker rows for a new case.
 */
export const insertFormationFilingsBatch = async (
  supabase: SupabaseClient,
  rows: InsertFormationFilingInput[],
): Promise<void> => {
  if (rows.length === 0) {
    return;
  }

  const payload = rows.map((row) => ({
    formation_case_id: row.formation_case_id,
    filing_type: row.filing_type,
    status: 'not_started' as const,
    confirmation_ref: '',
    notes: '',
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from('formation_filings').insert(payload);

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * List filing rows for a formation case.
 */
export const listFormationFilingsForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationFiling[]> => {
  const { data, error } = await supabase
    .from('formation_filings')
    .select('*')
    .eq('formation_case_id', formationCaseId);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationFiling[];
};
