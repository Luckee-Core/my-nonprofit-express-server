# 04 – Database and schema

All persistence lives in **the operator’s Supabase project**. Express uses the **service role** key server-side only.

## SQL runbook (order matters)

Run in the Supabase SQL Editor:

| Order | File | Purpose |
|-------|------|---------|
| 1 | [formation-postgres-schema.sql](./formation-postgres-schema.sql) | Tables, indexes, PA checklist seed, filing types |
| 2 | [formation-ai-prompts-v1.sql](./formation-ai-prompts-v1.sql) | Active AI system prompts |
| 3 | [supabase-error-log-schema.sql](./supabase-error-log-schema.sql) | Optional `thunk_errors` / `api_errors` |

Re-running (1) is mostly idempotent (`CREATE TABLE IF NOT EXISTS`, checklist `ON CONFLICT DO UPDATE`). Re-running (2) deactivates old prompt versions and upserts v1 rows.

## Entity relationship (conceptual)

```mermaid
erDiagram
  formation_cases ||--o{ formation_board_members : has
  formation_cases ||--o{ formation_officers : has
  formation_cases ||--o{ formation_case_step_status : tracks
  formation_cases ||--o{ formation_documents : has
  formation_cases ||--o{ formation_filings : tracks
  formation_cases ||--o{ formation_document_generation_requests : logs
  formation_checklist_steps ||--o{ formation_case_step_status : defines
  formation_document_generation_requests ||--|| formation_document_generation_responses : pairs
  formation_document_generation_exchanges }o--|| formation_documents : latest_exchange_id
  formation_ai_flow_prompt }o--o{ formation_document_generation_requests : flow
```

## Core tables

### `formation_cases`

The root entity — one row per nonprofit being formed.

Notable columns: `working_name`, `legal_name`, `mission_statement`, `charitable_purpose_summary`, `status`, `registered_office_address` (jsonb), `ein`, `irs_exemption_status`.

### `formation_checklist_steps` (reference data)

**Seeded** 12 rows for PA / Philadelphia (jurisdiction `pa_philadelphia`). Shared across all cases. Examples: `define_mission_board`, `file_pa_articles`, `philly_license`.

### `formation_case_step_status`

Per-case progress. Created when a case is created — one row per checklist step, default `not_started`.

### `formation_board_members` / `formation_officers`

People involved in formation. Officers use a unique constraint on `(formation_case_id, role)` for president / secretary / treasurer.

### `formation_documents`

One row per `(formation_case_id, document_type)`. AI generation **upserts** content and bumps `version`.

Document types in v1:

| `document_type` | AI in v1? |
|-----------------|-----------|
| `mission_draft` | Yes |
| `articles` | Yes |
| `bylaws` | Yes |
| `conflict_of_interest` | Yes |
| `board_consent` | Yes |
| `form_1023_ez_checklist` | No (manual / future) |
| `bco_10_checklist` | No |
| `philly_license_checklist` | No |

### `formation_filings`

Tracker for external submissions (`pa_articles`, `irs_ein`, `philly_activity_license`, etc.). Seeded on case create with `not_started`.

### AI tables

| Table | Role |
|-------|------|
| `formation_ai_flow_prompt` | Versioned system prompts; one active row per `flow` |
| `formation_document_generation_requests` | User message + metadata per AI call |
| `formation_document_generation_responses` | Raw model output + token usage |
| `formation_document_generation_exchanges` | Links request/response; referenced from `formation_documents.latest_exchange_id` |

## TypeScript mirror

Row shapes live in `src/db/types/`. Naming is **snake_case** in SQL and types to match Postgres conventions (same as Code Your Resume CRM mirror).

When you alter SQL, update the matching file under `src/db/types/` and any CRUD functions that select/insert those columns.

## Data lifecycle example

1. **Create case** — `formation_cases` + 12 `formation_case_step_status` + 7 `formation_filings`
2. **User completes checklist steps** — PATCH updates `formation_case_step_status.status` / `notes`
3. **Generate articles** — AI exchange rows inserted; `formation_documents` upserted with `document_type = articles`
4. **Mark reviewed** — `formation_documents.status = reviewed` (no new AI call)

## What we intentionally did not model (v1)

- Users / accounts / organizations
- Document attachments or file storage (content is `text` in Postgres)
- Immutable document history (upsert overwrites; version number increments)
- Jurisdiction tables (PA is hard-coded in seeds and prompts)
