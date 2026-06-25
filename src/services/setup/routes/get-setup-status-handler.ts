import type { Request, Response } from 'express';
import { processGetSetupStatus } from '../process-get-setup-status';

/**
 * GET /api/setup/status — Supabase and Anthropic connectivity check.
 */
export const getSetupStatusHandler = async (_req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/setup/status');
  try {
    const data = await processGetSetupStatus();
    console.log('📤 200 GET /api/setup/status');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to get setup status';
    console.error('❌ getSetupStatusHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
