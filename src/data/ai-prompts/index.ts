import type { SupabaseClient } from '@supabase/supabase-js';

export type AiPromptRow = {
  id: string;
  type: string;
  name: string;
  version: number;
  is_active: boolean;
  content: { systemPrompt?: string } & Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

/**
 * Lists all ai_prompts rows ordered by type then version desc.
 */
export const listAiPrompts = async (supabase: SupabaseClient): Promise<AiPromptRow[]> => {
  const { data, error } = await supabase
    .from('ai_prompts')
    .select('*')
    .order('type', { ascending: true })
    .order('version', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []) as AiPromptRow[];
};

/**
 * Gets a single ai_prompts row by id.
 */
export const getAiPromptById = async (
  supabase: SupabaseClient,
  id: string,
): Promise<AiPromptRow | null> => {
  const { data, error } = await supabase.from('ai_prompts').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data as AiPromptRow | null;
};

/**
 * Gets the active ai_prompts row for a type.
 */
export const getActiveAiPromptByType = async (
  supabase: SupabaseClient,
  type: string,
): Promise<AiPromptRow | null> => {
  const { data, error } = await supabase
    .from('ai_prompts')
    .select('*')
    .eq('type', type)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return data as AiPromptRow | null;
};

/**
 * Creates a new version for a type, deactivating prior active rows.
 */
export const createAiPromptVersion = async (
  supabase: SupabaseClient,
  input: { type: string; name: string; systemPrompt: string },
): Promise<AiPromptRow> => {
  const { data: existing, error: listError } = await supabase
    .from('ai_prompts')
    .select('version')
    .eq('type', input.type)
    .order('version', { ascending: false })
    .limit(1);

  if (listError) {
    throw new Error(listError.message);
  }

  const nextVersion = ((existing?.[0] as { version?: number } | undefined)?.version ?? 0) + 1;

  const { error: deactivateError } = await supabase
    .from('ai_prompts')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('type', input.type)
    .eq('is_active', true);

  if (deactivateError) {
    throw new Error(deactivateError.message);
  }

  const { data, error } = await supabase
    .from('ai_prompts')
    .insert({
      type: input.type,
      name: input.name,
      version: nextVersion,
      is_active: true,
      content: { systemPrompt: input.systemPrompt },
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data as AiPromptRow;
};
