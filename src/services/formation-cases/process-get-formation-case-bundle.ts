import type { SupabaseClient } from '@supabase/supabase-js';
import { getFormationCaseById } from '../../data/formation-cases/get-by-id';
import { listFormationBoardMembersForCase } from '../../data/formation-board-members';
import {
  listFormationCaseStepStatuses,
  listFormationChecklistSteps,
} from '../../data/formation-checklist';
import { listFormationDocumentsForCase } from '../../data/formation-documents';
import { listFormationFilingsForCase } from '../../data/formation-filings';
import { listFormationOfficersForCase } from '../../data/formation-officers';
import type {
  FormationBoardMember,
  FormationCase,
  FormationCaseStepStatus,
  FormationChecklistStep,
  FormationDocument,
  FormationFiling,
  FormationOfficer,
} from '../../db/types';

export type FormationCaseBundle = {
  formationCase: FormationCase;
  checklistSteps: FormationChecklistStep[];
  stepStatuses: FormationCaseStepStatus[];
  boardMembers: FormationBoardMember[];
  officers: FormationOfficer[];
  documents: FormationDocument[];
  filings: FormationFiling[];
};

/**
 * Load a formation case and all related rows for the wizard detail view.
 */
export const processGetFormationCaseBundle = async (
  supabase: SupabaseClient,
  id: string,
): Promise<FormationCaseBundle | null> => {
  const formationCase = await getFormationCaseById(supabase, id);
  if (!formationCase) {
    return null;
  }

  const [checklistSteps, stepStatuses, boardMembers, officers, documents, filings] = await Promise.all([
    listFormationChecklistSteps(supabase),
    listFormationCaseStepStatuses(supabase, id),
    listFormationBoardMembersForCase(supabase, id),
    listFormationOfficersForCase(supabase, id),
    listFormationDocumentsForCase(supabase, id),
    listFormationFilingsForCase(supabase, id),
  ]);

  return {
    formationCase,
    checklistSteps,
    stepStatuses,
    boardMembers,
    officers,
    documents,
    filings,
  };
};
