import type { SupabaseClient } from '@supabase/supabase-js';
import { FORMATION_DOCUMENT_TYPE_TO_FLOW } from '../../constants/formation-document-flows';
import { getActiveFormationAiFlowPrompt } from '../../data/formation-ai-flow-prompt';
import { insertFormationDocumentGenerationExchange } from '../../data/formation-document-generation';
import {
  listFormationDocumentsForCase,
  upsertFormationDocument,
} from '../../data/formation-documents';
import { getFormationCaseById } from '../../data/formation-cases/get-by-id';
import { listFormationBoardMembersForCase } from '../../data/formation-board-members';
import { listFormationOfficersForCase } from '../../data/formation-officers';
import type { FormationDocument, FormationDocumentType } from '../../db/types';
import { getManagedAnthropicClient } from '../managed';
import { buildFormationDocumentUserMessage } from './build-formation-document-user-message';
import { parseFormationDocumentAiResponse } from './parse-formation-document-ai-response';

const DEFAULT_MODEL = 'claude-sonnet-4-20250514';
const DEFAULT_MAX_TOKENS = 4096;

export type ProcessGenerateFormationDocumentInput = {
  formation_case_id: string;
  document_type: FormationDocumentType;
};

export type ProcessGenerateFormationDocumentResult = {
  document: FormationDocument;
  mission_statement?: string;
  charitable_purpose_summary?: string;
};

/**
 * Generate or regenerate a formation document draft using Anthropic and persist the result.
 */
export const processGenerateFormationDocument = async (
  supabase: SupabaseClient,
  input: ProcessGenerateFormationDocumentInput,
): Promise<ProcessGenerateFormationDocumentResult> => {
  const flow = FORMATION_DOCUMENT_TYPE_TO_FLOW[input.document_type];
  if (!flow) {
    throw new Error(`Document type "${input.document_type}" does not support AI generation.`);
  }

  const anthropic = getManagedAnthropicClient();
  if (!anthropic) {
    throw new Error('ANTHROPIC_API_KEY is not configured on the Express server.');
  }

  const formationCase = await getFormationCaseById(supabase, input.formation_case_id);
  if (!formationCase) {
    throw new Error('Formation case not found.');
  }

  const promptRow = await getActiveFormationAiFlowPrompt(supabase, flow);
  if (!promptRow) {
    throw new Error(`No active AI prompt found for flow "${flow}". Run formation-ai-prompts-v1.sql.`);
  }

  const [boardMembers, officers, existingDocuments] = await Promise.all([
    listFormationBoardMembersForCase(supabase, input.formation_case_id),
    listFormationOfficersForCase(supabase, input.formation_case_id),
    listFormationDocumentsForCase(supabase, input.formation_case_id),
  ]);

  const existingDoc = existingDocuments.find((doc) => doc.document_type === input.document_type);
  const nextVersion = (existingDoc?.version ?? 0) + 1;

  const userMessage = buildFormationDocumentUserMessage({
    formationCase,
    boardMembers,
    officers,
    documentType: input.document_type,
  });

  console.log('🤖 formation-document generate:', {
    caseId: input.formation_case_id,
    documentType: input.document_type,
    flow,
  });

  const msg = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
    max_tokens: DEFAULT_MAX_TOKENS,
    temperature: 0.2,
    system: promptRow.system_prompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const block = msg.content.find((b) => b.type === 'text');
  const rawResponse = block && block.type === 'text' ? block.text.trim() : '';

  const exchange = await insertFormationDocumentGenerationExchange(supabase, {
    formation_case_id: input.formation_case_id,
    document_type: input.document_type,
    flow,
    user_message: userMessage,
    raw_response: rawResponse,
    usage_input_tokens: typeof msg.usage?.input_tokens === 'number' ? msg.usage.input_tokens : null,
    usage_output_tokens: typeof msg.usage?.output_tokens === 'number' ? msg.usage.output_tokens : null,
  });

  const parsed = parseFormationDocumentAiResponse(input.document_type, rawResponse);

  const document = await upsertFormationDocument(supabase, {
    formation_case_id: input.formation_case_id,
    document_type: input.document_type,
    content: parsed.content,
    version: nextVersion,
    status: 'draft',
    latest_exchange_id: exchange.id,
  });

  let mission_statement: string | undefined;
  let charitable_purpose_summary: string | undefined;

  if (input.document_type === 'mission_draft') {
    mission_statement = parsed.mission_statement;
    charitable_purpose_summary = parsed.charitable_purpose_summary;

    if (mission_statement || charitable_purpose_summary) {
      await supabase
        .from('formation_cases')
        .update({
          ...(mission_statement ? { mission_statement } : {}),
          ...(charitable_purpose_summary ? { charitable_purpose_summary } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq('id', input.formation_case_id);
    }
  }

  console.log('✅ formation-document generate complete:', document.id);

  return {
    document,
    mission_statement,
    charitable_purpose_summary,
  };
};
