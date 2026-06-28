import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Delete a formation context fact by id.
 */
export const deleteFormationContextFact = async (
  supabase: SupabaseClient,
  id: string,
): Promise<void> => {
  const { error } = await supabase.from('formation_context_facts').delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};
