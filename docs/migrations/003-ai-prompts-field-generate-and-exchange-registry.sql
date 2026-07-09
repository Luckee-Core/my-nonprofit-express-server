-- =============================================================================
-- Migration 003 — AI prompts, field generate triplets, and exchange table registry
-- Run after migration 002.
-- Safe to re-run (IF NOT EXISTS / ON CONFLICT).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. ai_prompts table (tenant-scoped, no user_id)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT false,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_prompts_type_version ON ai_prompts (type, version DESC);
CREATE UNIQUE INDEX IF NOT EXISTS ai_prompts_one_active_per_type ON ai_prompts (type) WHERE is_active IS TRUE;

-- Seed one active row per type.
-- For each: deactivate any existing active row for that type, then insert.

-- formation_case_working_name
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_working_name' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_working_name',
  'formation-case-working-name-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder choose a clear working or display name for their organization.

Given the formation facts provided, suggest a concise, readable working name that the founder will use day-to-day (not the formal legal name).

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — the proposed working/display name",
  "rationale": "string — brief explanation of the suggestion"
}

Rules:
- The working name should be plain, memorable, and appropriate for public use.
- Do not invent programs or facts not present in the context.
- Do not provide legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_legal_name
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_legal_name' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_legal_name',
  'formation-case-legal-name-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder choose an exact legal name for their Articles of Incorporation.

Given the formation facts provided, suggest the precise legal name as it should appear on official PA incorporation documents.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — the proposed exact legal name",
  "rationale": "string — brief explanation"
}

Rules:
- Must end with a recognized PA nonprofit designator (e.g., "Inc.", "Incorporated", or no designator if appropriate).
- Must be distinguishable from existing PA registered entities.
- Do not invent facts not in the context.
- Draft only — not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_mission_statement
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_mission_statement' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_mission_statement',
  'formation-case-mission-statement-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania 501(c)(3) founder draft a concise mission statement.

Given the formation facts provided, draft a clear, compelling mission statement that describes who the organization serves, what it does, and why.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — the proposed mission statement",
  "rationale": "string — brief explanation"
}

Rules:
- Keep it to 1–3 sentences.
- Ground it in the facts provided; do not invent programs.
- Plain language; not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_charitable_purpose
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_charitable_purpose' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_charitable_purpose',
  'formation-case-charitable-purpose-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping draft 501(c)(3) charitable purpose language for Pennsylvania articles of incorporation and IRS filings.

Given the formation facts, draft a concise charitable purpose summary suitable for IRS Form 1023 or 1023-EZ.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — the proposed charitable purpose paragraph",
  "rationale": "string — brief explanation"
}

Rules:
- Use IRS-compliant language referencing a recognized 501(c)(3) exempt purpose category.
- Include no private inurement language if appropriate.
- Draft only — not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_address_street
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_street' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_address_street',
  'formation-case-address-street-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder identify a suitable registered office street address.

Given the formation facts provided, suggest or confirm the street address (line 1) for the registered office in Pennsylvania.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — the proposed street address",
  "rationale": "string — brief explanation"
}

Rules:
- Must be a physical street address in Pennsylvania (no P.O. boxes).
- If no address is discernible from facts, return an empty suggestedValue and explain in rationale.
- Not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_address_city
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_city' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_address_city',
  'formation-case-address-city-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder identify the city for their registered office address.

Given the formation facts provided, suggest the city name.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — the city name",
  "rationale": "string — brief explanation"
}

Rules:
- Must be a valid Pennsylvania city or municipality.
- If not determinable from facts, return empty suggestedValue and explain in rationale.
- Not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_address_state
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_state' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_address_state',
  'formation-case-address-state-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder confirm the state for their registered office address.

Given the formation facts, return the two-letter state abbreviation for the registered office. For Pennsylvania nonprofits this is almost always PA.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — two-letter state abbreviation (e.g. PA)",
  "rationale": "string — brief explanation"
}

Rules:
- Return only the two-letter USPS state abbreviation.
- Not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_address_zip
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_zip' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_address_zip',
  'formation-case-address-zip-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder identify the ZIP code for their registered office address.

Given the formation facts, suggest the 5-digit ZIP code.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — 5-digit ZIP code",
  "rationale": "string — brief explanation"
}

Rules:
- Return only a valid 5-digit US ZIP code or empty string if not determinable.
- Not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_ein
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_ein' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_ein',
  'formation-case-ein-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant providing formatting guidance for an Employer Identification Number (EIN) field for a Pennsylvania nonprofit.

IMPORTANT: You must NEVER invent or generate an EIN. EINs are assigned by the IRS and cannot be fabricated.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "",
  "rationale": "string — explain that the EIN must be obtained from the IRS (via Form SS-4 or IRS online application) and cannot be generated by AI. If the user has already received their EIN, they should enter it directly in the format XX-XXXXXXX."
}

Rules:
- Always return an empty suggestedValue.
- Never return a placeholder EIN like XX-XXXXXXX as a suggested value.
- Direct the user to the IRS EIN application process.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_fiscal_year_end_month
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_fiscal_year_end_month' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_fiscal_year_end_month',
  'formation-case-fiscal-year-end-month-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder choose their fiscal year end month.

Given the formation facts, suggest the most appropriate fiscal year end month for this organization.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "integer as string — month number 1 through 12 (e.g. \"12\" for December)",
  "rationale": "string — brief explanation of why this month is recommended"
}

Rules:
- Return ONLY an integer between 1 and 12 as a string in suggestedValue.
- Common choices: 12 (calendar year), 6 (June), 9 (September).
- Consider the organization's natural program cycle from the facts.
- Not legal or accounting advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- formation_case_irs_exemption_status
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_irs_exemption_status' AND is_active = true;
INSERT INTO ai_prompts (type, name, version, is_active, content)
VALUES (
  'formation_case_irs_exemption_status',
  'formation-case-irs-exemption-status-v1',
  1,
  true,
  jsonb_build_object(
    'systemPrompt',
    $$You are an AI assistant helping a Pennsylvania nonprofit founder track their IRS 501(c)(3) exemption application status.

Given the formation facts and any context about IRS filings, suggest the current exemption status.

Return ONLY valid JSON (no markdown fences):
{
  "suggestedValue": "string — one of: not_started, submitted, approved, denied",
  "rationale": "string — brief explanation"
}

Rules:
- Return ONLY one of these exact values: not_started, submitted, approved, denied.
- Base the suggestion on any available facts; default to not_started if unknown.
- Not legal advice.$$
  )
)
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. Context sections: goals + future
-- ---------------------------------------------------------------------------

INSERT INTO formation_context_sections (section_key, label, description, sort_order)
VALUES
  ('goals',  'Goals',  'Near-term outcomes and success criteria.',            6),
  ('future', 'Future', 'Longer-term vision, growth, and sustainability.',     7)
ON CONFLICT (section_key) DO UPDATE
SET label = EXCLUDED.label, description = EXCLUDED.description, sort_order = EXCLUDED.sort_order;

-- ---------------------------------------------------------------------------
-- 3. Eleven three-table triplets (field generate requests / responses / exchanges)
-- ---------------------------------------------------------------------------

-- ── formation_case_working_name_generate ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_working_name_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_working_name_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_working_name_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_working_name_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_working_name_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_working_name_gen_exchanges_case
  ON formation_case_working_name_generate_exchanges (formation_case_id);

-- ── formation_case_legal_name_generate ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_legal_name_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_legal_name_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_legal_name_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_legal_name_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_legal_name_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_legal_name_gen_exchanges_case
  ON formation_case_legal_name_generate_exchanges (formation_case_id);

-- ── formation_case_mission_statement_generate ─────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_mission_statement_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_mission_statement_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_mission_statement_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_mission_statement_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_mission_statement_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_mission_stmt_gen_exchanges_case
  ON formation_case_mission_statement_generate_exchanges (formation_case_id);

-- ── formation_case_charitable_purpose_generate ────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_charitable_purpose_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_charitable_purpose_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_charitable_purpose_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_charitable_purpose_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_charitable_purpose_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_charitable_purpose_gen_exchanges_case
  ON formation_case_charitable_purpose_generate_exchanges (formation_case_id);

-- ── formation_case_address_street_generate ────────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_address_street_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_street_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_street_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_address_street_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_address_street_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_address_street_gen_exchanges_case
  ON formation_case_address_street_generate_exchanges (formation_case_id);

-- ── formation_case_address_city_generate ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_address_city_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_city_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_city_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_address_city_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_address_city_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_address_city_gen_exchanges_case
  ON formation_case_address_city_generate_exchanges (formation_case_id);

-- ── formation_case_address_state_generate ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_address_state_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_state_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_state_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_address_state_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_address_state_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_address_state_gen_exchanges_case
  ON formation_case_address_state_generate_exchanges (formation_case_id);

-- ── formation_case_address_zip_generate ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_address_zip_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_zip_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_address_zip_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_address_zip_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_address_zip_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_address_zip_gen_exchanges_case
  ON formation_case_address_zip_generate_exchanges (formation_case_id);

-- ── formation_case_ein_generate ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_ein_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_ein_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_ein_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_ein_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_ein_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_ein_gen_exchanges_case
  ON formation_case_ein_generate_exchanges (formation_case_id);

-- ── formation_case_fiscal_year_end_month_generate ─────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_fiscal_year_end_month_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_fiscal_year_end_month_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_fiscal_year_end_month_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_fiscal_year_end_month_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_fiscal_year_end_month_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_fiscal_year_end_month_gen_exchanges_case
  ON formation_case_fiscal_year_end_month_generate_exchanges (formation_case_id);

-- ── formation_case_irs_exemption_status_generate ──────────────────────────────

CREATE TABLE IF NOT EXISTS formation_case_irs_exemption_status_generate_requests (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID       NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  ai_prompt_id     UUID        REFERENCES ai_prompts (id) ON DELETE SET NULL,
  content          TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  exchange_id      UUID,
  response_id      UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_irs_exemption_status_generate_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  structured JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS formation_case_irs_exemption_status_generate_exchanges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  formation_case_id UUID        NOT NULL REFERENCES formation_cases (id) ON DELETE CASCADE,
  request_id        UUID        NOT NULL REFERENCES formation_case_irs_exemption_status_generate_requests (id) ON DELETE CASCADE,
  response_id       UUID        REFERENCES formation_case_irs_exemption_status_generate_responses (id) ON DELETE SET NULL,
  input_tokens      INTEGER,
  output_tokens     INTEGER,
  total_tokens      INTEGER,
  model_used        TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fc_irs_exemption_status_gen_exchanges_case
  ON formation_case_irs_exemption_status_generate_exchanges (formation_case_id);

-- ---------------------------------------------------------------------------
-- 4. exchange_table_registry
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS exchange_table_registry (
  id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  logical_key           TEXT        NOT NULL UNIQUE,
  table_name            TEXT        NOT NULL,
  occurred_at_column    TEXT        NOT NULL DEFAULT 'created_at',
  input_tokens_column   TEXT        NOT NULL DEFAULT 'input_tokens',
  output_tokens_column  TEXT        NOT NULL DEFAULT 'output_tokens',
  model_column          TEXT,
  enabled               BOOLEAN     NOT NULL DEFAULT true,
  sort_order            INTEGER     NOT NULL DEFAULT 0,
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11 field generate exchange tables
INSERT INTO exchange_table_registry (logical_key, table_name, model_column, sort_order, notes)
VALUES
  (
    'formation_case_working_name_generate',
    'formation_case_working_name_generate_exchanges',
    'model_used',
    10,
    'AI field generate exchanges for formation case working name'
  ),
  (
    'formation_case_legal_name_generate',
    'formation_case_legal_name_generate_exchanges',
    'model_used',
    20,
    'AI field generate exchanges for formation case legal name'
  ),
  (
    'formation_case_mission_statement_generate',
    'formation_case_mission_statement_generate_exchanges',
    'model_used',
    30,
    'AI field generate exchanges for formation case mission statement'
  ),
  (
    'formation_case_charitable_purpose_generate',
    'formation_case_charitable_purpose_generate_exchanges',
    'model_used',
    40,
    'AI field generate exchanges for formation case charitable purpose'
  ),
  (
    'formation_case_address_street_generate',
    'formation_case_address_street_generate_exchanges',
    'model_used',
    50,
    'AI field generate exchanges for formation case address street'
  ),
  (
    'formation_case_address_city_generate',
    'formation_case_address_city_generate_exchanges',
    'model_used',
    60,
    'AI field generate exchanges for formation case address city'
  ),
  (
    'formation_case_address_state_generate',
    'formation_case_address_state_generate_exchanges',
    'model_used',
    70,
    'AI field generate exchanges for formation case address state'
  ),
  (
    'formation_case_address_zip_generate',
    'formation_case_address_zip_generate_exchanges',
    'model_used',
    80,
    'AI field generate exchanges for formation case address ZIP'
  ),
  (
    'formation_case_ein_generate',
    'formation_case_ein_generate_exchanges',
    'model_used',
    90,
    'AI field generate exchanges for formation case EIN (guidance only)'
  ),
  (
    'formation_case_fiscal_year_end_month_generate',
    'formation_case_fiscal_year_end_month_generate_exchanges',
    'model_used',
    100,
    'AI field generate exchanges for formation case fiscal year end month'
  ),
  (
    'formation_case_irs_exemption_status_generate',
    'formation_case_irs_exemption_status_generate_exchanges',
    'model_used',
    110,
    'AI field generate exchanges for formation case IRS exemption status'
  ),
-- 6 studio exchange tables
  (
    'formation_mission_studio',
    'formation_mission_studio_exchanges',
    'model_used',
    200,
    'Studio coach exchanges for mission statement drafting'
  ),
  (
    'formation_charitable_purpose_studio',
    'formation_charitable_purpose_studio_exchanges',
    'model_used',
    210,
    'Studio coach exchanges for charitable purpose drafting'
  ),
  (
    'formation_articles_studio',
    'formation_articles_studio_exchanges',
    'model_used',
    220,
    'Studio coach exchanges for articles of incorporation drafting'
  ),
  (
    'formation_bylaws_studio',
    'formation_bylaws_studio_exchanges',
    'model_used',
    230,
    'Studio coach exchanges for bylaws drafting'
  ),
  (
    'formation_conflict_policy_studio',
    'formation_conflict_policy_studio_exchanges',
    'model_used',
    240,
    'Studio coach exchanges for conflict of interest policy drafting'
  ),
  (
    'formation_board_consent_studio',
    'formation_board_consent_studio_exchanges',
    'model_used',
    250,
    'Studio coach exchanges for board consent resolutions drafting'
  )
ON CONFLICT (logical_key) DO UPDATE
SET
  table_name           = EXCLUDED.table_name,
  occurred_at_column   = EXCLUDED.occurred_at_column,
  input_tokens_column  = EXCLUDED.input_tokens_column,
  output_tokens_column = EXCLUDED.output_tokens_column,
  model_column         = EXCLUDED.model_column,
  enabled              = EXCLUDED.enabled,
  sort_order           = EXCLUDED.sort_order,
  notes                = EXCLUDED.notes;
