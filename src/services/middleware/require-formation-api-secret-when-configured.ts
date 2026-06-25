/**
 * When FORMATION_API_SECRET is set, requires matching X-Formation-API-Key or Authorization Bearer.
 */

import type { NextFunction, Request, Response } from 'express';

const HEADER = 'x-formation-api-key';

/**
 * Rejects requests unless the shared secret matches FORMATION_API_SECRET when configured.
 */
export const requireFormationApiSecretWhenConfigured = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const secret = process.env.FORMATION_API_SECRET?.trim();
  if (!secret) {
    next();
    return;
  }

  const fromHeader = req.headers[HEADER];
  const headerValue = typeof fromHeader === 'string' ? fromHeader : undefined;
  const bearer =
    typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ')
      ? req.headers.authorization.slice('Bearer '.length)
      : undefined;
  const presented = headerValue ?? bearer;

  if (presented !== secret) {
    res.status(401).json({ success: false, error: 'Unauthorized' });
    return;
  }

  next();
};
