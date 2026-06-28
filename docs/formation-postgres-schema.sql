-- Included in docs/supabase-setup.sql — run that file instead for one-shot setup.
-- =============================================================================
-- My Nonprofit Formation — PostgreSQL schema (PA / Philadelphia v1)
-- =============================================================================
-- Legacy split: Part 1 of 3. Prefer docs/supabase-setup.sql (all-in-one).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- formation_cases
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- formation_board_members
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- formation_officers
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- formation_checklist_steps (seeded reference rows)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS formation_checklist_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  step_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  jurisdiction TEXT NOT NULL DEFAULT 'pa_philadelphia'
);

-- ---------------------------------------------------------------------------
-- formation_case_step_status
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- formation_documents
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- formation_filings
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- formation_ai_flow_prompt
-- ---------------------------------------------------------------------------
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
-- formation_document_generation ledger
-- ---------------------------------------------------------------------------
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
-- Seed PA / Philadelphia checklist steps
-- ---------------------------------------------------------------------------
INSERT INTO formation_checklist_steps (step_key, title, description, sort_order, jurisdiction)
VALUES
  (
    'define_mission_board',
    'Define mission and board',
    'Write a mission statement and identify initial directors/incorporators.',
    1,
    'pa_philadelphia'
  ),
  (
    'draft_articles',
    'Draft articles of incorporation',
    'Prepare PA nonprofit Articles (DSCB:15-5306/7102) with 501(c)(3) language.',
    2,
    'pa_philadelphia'
  ),
  (
    'file_pa_articles',
    'File PA articles + docketing statement',
    'File with PA Department of State Bureau of Corporations.',
    3,
    'pa_philadelphia'
  ),
  (
    'publish_notice',
    'Publish newspaper notice',
    'Publish incorporation notice in two newspapers of general circulation.',
    4,
    'pa_philadelphia'
  ),
  (
    'first_board_meeting',
    'Hold first board meeting',
    'Adopt bylaws, elect officers, approve policies, record minutes.',
    5,
    'pa_philadelphia'
  ),
  (
    'obtain_ein',
    'Obtain EIN',
    'Apply for a federal Employer Identification Number from the IRS.',
    6,
    'pa_philadelphia'
  ),
  (
    'adopt_bylaws',
    'Adopt bylaws and governance policies',
    'Finalize bylaws, conflict of interest policy, and recordkeeping.',
    7,
    'pa_philadelphia'
  ),
  (
    'apply_501c3',
    'Apply for 501(c)(3)',
    'File IRS Form 1023-EZ or Form 1023 for federal tax exemption.',
    8,
    'pa_philadelphia'
  ),
  (
    'open_bank_account',
    'Open bank account',
    'Open a dedicated nonprofit bank account using EIN and governing documents.',
    9,
    'pa_philadelphia'
  ),
  (
    'pa_bco_10',
    'PA charitable registration (BCO-10)',
    'Register before soliciting charitable contributions in Pennsylvania.',
    10,
    'pa_philadelphia'
  ),
  (
    'philly_license',
    'Philadelphia tax account + activity license',
    'Register with Philadelphia Revenue and apply for Non-Profit Activity License via eCLIPSE.',
    11,
    'pa_philadelphia'
  ),
  (
    'ongoing_compliance',
    'Ongoing compliance setup',
    'Calendar annual Form 990, PA renewal, board minutes, and donor acknowledgments.',
    12,
    'pa_philadelphia'
  )
ON CONFLICT (step_key) DO UPDATE
SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order;
