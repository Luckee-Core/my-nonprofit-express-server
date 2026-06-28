import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationAiFlowPrompt } from '../../db/types/formation-context';

/**
 * Fetch a formation AI flow prompt row by id.
 */
export const getFormationAiFlowPromptById = async (
  supabase: SupabaseClient,
  id: string,
): Promise<FormationAiFlowPrompt | null> => {
  const { data, error } = await supabase
    .from('formation_ai_flow_prompt')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as FormationAiFlowPrompt | null) ?? null;
};
