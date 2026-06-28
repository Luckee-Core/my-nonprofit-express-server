-- =============================================================================
-- Migration 002 — Universal formation workspace (facts + studio ledgers + 14 steps)
-- Run after initial supabase-setup.sql on existing databases.
-- Safe to re-run (IF NOT EXISTS / ON CONFLICT).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Formation context facts (per case)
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

INSERT INTO formation_context_sections (section_key, label, description, sort_order)
VALUES
  ('identity', 'Identity', 'Who the nonprofit is and what it is called.', 1),
  ('programs', 'Programs', 'What the nonprofit does day to day.', 2),
  ('community', 'Community', 'Who you serve and where.', 3),
  ('governance', 'Governance', 'Board, leadership, and structure notes.', 4),
  ('constraints', 'Constraints', 'Budget, timeline, and legal boundaries.', 5)
ON CONFLICT (section_key) DO UPDATE
SET label = EXCLUDED.label, description = EXCLUDED.description, sort_order = EXCLUDED.sort_order;

-- ---------------------------------------------------------------------------
-- Studio ledger tables (6 domains × 3 tables)
-- ---------------------------------------------------------------------------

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
  input_tokens INTEGER,
  output_tokens INTEGER,
  total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_charitable_purpose_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID,
  response_id UUID,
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
  input_tokens INTEGER,
  output_tokens INTEGER,
  total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_articles_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID,
  response_id UUID,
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
  input_tokens INTEGER,
  output_tokens INTEGER,
  total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_bylaws_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID,
  response_id UUID,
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
  input_tokens INTEGER,
  output_tokens INTEGER,
  total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_conflict_policy_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID,
  response_id UUID,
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
  input_tokens INTEGER,
  output_tokens INTEGER,
  total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_board_consent_studio_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id UUID,
  response_id UUID,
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
  input_tokens INTEGER,
  output_tokens INTEGER,
  total_tokens INTEGER,
  model_used TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Checklist: split define_mission_board → 14 steps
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
SET title = EXCLUDED.title, description = EXCLUDED.description, sort_order = EXCLUDED.sort_order;

-- Migrate step statuses from legacy combined step
DO $$
DECLARE
  old_step_id UUID;
  new_mission_id UUID;
  new_purpose_id UUID;
  new_board_id UUID;
BEGIN
  SELECT id INTO old_step_id FROM formation_checklist_steps WHERE step_key = 'define_mission_board';
  SELECT id INTO new_mission_id FROM formation_checklist_steps WHERE step_key = 'define_mission';
  SELECT id INTO new_purpose_id FROM formation_checklist_steps WHERE step_key = 'define_charitable_purpose';
  SELECT id INTO new_board_id FROM formation_checklist_steps WHERE step_key = 'define_board';

  IF old_step_id IS NOT NULL AND new_mission_id IS NOT NULL THEN
    INSERT INTO formation_case_step_status (formation_case_id, checklist_step_id, status, notes, updated_at)
    SELECT formation_case_id, new_mission_id, status, notes, updated_at
    FROM formation_case_step_status
    WHERE checklist_step_id = old_step_id
    ON CONFLICT (formation_case_id, checklist_step_id) DO NOTHING;

    INSERT INTO formation_case_step_status (formation_case_id, checklist_step_id, status, notes, updated_at)
    SELECT formation_case_id, new_purpose_id, status, notes, updated_at
    FROM formation_case_step_status
    WHERE checklist_step_id = old_step_id
    ON CONFLICT (formation_case_id, checklist_step_id) DO NOTHING;

    INSERT INTO formation_case_step_status (formation_case_id, checklist_step_id, status, notes, updated_at)
    SELECT formation_case_id, new_board_id, status, notes, updated_at
    FROM formation_case_step_status
    WHERE checklist_step_id = old_step_id
    ON CONFLICT (formation_case_id, checklist_step_id) DO NOTHING;

    DELETE FROM formation_case_step_status WHERE checklist_step_id = old_step_id;
    DELETE FROM formation_checklist_steps WHERE step_key = 'define_mission_board';
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- Studio coach prompts (v1)
-- ---------------------------------------------------------------------------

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

You receive: formation facts, current mission text, and recent chat history.

Return ONLY valid JSON (no markdown fences):
{
  "content": "string — your conversational reply to the user",
  "suggestedValue": "string — proposed mission statement text, or empty if none yet",
  "rationale": "string — brief note on your coaching approach"
}

Rules:
- Brainstorm and refine; do not invent programs not supported by facts.
- suggestedValue is a proposal — the user applies it separately.
- Plain language; not legal advice.$prompt$,
    true
  ),
  (
    'formation_charitable_purpose_studio_coach',
    'formation-charitable-purpose-studio-coach-v1',
    1,
    $prompt$You are an AI coach helping draft 501(c)(3) charitable purpose language for PA articles and IRS filings.

Return ONLY valid JSON:
{
  "content": "string — conversational reply",
  "suggestedValue": "string — proposed charitable purpose summary paragraph",
  "rationale": "string"
}

Rules:
- Align with mission and facts; IRS-compliant purpose language.
- suggestedValue is a proposal only; not legal advice.$prompt$,
    true
  ),
  (
    'formation_articles_studio_coach',
    'formation-articles-studio-coach-v1',
    1,
    $prompt$You coach drafting Pennsylvania nonprofit Articles of Incorporation.

Return ONLY valid JSON:
{
  "content": "string — conversational reply",
  "suggestedValue": "string — full articles draft text when ready",
  "rationale": "string"
}

Rules:
- Include 501(c)(3) purpose, no private inurement, dissolution clause.
- Use placeholders only when data is missing. Draft only — not legal advice.$prompt$,
    true
  ),
  (
    'formation_bylaws_studio_coach',
    'formation-bylaws-studio-coach-v1',
    1,
    $prompt$You coach drafting basic nonprofit bylaws for a Pennsylvania 501(c)(3).

Return ONLY valid JSON:
{
  "content": "string — conversational reply",
  "suggestedValue": "string — full bylaws draft when ready",
  "rationale": "string"
}

Rules:
- Cover board, meetings, officers, amendments. Draft only — not legal advice.$prompt$,
    true
  ),
  (
    'formation_conflict_policy_studio_coach',
    'formation-conflict-policy-studio-coach-v1',
    1,
    $prompt$You coach drafting a nonprofit conflict of interest policy for IRS Form 1023.

Return ONLY valid JSON:
{
  "content": "string — conversational reply",
  "suggestedValue": "string — full policy draft when ready",
  "rationale": "string"
}

Rules:
- Include disclosure, recusal, annual affirmation. Draft only — not legal advice.$prompt$,
    true
  ),
  (
    'formation_board_consent_studio_coach',
    'formation-board-consent-studio-coach-v1',
    1,
    $prompt$You coach drafting initial board consent resolutions for a new PA nonprofit.

Return ONLY valid JSON:
{
  "content": "string — conversational reply",
  "suggestedValue": "string — resolutions text when ready",
  "rationale": "string"
}

Rules:
- Reference officer and director names when available. Draft only — not legal advice.$prompt$,
    true
  )
ON CONFLICT (flow, version) DO UPDATE
SET name = EXCLUDED.name, system_prompt = EXCLUDED.system_prompt, is_active = EXCLUDED.is_active;
