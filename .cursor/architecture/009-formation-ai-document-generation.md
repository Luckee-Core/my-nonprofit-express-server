# 009 – Formation AI document generation

## Status

Accepted

## Decision

- Prompts in `formation_ai_flow_prompt`; seed via `docs/formation-ai-prompts-v1.sql`.
- `POST /api/formation-documents/generate` → `processGenerateFormationDocument`.
- Ledger: `formation_document_generation_*` tables per exchange.
- Mission draft updates `formation_cases.mission_statement` and `charitable_purpose_summary` when parsed from JSON.

## References

- Quick apply orchestration pattern (code-your-resume ADR 023)
