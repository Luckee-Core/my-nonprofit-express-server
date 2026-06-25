# 01 – Project overview

## What this is

**my-nonprofit-express-server** is the backend for an open-source, **local-first** tool that helps founders work through **Pennsylvania / Philadelphia nonprofit formation**.

It does not file paperwork with the state, IRS, or City of Philadelphia. It:

- Stores formation progress in **your** Supabase project
- Exposes a small REST API for the **my-nonprofit-console** Next.js app
- Uses **Anthropic** to draft governing documents (mission, articles, bylaws, etc.) for human review

There is **no user authentication** in v1. The intended operator is a single trusted person running the stack on their machine (or a private deployment).

## Pair repo

| Repo | Role | Default port |
|------|------|--------------|
| **my-nonprofit-console** | UI, Redux, Next.js rewrites to Express | 3081 |
| **my-nonprofit-express-server** (this repo) | Supabase CRUD, AI orchestration, secrets | 3080 |

The browser never talks to Supabase or Anthropic directly. Secrets stay on Express.

## v1 product scope

**In scope**

- One or more **formation cases** (each = one nonprofit being formed)
- 12-step **PA / Philadelphia checklist** with per-step status
- **Board members** and **officers**
- **Document drafts** via AI (5 types in v1)
- **Filing tracker** (manual status only — no external API integrations)
- **Setup health check** (`GET /api/setup/status`)

**Out of scope (v1)**

- Multi-state / multi-jurisdiction engine
- User accounts and multi-tenant SaaS
- Auto-filing with PA DOS, IRS, or Philly eCLIPSE
- PDF generation (console exports markdown)
- Payment or fee tracking

## Design principles we followed

1. **User-provided Supabase** — Like other TroutHouseTech OSS pairs (e.g. Code Your Resume), the operator creates a Supabase project and runs SQL from `docs/`. No hosted database from us.

2. **Thin HTTP, fat services** — Handlers validate and delegate; business logic lives in `processX()` functions; SQL lives in `src/data/`.

3. **Wizard state in the database** — Checklist progress, documents, and filings persist in Postgres so you can close the app and resume later.

4. **AI as draft factory, not lawyer** — Prompts instruct the model to output reviewable drafts and avoid presenting output as legal advice.

5. **Local trust model** — Express binds to `127.0.0.1` in development. Optional `FORMATION_API_SECRET` mirrors the `CRM_API_SECRET` pattern from Code Your Resume when you want a shared secret between Next rewrites and Express.

## Who should read what next

- **Running it locally** → [05 – Setup](./05-setup-and-local-development.md)
- **Understanding folders and request flow** → [02 – Architecture](./02-architecture-and-code-layout.md)
- **How we differ from other repos in the monorepo** → [03 – Comparisons](./03-how-this-differs-from-other-oss-apps.md)
