import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationStudioDomainConfig } from '../../constants/formation-studio-domains';

export type StudioStructuredResponse = {
  content?: string;
  suggestedValue?: string;
  rationale?: string;
};

export type StudioLedgerRow = {
  requestId: string;
  exchangeId: string;
  responseId: string | null;
  userContent: string;
  assistantContent: string;
  suggestedValue: string;
  rationale: string;
  status: string;
  createdAt: string;
};

const requestsTable = (config: FormationStudioDomainConfig) => `${config.tablePrefix}_requests`;
const responsesTable = (config: FormationStudioDomainConfig) => `${config.tablePrefix}_responses`;
const exchangesTable = (config: FormationStudioDomainConfig) => `${config.tablePrefix}_exchanges`;

/**
 * Insert a pending studio request row.
 */
export const insertStudioRequest = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  input: { id: string; formation_case_id: string; content: string },
): Promise<void> => {
  const { error } = await supabase.from(requestsTable(config)).insert({
    id: input.id,
    formation_case_id: input.formation_case_id,
    content: input.content,
    status: 'pending',
  });

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Insert a studio response row with structured JSONB payload.
 */
export const insertStudioResponse = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  id: string,
  structured: StudioStructuredResponse,
): Promise<void> => {
  const { error } = await supabase.from(responsesTable(config)).insert({
    id,
    structured,
  });

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Insert a studio exchange row linking request and response with token usage.
 */
export const insertStudioExchange = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  input: {
    id: string;
    formation_case_id: string;
    request_id: string;
    response_id: string | null;
    input_tokens: number;
    output_tokens: number;
    model_used: string;
    status: 'completed' | 'failed';
  },
): Promise<void> => {
  const { error } = await supabase.from(exchangesTable(config)).insert({
    id: input.id,
    formation_case_id: input.formation_case_id,
    request_id: input.request_id,
    response_id: input.response_id,
    input_tokens: input.input_tokens,
    output_tokens: input.output_tokens,
    total_tokens: input.input_tokens + input.output_tokens,
    model_used: input.model_used,
    status: input.status,
  });

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Mark a studio request completed and link exchange/response ids.
 */
export const updateStudioRequestCompletion = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  requestId: string,
  input: { exchange_id: string; response_id: string; status: 'completed' | 'failed' },
): Promise<void> => {
  const { error } = await supabase
    .from(requestsTable(config))
    .update({
      exchange_id: input.exchange_id,
      response_id: input.response_id,
      status: input.status,
    })
    .eq('id', requestId);

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * List completed studio ledger rows for a case (newest first).
 */
export const listStudioLedgerForCase = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  formationCaseId: string,
  limit = 50,
): Promise<StudioLedgerRow[]> => {
  const { data: exchanges, error } = await supabase
    .from(exchangesTable(config))
    .select('*')
    .eq('formation_case_id', formationCaseId)
    .eq('status', 'completed')
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  const rows: StudioLedgerRow[] = [];

  for (const exchange of exchanges ?? []) {
    const { data: requestRow } = await supabase
      .from(requestsTable(config))
      .select('*')
      .eq('id', exchange.request_id)
      .maybeSingle();

    let structured: StudioStructuredResponse = {};
    if (exchange.response_id) {
      const { data: responseRow } = await supabase
        .from(responsesTable(config))
        .select('*')
        .eq('id', exchange.response_id)
        .maybeSingle();
      structured = (responseRow?.structured ?? {}) as StudioStructuredResponse;
    }

    rows.push({
      requestId: String(exchange.request_id),
      exchangeId: String(exchange.id),
      responseId: exchange.response_id ? String(exchange.response_id) : null,
      userContent: String(requestRow?.content ?? ''),
      assistantContent: String(structured.content ?? ''),
      suggestedValue: String(structured.suggestedValue ?? ''),
      rationale: String(structured.rationale ?? ''),
      status: String(exchange.status),
      createdAt: String(exchange.created_at),
    });
  }

  return rows;
};
