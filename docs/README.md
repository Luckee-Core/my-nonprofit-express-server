# My Nonprofit Express — Documentation

Human-readable guides for this repo. SQL migrations and the web↔API wire contract live here too.

**Start here if you are new:** [01 – Project overview](./01-project-overview.md) → [05 – Setup and local development](./05-setup-and-local-development.md)

## Guides

| Doc | What it covers |
|-----|----------------|
| [01 – Project overview](./01-project-overview.md) | What the formation wizard is, v1 scope, product goals |
| [02 – Architecture and code layout](./02-architecture-and-code-layout.md) | Folders, request flow, handlers vs `processX`, managed clients |
| [03 – How this differs from other OSS apps](./03-how-this-differs-from-other-oss-apps.md) | Comparisons to Code Your Resume, city-nonprofits, local-scheduler |
| [04 – Database and schema](./04-database-and-schema.md) | Tables, relationships, seeds, SQL runbook |
| [05 – Setup and local development](./05-setup-and-local-development.md) | Supabase, `.env`, running with the console, troubleshooting |
| [06 – AI document generation](./06-ai-document-generation.md) | Prompt flows, ledger tables, generate endpoint behavior |
| [migrations/002-universal-workspace.sql](./migrations/002-universal-workspace.sql) | Upgrade existing DBs: facts, studio ledgers, 14 checklist steps |
| [migrations/003-ai-prompts-field-generate-and-exchange-registry.sql](./migrations/003-ai-prompts-field-generate-and-exchange-registry.sql) | `ai_prompts`, goals/future sections, 11 field-generate triplets, `exchange_table_registry` |

## Reference

| File | Purpose |
|------|---------|
| **[supabase-setup.sql](./supabase-setup.sql)** | **Run this one file** in Supabase SQL Editor |
| [wire-contract.md](./wire-contract.md) | HTTP routes, response shape, ports (pair with console `docs/wire-contract.md`) |
| [formation-postgres-schema.sql](./formation-postgres-schema.sql) | Part 1 only (legacy split) |
| [formation-ai-prompts-v1.sql](./formation-ai-prompts-v1.sql) | Part 2 only (legacy split) |
| [supabase-error-log-schema.sql](./supabase-error-log-schema.sql) | Part 3 only (legacy split) |

## Architecture decisions (ADRs)

Enforcement rules for agents and contributors live in [`.cursor/architecture/`](../.cursor/architecture/README.md). The guides above explain *why* those patterns exist in this product; ADRs are the canonical *rules*.
