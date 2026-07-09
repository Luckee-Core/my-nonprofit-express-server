import type { Request, Response } from 'express';
import { getManagedSupabaseClient } from '../../managed';
import { processListRegistryExchanges } from '../process-list-registry-exchanges';

/**
 * GET /api/data/exchange-registry/list
 */
export const listExchangeRegistryHandler = async (req: Request, res: Response) => {
  console.log('📥 List exchange registry');
  try {
    const supabase = getManagedSupabaseClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Supabase not configured' });
    }

    const limitRaw = typeof req.query.limit === 'string' ? Number(req.query.limit) : 100;
    const formationCaseId =
      typeof req.query.formationCaseId === 'string' ? req.query.formationCaseId.trim() : undefined;

    const result = await processListRegistryExchanges(supabase, {
      limit: Number.isFinite(limitRaw) ? limitRaw : 100,
      formationCaseId: formationCaseId || undefined,
    });

    if ('error' in result) {
      return res.status(500).json({ success: false, error: result.error });
    }

    console.log('📤 Listed exchange registry', result.summary.count);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'List failed';
    console.error('❌ List exchange registry:', message);
    return res.status(500).json({ success: false, error: message });
  }
};
