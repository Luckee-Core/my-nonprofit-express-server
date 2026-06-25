# My Nonprofit — Formation Wizard (Express)

Express API for the local-first nonprofit formation wizard. User-provided Supabase + optional Anthropic for AI drafts.

## Quick start

```bash
cp .env.example .env
# Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY
npm install
npm run dev
```

Run SQL in your Supabase project (in order):

1. `docs/formation-postgres-schema.sql`
2. `docs/formation-ai-prompts-v1.sql`
3. `docs/supabase-error-log-schema.sql` (optional)

Health: http://127.0.0.1:3011/api/health  
Setup status: http://127.0.0.1:3011/api/setup/status

Pair with **my-nonprofit-console** on port 3010. See `docs/wire-contract.md`.
