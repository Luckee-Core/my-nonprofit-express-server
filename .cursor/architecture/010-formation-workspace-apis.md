# 010 – Formation workspace APIs

## Status

Accepted

## Decision

- **Formation context:** `src/services/formation-context/`, tables `formation_context_sections` + `formation_context_facts`.
- **AI studios:** `src/services/formation-studio/`, generic `processStudioMessage` / `processStudioApply`, 18 ledger tables (6 domains × 3).
- **AI prompts admin:** `src/services/formation-ai-prompts/` on `formation_ai_flow_prompt`.
- Domain config: `src/constants/formation-studio-domains.ts`.
- Facts loader: `src/utils/formation-context/load-formation-context-for-prompt.ts`.

## Routes

```text
GET/POST/DELETE /api/formation-context/*
GET/POST       /api/formation-studio/:domain/*
GET/POST       /api/formation-ai-prompts/*
```
