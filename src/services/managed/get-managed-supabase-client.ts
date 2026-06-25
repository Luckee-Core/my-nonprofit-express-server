import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null | undefined;

/**
 * Express-only Supabase client (service role).
 * Returns null when SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is unset.
 */
export const getManagedSupabaseClient = (): SupabaseClient | null => {
  if (cached !== undefined) {
    return cached;
  }
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    cached = null;
    return null;
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
};

/**
 * Returns the managed Supabase client or throws when not configured.
 */
export const requireSupabaseClient = (): SupabaseClient => {
  const client = getManagedSupabaseClient();
  if (!client) {
    throw new Error(
      'Supabase is required: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the Express server.',
    );
  }
  return client;
};
