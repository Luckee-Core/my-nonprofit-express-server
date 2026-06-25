import type { SupabaseClient } from '@supabase/supabase-js';

export type FormationAiFlowPrompt = {
  id: string;
  flow: string;
  name: string;
  version: number;
  system_prompt: string;
  is_active: boolean;
  created_at: string;
};

/**
 * Fetch the active system prompt for an AI flow.
 */
export const getActiveFormationAiFlowPrompt = async (
  supabase: SupabaseClient,
  flow: string,
): Promise<FormationAiFlowPrompt | null> => {
  const { data, error } = await supabase
    .from('formation_ai_flow_prompt')
    .select('*')
    .eq('flow', flow)
    .eq('is_active', true)
    .order('version', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as FormationAiFlowPrompt | null) ?? null;
};
