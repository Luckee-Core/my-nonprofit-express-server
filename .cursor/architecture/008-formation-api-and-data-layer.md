# 008 – Formation API and data layer

## Status

Accepted

## Decision

- `src/data/{table}/` — one CRUD function per file.
- `src/services/formation-*/` — routers, handlers, `processX()` orchestration.
- Mount at `/api/formation-*` (not `/api/data` — template convention).
- New cases seed checklist step statuses and filing tracker rows in `processCreateFormationCase`.

## References

- ADR 001–003, 006
