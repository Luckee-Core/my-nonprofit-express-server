/**
 * Health Check Router
 * Provides endpoints for monitoring server health and status
 */

import { Router, Request, Response } from 'express';

/**
 * Creates the health check router.
 */
export const createHealthRouter = (): Router => {
  const router = Router();

  /**
   * GET /
   * Basic health check endpoint
   */
  router.get('/', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        message: 'My Nonprofit Express Server is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
      },
    });
  });

  return router;
};
