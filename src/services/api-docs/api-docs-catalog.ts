import type { ApiDocsCatalog, ApiDocsGroup } from './types';

const DEFAULT_PORT = 3080;
const ts = '2026-01-15T12:00:00.000Z';

const successExample = { success: true, data: {} };
const errorExample = { success: false, error: 'Error message' };

const buildOverviewGroup = (): ApiDocsGroup => ({
  name: 'Overview',
  description: [
    'REST API for the My Nonprofit formation wizard. Operator-provided Supabase stores formation cases, checklist progress, board members, officers, AI document drafts, and filing tracker rows; this Express server exposes HTTP for the Next.js console.',
    'Route layout: `/api/setup/*` — environment checks; `/api/formation-*` — wizard CRUD and AI generation; `GET /api-docs.json` — this catalog. Routes use action paths (e.g. `/list`, `/create`) rather than `/api/data/{entity}`.',
    'Typical flow: run SQL in Supabase → `GET /api/setup/status` → create a formation case → update checklist, board, documents, filings for that case.',
    'Success JSON: `{ success: true, data }`. Error JSON: `{ success: false, error: string }`. OSS default has no auth when `FORMATION_API_SECRET` is unset — bind to localhost for trusted local dev. Requires `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on Express; `ANTHROPIC_API_KEY` for AI drafts.',
  ].join('\n\n'),
  endpoints: [],
});

const buildHealthGroup = (): ApiDocsGroup => ({
  name: 'Health',
  description: 'Liveness probe for load balancers and local dev.',
  endpoints: [
    {
      method: 'GET',
      path: '/api/health',
      summary: 'Health check',
      responses: [
        {
          status: 200,
          description: 'Server is running',
          example: {
            success: true,
            data: {
              status: 'ok',
              message: 'My Nonprofit Express Server is running',
              timestamp: ts,
              environment: 'development',
            },
          },
        },
      ],
    },
  ],
});

const envelopeResponses = [
  { status: 200, description: 'Success', example: successExample },
  { status: 400, description: 'Validation error', example: errorExample },
  { status: 500, description: 'Server error', example: errorExample },
];

/**
 * Builds the full API documentation catalog for My Nonprofit Express.
 */
export const buildApiDocsCatalog = (): ApiDocsCatalog => {
  const portFromEnv = Number(process.env.PORT);
  const port = Number.isFinite(portFromEnv) && portFromEnv > 0 ? portFromEnv : DEFAULT_PORT;
  const baseUrl =
    process.env.PUBLIC_API_URL?.trim().replace(/\/$/, '') || `http://localhost:${port}`;

  const groups: ApiDocsGroup[] = [
    buildOverviewGroup(),
    buildHealthGroup(),
    {
      name: 'Setup',
      description:
        'Verify Supabase and optional Anthropic configuration before the console wizard continues.',
      endpoints: [
        {
          method: 'GET',
          path: '/api/setup/status',
          summary: 'Setup status',
          responses: [
            {
              status: 200,
              description: 'Connectivity check results',
              example: {
                success: true,
                data: {
                  supabase: 'ok',
                  supabaseMessage: 'Connected',
                  anthropic: 'missing',
                },
              },
            },
          ],
        },
      ],
    },
    {
      name: 'Formation cases',
      description:
        'A formation case is one nonprofit you are forming. Create a case from the getting-started wizard, then open it from the dashboard.',
      endpoints: [
        {
          method: 'GET',
          path: '/api/formation-cases/list',
          summary: 'List formation cases',
          responses: envelopeResponses,
        },
        {
          method: 'POST',
          path: '/api/formation-cases/create',
          summary: 'Create formation case',
          requestBody: {
            contentType: 'application/json',
            example: { working_name: 'River City Food Bank' },
          },
          responses: envelopeResponses,
        },
        {
          method: 'GET',
          path: '/api/formation-cases/get-by-id',
          summary: 'Get case bundle by id',
          queryParams: [{ name: 'id', description: 'Formation case UUID', required: true }],
          responses: envelopeResponses,
        },
        {
          method: 'PATCH',
          path: '/api/formation-cases/update',
          summary: 'Update formation case',
          requestBody: {
            contentType: 'application/json',
            example: { id: 'uuid', working_name: 'Updated name' },
          },
          responses: envelopeResponses,
        },
      ],
    },
    {
      name: 'Formation checklist',
      description: 'Pennsylvania 12-step checklist progress per formation case.',
      endpoints: [
        {
          method: 'GET',
          path: '/api/formation-checklist/get-for-case',
          summary: 'Checklist steps and statuses for a case',
          queryParams: [
            { name: 'formationCaseId', description: 'Formation case UUID', required: true },
          ],
          responses: envelopeResponses,
        },
        {
          method: 'PATCH',
          path: '/api/formation-checklist/update-step',
          summary: 'Update step status',
          requestBody: {
            contentType: 'application/json',
            example: {
              formation_case_id: 'uuid',
              checklist_step_id: 'uuid',
              status: 'complete',
            },
          },
          responses: envelopeResponses,
        },
      ],
    },
    {
      name: 'Formation board',
      description: 'Directors/incorporators and officers (president, secretary, treasurer) for a case.',
      endpoints: [
        {
          method: 'GET',
          path: '/api/formation-board/get-for-case',
          summary: 'Board members and officers for a case',
          queryParams: [
            { name: 'formationCaseId', description: 'Formation case UUID', required: true },
          ],
          responses: envelopeResponses,
        },
        {
          method: 'POST',
          path: '/api/formation-board/create-member',
          summary: 'Add board member',
          requestBody: {
            contentType: 'application/json',
            example: { formation_case_id: 'uuid', full_name: 'Jane Doe', email: 'jane@example.com' },
          },
          responses: envelopeResponses,
        },
        {
          method: 'PATCH',
          path: '/api/formation-board/update-member',
          summary: 'Update board member',
          responses: envelopeResponses,
        },
        {
          method: 'DELETE',
          path: '/api/formation-board/delete-member',
          summary: 'Remove board member',
          queryParams: [{ name: 'id', description: 'Board member UUID', required: true }],
          responses: envelopeResponses,
        },
        {
          method: 'POST',
          path: '/api/formation-board/upsert-officer',
          summary: 'Set officer role',
          requestBody: {
            contentType: 'application/json',
            example: { formation_case_id: 'uuid', role: 'president', full_name: 'Jane Doe' },
          },
          responses: envelopeResponses,
        },
      ],
    },
    {
      name: 'Formation documents',
      description:
        'AI-generated drafts (mission, articles, bylaws, policies). Requires Anthropic API key on Express.',
      endpoints: [
        {
          method: 'GET',
          path: '/api/formation-documents/list-for-case',
          summary: 'List documents for a case',
          queryParams: [
            { name: 'formationCaseId', description: 'Formation case UUID', required: true },
          ],
          responses: envelopeResponses,
        },
        {
          method: 'POST',
          path: '/api/formation-documents/generate',
          summary: 'Generate or regenerate AI draft',
          requestBody: {
            contentType: 'application/json',
            example: { formation_case_id: 'uuid', document_type: 'bylaws' },
          },
          responses: envelopeResponses,
        },
        {
          method: 'PATCH',
          path: '/api/formation-documents/update',
          summary: 'Update document status or content',
          responses: envelopeResponses,
        },
      ],
    },
    {
      name: 'Formation filings',
      description: 'Manual filing tracker — status per filing type (no auto-filing).',
      endpoints: [
        {
          method: 'GET',
          path: '/api/formation-filings/list-for-case',
          summary: 'List filings for a case',
          queryParams: [
            { name: 'formationCaseId', description: 'Formation case UUID', required: true },
          ],
          responses: envelopeResponses,
        },
        {
          method: 'PATCH',
          path: '/api/formation-filings/update',
          summary: 'Update filing status',
          responses: envelopeResponses,
        },
      ],
    },
  ];

  return {
    version: '1.0.0',
    baseUrl,
    responseEnvelope: '{ success: true, data } | { success: false, error: string }',
    groups,
  };
};
