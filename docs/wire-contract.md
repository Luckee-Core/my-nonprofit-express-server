# Express API — My Nonprofit Formation Wizard

See **my-nonprofit-console/docs/wire-contract.md** for ports, env vars, and the full web↔API seam.

**Guides:** [docs/README.md](./README.md) — project overview, architecture, setup, database, AI.

## HTTP routes

```text
GET  /api/health
GET  /api/setup/status

GET  /api/formation-cases/list
POST /api/formation-cases/create
GET  /api/formation-cases/get-by-id?id=
PATCH /api/formation-cases/update

GET  /api/formation-checklist/get-for-case?formationCaseId=
PATCH /api/formation-checklist/update-step

GET  /api/formation-board/get-for-case?formationCaseId=
POST /api/formation-board/create-member
PATCH /api/formation-board/update-member
DELETE /api/formation-board/delete-member?id=
POST /api/formation-board/upsert-officer

GET  /api/formation-documents/list-for-case?formationCaseId=
POST /api/formation-documents/generate
PATCH /api/formation-documents/update

GET  /api/formation-filings/list-for-case?formationCaseId=
PATCH /api/formation-filings/update

GET  /api/formation-context/list?formation_case_id=
POST /api/formation-context/upsert-fact
DELETE /api/formation-context/fact/:id

GET  /api/formation-studio/:domain/ledger?formation_case_id=
POST /api/formation-studio/:domain/message
POST /api/formation-studio/:domain/apply

GET  /api/formation-ai-prompts/list
GET  /api/formation-ai-prompts/:id
POST /api/formation-ai-prompts/create-version
```

## Response shape

- Success: `{ success: true, data }`
- Error: `{ success: false, error: string }`
- Health: `{ success: true, data: { status: 'ok', message, timestamp, environment } }`
