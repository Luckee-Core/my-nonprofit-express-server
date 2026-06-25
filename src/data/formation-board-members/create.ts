import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationBoardMember } from '../../db/types';
import type { FormationAddress } from '../../db/types';

export type CreateFormationBoardMemberInput = {
  formation_case_id: string;
  full_name: string;
  email?: string;
  phone?: string;
  address?: FormationAddress;
  is_incorporator?: boolean;
  sort_order?: number;
};

/**
 * Insert a board member for a formation case.
 */
export const createFormationBoardMember = async (
  supabase: SupabaseClient,
  input: CreateFormationBoardMemberInput,
): Promise<FormationBoardMember> => {
  const now = new Date().toISOString();
  const row = {
    formation_case_id: input.formation_case_id,
    full_name: input.full_name.trim(),
    email: input.email?.trim() ?? '',
    phone: input.phone?.trim() ?? '',
    address: input.address ?? {},
    is_incorporator: input.is_incorporator ?? true,
    sort_order: input.sort_order ?? 0,
    created_at: now,
    updated_at: now,
  };

  const { data, error } = await supabase.from('formation_board_members').insert(row).select('*').single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationBoardMember;
};
