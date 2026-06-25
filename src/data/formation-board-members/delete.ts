import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Delete a board member by id.
 */
export const deleteFormationBoardMember = async (supabase: SupabaseClient, id: string): Promise<void> => {
  const { error } = await supabase.from('formation_board_members').delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};
