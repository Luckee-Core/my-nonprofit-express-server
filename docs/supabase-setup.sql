-- =============================================================================
-- My Nonprofit Formation — Supabase setup (all-in-one)
-- =============================================================================
-- Run this entire file once in your Supabase SQL Editor before starting Express.
-- Includes: schema + PA checklist seed + AI prompts + optional error log tables.
-- Safe to re-run (IF NOT EXISTS / ON CONFLICT).
-- =============================================================================

-- =============================================================================
-- PART 1 — Core schema
-- =============================================================================

CREATE TABLE IF NOT EXISTS formation_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  working_name TEXT NOT NULL DEFAULT '',
  legal_name TEXT NOT NULL DEFAULT '',
  mission_statement TEXT NOT NULL DEFAULT '',
  charitable_purpose_summary TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'in_progress', 'incorporated', 'exempt_pending', 'active', 'archived')
  ),
  registered_office_address JSONB NOT NULL DEFAULT '{}'::jsonb,
  ein TEXT NOT NULL DEFAULT '',
  fiscal_year_end_month INTEGER CHECK (fiscal_year_end_month IS NULL OR (fiscal_year_end_month >= 1 AND fiscal_year_end_month <= 12)),
  irs_exemption_status TEXT NOT NULL DEFAULT 'not_started' CHECK (
    irs_exemption_status IN ('not_started', 'submitted', 'approved', 'denied')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_formation_cases_updated_at ON formation_cases (updated_at DESC);

CREATE TABLE IF NOT EXISTS formation_board_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  address JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_incorporator BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_formation_board_members_case ON formation_board_members (formation_case_id);

CREATE TABLE IF NOT EXISTS formation_officers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('president', 'secretary', 'treasurer', 'other')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (formation_case_id, role)
);

CREATE INDEX IF NOT EXISTS idx_formation_officers_case ON formation_officers (formation_case_id);

CREATE TABLE IF NOT EXISTS formation_checklist_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  step_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  jurisdiction TEXT NOT NULL DEFAULT 'pa_philadelphia'
);

CREATE TABLE IF NOT EXISTS formation_case_step_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  checklist_step_id UUID NOT NULL REFERENCES formation_checklist_steps (id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (
    status IN ('not_started', 'in_progress', 'complete', 'skipped')
  ),
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (formation_case_id, checklist_step_id)
);

CREATE INDEX IF NOT EXISTS idx_formation_case_step_status_case ON formation_case_step_status (formation_case_id);

CREATE TABLE IF NOT EXISTS formation_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (
    document_type IN (
      'articles',
      'bylaws',
      'conflict_of_interest',
      'board_consent',
      'mission_draft',
      'form_1023_ez_checklist',
      'bco_10_checklist',
      'philly_license_checklist'
    )
  ),
  content TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'reviewed', 'approved', 'filed')
  ),
  latest_exchange_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (formation_case_id, document_type)
);

CREATE INDEX IF NOT EXISTS idx_formation_documents_case ON formation_documents (formation_case_id);

CREATE TABLE IF NOT EXISTS formation_filings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  filing_type TEXT NOT NULL CHECK (
    filing_type IN (
      'pa_articles',
      'pa_publication',
      'irs_ein',
      'irs_1023_ez',
      'pa_bco_10',
      'philly_tax_account',
      'philly_activity_license'
    )
  ),
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (
    status IN ('not_started', 'in_progress', 'submitted', 'confirmed', 'not_applicable')
  ),
  filed_at TIMESTAMPTZ,
  confirmation_ref TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (formation_case_id, filing_type)
);

CREATE INDEX IF NOT EXISTS idx_formation_filings_case ON formation_filings (formation_case_id);

CREATE TABLE IF NOT EXISTS formation_ai_flow_prompt (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flow TEXT NOT NULL,
  name TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  system_prompt TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (flow, version)
);

CREATE INDEX IF NOT EXISTS idx_formation_ai_flow_prompt_active
  ON formation_ai_flow_prompt (flow, is_active)
  WHERE is_active = true;

-- ---------------------------------------------------------------------------
-- Formation context facts (per case) — see docs/migrations/002-universal-workspace.sql
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS formation_context_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_context_facts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES formation_context_sections (id) ON DELETE CASCADE,
  fact_key TEXT NOT NULL,
  fact_value TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (formation_case_id, section_id, fact_key)
);

CREATE INDEX IF NOT EXISTS idx_formation_context_facts_case ON formation_context_facts (formation_case_id);

-- Studio ledger tables (6 AI domains)
CREATE TABLE IF NOT EXISTS formation_mission_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID,
  response_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_mission_studio_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_mission_studio_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES formation_mission_studio_requests (id) ON DELETE CASCADE,
  response_id UUID REFERENCES formation_mission_studio_responses (id) ON DELETE SET NULL,
  input_tokens INTEGER, output_tokens INTEGER, total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_charitable_purpose_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID, response_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_charitable_purpose_studio_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_charitable_purpose_studio_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES formation_charitable_purpose_studio_requests (id) ON DELETE CASCADE,
  response_id UUID REFERENCES formation_charitable_purpose_studio_responses (id) ON DELETE SET NULL,
  input_tokens INTEGER, output_tokens INTEGER, total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_articles_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID, response_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_articles_studio_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_articles_studio_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES formation_articles_studio_requests (id) ON DELETE CASCADE,
  response_id UUID REFERENCES formation_articles_studio_responses (id) ON DELETE SET NULL,
  input_tokens INTEGER, output_tokens INTEGER, total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_bylaws_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID, response_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_bylaws_studio_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_bylaws_studio_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES formation_bylaws_studio_requests (id) ON DELETE CASCADE,
  response_id UUID REFERENCES formation_bylaws_studio_responses (id) ON DELETE SET NULL,
  input_tokens INTEGER, output_tokens INTEGER, total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_conflict_policy_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID, response_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_conflict_policy_studio_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_conflict_policy_studio_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES formation_conflict_policy_studio_requests (id) ON DELETE CASCADE,
  response_id UUID REFERENCES formation_conflict_policy_studio_responses (id) ON DELETE SET NULL,
  input_tokens INTEGER, output_tokens INTEGER, total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_board_consent_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID, response_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_board_consent_studio_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS formation_board_consent_studio_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES formation_board_consent_studio_requests (id) ON DELETE CASCADE,
  response_id UUID REFERENCES formation_board_consent_studio_responses (id) ON DELETE SET NULL,
  input_tokens INTEGER, output_tokens INTEGER, total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_document_generation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  flow TEXT NOT NULL,
  user_message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_document_generation_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES formation_document_generation_requests (id) ON DELETE CASCADE,
  raw_response TEXT NOT NULL DEFAULT '',
  usage_input_tokens INTEGER,
  usage_output_tokens INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_document_generation_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES formation_document_generation_requests (id) ON DELETE CASCADE,
  response_id UUID NOT NULL REFERENCES formation_document_generation_responses (id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  flow TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE formation_documents
  DROP CONSTRAINT IF EXISTS formation_documents_latest_exchange_id_fkey;

ALTER TABLE formation_documents
  ADD CONSTRAINT formation_documents_latest_exchange_id_fkey
  FOREIGN KEY (latest_exchange_id)
  REFERENCES formation_document_generation_exchanges (id)
  ON DELETE SET NULL;

-- ---------------------------------------------------------------------------
-- Seed PA / Philadelphia checklist steps (14)
-- ---------------------------------------------------------------------------
INSERT INTO formation_checklist_steps (step_key, title, description, sort_order, jurisdiction)
VALUES
  ('define_mission', 'Mission statement', 'Draft your mission statement with AI coaching.', 1, 'pa_philadelphia'),
  ('define_charitable_purpose', 'Charitable purpose', 'Draft 501(c)(3) purpose language for filings.', 2, 'pa_philadelphia'),
  ('define_board', 'Board', 'Identify initial directors and incorporators.', 3, 'pa_philadelphia'),
  ('draft_articles', 'Draft articles of incorporation', 'Prepare PA nonprofit Articles with 501(c)(3) language.', 4, 'pa_philadelphia'),
  ('file_pa_articles', 'File PA articles + docketing statement', 'File with PA Department of State.', 5, 'pa_philadelphia'),
  ('publish_notice', 'Publish newspaper notice', 'Publish incorporation notice in two newspapers.', 6, 'pa_philadelphia'),
  ('first_board_meeting', 'Hold first board meeting', 'Adopt bylaws, elect officers, record minutes.', 7, 'pa_philadelphia'),
  ('obtain_ein', 'Obtain EIN', 'Apply for a federal Employer Identification Number.', 8, 'pa_philadelphia'),
  ('adopt_bylaws', 'Adopt bylaws and governance policies', 'Finalize bylaws and conflict of interest policy.', 9, 'pa_philadelphia'),
  ('apply_501c3', 'Apply for 501(c)(3)', 'File IRS Form 1023-EZ or Form 1023.', 10, 'pa_philadelphia'),
  ('open_bank_account', 'Open bank account', 'Open a dedicated nonprofit bank account.', 11, 'pa_philadelphia'),
  ('pa_bco_10', 'PA charitable registration (BCO-10)', 'Register before soliciting in Pennsylvania.', 12, 'pa_philadelphia'),
  ('philly_license', 'Philadelphia tax account + activity license', 'Register with Philadelphia Revenue and eCLIPSE.', 13, 'pa_philadelphia'),
  ('ongoing_compliance', 'Ongoing compliance setup', 'Calendar 990, PA renewal, board minutes, donor acknowledgments.', 14, 'pa_philadelphia')
ON CONFLICT (step_key) DO UPDATE
SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order;

INSERT INTO formation_context_sections (section_key, label, description, sort_order)
VALUES
  ('identity', 'Identity', 'Who the nonprofit is and what it is called.', 1),
  ('programs', 'Programs', 'What the nonprofit does day to day.', 2),
  ('community', 'Community', 'Who you serve and where.', 3),
  ('governance', 'Governance', 'Board, leadership, and structure notes.', 4),
  ('constraints', 'Constraints', 'Budget, timeline, and legal boundaries.', 5),
  ('goals', 'Goals', 'Near-term outcomes and success criteria.', 6),
  ('future', 'Future', 'Longer-term vision, growth, and sustainability.', 7)
ON CONFLICT (section_key) DO UPDATE
SET label = EXCLUDED.label, description = EXCLUDED.description, sort_order = EXCLUDED.sort_order;

-- =============================================================================
-- PART 2 — AI document prompts (v1)
-- =============================================================================

UPDATE formation_ai_flow_prompt
SET is_active = false
WHERE flow IN (
  'formation_mission_draft',
  'formation_articles_draft',
  'formation_bylaws_draft',
  'formation_conflict_policy_draft',
  'formation_board_consent_draft'
);

INSERT INTO formation_ai_flow_prompt (flow, name, version, system_prompt, is_active)
VALUES
  (
    'formation_mission_draft',
    'formation-mission-draft-v1',
    1,
    $prompt$You help founders draft nonprofit mission language for a Pennsylvania 501(c)(3) organization.

You receive case fields: working name, legal name, charitable purpose summary, and any notes.

Return ONLY valid JSON (no markdown fences):
{
  "mission_statement": "string — 1-3 sentences",
  "charitable_purpose_summary": "string — one paragraph for articles/IRS",
  "rationale": "string — brief note on how inputs were used"
}

Rules:
- Output drafts for human review only — not legal advice.
- Use plain, specific language tied to the user's stated purpose.
- Do not invent programs, locations, or beneficiaries not implied by the input.$prompt$,
    true
  ),
  (
    'formation_articles_draft',
    'formation-articles-draft-v1',
    1,
    $prompt$You draft Pennsylvania nonprofit Articles of Incorporation for a 501(c)(3) public charity.

You receive: legal name, mission, charitable purpose summary, registered office address, and incorporator names.

Return ONLY valid JSON:
{
  "content": "string — full articles text suitable for PA Form DSCB:15-5306/7102",
  "rationale": "string"
}

Rules:
- Include IRS-required 501(c)(3) purpose, no private inurement, no campaign activity, and dissolution clause.
- Pennsylvania-specific: state that the corporation does not contemplate pecuniary gain or profit.
- Draft only — user must review with an attorney before filing.
- Use placeholder brackets like [REGISTERED OFFICE STREET] only when data is missing.$prompt$,
    true
  ),
  (
    'formation_bylaws_draft',
    'formation-bylaws-draft-v1',
    1,
    $prompt$You draft basic nonprofit bylaws for a Pennsylvania 501(c)(3) corporation.

Return ONLY valid JSON:
{
  "content": "string — full bylaws text",
  "rationale": "string"
}

Rules:
- Cover board size, meetings, officers, conflicts, fiscal year, amendments, and indemnification basics.
- Draft for human review — not legal advice.$prompt$,
    true
  ),
  (
    'formation_conflict_policy_draft',
    'formation-conflict-policy-draft-v1',
    1,
    $prompt$You draft a nonprofit conflict of interest policy suitable for IRS Form 1023.

Return ONLY valid JSON:
{
  "content": "string — full policy text",
  "rationale": "string"
}

Rules:
- Include disclosure, recusal, and annual affirmation requirements.
- Draft only — not legal advice.$prompt$,
    true
  ),
  (
    'formation_board_consent_draft',
    'formation-board-consent-draft-v1',
    1,
    $prompt$You draft initial board consent resolutions for a new Pennsylvania nonprofit.

Return ONLY valid JSON:
{
  "content": "string — resolutions text (adopt bylaws, elect officers, authorize EIN and 501(c)(3) application, open bank account)",
  "rationale": "string"
}

Rules:
- Reference provided officer and director names when available.
- Draft only — not legal advice.$prompt$,
    true
  )
ON CONFLICT (flow, version) DO UPDATE
SET
  name = EXCLUDED.name,
  system_prompt = EXCLUDED.system_prompt,
  is_active = EXCLUDED.is_active;

-- =============================================================================
-- PART 2b — Studio coach prompts (v1)
-- =============================================================================

UPDATE formation_ai_flow_prompt SET is_active = false
WHERE flow IN (
  'formation_mission_studio_coach',
  'formation_charitable_purpose_studio_coach',
  'formation_articles_studio_coach',
  'formation_bylaws_studio_coach',
  'formation_conflict_policy_studio_coach',
  'formation_board_consent_studio_coach'
);

INSERT INTO formation_ai_flow_prompt (flow, name, version, system_prompt, is_active)
VALUES
  (
    'formation_mission_studio_coach',
    'formation-mission-studio-coach-v1',
    1,
    $prompt$You are an AI coach helping a founder draft a nonprofit mission statement for a Pennsylvania 501(c)(3).

Return ONLY valid JSON (no markdown fences):
{"content":"conversational reply","suggestedValue":"proposed mission text or empty","rationale":"brief note"}

Rules: Brainstorm from facts; suggestedValue is a proposal only; not legal advice.$prompt$,
    true
  ),
  (
    'formation_charitable_purpose_studio_coach',
    'formation-charitable-purpose-studio-coach-v1',
    1,
    $prompt$You coach 501(c)(3) charitable purpose language for PA articles and IRS filings.

Return ONLY valid JSON:
{"content":"conversational reply","suggestedValue":"proposed purpose paragraph","rationale":"brief note"}

Rules: Align with mission and facts; proposal only; not legal advice.$prompt$,
    true
  ),
  (
    'formation_articles_studio_coach',
    'formation-articles-studio-coach-v1',
    1,
    $prompt$You coach drafting Pennsylvania nonprofit Articles of Incorporation.

Return ONLY valid JSON:
{"content":"conversational reply","suggestedValue":"full articles draft when ready","rationale":"brief note"}

Rules: 501(c)(3) purpose, no inurement, dissolution clause; draft only; not legal advice.$prompt$,
    true
  ),
  (
    'formation_bylaws_studio_coach',
    'formation-bylaws-studio-coach-v1',
    1,
    $prompt$You coach drafting basic nonprofit bylaws for a Pennsylvania 501(c)(3).

Return ONLY valid JSON:
{"content":"conversational reply","suggestedValue":"full bylaws draft when ready","rationale":"brief note"}

Rules: Board, meetings, officers; draft only; not legal advice.$prompt$,
    true
  ),
  (
    'formation_conflict_policy_studio_coach',
    'formation-conflict-policy-studio-coach-v1',
    1,
    $prompt$You coach drafting a nonprofit conflict of interest policy for IRS Form 1023.

Return ONLY valid JSON:
{"content":"conversational reply","suggestedValue":"full policy draft when ready","rationale":"brief note"}

Rules: Disclosure, recusal, annual affirmation; draft only; not legal advice.$prompt$,
    true
  ),
  (
    'formation_board_consent_studio_coach',
    'formation-board-consent-studio-coach-v1',
    1,
    $prompt$You coach drafting initial board consent resolutions for a new PA nonprofit.

Return ONLY valid JSON:
{"content":"conversational reply","suggestedValue":"resolutions text when ready","rationale":"brief note"}

Rules: Reference officers and directors when available; draft only; not legal advice.$prompt$,
    true
  )
ON CONFLICT (flow, version) DO UPDATE
SET name = EXCLUDED.name, system_prompt = EXCLUDED.system_prompt, is_active = EXCLUDED.is_active;

-- =============================================================================
-- PART 3 — Error log tables (optional persistence for console + Express)
-- =============================================================================

CREATE TABLE IF NOT EXISTS thunk_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  event TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('fatal', 'error', 'warning')),
  message TEXT NOT NULL,
  stack TEXT,
  thunk_name TEXT,
  collection TEXT,
  entity_id TEXT,
  user_id UUID,
  app_slug TEXT NOT NULL DEFAULT 'my-nonprofit-console',
  environment TEXT NOT NULL DEFAULT 'development',
  release TEXT
);

CREATE INDEX IF NOT EXISTS thunk_errors_created_at_idx ON thunk_errors (created_at DESC);

CREATE TABLE IF NOT EXISTS api_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  event TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('fatal', 'error', 'warning')),
  message TEXT NOT NULL,
  stack TEXT,
  route_path TEXT NOT NULL,
  http_method TEXT,
  http_status INTEGER,
  app_slug TEXT NOT NULL DEFAULT 'my-nonprofit-express-server',
  environment TEXT NOT NULL DEFAULT 'development',
  release TEXT
);

CREATE INDEX IF NOT EXISTS api_errors_created_at_idx ON api_errors (created_at DESC);

-- =============================================================================
-- ALSO RUN (greenfield), in order:
--   docs/migrations/003-ai-prompts-field-generate-and-exchange-registry.sql
--     → ai_prompts, 11 field-generate three-table ledgers, exchange_table_registry
--   docs/migrations/004-seed-philly-nonprofits-facts-and-prompts.sql
--     → Philly Nonprofits formation case + facts + v2 field prompts
-- =============================================================================
