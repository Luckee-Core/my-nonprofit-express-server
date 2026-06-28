import type { Request, Response } from 'express';
import { getFormationStudioDomainConfig } from '../../../constants/formation-studio-domains';
import { requireSupabaseClient } from '../../managed';
import {
  processCreateFormationAiPromptVersion,
  processGetFormationAiPromptById,
  processListFormationAiPrompts,
} from '../../formation-ai-prompts/process-formation-ai-prompts';
import {
  processStudioApply,
  processStudioLedger,
  processStudioMessage,
} from '../../formation-studio/process-formation-studio';
import {
  processDeleteFormationContextFact,
  processListFormationContext,
  processUpsertFormationContextFact,
} from '../process-formation-context';

/**
 * GET /api/formation-context/list?formation_case_id=
 */
export const listFormationContextHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-context/list');
  const formationCaseId = String(req.query.formation_case_id ?? '').trim();
  if (!formationCaseId) {
    res.status(400).json({ success: false, error: 'formation_case_id is required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    const data = await processListFormationContext(supabase, formationCaseId);
    console.log('📤 200 GET /api/formation-context/list');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to load formation context';
    console.error('❌ listFormationContextHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * POST /api/formation-context/upsert-fact
 */
export const upsertFormationContextFactHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  console.log('📥 POST /api/formation-context/upsert-fact');
  const { formation_case_id, section_id, fact_key, fact_value, sort_order } = req.body ?? {};
  if (!formation_case_id || !section_id || !fact_key) {
    res.status(400).json({ success: false, error: 'formation_case_id, section_id, and fact_key are required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    const data = await processUpsertFormationContextFact(supabase, {
      formation_case_id: String(formation_case_id),
      section_id: String(section_id),
      fact_key: String(fact_key),
      fact_value: String(fact_value ?? ''),
      sort_order: typeof sort_order === 'number' ? sort_order : undefined,
    });
    console.log('📤 200 POST /api/formation-context/upsert-fact');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to upsert fact';
    console.error('❌ upsertFormationContextFactHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * DELETE /api/formation-context/fact/:id
 */
export const deleteFormationContextFactHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  console.log('📥 DELETE /api/formation-context/fact/:id');
  const id = String(req.params.id ?? '').trim();
  if (!id) {
    res.status(400).json({ success: false, error: 'id is required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    await processDeleteFormationContextFact(supabase, id);
    console.log('📤 200 DELETE /api/formation-context/fact/:id');
    res.status(200).json({ success: true, data: { id } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete fact';
    console.error('❌ deleteFormationContextFactHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * GET /api/formation-studio/:domain/ledger?formation_case_id=
 */
export const getFormationStudioLedgerHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const domain = String(req.params.domain ?? '');
  console.log(`📥 GET /api/formation-studio/${domain}/ledger`);
  const config = getFormationStudioDomainConfig(domain);
  if (!config) {
    res.status(400).json({ success: false, error: `Unknown studio domain "${domain}".` });
    return;
  }
  const formationCaseId = String(req.query.formation_case_id ?? '').trim();
  if (!formationCaseId) {
    res.status(400).json({ success: false, error: 'formation_case_id is required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    const messages = await processStudioLedger(supabase, config, formationCaseId);
    console.log(`📤 200 GET /api/formation-studio/${domain}/ledger`);
    res.status(200).json({ success: true, data: { messages } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to load studio ledger';
    console.error('❌ getFormationStudioLedgerHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * POST /api/formation-studio/:domain/message
 */
export const postFormationStudioMessageHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const domain = String(req.params.domain ?? '');
  console.log(`📥 POST /api/formation-studio/${domain}/message`);
  const config = getFormationStudioDomainConfig(domain);
  if (!config) {
    res.status(400).json({ success: false, error: `Unknown studio domain "${domain}".` });
    return;
  }
  const { formation_case_id, content } = req.body ?? {};
  if (!formation_case_id || !String(content ?? '').trim()) {
    res.status(400).json({ success: false, error: 'formation_case_id and content are required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    const data = await processStudioMessage(supabase, config, {
      formation_case_id: String(formation_case_id),
      content: String(content),
    });
    console.log(`📤 200 POST /api/formation-studio/${domain}/message`);
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to send studio message';
    console.error('❌ postFormationStudioMessageHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * POST /api/formation-studio/:domain/apply
 */
export const postFormationStudioApplyHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const domain = String(req.params.domain ?? '');
  console.log(`📥 POST /api/formation-studio/${domain}/apply`);
  const config = getFormationStudioDomainConfig(domain);
  if (!config) {
    res.status(400).json({ success: false, error: `Unknown studio domain "${domain}".` });
    return;
  }
  const { formation_case_id, suggested_value } = req.body ?? {};
  if (!formation_case_id || !String(suggested_value ?? '').trim()) {
    res.status(400).json({ success: false, error: 'formation_case_id and suggested_value are required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    const data = await processStudioApply(supabase, config, {
      formation_case_id: String(formation_case_id),
      suggested_value: String(suggested_value),
    });
    console.log(`📤 200 POST /api/formation-studio/${domain}/apply`);
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to apply studio suggestion';
    console.error('❌ postFormationStudioApplyHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * GET /api/formation-ai-prompts/list
 */
export const listFormationAiPromptsHandler = async (_req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-ai-prompts/list');
  try {
    const supabase = requireSupabaseClient();
    const data = await processListFormationAiPrompts(supabase);
    console.log('📤 200 GET /api/formation-ai-prompts/list');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to list AI prompts';
    console.error('❌ listFormationAiPromptsHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * GET /api/formation-ai-prompts/:id
 */
export const getFormationAiPromptByIdHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  console.log('📥 GET /api/formation-ai-prompts/:id');
  const id = String(req.params.id ?? '').trim();
  if (!id) {
    res.status(400).json({ success: false, error: 'id is required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    const data = await processGetFormationAiPromptById(supabase, id);
    console.log('📤 200 GET /api/formation-ai-prompts/:id');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to get AI prompt';
    const status = msg.includes('not found') ? 404 : 500;
    console.error('❌ getFormationAiPromptByIdHandler:', msg);
    res.status(status).json({ success: false, error: msg });
  }
};

/**
 * POST /api/formation-ai-prompts/create-version
 */
export const createFormationAiPromptVersionHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  console.log('📥 POST /api/formation-ai-prompts/create-version');
  const { flow, name, system_prompt } = req.body ?? {};
  if (!flow || !name || !system_prompt) {
    res.status(400).json({ success: false, error: 'flow, name, and system_prompt are required.' });
    return;
  }
  try {
    const supabase = requireSupabaseClient();
    const data = await processCreateFormationAiPromptVersion(supabase, {
      flow: String(flow),
      name: String(name),
      system_prompt: String(system_prompt),
    });
    console.log('📤 200 POST /api/formation-ai-prompts/create-version');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create AI prompt version';
    console.error('❌ createFormationAiPromptVersionHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
