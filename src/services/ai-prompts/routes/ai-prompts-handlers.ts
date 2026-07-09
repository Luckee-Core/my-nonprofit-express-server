import type { Request, Response } from 'express';
import {
  createAiPromptVersion,
  getAiPromptById,
  listAiPrompts,
} from '../../../data/ai-prompts';
import { getManagedSupabaseClient } from '../../managed';

/**
 * GET /api/ai-prompts/list
 */
export const listAiPromptsHandler = async (_req: Request, res: Response) => {
  console.log('📥 List ai_prompts');
  try {
    const supabase = getManagedSupabaseClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Supabase not configured' });
    }
    const data = await listAiPrompts(supabase);
    console.log('📤 Listed ai_prompts', data.length);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'List failed';
    console.error('❌ List ai_prompts:', message);
    return res.status(500).json({ success: false, error: message });
  }
};

/**
 * GET /api/ai-prompts/:id
 */
export const getAiPromptByIdHandler = async (req: Request, res: Response) => {
  console.log('📥 Get ai_prompt', req.params.id);
  try {
    const supabase = getManagedSupabaseClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Supabase not configured' });
    }
    const data = await getAiPromptById(supabase, String(req.params.id));
    if (!data) {
      return res.status(404).json({ success: false, error: 'Prompt not found' });
    }
    return res.status(200).json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Get failed';
    console.error('❌ Get ai_prompt:', message);
    return res.status(500).json({ success: false, error: message });
  }
};

/**
 * POST /api/ai-prompts/create-version
 */
export const createAiPromptVersionHandler = async (req: Request, res: Response) => {
  console.log('📥 Create ai_prompt version');
  try {
    const supabase = getManagedSupabaseClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Supabase not configured' });
    }
    const type = typeof req.body?.type === 'string' ? req.body.type.trim() : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const systemPrompt =
      typeof req.body?.systemPrompt === 'string'
        ? req.body.systemPrompt
        : typeof req.body?.content?.systemPrompt === 'string'
          ? req.body.content.systemPrompt
          : '';

    if (!type || !name || !systemPrompt) {
      return res.status(400).json({
        success: false,
        error: 'type, name, and systemPrompt are required',
      });
    }

    const data = await createAiPromptVersion(supabase, { type, name, systemPrompt });
    console.log('📤 Created ai_prompt version', data.id);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Create failed';
    console.error('❌ Create ai_prompt version:', message);
    return res.status(500).json({ success: false, error: message });
  }
};
