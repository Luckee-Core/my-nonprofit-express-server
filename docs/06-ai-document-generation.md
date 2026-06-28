# 06 – AI document generation

## Purpose

Help founders produce **first drafts** of formation documents grounded in case data (name, mission, board, officers). Output is stored in `formation_documents` and shown in the console for edit, review, and markdown export.

**Not legal advice.** Prompts and UI copy assume a human (ideally an attorney) reviews everything before filing.

## Supported flows (v1)

Mapping: `src/constants/formation-document-flows.ts`

| Document type | `flow` value | Seed in |
|---------------|--------------|---------|
| `mission_draft` | `formation_mission_draft` | supabase-setup.sql (Part 2) |
| `articles` | `formation_articles_draft` | same |
| `bylaws` | `formation_bylaws_draft` | same |
| `conflict_of_interest` | `formation_conflict_policy_draft` | same |
| `board_consent` | `formation_board_consent_draft` | same |

## Endpoint

```http
POST /api/formation-documents/generate
Content-Type: application/json

{
  "formation_case_id": "<uuid>",
  "document_type": "articles"
}
```

**Handler:** `generateFormationDocumentHandler`  
**Orchestration:** `processGenerateFormationDocument`

### Steps inside `processGenerateFormationDocument`

1. Resolve `flow` from `document_type`; 400 if not AI-capable
2. Require Anthropic client (500 if key missing)
3. Load `formation_cases` row; 404/500 if missing
4. Load **active** prompt: `getActiveFormationAiFlowPrompt(supabase, flow)`
5. Load board members + officers for context
6. Build user message: `buildFormationDocumentUserMessage`
7. `anthropic.messages.create` (model from `ANTHROPIC_MODEL` or default `claude-sonnet-4-20250514`)
8. Insert ledger: `insertFormationDocumentGenerationExchange`
9. Parse JSON: `parseFormationDocumentAiResponse`
10. Upsert `formation_documents` (increment `version`)
11. If `mission_draft`, patch `formation_cases.mission_statement` and `charitable_purpose_summary`

## Prompt contract

Prompts are stored in `formation_ai_flow_prompt` and ask the model for **JSON only** (no markdown fences). Examples:

**Mission draft**

```json
{
  "mission_statement": "...",
  "charitable_purpose_summary": "...",
  "rationale": "..."
}
```

**Other documents**

```json
{
  "content": "... full document text ...",
  "rationale": "..."
}
```

The parser strips accidental ``` fences and falls back to raw text if JSON parse fails.

## Updating prompts

1. Add a new row with a higher `version` in a new SQL file (e.g. `formation-ai-prompts-v2.sql`)
2. `UPDATE ... SET is_active = false WHERE flow = '...'`
3. `INSERT ... ON CONFLICT (flow, version) DO UPDATE`
4. Document the new file in [docs/README.md](./README.md) runbook

Do not edit prompts only in application code — the database is the source of truth so operators can diff SQL across environments.

## Ledger and debugging

Each generation creates:

1. `formation_document_generation_requests` — includes full `user_message`
2. `formation_document_generation_responses` — `raw_response`, token counts
3. `formation_document_generation_exchanges` — links the two; id stored on document

To debug a bad draft, query the latest exchange for the case and inspect `raw_response`.

## Console behavior

- `formationWizardBuilder` tracks `isGenerating`, `activeDocumentType`, `lastError`
- `generateFormationDocumentThunk` calls the generate endpoint
- Mission fields sync to `currentFormationCase` and `formationCases` dump on success

## What we learned / constraints

| Topic | Choice |
|-------|--------|
| Model hosting | Anthropic only in v1 (no Cursor agent path) |
| Streaming | No — single JSON response, simpler handler |
| Per-user prompts | No — global prompts in DB (no auth) |
| RAG / external legal corpus | No — prompts embed PA-specific instructions inline |
| Confidence gating | No — unlike city-nonprofits auto-categorization; user reviews manually |

## Extending AI safely

- Add a new `document_type` in SQL CHECK constraint + TypeScript types + flow map + prompt seed
- Keep “draft only” language in every new system prompt
- Add tests or manual checklist for JSON shape before shipping prompt v2
