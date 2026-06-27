# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| 1.x     | Yes       |

## Reporting a vulnerability

Email security reports to the maintainers via a [GitHub Security Advisory](https://github.com/Luckee-Core/my-nonprofit-express-server/security/advisories/new) on this repository. Do not open public issues for undisclosed vulnerabilities.

Include steps to reproduce, impact assessment, and suggested fix if you have one.

## Scope and threat model

**My Nonprofit Express Server** is designed for a **local-first, single-operator** deployment:

- The operator runs Express on their machine (or their own VPS) with **their** Supabase project.
- v1 has **no built-in user authentication**. When `FORMATION_API_SECRET` is unset, all API routes are open to anyone who can reach the listen address.
- `SUPABASE_SERVICE_KEY` grants **full database access** (bypasses RLS). Never expose it to browsers or commit it to git.

### Safe defaults (development)

- Express binds `127.0.0.1` unless `HOST` or Railway env is set.
- Pair with [my-nonprofit-console](https://github.com/Luckee-Core/my-nonprofit-console), which proxies API calls via Next rewrites so the browser does not need service keys.

### Production expectations

If you expose Express beyond localhost:

1. Set `FORMATION_API_SECRET` and configure the console to forward it server-side.
2. Restrict `CORS_ORIGINS` when browsers call Express directly.
3. Use network isolation (private VPC, firewall) where possible.
4. Rotate Supabase service keys if compromised.

### Out of scope

- Multi-tenant SaaS hardening
- Legal review of generated nonprofit documents (drafts are planning aids only)

## CORS

Default `cors()` is permissive. This is acceptable when Express listens on loopback behind Next rewrites. Tighten CORS when the API is internet-facing.
