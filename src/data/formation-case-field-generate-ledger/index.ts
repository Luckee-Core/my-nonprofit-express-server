import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationCaseFieldConfig } from '../../constants/formation-case-fields';

export type FieldGenerateStructured = {
  text?: string;
  section_keys_used?: string[];
};

const requestsTable = (config: FormationCaseFieldConfig) => `${config.tablePrefix}_requests`;
const responsesTable = (config: FormationCaseFieldConfig) => `${config.tablePrefix}_responses`;
const exchangesTable = (config: FormationCaseFieldConfig) => `${config.tablePrefix}_exchanges`;

/**
 * Insert pending field-generate request.
 */
export const insertFieldGenerateRequest = async (
  supabase: SupabaseClient,
  config: FormationCaseFieldConfig,
  input: {
    id: string;
    formation_case_id: string;
    ai_prompt_id: string | null;
    content: string;
  },
): Promise<void> => {
  const { error } = await supabase.from(requestsTable(config)).insert({
    id: input.id,
    formation_case_id: input.formation_case_id,
    ai_prompt_id: input.ai_prompt_id,
    content: input.content,
    status: 'pending',
  });
  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Insert field-generate response structured payload.
 */
export const insertFieldGenerateResponse = async (
  supabase: SupabaseClient,
  config: FormationCaseFieldConfig,
  id: string,
  structured: FieldGenerateStructured,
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
 * Insert field-generate exchange with token usage.
 */
export const insertFieldGenerateExchange = async (
  supabase: SupabaseClient,
  config: FormationCaseFieldConfig,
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
 * Mark request completed/failed and link exchange + response ids.
 */
export const updateFieldGenerateRequestCompletion = async (
  supabase: SupabaseClient,
  config: FormationCaseFieldConfig,
  input: {
    request_id: string;
    exchange_id: string;
    response_id: string | null;
    status: 'completed' | 'failed';
  },
): Promise<void> => {
  const { error } = await supabase
    .from(requestsTable(config))
    .update({
      status: input.status,
      exchange_id: input.exchange_id,
      response_id: input.response_id,
    })
    .eq('id', input.request_id);

  if (error) {
    throw new Error(error.message);
  }
};
