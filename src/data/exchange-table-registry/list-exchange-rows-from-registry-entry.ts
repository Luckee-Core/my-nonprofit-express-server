import type { SupabaseClient } from '@supabase/supabase-js';
import type { ExchangeTableRegistryRow } from './types';

export type RegistryExchangeSourceRow = {
  exchange_id: string;
  status: string;
  input_tokens: number | null;
  output_tokens: number | null;
  model_used: string | null;
  estimated_usd: number | null;
  occurred_at: string;
  formation_case_id: string | null;
};

const isSafeColumnName = (name: string): boolean => /^[a-z_][a-z0-9_]*$/i.test(name);

const asInt = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const asString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

/**
 * Reads exchange rows for one registry entry.
 */
export const listExchangeRowsFromRegistryEntry = async (
  supabase: SupabaseClient,
  entry: ExchangeTableRegistryRow,
  limit: number,
  filters: { formationCaseId?: string } = {},
): Promise<{ rows: RegistryExchangeSourceRow[] } | { error: string }> => {
  const lim = Math.min(Math.max(limit, 1), 200);
  const columnSet = new Set<string>(['id', 'status', 'formation_case_id']);
  for (const column of [
    entry.occurred_at_column,
    entry.input_tokens_column,
    entry.output_tokens_column,
    entry.model_column,
  ]) {
    if (column && isSafeColumnName(column)) {
      columnSet.add(column);
    }
  }

  let query = supabase
    .from(entry.table_name)
    .select([...columnSet].join(', '))
    .order(entry.occurred_at_column, { ascending: false })
    .limit(lim);

  if (filters.formationCaseId) {
    query = query.eq('formation_case_id', filters.formationCaseId);
  }

  const { data, error } = await query;
  if (error) {
    return { error: error.message };
  }

  const rows = (data ?? []).map((raw) => {
    const row = raw as unknown as Record<string, unknown>;
    return {
      exchange_id: String(row.id),
      status: String(row.status ?? ''),
      input_tokens: asInt(row[entry.input_tokens_column]),
      output_tokens: asInt(row[entry.output_tokens_column]),
      model_used: entry.model_column ? asString(row[entry.model_column]) : null,
      estimated_usd: null,
      occurred_at: String(row[entry.occurred_at_column] ?? ''),
      formation_case_id: asString(row.formation_case_id),
    };
  });

  return { rows };
};
