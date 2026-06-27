# Contributing

Thank you for contributing to **My Nonprofit Express Server**.

## Before you code

1. Read [`.cursor/rules/AGENTS.md`](.cursor/rules/AGENTS.md).
2. Read relevant ADRs under [`.cursor/architecture/`](.cursor/architecture/README.md).
3. For OSS governance context, see [mentorai-server `data/open-source/README.md`](https://github.com/Luckee-Core/mentorai-server/blob/main/data/open-source/README.md).

## Pull requests

1. Fork the repo and create a feature branch from `main`.
2. Keep changes focused; match existing patterns (router factories, `processX()`, one CRUD function per file).
3. Update `docs/` and wire contract when routes or env vars change.
4. Run `npm run build` locally before opening a PR.
5. Describe what changed and how you tested it.

## Code style

- Use `type`, not `interface`.
- Handlers stay thin; business logic lives in `processX()` files.
- Emoji log prefixes per ADR 006: `🚀` `✅` `❌` `📥` `📤`.

## Questions

Open a GitHub issue for bugs or feature discussion before large refactors.
