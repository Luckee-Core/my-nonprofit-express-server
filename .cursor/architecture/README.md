# Architecture Documentation

ADRs for **express-server-template** and apps created from it.

## ADR index

1. [001 – File & service organization](./001-file-and-service-organization.md) — `src/data/{table}/` CRUD only; `src/services/{feature}/` for HTTP and business logic. **No `src/domains/`.**
2. [002 – Router factory & handler pattern](./002-router-factory-and-handler-pattern.md) — Thin routers, handlers, `processX()`.
3. [003 – Data layer CRUD boundaries](./003-data-layer-crud-boundaries.md) — One table folder, one function per file.
4. [004 – Managed clients & startup init](./004-managed-clients-and-startup-init.md) — Startup init, accessors.
5. [005 – Edge functions & Railway boundaries](./005-edge-functions-railway-only.md) — Edge → Railway only.
6. [006 – Logging & error response standards](./006-logging-and-error-response-standards.md) — Emoji logging, response shape.
7. [007 – Starter template layout](./007-starter-template-layout.md) — Shipped `src/services/` tree.
8. [008 – Formation API and data layer](./008-formation-api-and-data-layer.md) — `/api/formation-*` routes and CRUD.
9. [009 – Formation AI document generation](./009-formation-ai-document-generation.md) — Anthropic drafts and ledger.
10. [010 – Formation workspace APIs](./010-formation-workspace-apis.md) — Context facts, AI studios, prompt admin.
11. [011 – Formation case field AI and exchange registry](./011-formation-case-field-ai-and-exchange-registry.md) — Per-field Generate, `ai_prompts`, three-table ledgers, costs list.

## How to use

1. Open the ADR for your feature.
2. Follow the patterns exactly.
3. Add ADRs when decisions change and update this index.
