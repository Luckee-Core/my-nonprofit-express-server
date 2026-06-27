# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-06-27

### Added

- MIT license, CONTRIBUTING.md, SECURITY.md
- GitHub Actions CI (`npm run build`)
- `GET /api-docs.json` API reference catalog
- OSS governance pack links in README

### Changed

- Health endpoint returns `{ success: true, data: { status, message, … } }`
- Committed `package-lock.json` for reproducible installs

### Security

- Documented local-first threat model and production expectations (`FORMATION_API_SECRET`, CORS)
