import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationCase } from '../../db/types';

export type CreateFormationCaseInput = {
  working_name: string;
  legal_name?: string;
  mission_statement?: string;
  charitable_purpose_summary?: string;
};

/**
 * Insert a new formation case row.
 */
export const createFormationCase = async (
  supabase: SupabaseClient,
  input: CreateFormationCaseInput,
): Promise<FormationCase> => {
  const now = new Date().toISOString();
  const row = {
    working_name: input.working_name.trim(),
    legal_name: (input.legal_name ?? input.working_name).trim(),
    mission_statement: input.mission_statement?.trim() ?? '',
    charitable_purpose_summary: input.charitable_purpose_summary?.trim() ?? '',
    status: 'draft' as const,
    registered_office_address: {},
    ein: '',
    fiscal_year_end_month: null,
    irs_exemption_status: 'not_started' as const,
    created_at: now,
    updated_at: now,
  };

  const { data, error } = await supabase.from('formation_cases').insert(row).select('*').single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationCase;
};
