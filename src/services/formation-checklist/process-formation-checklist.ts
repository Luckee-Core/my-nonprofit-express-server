import type { SupabaseClient } from '@supabase/supabase-js';
import {
  listFormationCaseStepStatuses,
  listFormationChecklistSteps,
  updateFormationCaseStepStatus,
  type UpdateFormationCaseStepStatusInput,
} from '../../data/formation-checklist';
import type { FormationCaseStepStatus, FormationChecklistStep } from '../../db/types';

export type FormationChecklistBundle = {
  steps: FormationChecklistStep[];
  stepStatuses: FormationCaseStepStatus[];
};

/**
 * Load checklist steps and per-case statuses.
 */
export const processGetFormationChecklistForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationChecklistBundle> => {
  const [steps, stepStatuses] = await Promise.all([
    listFormationChecklistSteps(supabase),
    listFormationCaseStepStatuses(supabase, formationCaseId),
  ]);

  return { steps, stepStatuses };
};

/**
 * Update one checklist step status for a case.
 */
export const processUpdateFormationChecklistStep = async (
  supabase: SupabaseClient,
  input: UpdateFormationCaseStepStatusInput,
): Promise<FormationCaseStepStatus> => {
  return updateFormationCaseStepStatus(supabase, input);
};
