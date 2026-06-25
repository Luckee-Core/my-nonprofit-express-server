import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationAddress, FormationCase, IrsExemptionStatus, FormationCaseStatus } from '../../db/types';

export type UpdateFormationCaseInput = {
  id: string;
  working_name?: string;
  legal_name?: string;
  mission_statement?: string;
  charitable_purpose_summary?: string;
  status?: FormationCaseStatus;
  registered_office_address?: FormationAddress;
  ein?: string;
  fiscal_year_end_month?: number | null;
  irs_exemption_status?: IrsExemptionStatus;
};

/**
 * Patch a formation case by id.
 */
export const updateFormationCase = async (
  supabase: SupabaseClient,
  input: UpdateFormationCaseInput,
): Promise<FormationCase> => {
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.working_name !== undefined) patch.working_name = input.working_name.trim();
  if (input.legal_name !== undefined) patch.legal_name = input.legal_name.trim();
  if (input.mission_statement !== undefined) patch.mission_statement = input.mission_statement;
  if (input.charitable_purpose_summary !== undefined) {
    patch.charitable_purpose_summary = input.charitable_purpose_summary;
  }
  if (input.status !== undefined) patch.status = input.status;
  if (input.registered_office_address !== undefined) {
    patch.registered_office_address = input.registered_office_address;
  }
  if (input.ein !== undefined) patch.ein = input.ein.trim();
  if (input.fiscal_year_end_month !== undefined) patch.fiscal_year_end_month = input.fiscal_year_end_month;
  if (input.irs_exemption_status !== undefined) patch.irs_exemption_status = input.irs_exemption_status;

  const { data, error } = await supabase
    .from('formation_cases')
    .update(patch)
    .eq('id', input.id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationCase;
};
