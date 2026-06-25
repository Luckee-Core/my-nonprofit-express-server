import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createFormationBoardMember,
  deleteFormationBoardMember,
  listFormationBoardMembersForCase,
  updateFormationBoardMember,
  type CreateFormationBoardMemberInput,
  type UpdateFormationBoardMemberInput,
} from '../../data/formation-board-members';
import {
  listFormationOfficersForCase,
  upsertFormationOfficer,
  type UpsertFormationOfficerInput,
} from '../../data/formation-officers';
import type { FormationBoardMember, FormationOfficer } from '../../db/types';

export type FormationBoardBundle = {
  boardMembers: FormationBoardMember[];
  officers: FormationOfficer[];
};

/**
 * Load board members and officers for a case.
 */
export const processGetFormationBoardForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationBoardBundle> => {
  const [boardMembers, officers] = await Promise.all([
    listFormationBoardMembersForCase(supabase, formationCaseId),
    listFormationOfficersForCase(supabase, formationCaseId),
  ]);
  return { boardMembers, officers };
};

export const processCreateFormationBoardMember = async (
  supabase: SupabaseClient,
  input: CreateFormationBoardMemberInput,
): Promise<FormationBoardMember> => createFormationBoardMember(supabase, input);

export const processUpdateFormationBoardMember = async (
  supabase: SupabaseClient,
  input: UpdateFormationBoardMemberInput,
): Promise<FormationBoardMember> => updateFormationBoardMember(supabase, input);

export const processDeleteFormationBoardMember = async (
  supabase: SupabaseClient,
  id: string,
): Promise<void> => deleteFormationBoardMember(supabase, id);

export const processUpsertFormationOfficer = async (
  supabase: SupabaseClient,
  input: UpsertFormationOfficerInput,
): Promise<FormationOfficer> => upsertFormationOfficer(supabase, input);
