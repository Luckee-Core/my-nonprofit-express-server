# 02 – Architecture and code layout

## High-level request flow

```mermaid
sequenceDiagram
  participant Browser
  participant Next as my-nonprofit-console
  participant Express as my-nonprofit-express-server
  participant Supabase
  participant Anthropic

  Browser->>Next: fetch /api/formation-cases/list
  Next->>Express: rewrite to 127.0.0.1:3080
  Express->>Express: handler validates
  Express->>Express: processX business logic
  Express->>Supabase: data layer CRUD
  Supabase-->>Express: rows
  Express-->>Next: JSON success/data
  Next-->>Browser: JSON

  Note over Express,Anthropic: Document generate only
  Express->>Anthropic: messages.create
  Anthropic-->>Express: draft JSON/text
  Express->>Supabase: save document + AI ledger
```

## Folder structure

This repo uses the **express-server-template** layout from TroutHouseTech. There is **no `src/domains/`** folder.

```text
index.ts                          # Boot: middleware, route mounts, Supabase guard, listen
src/
  data/                           # CRUD only — one function per file, per table
    formation-cases/
    formation-checklist/
    formation-board-members/
    formation-officers/
    formation-documents/
    formation-filings/
    formation-ai-flow-prompt/
    formation-document-generation/
  services/                       # HTTP + orchestration
    managed/                      # Supabase + Anthropic singletons
    middleware/
    health/
    server/
    setup/
    formation-cases/              # router.ts, routes/*-handler.ts, process-*.ts
    formation-checklist/
    formation-board/
    formation-documents/
    formation-filings/
  db/types/                       # TypeScript row/DTO types (mirror SQL)
  constants/                      # Filing types, document-type → AI flow map
docs/                             # SQL, wire contract, human guides (this folder)
```

### `src/data/` — database boundary

- One **folder per table** (or small table group).
- One **exported function per file** (e.g. `listFormationCases`, `createFormationCase`).
- Every function takes `SupabaseClient` as the **first argument**.
- **No** business rules here (no “on create, also seed filings” — that belongs in `processCreateFormationCase`).

### `src/services/` — HTTP and orchestration

Each feature folder typically contains:

| File | Responsibility |
|------|----------------|
| `router.ts` | `createXRouter(): Router` — route definitions only |
| `routes/*-handler.ts` | Validate input, get client, call `processX`, try/catch, JSON response |
| `process-*.ts` | Multi-step or domain orchestration |

**Handler order** (per ADR 002):

1. `requireSupabaseClient()` (or check Anthropic for AI routes)
2. Validate request body/query
3. Call `processX()` or data layer
4. `res.status(200).json({ success: true, data })`
5. On failure: log with `❌`, return `{ success: false, error }` with 500 (400 for client errors)

### `src/services/managed/`

- `getManagedSupabaseClient()` — lazy singleton; `null` if env missing
- `requireSupabaseClient()` — throws if not configured
- `getManagedAnthropicClient()` — lazy singleton; `null` if `ANTHROPIC_API_KEY` missing

Server **exits at startup** if Supabase is not configured (`index.ts`). Anthropic is optional until you hit document generation.

## HTTP route layout

Routes are grouped by **resource**, not under a single `/api/data` tree:

```text
/api/health
/api/setup/status
/api/formation-cases/*
/api/formation-checklist/*
/api/formation-board/*
/api/formation-documents/*
/api/formation-filings/*
```

This matches the **my-nonprofit-express-server template** (`/api/{feature}`) rather than the Code Your Resume fork (`/api/data/{entity}/{action}`). Both patterns are valid in the ecosystem; we chose feature mounts for clarity in a small, single-domain API.

Full route list: [wire-contract.md](./wire-contract.md).

## Key orchestration flows

### Create formation case

`POST /api/formation-cases/create` → `processCreateFormationCase`:

1. Insert `formation_cases` row
2. Load seeded `formation_checklist_steps` and insert `formation_case_step_status` rows (`not_started`)
3. Insert `formation_filings` rows for each default PA filing type

### Open case bundle

`GET /api/formation-cases/get-by-id` → `processGetFormationCaseBundle` loads the case plus checklist, board, officers, documents, and filings in parallel for the console detail view.

### Generate document

`POST /api/formation-documents/generate` → `processGenerateFormationDocument`:

1. Resolve AI flow from document type (`constants/formation-document-flows.ts`)
2. Load active prompt from `formation_ai_flow_prompt`
3. Build user message from case + board context
4. Call Anthropic; persist request/response/exchange ledger
5. Upsert `formation_documents`; for `mission_draft`, also patch case mission fields

Details: [06 – AI document generation](./06-ai-document-generation.md).

## Logging conventions

Emoji prefixes (ADR 006):

| Prefix | Use |
|--------|-----|
| `📥` | Incoming request |
| `📤` | Successful response |
| `❌` | Error |
| `🤖` | AI call |
| `✅` | Startup / success milestone |

## Where rules are enforced

- **Agents / contributors:** [`.cursor/rules/AGENTS.md`](../.cursor/rules/AGENTS.md)
- **ADRs:** [`.cursor/architecture/`](../.cursor/architecture/README.md)
- **This docs folder:** product context and mental model (not a substitute for ADRs)
