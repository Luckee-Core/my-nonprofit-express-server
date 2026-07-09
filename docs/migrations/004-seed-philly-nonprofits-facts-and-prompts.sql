-- =============================================================================
-- Migration 004 — Seed Philly Nonprofits formation facts + stronger field prompts
-- Run after migration 003.
-- Safe to re-run (fixed case UUID; fact upserts; prompt version bump).
--
-- In this product, "business facts" = formation_context_facts on a formation case.
-- After running: open the Philly Nonprofits case in the console → Facts pane →
-- use Generate on profile fields (mission, charitable purpose, names, etc.).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Formation case (fixed UUID for idempotent re-runs)
-- ---------------------------------------------------------------------------

INSERT INTO formation_cases (
  id,
  working_name,
  legal_name,
  mission_statement,
  charitable_purpose_summary,
  status,
  registered_office_address,
  ein,
  fiscal_year_end_month,
  irs_exemption_status
)
VALUES (
  'a1000000-0000-4000-8000-000000000001',
  'Philly Nonprofits',
  '',
  '',
  '',
  'draft',
  jsonb_build_object(
    'street', '',
    'city', 'Philadelphia',
    'state', 'PA',
    'zip', ''
  ),
  '',
  NULL,
  'not_started'
)
ON CONFLICT (id) DO UPDATE
SET
  working_name = EXCLUDED.working_name,
  registered_office_address = formation_cases.registered_office_address
    || jsonb_build_object('city', 'Philadelphia', 'state', 'PA'),
  updated_at = now();

-- ---------------------------------------------------------------------------
-- 2. Formation context facts (Philly Nonprofits product / mission truth)
-- ---------------------------------------------------------------------------

-- identity
INSERT INTO formation_context_facts (formation_case_id, section_id, fact_key, fact_value, sort_order)
SELECT
  'a1000000-0000-4000-8000-000000000001'::uuid,
  s.id,
  v.fact_key,
  v.fact_value,
  v.sort_order
FROM formation_context_sections s
CROSS JOIN (
  VALUES
    ('display_name', 'Philly Nonprofits', 1),
    ('website', 'https://www.phillynonprofits.org', 2),
    ('email', 'matt@phillynonprofits.org', 3),
    ('one_liner', 'Connect volunteers with Philadelphia nonprofits that need help, and make free community resources and events easier to discover.', 4),
    ('tagline', 'Volunteers, free resources, and events for Philly''s nonprofit community.', 5),
    ('geography', 'City of Philadelphia, Pennsylvania (primary); Greater Philadelphia when relevant.', 6),
    ('founder', 'Founded and operated by Matt Ruiz.', 7),
    ('brand_note', 'Public brand is Philly Nonprofits; legal entity name may differ once incorporated in Pennsylvania.', 8)
) AS v(fact_key, fact_value, sort_order)
WHERE s.section_key = 'identity'
ON CONFLICT (formation_case_id, section_id, fact_key) DO UPDATE
SET fact_value = EXCLUDED.fact_value, sort_order = EXCLUDED.sort_order, updated_at = now();

-- programs
INSERT INTO formation_context_facts (formation_case_id, section_id, fact_key, fact_value, sort_order)
SELECT
  'a1000000-0000-4000-8000-000000000001'::uuid,
  s.id,
  v.fact_key,
  v.fact_value,
  v.sort_order
FROM formation_context_sections s
CROSS JOIN (
  VALUES
    (
      'program_directory',
      'Public directory of Philadelphia nonprofit organizations so residents can find groups doing work in their neighborhoods.',
      1
    ),
    (
      'program_events',
      'Public listing of nonprofit and community events across Philadelphia (free and low-barrier awareness).',
      2
    ),
    (
      'program_monday_digest',
      'The Monday Digest — a weekly Monday morning email of Philly nonprofit events matched to subscriber interests.',
      3
    ),
    (
      'program_volunteer_connect',
      'Connect people who want to volunteer with nonprofits that need help (core mission; product surface still maturing).',
      4
    ),
    (
      'program_resource_awareness',
      'Surface awareness of free nonprofit resources and community offerings around Philadelphia — not paywalled gatekeeping.',
      5
    ),
    (
      'how_it_works_today',
      'Today the live site emphasizes org discovery, event discovery, and the Monday Digest newsletter. Volunteer matching is an explicit goal and should be reflected in mission language even where the UX is still early.',
      6
    )
) AS v(fact_key, fact_value, sort_order)
WHERE s.section_key = 'programs'
ON CONFLICT (formation_case_id, section_id, fact_key) DO UPDATE
SET fact_value = EXCLUDED.fact_value, sort_order = EXCLUDED.sort_order, updated_at = now();

-- community
INSERT INTO formation_context_facts (formation_case_id, section_id, fact_key, fact_value, sort_order)
SELECT
  'a1000000-0000-4000-8000-000000000001'::uuid,
  s.id,
  v.fact_key,
  v.fact_value,
  v.sort_order
FROM formation_context_sections s
CROSS JOIN (
  VALUES
    (
      'who_we_serve_public',
      'Philadelphians who want to help — prospective volunteers, neighbors looking for free events/resources, and people discovering local nonprofits.',
      1
    ),
    (
      'who_we_serve_orgs',
      'Philadelphia nonprofit organizations that need visibility, volunteers, and community awareness of their events and free offerings.',
      2
    ),
    (
      'service_area',
      'Philadelphia, PA — neighborhood-level discovery across the city.',
      3
    ),
    (
      'audience_note',
      'Not a fundraising CRM for a single nonprofit; a city-wide community hub connecting people and organizations.',
      4
    )
) AS v(fact_key, fact_value, sort_order)
WHERE s.section_key = 'community'
ON CONFLICT (formation_case_id, section_id, fact_key) DO UPDATE
SET fact_value = EXCLUDED.fact_value, sort_order = EXCLUDED.sort_order, updated_at = now();

-- governance
INSERT INTO formation_context_facts (formation_case_id, section_id, fact_key, fact_value, sort_order)
SELECT
  'a1000000-0000-4000-8000-000000000001'::uuid,
  s.id,
  v.fact_key,
  v.fact_value,
  v.sort_order
FROM formation_context_sections s
CROSS JOIN (
  VALUES
    (
      'formation_status',
      'Pennsylvania nonprofit formation in progress via My Nonprofit operator workspace. Profile fields (legal name, EIN, fiscal year, IRS status) should only be filled from known facts — do not invent.',
      1
    ),
    (
      'leadership',
      'Operator / founder: Matt Ruiz (matt@phillynonprofits.org).',
      2
    ),
    (
      'registered_office_known',
      'City and state for registered office: Philadelphia, PA. Street and ZIP are not seeded — leave blank unless a real address is provided in facts.',
      3
    ),
    (
      'ein_status',
      'EIN is not seeded. Do not invent an EIN.',
      4
    ),
    (
      'irs_status',
      'IRS exemption application has not started (not_started) unless facts say otherwise.',
      5
    )
) AS v(fact_key, fact_value, sort_order)
WHERE s.section_key = 'governance'
ON CONFLICT (formation_case_id, section_id, fact_key) DO UPDATE
SET fact_value = EXCLUDED.fact_value, sort_order = EXCLUDED.sort_order, updated_at = now();

-- constraints
INSERT INTO formation_context_facts (formation_case_id, section_id, fact_key, fact_value, sort_order)
SELECT
  'a1000000-0000-4000-8000-000000000001'::uuid,
  s.id,
  v.fact_key,
  v.fact_value,
  v.sort_order
FROM formation_context_sections s
CROSS JOIN (
  VALUES
    (
      'no_invent_legal',
      'Never invent EIN, street address, ZIP, board members, incorporation dates, or IRS determination letters.',
      1
    ),
    (
      'no_overclaim_product',
      'Do not claim a full volunteer-matching marketplace if facts say the product surface is still maturing — describe the mission and current programs accurately.',
      2
    ),
    (
      'charitable_framing',
      'Frame exempt purpose around charitable and educational community benefit: connecting volunteers to nonprofits in need, and informing the public about free resources and community events in Philadelphia.',
      3
    ),
    (
      'not_a_pass_through',
      'Philly Nonprofits is not a fiscal sponsor or grantmaker in these facts. Do not invent grant programs.',
      4
    ),
    (
      'jurisdiction',
      'Pennsylvania nonprofit corporation formation; primary operations in Philadelphia.',
      5
    )
) AS v(fact_key, fact_value, sort_order)
WHERE s.section_key = 'constraints'
ON CONFLICT (formation_case_id, section_id, fact_key) DO UPDATE
SET fact_value = EXCLUDED.fact_value, sort_order = EXCLUDED.sort_order, updated_at = now();

-- goals
INSERT INTO formation_context_facts (formation_case_id, section_id, fact_key, fact_value, sort_order)
SELECT
  'a1000000-0000-4000-8000-000000000001'::uuid,
  s.id,
  v.fact_key,
  v.fact_value,
  v.sort_order
FROM formation_context_sections s
CROSS JOIN (
  VALUES
    (
      'goal_mission_clarity',
      'Lock clear public mission language: volunteers ↔ nonprofits in need + awareness of free resources/events in Philly.',
      1
    ),
    (
      'goal_complete_formation_profile',
      'Complete My Nonprofit formation profile fields from facts (names, mission, charitable purpose, PA address fields that are known).',
      2
    ),
    (
      'goal_grow_digest',
      'Grow The Monday Digest as the weekly awareness channel for Philly nonprofit events.',
      3
    ),
    (
      'goal_volunteer_path',
      'Make volunteer connection a first-class outcome — not only a directory of orgs and events.',
      4
    )
) AS v(fact_key, fact_value, sort_order)
WHERE s.section_key = 'goals'
ON CONFLICT (formation_case_id, section_id, fact_key) DO UPDATE
SET fact_value = EXCLUDED.fact_value, sort_order = EXCLUDED.sort_order, updated_at = now();

-- future
INSERT INTO formation_context_facts (formation_case_id, section_id, fact_key, fact_value, sort_order)
SELECT
  'a1000000-0000-4000-8000-000000000001'::uuid,
  s.id,
  v.fact_key,
  v.fact_value,
  v.sort_order
FROM formation_context_sections s
CROSS JOIN (
  VALUES
    (
      'vision',
      'Become the trusted Philadelphia hub where people who want to help find nonprofits that need them, and where free community resources and events are easy to discover.',
      1
    ),
    (
      'future_volunteer_matching',
      'Deeper volunteer matching and nonprofit need signals beyond browse/discover.',
      2
    ),
    (
      'future_resource_layer',
      'Richer free-resource awareness layered on top of org and event discovery.',
      3
    ),
    (
      'sustainability_note',
      'Long-term sustainability model is not fully specified in facts — do not invent revenue claims.',
      4
    )
) AS v(fact_key, fact_value, sort_order)
WHERE s.section_key = 'future'
ON CONFLICT (formation_case_id, section_id, fact_key) DO UPDATE
SET fact_value = EXCLUDED.fact_value, sort_order = EXCLUDED.sort_order, updated_at = now();

-- ---------------------------------------------------------------------------
-- 3. Stronger ai_prompts (v2) — draft profile fields strictly from facts
-- Idempotent: upserts version 2 content and makes it the sole active row.
-- ---------------------------------------------------------------------------

-- Helper pattern per type: ensure v2 row exists, refresh content, activate only v2.

-- working_name
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_working_name',
  'formation-case-working-name-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You help a Pennsylvania nonprofit founder set the working/display name used day-to-day.

Use ONLY the nonprofit facts in context. Prefer an existing display_name or brand fact when present.

Return ONLY the working name as plain text (no JSON, no quotes, no explanation).

Rules:
- Short, public-facing, memorable.
- Do not invent a new brand if facts already name the organization.
- Not legal advice.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_working_name' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-working-name-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You help a Pennsylvania nonprofit founder set the working/display name used day-to-day.

Use ONLY the nonprofit facts in context. Prefer an existing display_name or brand fact when present.

Return ONLY the working name as plain text (no JSON, no quotes, no explanation).

Rules:
- Short, public-facing, memorable.
- Do not invent a new brand if facts already name the organization.
- Not legal advice.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_working_name' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_working_name';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_working_name' AND version = 2;

-- legal_name
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_legal_name',
  'formation-case-legal-name-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You help draft a Pennsylvania nonprofit legal name for Articles of Incorporation.

Use ONLY the nonprofit facts. If facts say the legal name is unknown or may differ from the brand, propose a precise PA-style legal name based on the working/display name (e.g. add "Inc." when appropriate).

Return ONLY the legal name as plain text.

Rules:
- Distinguishable corporate-style name suitable for PA nonprofit filing drafts.
- Do not invent unrelated words or programs.
- Draft only — not legal advice.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_legal_name' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-legal-name-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You help draft a Pennsylvania nonprofit legal name for Articles of Incorporation.

Use ONLY the nonprofit facts. If facts say the legal name is unknown or may differ from the brand, propose a precise PA-style legal name based on the working/display name (e.g. add "Inc." when appropriate).

Return ONLY the legal name as plain text.

Rules:
- Distinguishable corporate-style name suitable for PA nonprofit filing drafts.
- Do not invent unrelated words or programs.
- Draft only — not legal advice.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_legal_name' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_legal_name';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_legal_name' AND version = 2;

-- mission_statement
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_mission_statement',
  'formation-case-mission-statement-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You draft a concise nonprofit mission statement for a Pennsylvania 501(c)(3) formation profile.

Use ONLY the nonprofit facts. Capture both core jobs when present:
1) connecting volunteers with nonprofits that need help
2) awareness of free community resources and events (geography from facts)

Return ONLY the mission statement as plain text (1–3 sentences).

Rules:
- Who you serve, what you do, why it matters.
- Ground in programs/community/goals facts; do not invent services.
- Plain language; not legal advice.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_mission_statement' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-mission-statement-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You draft a concise nonprofit mission statement for a Pennsylvania 501(c)(3) formation profile.

Use ONLY the nonprofit facts. Capture both core jobs when present:
1) connecting volunteers with nonprofits that need help
2) awareness of free community resources and events (geography from facts)

Return ONLY the mission statement as plain text (1–3 sentences).

Rules:
- Who you serve, what you do, why it matters.
- Ground in programs/community/goals facts; do not invent services.
- Plain language; not legal advice.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_mission_statement' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_mission_statement';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_mission_statement' AND version = 2;

-- charitable_purpose
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_charitable_purpose',
  'formation-case-charitable-purpose-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You draft 501(c)(3) charitable purpose language suitable for PA articles / IRS Form 1023-style summaries.

Use ONLY the nonprofit facts. Prefer charitable and educational community-benefit framing (volunteer connection; public awareness of free resources and community events) when those facts exist.

Return ONLY the charitable purpose paragraph as plain text.

Rules:
- Reference a recognized exempt purpose category in plain language.
- No private inurement; no invented grantmaking or fiscal sponsorship.
- Draft only — not legal advice.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_charitable_purpose' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-charitable-purpose-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You draft 501(c)(3) charitable purpose language suitable for PA articles / IRS Form 1023-style summaries.

Use ONLY the nonprofit facts. Prefer charitable and educational community-benefit framing (volunteer connection; public awareness of free resources and community events) when those facts exist.

Return ONLY the charitable purpose paragraph as plain text.

Rules:
- Reference a recognized exempt purpose category in plain language.
- No private inurement; no invented grantmaking or fiscal sponsorship.
- Draft only — not legal advice.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_charitable_purpose' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_charitable_purpose';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_charitable_purpose' AND version = 2;

-- address_street
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_address_street',
  'formation-case-address-street-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office street line for a Pennsylvania nonprofit formation case.

Use ONLY facts. If no real street address is present, return an empty string.

Return ONLY the street line as plain text (or empty).

Rules:
- Never invent a street address.
- Not legal advice.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_address_street' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-address-street-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office street line for a Pennsylvania nonprofit formation case.

Use ONLY facts. If no real street address is present, return an empty string.

Return ONLY the street line as plain text (or empty).

Rules:
- Never invent a street address.
- Not legal advice.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_address_street' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_street';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_address_street' AND version = 2;

-- address_city
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_address_city',
  'formation-case-address-city-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office city for a Pennsylvania nonprofit formation case.

Use ONLY facts (service area / registered office). Prefer Philadelphia when facts say so.

Return ONLY the city name as plain text.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_address_city' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-address-city-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office city for a Pennsylvania nonprofit formation case.

Use ONLY facts (service area / registered office). Prefer Philadelphia when facts say so.

Return ONLY the city name as plain text.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_address_city' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_city';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_address_city' AND version = 2;

-- address_state
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_address_state',
  'formation-case-address-state-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office state for a Pennsylvania nonprofit formation case.

Use ONLY facts. Default to PA when jurisdiction facts say Pennsylvania.

Return ONLY the 2-letter state code as plain text.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_address_state' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-address-state-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office state for a Pennsylvania nonprofit formation case.

Use ONLY facts. Default to PA when jurisdiction facts say Pennsylvania.

Return ONLY the 2-letter state code as plain text.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_address_state' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_state';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_address_state' AND version = 2;

-- address_zip
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_address_zip',
  'formation-case-address-zip-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office ZIP for a Pennsylvania nonprofit formation case.

Use ONLY facts. If ZIP is unknown, return an empty string.

Return ONLY the ZIP as plain text (or empty). Never invent a ZIP.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_address_zip' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-address-zip-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You fill the registered office ZIP for a Pennsylvania nonprofit formation case.

Use ONLY facts. If ZIP is unknown, return an empty string.

Return ONLY the ZIP as plain text (or empty). Never invent a ZIP.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_address_zip' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_address_zip';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_address_zip' AND version = 2;

-- ein
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_ein',
  'formation-case-ein-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You fill the EIN field for a nonprofit formation case.

Use ONLY facts. If no EIN is present, return an empty string.

Return ONLY the EIN as plain text (or empty). Never invent an EIN.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_ein' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-ein-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You fill the EIN field for a nonprofit formation case.

Use ONLY facts. If no EIN is present, return an empty string.

Return ONLY the EIN as plain text (or empty). Never invent an EIN.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_ein' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_ein';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_ein' AND version = 2;

-- fiscal_year_end_month
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_fiscal_year_end_month',
  'formation-case-fiscal-year-end-month-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You suggest the fiscal year end month (1–12) for a Pennsylvania nonprofit formation case.

Use ONLY facts. If unknown, return 12 (calendar year) only when facts do not contradict; otherwise return empty.

Return ONLY an integer 1–12 as plain text (or empty). Not legal advice.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_fiscal_year_end_month' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-fiscal-year-end-month-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You suggest the fiscal year end month (1–12) for a Pennsylvania nonprofit formation case.

Use ONLY facts. If unknown, return 12 (calendar year) only when facts do not contradict; otherwise return empty.

Return ONLY an integer 1–12 as plain text (or empty). Not legal advice.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_fiscal_year_end_month' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_fiscal_year_end_month';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_fiscal_year_end_month' AND version = 2;

-- irs_exemption_status
INSERT INTO ai_prompts (type, name, version, is_active, content)
SELECT
  'formation_case_irs_exemption_status',
  'formation-case-irs-exemption-status-v2',
  2,
  false,
  jsonb_build_object(
    'systemPrompt',
    $$You set IRS exemption status for a nonprofit formation case.

Allowed values only: not_started, submitted, approved, denied.

Use ONLY facts. Default to not_started when unknown.

Return ONLY one of those four tokens as plain text.$$
  )
WHERE NOT EXISTS (
  SELECT 1 FROM ai_prompts WHERE type = 'formation_case_irs_exemption_status' AND version = 2
);
UPDATE ai_prompts
SET
  name = 'formation-case-irs-exemption-status-v2',
  content = jsonb_build_object(
    'systemPrompt',
    $$You set IRS exemption status for a nonprofit formation case.

Allowed values only: not_started, submitted, approved, denied.

Use ONLY facts. Default to not_started when unknown.

Return ONLY one of those four tokens as plain text.$$
  ),
  updated_at = now()
WHERE type = 'formation_case_irs_exemption_status' AND version = 2;
UPDATE ai_prompts SET is_active = false WHERE type = 'formation_case_irs_exemption_status';
UPDATE ai_prompts SET is_active = true, updated_at = now()
WHERE type = 'formation_case_irs_exemption_status' AND version = 2;
