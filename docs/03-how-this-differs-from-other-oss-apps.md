# 03 – How this differs from other OSS apps

This project was bootstrapped from the same TroutHouseTech templates as several other repos in the workspace. Patterns were **chosen deliberately**; not every OSS app does the same thing.

## At a glance

| | My Nonprofit | Code Your Resume | city-nonprofits-express | local-scheduler-express |
|--|--------------|------------------|-------------------------|-------------------------|
| **Database** | User Supabase (required) | User Supabase (required) | Managed Supabase | None (JSON files) |
| **Auth** | None (v1) | None + optional API secret | Production auth varies | None |
| **API shape** | `/api/formation-*` | `/api/data/{entity}/{action}` | `/api/data/{entity}` | `/api/tasks`, `/api/runs` |
| **HTTP layer location** | `src/services/{feature}/` | `src/api/data/{entity}/` | `src/data/{entity}/router.ts` | `src/services/{feature}/` |
| **Domains folder** | No | No (CRM uses `src/api/data`) | No | No |
| **AI** | Anthropic document drafts | Anthropic + optional Cursor agents | Anthropic for categorization, etc. | None |
| **Console proxy** | Next `rewrites()` | Next `rewrites()` + BFF | Direct or backend-specific | Browser → Express directly |
| **Default ports** | 3081 / 3080 | 3000 / 3053 | varies | 4120 |

## What we borrowed from Code Your Resume

Code Your Resume is the closest **mental model** for this product:

| Pattern | How we use it |
|---------|----------------|
| User-provided Supabase | Operator runs `docs/*.sql` on their project; Express uses service role |
| Secrets on Express only | No `SUPABASE_*` or `ANTHROPIC_*` in Next `NEXT_PUBLIC_*` |
| Next same-origin rewrites | Console calls `/api/formation-*`; Next forwards to `127.0.0.1:3080` |
| Optional shared API secret | `FORMATION_API_SECRET` ≈ `CRM_API_SECRET` |
| AI prompt registry in DB | `formation_ai_flow_prompt` + versioned SQL seeds |
| Generation ledger | `formation_document_generation_{requests,responses,exchanges}` |
| Wizard orchestration | Single `POST .../generate` delegating to `processGenerateFormationDocument` (like quick-apply `run`) |

## What we did *not* copy from Code Your Resume

| Code Your Resume | My Nonprofit choice | Why |
|------------------|---------------------|-----|
| `src/api/data/` routers | `src/services/formation-*/` | Matches **express-server-template** ADR 001/007 shipped with this repo |
| `crm_ai_flow_prompt` table name | `formation_ai_flow_prompt` | Domain-specific naming; avoids implying CRM scope |
| Numbered `docs/supabase-*.sql` sprawl | Two core SQL files + optional error log | Smaller v1 surface; easier first-time setup |
| `AppThunk` + large CRM dumps | Formation-specific slices only | Single wizard domain |

## What we borrowed from local-scheduler

| Pattern | How we use it |
|---------|----------------|
| Bind `127.0.0.1` in dev | `start-server.ts` defaults to loopback unless `HOST` or Railway env is set |
| Local trust, no auth | Operator machine is the security boundary |

We did **not** use file-backed JSON persistence — formation state belongs in Supabase for queryability and AI ledger FKs.

## What we borrowed from city-nonprofits (conceptually)

city-nonprofits is a **production** multi-app system (marketing site, admin backend, express server). We did not copy its file layout, but the **idea** of:

- Checklist / workflow UI over structured data
- Versioned AI prompts in Postgres with SQL seed migrations
- Exchange tables for auditability

…informed how we designed checklist steps and document generation.

## Console pairing

**my-nonprofit-console** follows **nextjs-template** ADRs:

- `src/packages/` for feature UI
- Redux `dumps` / `current` / `builders` / manual thunks
- Static `/formation-detail-page` (no `[id]` in URL) — case id in `currentFormationCase`

See console `docs/wire-contract.md` for the web side of the seam.

## When adding features

1. Prefer extending **this repo’s** ADRs if the decision is Express-specific.
2. If you introduce `/api/data`, document why and add an ADR — don’t silently fork from template convention.
3. Keep SQL in `docs/` with a runbook order in [04 – Database](./04-database-and-schema.md).
4. Mirror types in `src/db/types/` when you add columns or tables.
