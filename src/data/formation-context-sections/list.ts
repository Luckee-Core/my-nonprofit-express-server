import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationContextSection } from '../../db/types/formation-context';

/**
 * List all formation context sections ordered by sort_order.
 */
export const listFormationContextSections = async (
  supabase: SupabaseClient,
): Promise<FormationContextSection[]> => {
  const { data, error } = await supabase
    .from('formation_context_sections')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationContextSection[];
};
