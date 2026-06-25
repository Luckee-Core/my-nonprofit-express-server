import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationAddress, FormationBoardMember } from '../../db/types';

export type UpdateFormationBoardMemberInput = {
  id: string;
  full_name?: string;
  email?: string;
  phone?: string;
  address?: FormationAddress;
  is_incorporator?: boolean;
  sort_order?: number;
};

/**
 * Update a board member row.
 */
export const updateFormationBoardMember = async (
  supabase: SupabaseClient,
  input: UpdateFormationBoardMemberInput,
): Promise<FormationBoardMember> => {
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.full_name !== undefined) patch.full_name = input.full_name.trim();
  if (input.email !== undefined) patch.email = input.email.trim();
  if (input.phone !== undefined) patch.phone = input.phone.trim();
  if (input.address !== undefined) patch.address = input.address;
  if (input.is_incorporator !== undefined) patch.is_incorporator = input.is_incorporator;
  if (input.sort_order !== undefined) patch.sort_order = input.sort_order;

  const { data, error } = await supabase
    .from('formation_board_members')
    .update(patch)
    .eq('id', input.id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationBoardMember;
};
