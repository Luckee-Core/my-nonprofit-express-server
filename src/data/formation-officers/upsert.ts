import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationOfficer, FormationOfficerRole } from '../../db/types';

export type UpsertFormationOfficerInput = {
  formation_case_id: string;
  role: FormationOfficerRole;
  full_name: string;
  email?: string;
};

/**
 * Upsert an officer row for a formation case (one per role).
 */
export const upsertFormationOfficer = async (
  supabase: SupabaseClient,
  input: UpsertFormationOfficerInput,
): Promise<FormationOfficer> => {
  const now = new Date().toISOString();
  const row = {
    formation_case_id: input.formation_case_id,
    role: input.role,
    full_name: input.full_name.trim(),
    email: input.email?.trim() ?? '',
    updated_at: now,
    created_at: now,
  };

  const { data, error } = await supabase
    .from('formation_officers')
    .upsert(row, { onConflict: 'formation_case_id,role' })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationOfficer;
};
