import { randomUUID } from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  getFormationCaseFieldConfig,
  isFormationCaseFieldKey,
  type FormationCaseFieldKey,
} from '../../constants/formation-case-fields';
import { getActiveAiPromptByType } from '../../data/ai-prompts';
import {
  insertFieldGenerateExchange,
  insertFieldGenerateRequest,
  insertFieldGenerateResponse,
  updateFieldGenerateRequestCompletion,
} from '../../data/formation-case-field-generate-ledger';
import { getFormationCaseById } from '../../data/formation-cases/get-by-id';
import { loadFormationContextForPrompt } from '../../utils/formation-context/load-formation-context-for-prompt';
import { getManagedAnthropicClient } from '../managed';

const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';
const DEFAULT_MAX_TOKENS = 1024;

export type ProcessGenerateFormationCaseFieldInput = {
  formationCaseId: string;
  fieldKey: string;
};

export type ProcessGenerateFormationCaseFieldResult = {
  text: string;
  section_keys_used: string[];
  prompt_id: string;
  exchange_id: string;
};

const IRS_STATUSES = new Set(['not_started', 'submitted', 'approved', 'denied']);

/**
 * Normalizes model output for constrained fields.
 */
const normalizeFieldText = (fieldKey: FormationCaseFieldKey, raw: string): string => {
  const text = raw.trim().replace(/^["']|["']$/g, '');
  if (fieldKey === 'fiscal_year_end_month') {
    const match = text.match(/\b(1[0-2]|[1-9])\b/);
    return match ? match[1] : text;
  }
  if (fieldKey === 'irs_exemption_status') {
    const lower = text.toLowerCase().replace(/\s+/g, '_');
    if (IRS_STATUSES.has(lower)) {
      return lower;
    }
    for (const status of IRS_STATUSES) {
      if (lower.includes(status)) {
        return status;
      }
    }
    return 'not_started';
  }
  if (fieldKey === 'ein') {
    if (/invent|do not|cannot|unknown/i.test(text) || text === '') {
      return '';
    }
    return text;
  }
  if (fieldKey === 'address_state') {
    const upper = text.toUpperCase().slice(0, 2);
    return upper.length === 2 ? upper : text;
  }
  return text;
};

/**
 * Generates a single formation case profile field using ai_prompts + formation context.
 * Persists that field's three-table ledger only.
 */
export const processGenerateFormationCaseField = async (
  supabase: SupabaseClient,
  input: ProcessGenerateFormationCaseFieldInput,
): Promise<ProcessGenerateFormationCaseFieldResult> => {
  if (!isFormationCaseFieldKey(input.fieldKey)) {
    throw new Error(`Unsupported fieldKey: ${input.fieldKey}`);
  }

  const anthropic = getManagedAnthropicClient();
  if (!anthropic) {
    throw new Error('ANTHROPIC_API_KEY is not configured on the Express server.');
  }

  const config = getFormationCaseFieldConfig(input.fieldKey);
  const formationCase = await getFormationCaseById(supabase, input.formationCaseId);
  if (!formationCase) {
    throw new Error('Formation case not found.');
  }

  const promptRow = await getActiveAiPromptByType(supabase, config.aiPromptType);
  if (!promptRow) {
    throw new Error(
      `No active ai_prompts row for type "${config.aiPromptType}". Run migration 003.`,
    );
  }

  const systemPromptBody =
    typeof promptRow.content?.systemPrompt === 'string' ? promptRow.content.systemPrompt : '';
  if (!systemPromptBody.trim()) {
    throw new Error(`ai_prompts row ${promptRow.id} has empty content.systemPrompt.`);
  }

  const context = await loadFormationContextForPrompt(supabase, input.formationCaseId, {
    sectionKeys: config.sectionKeys,
  });

  const systemPrompt = [
    systemPromptBody.trim(),
    '',
    'Output rules: return ONLY the field value as plain text. No markdown, no labels, no quotes.',
    context.formatted ? `\n${context.formatted}` : '\n# Nonprofit facts\n\n(No facts loaded.)',
  ].join('\n');

  const userMessage = [
    `Generate the "${config.label}" field for this Pennsylvania nonprofit formation case.`,
    `Working name: ${formationCase.working_name || '(none)'}`,
    `Legal name: ${formationCase.legal_name || '(none)'}`,
  ].join('\n');

  const requestId = randomUUID();
  const responseId = randomUUID();
  const exchangeId = randomUUID();

  await insertFieldGenerateRequest(supabase, config, {
    id: requestId,
    formation_case_id: input.formationCaseId,
    ai_prompt_id: promptRow.id,
    content: userMessage,
  });

  let modelUsed = DEFAULT_MODEL;
  let inputTokens = 0;
  let outputTokens = 0;
  let text = '';

  try {
    console.log(`🤖 Generating formation case field ${config.fieldKey}`);
    const message = await anthropic.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: DEFAULT_MAX_TOKENS,
      temperature: 0.4,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    modelUsed = message.model ?? DEFAULT_MODEL;
    inputTokens = message.usage?.input_tokens ?? 0;
    outputTokens = message.usage?.output_tokens ?? 0;

    const block = message.content.find((c) => c.type === 'text');
    const raw = block && block.type === 'text' ? block.text : '';
    text = normalizeFieldText(config.fieldKey, raw);

    await insertFieldGenerateResponse(supabase, config, responseId, {
      text,
      section_keys_used: [...config.sectionKeys],
    });
    await insertFieldGenerateExchange(supabase, config, {
      id: exchangeId,
      formation_case_id: input.formationCaseId,
      request_id: requestId,
      response_id: responseId,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      model_used: modelUsed,
      status: 'completed',
    });
    await updateFieldGenerateRequestCompletion(supabase, config, {
      request_id: requestId,
      exchange_id: exchangeId,
      response_id: responseId,
      status: 'completed',
    });
  } catch (err) {
    await insertFieldGenerateExchange(supabase, config, {
      id: exchangeId,
      formation_case_id: input.formationCaseId,
      request_id: requestId,
      response_id: null,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      model_used: modelUsed,
      status: 'failed',
    });
    await updateFieldGenerateRequestCompletion(supabase, config, {
      request_id: requestId,
      exchange_id: exchangeId,
      response_id: null,
      status: 'failed',
    });
    throw err;
  }

  return {
    text,
    section_keys_used: [...config.sectionKeys],
    prompt_id: promptRow.id,
    exchange_id: exchangeId,
  };
};
