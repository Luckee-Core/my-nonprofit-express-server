/**
 * Start Server — binds to 127.0.0.1 in development by default.
 */

import { Express } from 'express';

type ServerConfig = {
  port: number;
  environment: string;
  host?: string;
};

const resolveListenHost = (configHost?: string): string => {
  const explicit = configHost?.trim() || process.env.HOST?.trim();
  if (explicit) {
    return explicit;
  }
  if (
    process.env.NODE_ENV === 'production' ||
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.RAILWAY_SERVICE_ID
  ) {
    return '0.0.0.0';
  }
  return '127.0.0.1';
};

/**
 * Binds the Express app and logs startup info.
 */
export const startServer = (app: Express, config: ServerConfig): void => {
  const { port, environment } = config;
  const host = resolveListenHost(config.host);

  const server = app.listen(port, host, () => {
    console.log('');
    console.log('='.repeat(50));
    console.log('🚀 My Nonprofit — Express Server');
    console.log('='.repeat(50));
    console.log(`Environment: ${environment}`);
    console.log(`Bind: ${host}:${port}`);
    console.log(`URL: http://127.0.0.1:${port}`);
    console.log(`Health: http://127.0.0.1:${port}/api/health`);
    console.log(`Setup: http://127.0.0.1:${port}/api/setup/status`);
    console.log('='.repeat(50));
    console.log('');
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `❌ Port ${port} is already in use. Set PORT=3080 in .env (console rewrites to 3080 by default).`,
      );
    } else {
      console.error('❌ Server listen error:', err.message);
    }
    process.exit(1);
  });
};
