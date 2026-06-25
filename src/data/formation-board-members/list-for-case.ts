import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationBoardMember } from '../../db/types';

/**
 * List board members for a formation case.
 */
export const listFormationBoardMembersForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationBoardMember[]> => {
  const { data, error } = await supabase
    .from('formation_board_members')
    .select('*')
    .eq('formation_case_id', formationCaseId)
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationBoardMember[];
};
