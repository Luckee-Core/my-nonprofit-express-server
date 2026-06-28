# My Nonprofit — Formation Wizard (Express)

Express API for the local-first Pennsylvania nonprofit formation wizard. Operator-provided Supabase + optional Anthropic for AI document drafts.

**Companion web app:** [Luckee-Core/my-nonprofit-console](https://github.com/Luckee-Core/my-nonprofit-console) (port **3081**).

**OSS governance:** [mentorai-server `data/open-source/README.md`](https://github.com/Luckee-Core/mentorai-server/blob/main/data/open-source/README.md)

## Documentation

| Guide | Purpose |
|-------|---------|
| [docs/README.md](./docs/README.md) | Index |
| [docs/01-project-overview.md](./docs/01-project-overview.md) | Product + threat model |
| [docs/wire-contract.md](./docs/wire-contract.md) | Web ↔ API seam |
| [docs/04-database-and-schema.md](./docs/04-database-and-schema.md) | SQL runbook |
| [docs/05-setup-and-local-development.md](./docs/05-setup-and-local-development.md) | Local dev + production notes |
| `.cursor/architecture/` | ADRs |
| `.cursor/rules/AGENTS.md` | Agent / contributor rules |

## Quick start

```bash
cp .env.example .env
# Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY (optional for AI)
npm install
npm run dev
```

Run SQL in **your** Supabase project — **one file**:

**[`docs/supabase-setup.sql`](./docs/supabase-setup.sql)** (schema + checklist seed + AI prompts + error logs)

Split files (same content): `formation-postgres-schema.sql`, `formation-ai-prompts-v1.sql`, `supabase-error-log-schema.sql`

Default listen: **http://127.0.0.1:3080**

- Health: `GET /api/health`
- Setup: `GET /api/setup/status`
- API reference: `GET /api-docs.json`

## Threat model

This API assumes a **single trusted operator** on their own machine or VPS:

- **No v1 user auth** — when `FORMATION_API_SECRET` is unset, routes are open to anyone who can reach the port.
- **`SUPABASE_SERVICE_ROLE_KEY`** grants full DB access. Never put it in a browser or public repo.
- **Development** binds `127.0.0.1` by default. Pair with the console, which proxies via Next rewrites.
- **Production:** set `HOST`, `FORMATION_API_SECRET`, and restrict `CORS_ORIGINS` if Express is internet-facing. See [SECURITY.md](./SECURITY.md).

Draft documents are planning aids only — **not legal advice**.

## License

MIT — see [LICENSE](./LICENSE). Contributing: [CONTRIBUTING.md](./CONTRIBUTING.md).
