import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationAiFlowPrompt } from '../../db/types/formation-context';

export type CreateFormationAiFlowPromptVersionInput = {
  flow: string;
  name: string;
  system_prompt: string;
};

/**
 * Deactivate prior versions and insert a new active prompt version for a flow.
 */
export const createFormationAiFlowPromptVersion = async (
  supabase: SupabaseClient,
  input: CreateFormationAiFlowPromptVersionInput,
): Promise<FormationAiFlowPrompt> => {
  const { data: latestRows, error: latestError } = await supabase
    .from('formation_ai_flow_prompt')
    .select('version')
    .eq('flow', input.flow)
    .order('version', { ascending: false })
    .limit(1);

  if (latestError) {
    throw new Error(latestError.message);
  }

  const nextVersion = (latestRows?.[0]?.version ?? 0) + 1;

  const { error: deactivateError } = await supabase
    .from('formation_ai_flow_prompt')
    .update({ is_active: false })
    .eq('flow', input.flow);

  if (deactivateError) {
    throw new Error(deactivateError.message);
  }

  const { data, error } = await supabase
    .from('formation_ai_flow_prompt')
    .insert({
      flow: input.flow,
      name: input.name,
      version: nextVersion,
      system_prompt: input.system_prompt,
      is_active: true,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationAiFlowPrompt;
};
