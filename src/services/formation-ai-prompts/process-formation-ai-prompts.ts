import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createFormationAiFlowPromptVersion,
  getFormationAiFlowPromptById,
  listFormationAiFlowPrompts,
  type CreateFormationAiFlowPromptVersionInput,
} from '../../data/formation-ai-flow-prompt';

/**
 * List all formation AI flow prompts.
 */
export const processListFormationAiPrompts = async (supabase: SupabaseClient) =>
  listFormationAiFlowPrompts(supabase);

/**
 * Get one formation AI flow prompt by id.
 */
export const processGetFormationAiPromptById = async (supabase: SupabaseClient, id: string) => {
  const row = await getFormationAiFlowPromptById(supabase, id);
  if (!row) {
    throw new Error('AI prompt not found.');
  }
  return row;
};

/**
 * Create a new active version for a formation AI flow prompt.
 */
export const processCreateFormationAiPromptVersion = async (
  supabase: SupabaseClient,
  input: CreateFormationAiFlowPromptVersionInput,
) => createFormationAiFlowPromptVersion(supabase, input);
