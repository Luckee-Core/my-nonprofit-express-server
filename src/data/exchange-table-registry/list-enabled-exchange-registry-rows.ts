import type { SupabaseClient } from '@supabase/supabase-js';
import type { ExchangeTableRegistryRow } from './types';

/**
 * Lists enabled exchange_table_registry rows ordered for costs aggregation.
 */
export const listEnabledExchangeRegistryRows = async (
  supabase: SupabaseClient,
): Promise<{ rows: ExchangeTableRegistryRow[] } | { error: string }> => {
  const { data, error } = await supabase
    .from('exchange_table_registry')
    .select('*')
    .eq('enabled', true)
    .order('sort_order', { ascending: true });

  if (error) {
    return { error: error.message };
  }
  return { rows: (data ?? []) as ExchangeTableRegistryRow[] };
};
