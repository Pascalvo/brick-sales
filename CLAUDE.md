@AGENTS.md

# brick-sales

Plans, research and guides live in `docs/`. Read `docs/architecture.md` before you change the pick list.

## Git

- This repo has no Jira tickets. Name a branch `<type>/<short-kebab-description>`, such as `feat/pick-list`, with the conventional commit type as the prefix and no ticket key.
- Branch from `main`. When a branch is ready, stop and ask the user to review it.
- Squash-merge a branch into `main` only after the user approves it.
- The repo has no remote. Don't add one or push without the user's approval.

## Checks

Run these before you commit, and fix what fails:

```bash
pnpm lint && pnpm format:check && pnpm typecheck && pnpm test --run && pnpm test:e2e
```

## Secrets

The BrickLink credentials live in `.env.local`, which git ignores. Never commit them or print them.
