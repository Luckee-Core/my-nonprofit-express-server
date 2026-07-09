import type { SupabaseClient } from '@supabase/supabase-js';
import { estimateAnthropicMessageCostUsd } from '../../utils/ai/estimate-anthropic-message-cost-usd';
import { listEnabledExchangeRegistryRows } from '../../data/exchange-table-registry/list-enabled-exchange-registry-rows';
import { listExchangeRowsFromRegistryEntry } from '../../data/exchange-table-registry/list-exchange-rows-from-registry-entry';
import { FORMATION_CASE_FIELD_CONFIGS } from '../../constants/formation-case-fields';

export type ListedExchangeRow = {
  exchangeId: string;
  logicalKey: string;
  flowLabel: string;
  status: string;
  modelUsed: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  estimatedCostUsd: number;
  occurredAt: string;
  contextLabel: string;
  formationCaseId: string | null;
};

export type ListRegistryExchangesResult = {
  rows: ListedExchangeRow[];
  summary: { count: number; totalEstimatedCostUsd: number };
};

const FLOW_LABELS: Record<string, string> = {
  formation_mission_studio: 'Mission studio',
  formation_charitable_purpose_studio: 'Charitable purpose studio',
  formation_articles_studio: 'Articles studio',
  formation_bylaws_studio: 'Bylaws studio',
  formation_conflict_policy_studio: 'Conflict policy studio',
  formation_board_consent_studio: 'Board consent studio',
};

for (const config of Object.values(FORMATION_CASE_FIELD_CONFIGS)) {
  FLOW_LABELS[`${config.tablePrefix.replace(/_generate$/, '')}_generate`] =
    `${config.label} generate`;
  FLOW_LABELS[config.tablePrefix] = `${config.label} generate`;
}

// logical_key seeds use formation_case_*_generate without trailing inconsistency
FLOW_LABELS.formation_case_working_name_generate = 'Working name generate';
FLOW_LABELS.formation_case_legal_name_generate = 'Legal name generate';
FLOW_LABELS.formation_case_mission_statement_generate = 'Mission statement generate';
FLOW_LABELS.formation_case_charitable_purpose_generate = 'Charitable purpose generate';
FLOW_LABELS.formation_case_address_street_generate = 'Address street generate';
FLOW_LABELS.formation_case_address_city_generate = 'Address city generate';
FLOW_LABELS.formation_case_address_state_generate = 'Address state generate';
FLOW_LABELS.formation_case_address_zip_generate = 'Address ZIP generate';
FLOW_LABELS.formation_case_ein_generate = 'EIN generate';
FLOW_LABELS.formation_case_fiscal_year_end_month_generate = 'Fiscal year end month generate';
FLOW_LABELS.formation_case_irs_exemption_status_generate = 'IRS exemption status generate';

/**
 * Lists exchanges from all enabled exchange_table_registry rows.
 */
export const processListRegistryExchanges = async (
  supabase: SupabaseClient,
  input: { limit?: number; formationCaseId?: string } = {},
): Promise<ListRegistryExchangesResult | { error: string }> => {
  const perSourceLimit = Math.min(Math.max(input.limit ?? 100, 1), 200);
  const registryResult = await listEnabledExchangeRegistryRows(supabase);
  if ('error' in registryResult) {
    return { error: registryResult.error };
  }

  const caseNameById = new Map<string, string>();
  const merged: ListedExchangeRow[] = [];

  for (const entry of registryResult.rows) {
    const result = await listExchangeRowsFromRegistryEntry(supabase, entry, perSourceLimit, {
      formationCaseId: input.formationCaseId,
    });
    if ('error' in result) {
      console.warn(`⚠️ Registry source "${entry.logical_key}" skipped: ${result.error}`);
      continue;
    }

    for (const row of result.rows) {
      let caseLabel = '';
      if (row.formation_case_id) {
        if (!caseNameById.has(row.formation_case_id)) {
          const { data } = await supabase
            .from('formation_cases')
            .select('working_name, legal_name')
            .eq('id', row.formation_case_id)
            .maybeSingle();
          const name =
            (data as { working_name?: string; legal_name?: string } | null)?.working_name ||
            (data as { working_name?: string; legal_name?: string } | null)?.legal_name ||
            'Untitled';
          caseNameById.set(row.formation_case_id, name);
        }
        caseLabel = caseNameById.get(row.formation_case_id) ?? '';
      }

      const flowLabel = FLOW_LABELS[entry.logical_key] ?? entry.logical_key;
      const estimated =
        estimateAnthropicMessageCostUsd(
          row.model_used ?? '',
          row.input_tokens ?? 0,
          row.output_tokens ?? 0,
        ) ?? 0;

      merged.push({
        exchangeId: row.exchange_id,
        logicalKey: entry.logical_key,
        flowLabel,
        status: row.status,
        modelUsed: row.model_used,
        inputTokens: row.input_tokens,
        outputTokens: row.output_tokens,
        estimatedCostUsd: estimated,
        occurredAt: row.occurred_at,
        contextLabel: caseLabel ? `${caseLabel} · ${flowLabel}` : flowLabel,
        formationCaseId: row.formation_case_id,
      });
    }
  }

  merged.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  const rows = merged.slice(0, perSourceLimit);
  const totalEstimatedCostUsd = rows.reduce((sum, row) => sum + row.estimatedCostUsd, 0);

  return {
    rows,
    summary: { count: rows.length, totalEstimatedCostUsd },
  };
};
