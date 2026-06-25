import type { SupabaseClient } from '@supabase/supabase-js';

export type FormationDocumentGenerationExchange = {
  id: string;
  formation_case_id: string;
  request_id: string;
  response_id: string;
  document_type: string;
  flow: string;
  created_at: string;
};

export type InsertFormationDocumentGenerationInput = {
  formation_case_id: string;
  document_type: string;
  flow: string;
  user_message: string;
  raw_response: string;
  usage_input_tokens: number | null;
  usage_output_tokens: number | null;
};

/**
 * Persist an AI generation request, response, and exchange row.
 */
export const insertFormationDocumentGenerationExchange = async (
  supabase: SupabaseClient,
  input: InsertFormationDocumentGenerationInput,
): Promise<FormationDocumentGenerationExchange> => {
  const { data: requestRow, error: requestError } = await supabase
    .from('formation_document_generation_requests')
    .insert({
      formation_case_id: input.formation_case_id,
      document_type: input.document_type,
      flow: input.flow,
      user_message: input.user_message,
    })
    .select('id')
    .single();

  if (requestError) {
    throw new Error(requestError.message);
  }

  const { data: responseRow, error: responseError } = await supabase
    .from('formation_document_generation_responses')
    .insert({
      request_id: requestRow.id,
      raw_response: input.raw_response,
      usage_input_tokens: input.usage_input_tokens,
      usage_output_tokens: input.usage_output_tokens,
    })
    .select('id')
    .single();

  if (responseError) {
    throw new Error(responseError.message);
  }

  const { data: exchangeRow, error: exchangeError } = await supabase
    .from('formation_document_generation_exchanges')
    .insert({
      formation_case_id: input.formation_case_id,
      request_id: requestRow.id,
      response_id: responseRow.id,
      document_type: input.document_type,
      flow: input.flow,
    })
    .select('*')
    .single();

  if (exchangeError) {
    throw new Error(exchangeError.message);
  }

  return exchangeRow as FormationDocumentGenerationExchange;
};
