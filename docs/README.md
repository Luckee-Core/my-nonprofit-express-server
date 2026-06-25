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

## Reference

| File | Purpose |
|------|---------|
| [wire-contract.md](./wire-contract.md) | HTTP routes, response shape, ports (pair with console `docs/wire-contract.md`) |
| [formation-postgres-schema.sql](./formation-postgres-schema.sql) | Canonical DDL + PA checklist seed |
| [formation-ai-prompts-v1.sql](./formation-ai-prompts-v1.sql) | AI system prompt seeds |
| [supabase-error-log-schema.sql](./supabase-error-log-schema.sql) | Optional error persistence tables |

## Architecture decisions (ADRs)

Enforcement rules for agents and contributors live in [`.cursor/architecture/`](../.cursor/architecture/README.md). The guides above explain *why* those patterns exist in this product; ADRs are the canonical *rules*.
