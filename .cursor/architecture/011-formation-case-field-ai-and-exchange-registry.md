# 011 – Formation case field AI generate and exchange registry

## Status

Accepted

## Decision

1. **`ai_prompts`** — tenant-scoped versioned prompts; field Generate loads active row by `type`.
2. **Eleven three-table ledgers** — one `*_generate_{requests,responses,exchanges}` family per profile `fieldKey`.
3. **`POST /api/formation-case-fields/generate`** — load prompt + curated formation context, call Anthropic, persist that field’s ledger only.
4. **`exchange_table_registry`** — SQL-seeded index of exchange tables; `GET /api/data/exchange-registry/list` unions costs.
5. **`/api/ai-prompts/*`** — admin CRUD for `ai_prompts` (create-version deactivates prior active).

Migration: `docs/migrations/003-ai-prompts-field-generate-and-exchange-registry.sql`.

## References

- mentorai-server three-table pattern
- city-nonprofits-express-server ADR 013
- Console ADR 018
