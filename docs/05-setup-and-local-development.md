# 05 – Setup and local development

## Prerequisites

- Node.js ≥ 20
- A Supabase project (free tier is fine)
- Anthropic API key (for AI document generation)
- **my-nonprofit-console** cloned alongside this repo (for the UI)

## Step 1 — Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run, in order:
   - [formation-postgres-schema.sql](./formation-postgres-schema.sql)
   - [formation-ai-prompts-v1.sql](./formation-ai-prompts-v1.sql)
3. Confirm tables exist (e.g. `formation_cases`, `formation_checklist_steps` with 12 rows).

Optional: [supabase-error-log-schema.sql](./supabase-error-log-schema.sql)

## Step 2 — Express environment

```bash
cd my-nonprofit-express-server
cp .env.example .env
```

Fill in:

```env
PORT=3080
HOST=127.0.0.1
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Settings → API → service_role (secret)
ANTHROPIC_API_KEY=sk-ant-...
```

**Never commit `.env`.** The service role bypasses Row Level Security — it must stay on the server.

Install and run:

```bash
npm install
npm run dev
```

You should see:

```text
✅ Supabase configured (formation wizard)
🚀 My Nonprofit — Express Server
Bind: 127.0.0.1:3080
```

Verify:

- http://127.0.0.1:3080/api/health → `{ "status": "ok", ... }`
- http://127.0.0.1:3080/api/setup/status → `{ "success": true, "data": { "supabase": "ok", "anthropic": "ok" } }`

## Step 3 — Console

```bash
cd ../my-nonprofit-console
npm install
npm run dev
```

Open http://localhost:3081/setup — both Supabase and Anthropic should show **ok**.

Optional `.env.local` on the console (only if not using default rewrite target):

```env
EXPRESS_API_URL=http://127.0.0.1:3080
```

## Step 4 — Smoke test

1. **Dashboard** → create a case with a working name
2. **Open** the case → checklist shows 12 PA steps
3. **Documents** → Generate mission statement (requires Anthropic)
4. **Filings** → change a status to `in_progress`

## Optional — API secret

If you set `FORMATION_API_SECRET` on Express, set the same value on the console as `FORMATION_API_SECRET` and ensure your Next rewrite/BFF forwards `X-Formation-API-Key` or `Authorization: Bearer` (console wiring may need to be added if you enable this in production).

For local dev, leave the secret **unset** on both sides.

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Express exits immediately on start | Missing `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` |
| `setup/status` → `supabase: error` | SQL not run, wrong project URL/key, or table missing |
| `supabase: ok`, `anthropic: missing` | No `ANTHROPIC_API_KEY` — CRUD works; generate will 500 |
| Console “Empty response” / network error | Express not running on 3080, or rewrite target wrong |
| Generate returns prompt not found | Run `formation-ai-prompts-v1.sql` |
| CORS errors | Should not happen with Next rewrites; browser should call same-origin `/api/*` |

## Production notes (brief)

- Set `HOST=0.0.0.0` or deploy on Railway (see `start-server.ts` Railway detection).
- Use `FORMATION_API_SECRET` if the API is reachable beyond localhost.
- Console `EXPRESS_API_URL` must point to the public Express URL for rewrites.
- Rotate service role key if leaked; never expose it to the browser.
