import type { SupabaseClient } from '@supabase/supabase-js';
import { DEFAULT_FORMATION_FILING_TYPES } from '../../constants/default-formation-filing-types';
import {
  createFormationCase,
  type CreateFormationCaseInput,
} from '../../data/formation-cases/create';
import type { FormationCase } from '../../db/types';
import {
  insertFormationCaseStepStatusesBatch,
  listFormationChecklistSteps,
} from '../../data/formation-checklist';
import { insertFormationFilingsBatch } from '../../data/formation-filings';

/**
 * Create a formation case and seed checklist step statuses and filing trackers.
 */
export const processCreateFormationCase = async (
  supabase: SupabaseClient,
  input: CreateFormationCaseInput,
): Promise<FormationCase> => {
  const formationCase = await createFormationCase(supabase, input);

  const steps = await listFormationChecklistSteps(supabase);
  await insertFormationCaseStepStatusesBatch(
    supabase,
    steps.map((step) => ({
      formation_case_id: formationCase.id,
      checklist_step_id: step.id,
    })),
  );

  await insertFormationFilingsBatch(
    supabase,
    DEFAULT_FORMATION_FILING_TYPES.map((filing_type) => ({
      formation_case_id: formationCase.id,
      filing_type,
    })),
  );

  return formationCase;
};
