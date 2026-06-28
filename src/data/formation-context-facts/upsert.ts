import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationContextFact } from '../../db/types/formation-context';

export type UpsertFormationContextFactInput = {
  formation_case_id: string;
  section_id: string;
  fact_key: string;
  fact_value: string;
  sort_order?: number;
};

/**
 * Upsert a formation context fact by case, section, and fact_key.
 */
export const upsertFormationContextFact = async (
  supabase: SupabaseClient,
  input: UpsertFormationContextFactInput,
): Promise<FormationContextFact> => {
  const now = new Date().toISOString();
  const row = {
    formation_case_id: input.formation_case_id,
    section_id: input.section_id,
    fact_key: input.fact_key.trim(),
    fact_value: input.fact_value,
    sort_order: input.sort_order ?? 0,
    updated_at: now,
  };

  const { data, error } = await supabase
    .from('formation_context_facts')
    .upsert(row, { onConflict: 'formation_case_id,section_id,fact_key' })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationContextFact;
};
