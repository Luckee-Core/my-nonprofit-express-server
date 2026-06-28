-- Included in docs/supabase-setup.sql — run that file instead for one-shot setup.
-- Formation AI prompt seeds (v1)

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
