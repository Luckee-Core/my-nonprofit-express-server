import { getManagedAnthropicClient, getManagedSupabaseClient } from '../managed';

export type SetupStatus = {
  supabase: 'ok' | 'missing' | 'error';
  anthropic: 'ok' | 'missing';
  supabaseMessage?: string;
};

/**
 * Report whether Supabase and Anthropic are configured and reachable.
 */
export const processGetSetupStatus = async (): Promise<SetupStatus> => {
  const supabaseClient = getManagedSupabaseClient();
  if (!supabaseClient) {
    return { supabase: 'missing', anthropic: getManagedAnthropicClient() ? 'ok' : 'missing' };
  }

  try {
    const { error } = await supabaseClient.from('formation_cases').select('id').limit(1);
    if (error) {
      return {
        supabase: 'error',
        supabaseMessage: error.message,
        anthropic: getManagedAnthropicClient() ? 'ok' : 'missing',
      };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      supabase: 'error',
      supabaseMessage: message,
      anthropic: getManagedAnthropicClient() ? 'ok' : 'missing',
    };
  }

  return {
    supabase: 'ok',
    anthropic: getManagedAnthropicClient() ? 'ok' : 'missing',
  };
};
