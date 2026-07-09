import express from 'express';
import dotenv from 'dotenv';

// Prefer .env over a shell-exported PORT (e.g. PORT=3001 from another project).
dotenv.config({ override: true });

const app = express();
const PORT = Number(process.env.PORT) || 3080;

import { requireFormationApiSecretWhenConfigured, setupEarlyMiddleware } from './src/services/middleware';
setupEarlyMiddleware(app);

import { createHealthRouter } from './src/services/health';
app.use('/', createHealthRouter());
app.use('/api/health', createHealthRouter());

const protectedApi = requireFormationApiSecretWhenConfigured;

import { createSetupRouter } from './src/services/setup/router';
app.use('/api/setup', protectedApi, createSetupRouter());

import { createFormationCasesRouter } from './src/services/formation-cases/router';
app.use('/api/formation-cases', protectedApi, createFormationCasesRouter());

import { createFormationChecklistRouter } from './src/services/formation-checklist/router';
app.use('/api/formation-checklist', protectedApi, createFormationChecklistRouter());

import { createFormationBoardRouter } from './src/services/formation-board/router';
app.use('/api/formation-board', protectedApi, createFormationBoardRouter());

import { createFormationDocumentsRouter } from './src/services/formation-documents/router';
app.use('/api/formation-documents', protectedApi, createFormationDocumentsRouter());

import { createFormationFilingsRouter } from './src/services/formation-filings/router';
app.use('/api/formation-filings', protectedApi, createFormationFilingsRouter());

import { createFormationContextRouter } from './src/services/formation-context/router';
app.use('/api/formation-context', protectedApi, createFormationContextRouter());

import { createFormationStudioRouter } from './src/services/formation-studio/router';
app.use('/api/formation-studio', protectedApi, createFormationStudioRouter());

import { createFormationAiPromptsRouter } from './src/services/formation-ai-prompts/router';
app.use('/api/formation-ai-prompts', protectedApi, createFormationAiPromptsRouter());

import { createAiPromptsRouter } from './src/services/ai-prompts/router';
app.use('/api/ai-prompts', protectedApi, createAiPromptsRouter());

import { createFormationCaseFieldsRouter } from './src/services/formation-case-fields/router';
app.use('/api/formation-case-fields', protectedApi, createFormationCaseFieldsRouter());

import { createExchangeRegistryRouter } from './src/services/exchange-registry/router';
app.use('/api/data/exchange-registry', protectedApi, createExchangeRegistryRouter());

import { createApiDocsRouter } from './src/services/api-docs';
app.use(createApiDocsRouter());

import { setupErrorHandling } from './src/services/middleware';
setupErrorHandling(app);

import { startServer } from './src/services/server';
import { getManagedSupabaseClient } from './src/services/managed';

void (async () => {
  const supabase = getManagedSupabaseClient();
  if (!supabase) {
    console.error(
      '❌ SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required — run docs/supabase-setup.sql first.',
    );
    process.exit(1);
  }
  console.log('✅ Supabase configured (formation wizard)');
  startServer(app, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    host: process.env.HOST,
  });
})();

export default app;
