import type { SupabaseClient } from '@supabase/supabase-js';
import {
  deleteFormationContextFact,
  listFormationContextFactsForCase,
  upsertFormationContextFact,
  type UpsertFormationContextFactInput,
} from '../../data/formation-context-facts';
import { listFormationContextSections } from '../../data/formation-context-sections';

/**
 * List context sections and facts for a formation case.
 */
export const processListFormationContext = async (
  supabase: SupabaseClient,
  formationCaseId: string,
) => {
  const [sections, facts] = await Promise.all([
    listFormationContextSections(supabase),
    listFormationContextFactsForCase(supabase, formationCaseId),
  ]);
  return { sections, facts };
};

/**
 * Upsert a formation context fact.
 */
export const processUpsertFormationContextFact = async (
  supabase: SupabaseClient,
  input: UpsertFormationContextFactInput,
) => upsertFormationContextFact(supabase, input);

/**
 * Delete a formation context fact by id.
 */
export const processDeleteFormationContextFact = async (
  supabase: SupabaseClient,
  id: string,
) => {
  await deleteFormationContextFact(supabase, id);
};
