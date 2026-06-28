import { randomUUID } from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationStudioDomainConfig } from '../../constants/formation-studio-domains';
import { getActiveFormationAiFlowPrompt } from '../../data/formation-ai-flow-prompt';
import {
  insertStudioExchange,
  insertStudioRequest,
  insertStudioResponse,
  listStudioLedgerForCase,
  updateStudioRequestCompletion,
  type StudioStructuredResponse,
} from '../../data/formation-studio-ledger';
import { getFormationCaseById } from '../../data/formation-cases/get-by-id';
import { listFormationDocumentsForCase, upsertFormationDocument } from '../../data/formation-documents';
import { updateFormationCase } from '../../data/formation-cases/update';
import type { FormationStudioChatMessage } from '../../db/types/formation-context';
import { loadFormationContextForPrompt } from '../../utils/formation-context/load-formation-context-for-prompt';
import { getManagedAnthropicClient } from '../managed';

const DEFAULT_MODEL = 'claude-sonnet-4-20250514';
const DEFAULT_MAX_TOKENS = 4096;

export type ProcessStudioMessageInput = {
  formation_case_id: string;
  content: string;
};

export type ProcessStudioMessageResult = {
  message: FormationStudioChatMessage;
  messages: FormationStudioChatMessage[];
};

const parseStudioResponse = (raw: string): StudioStructuredResponse => {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonText = fenceMatch ? fenceMatch[1].trim() : trimmed;
  try {
    return JSON.parse(jsonText) as StudioStructuredResponse;
  } catch {
    return { content: trimmed, suggestedValue: '', rationale: '' };
  }
};

const ledgerToMessages = (
  rows: Awaited<ReturnType<typeof listStudioLedgerForCase>>,
): FormationStudioChatMessage[] => {
  const messages: FormationStudioChatMessage[] = [];
  for (const row of rows) {
    messages.push({
      id: `${row.requestId}-user`,
      role: 'user',
      content: row.userContent,
      createdAt: row.createdAt,
    });
    messages.push({
      id: `${row.responseId ?? row.exchangeId}-assistant`,
      role: 'assistant',
      content: row.assistantContent,
      suggestedValue: row.suggestedValue || undefined,
      rationale: row.rationale || undefined,
      createdAt: row.createdAt,
    });
  }
  return messages;
};

const getCurrentValue = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  formationCaseId: string,
): Promise<string> => {
  const formationCase = await getFormationCaseById(supabase, formationCaseId);
  if (!formationCase) {
    return '';
  }

  const target = config.applyTarget;

  if (target.kind === 'case_field') {
    return String(formationCase[target.field] ?? '');
  }

  if (target.kind !== 'document') {
    return '';
  }

  const documents = await listFormationDocumentsForCase(supabase, formationCaseId);
  const doc = documents.find((d) => d.document_type === target.documentType);
  return doc?.content ?? '';
};

/**
 * Send a coached studio message for a formation case domain (three-table pattern).
 */
export const processStudioMessage = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  input: ProcessStudioMessageInput,
): Promise<ProcessStudioMessageResult> => {
  const anthropic = getManagedAnthropicClient();
  if (!anthropic) {
    throw new Error('ANTHROPIC_API_KEY is not configured on the Express server.');
  }

  const formationCase = await getFormationCaseById(supabase, input.formation_case_id);
  if (!formationCase) {
    throw new Error('Formation case not found.');
  }

  const promptRow = await getActiveFormationAiFlowPrompt(supabase, config.coachFlow);
  if (!promptRow) {
    throw new Error(`No active AI prompt found for flow "${config.coachFlow}". Run supabase-setup.sql.`);
  }

  const requestId = randomUUID();
  const responseId = randomUUID();
  const exchangeId = randomUUID();

  await insertStudioRequest(supabase, config, {
    id: requestId,
    formation_case_id: input.formation_case_id,
    content: input.content.trim(),
  });

  const [context, currentValue, ledgerRows] = await Promise.all([
    loadFormationContextForPrompt(supabase, input.formation_case_id),
    getCurrentValue(supabase, config, input.formation_case_id),
    listStudioLedgerForCase(supabase, config, input.formation_case_id, 20),
  ]);

  const recentChat = ledgerToMessages(ledgerRows)
    .slice(-10)
    .map((m) => `${m.role}: ${m.content}`)
    .join('\n');

  const userPayload = [
    context.formatted,
    '',
    `Working name: ${formationCase.working_name}`,
    `Legal name: ${formationCase.legal_name}`,
    `Mission: ${formationCase.mission_statement}`,
    `Charitable purpose: ${formationCase.charitable_purpose_summary}`,
    '',
    `Current ${config.label} draft:`,
    currentValue || '(empty)',
    '',
    recentChat ? `Recent chat:\n${recentChat}` : '',
    '',
    `User message: ${input.content.trim()}`,
  ]
    .filter(Boolean)
    .join('\n');

  console.log('🤖 formation-studio message:', {
    domain: config.domain,
    caseId: input.formation_case_id,
  });

  let structured: StudioStructuredResponse = {
    content: 'Sorry, the coach could not respond.',
    suggestedValue: '',
    rationale: '',
  };
  let inputTokens = 0;
  let outputTokens = 0;
  let exchangeStatus: 'completed' | 'failed' = 'completed';

  try {
    const msg = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
      max_tokens: DEFAULT_MAX_TOKENS,
      temperature: 0.25,
      system: promptRow.system_prompt,
      messages: [{ role: 'user', content: userPayload }],
    });

    inputTokens = msg.usage?.input_tokens ?? 0;
    outputTokens = msg.usage?.output_tokens ?? 0;
    const textBlock = msg.content.find((block) => block.type === 'text');
    structured = parseStudioResponse(textBlock?.type === 'text' ? textBlock.text : '');
  } catch (err) {
    exchangeStatus = 'failed';
    structured = {
      content: err instanceof Error ? err.message : 'Model call failed.',
      suggestedValue: '',
      rationale: '',
    };
  }

  await insertStudioResponse(supabase, config, responseId, structured);
  await insertStudioExchange(supabase, config, {
    id: exchangeId,
    formation_case_id: input.formation_case_id,
    request_id: requestId,
    response_id: responseId,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    model_used: process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
    status: exchangeStatus,
  });
  await updateStudioRequestCompletion(supabase, config, requestId, {
    exchange_id: exchangeId,
    response_id: responseId,
    status: exchangeStatus,
  });

  const message: FormationStudioChatMessage = {
    id: responseId,
    role: 'assistant',
    content: structured.content ?? '',
    suggestedValue: structured.suggestedValue || undefined,
    rationale: structured.rationale || undefined,
    createdAt: new Date().toISOString(),
  };

  const updatedLedger = await listStudioLedgerForCase(supabase, config, input.formation_case_id, 50);

  return {
    message,
    messages: ledgerToMessages(updatedLedger),
  };
};

export type ProcessStudioApplyInput = {
  formation_case_id: string;
  suggested_value: string;
};

/**
 * Apply a studio suggestion to the case field or formation document.
 */
export const processStudioApply = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  input: ProcessStudioApplyInput,
): Promise<{ appliedValue: string }> => {
  const value = input.suggested_value.trim();
  if (!value) {
    throw new Error('Nothing to apply.');
  }

  if (config.applyTarget.kind === 'case_field') {
    await updateFormationCase(supabase, {
      id: input.formation_case_id,
      [config.applyTarget.field]: value,
    });
    return { appliedValue: value };
  }

  if (config.applyTarget.kind !== 'document') {
    throw new Error('Invalid apply target for studio domain.');
  }

  const documentType = config.applyTarget.documentType;
  const documents = await listFormationDocumentsForCase(supabase, input.formation_case_id);
  const existing = documents.find((d) => d.document_type === documentType);
  const nextVersion = (existing?.version ?? 0) + 1;

  await upsertFormationDocument(supabase, {
    formation_case_id: input.formation_case_id,
    document_type: documentType,
    content: value,
    version: nextVersion,
    status: existing?.status ?? 'draft',
    latest_exchange_id: existing?.latest_exchange_id ?? null,
  });

  return { appliedValue: value };
};

/**
 * Load studio chat ledger as message list for a case domain.
 */
export const processStudioLedger = async (
  supabase: SupabaseClient,
  config: FormationStudioDomainConfig,
  formationCaseId: string,
): Promise<FormationStudioChatMessage[]> => {
  const rows = await listStudioLedgerForCase(supabase, config, formationCaseId, 50);
  return ledgerToMessages(rows);
};
