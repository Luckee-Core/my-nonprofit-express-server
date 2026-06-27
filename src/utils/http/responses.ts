import type { Response } from 'express';

/**
 * Sends a successful JSON response with the standard envelope.
 */
export const sendSuccess = <T>(res: Response, data: T): void => {
  res.status(200).json({ success: true, data });
};

/**
 * Sends a 500 error response with the standard envelope.
 */
export const sendHandlerError = (res: Response, error: unknown, routeLabel: string): void => {
  const msg = error instanceof Error ? error.message : 'Internal server error';
  console.error(`❌ ${routeLabel}:`, msg);
  res.status(500).json({ success: false, error: msg });
};
