import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationAiFlowPrompt } from '../../db/types/formation-context';

/**
 * List all formation AI flow prompts ordered by flow and version desc.
 */
export const listFormationAiFlowPrompts = async (
  supabase: SupabaseClient,
): Promise<FormationAiFlowPrompt[]> => {
  const { data, error } = await supabase
    .from('formation_ai_flow_prompt')
    .select('*')
    .order('flow', { ascending: true })
    .order('version', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationAiFlowPrompt[];
};
