<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project guides

Read [docs/architecture.md](docs/architecture.md) before you change how the app loads data. Use the terms in [docs/glossary.md](docs/glossary.md) in code, page text and docs, and add a term there when you introduce one.

## Code conventions

ESLint, Prettier and TypeScript check style and types. These are the rules no tool checks.

- Types that mirror BrickLink's responses live in `src/bricklink/types.ts` and keep BrickLink's snake_case field names. The app's own types and names use camelCase.
- Fix a BrickLink quirk in `src/bricklink`, so the rest of the app gets clean data, and record the quirk in `docs/bricklink-api-notes.md`.
- Code outside `src/bricklink` works through `PickListSource` and the types in `src/bricklink/types.ts`. Only the page picks a data source, through `createPickListSource`.
- Components get their data as props and load nothing. The page loads data through `src/picking`.
- In server components, import Mantine parts by name, such as `TableTr` instead of `Table.Tr`.
- Name a file after what it exports. Use `camelCase.ts` for functions and `PascalCase.tsx` for components. Put a test next to the file it tests, as `name.test.ts` or `name.test.tsx`.
- Give a magic number or string a named constant, such as `BRICKLINK_PRICE_DECIMALS`.
- Write a comment only for a reason the code can't show, such as a library quirk, and keep it to one or two lines.

## Testing

- Never call the real BrickLink API from a test. Source tests stub `fetch` and run the real `bricklink-api` client, so a change in the library breaks them. The e2e tests always use the sample data.
- Test a behavior in the layer that owns it:
  - Picking rules in `src/picking` get unit tests with plain objects.
  - Calls to BrickLink in `src/bricklink` get tests with a stubbed `fetch`.
  - What `PickListView` shows gets React Testing Library tests that render through `src/test-utils/render`.
  - Layout and the page as a whole get Playwright tests in `e2e/`. jsdom has no layout, so widths and cut-off text need Playwright.
- Name a test after the behavior it checks, as a sentence, such as "marks the lines that empty their lot".
- Find elements the way a user does, by role, label or text.
- Before you fix a bug, add a test that fails because of it.
- Keep fixtures in the shape of real BrickLink responses, with the `meta` and `data` wrapper. When a live response surprises you, add its shape to a fixture or a test.
- After a change in `src/bricklink`, load the page once with real credentials before the branch goes to review, and say what you saw. Tests can't show what the live API returns.

## Keeping the docs current

The living docs are the README, this file, `CLAUDE.md`, the glossary, the architecture overview and the BrickLink API notes. Update them on the same branch as the change that makes them wrong. When you hand a branch over for review, say which docs you changed, or why none needed a change.

| When a change                                             | Update                        |
| --------------------------------------------------------- | ----------------------------- |
| adds or renames a term                                    | `docs/glossary.md`            |
| changes how data flows, adds a folder or makes a decision | `docs/architecture.md`        |
| reveals a BrickLink quirk                                 | `docs/bricklink-api-notes.md` |
| adds a rule no tool checks                                | `AGENTS.md`                   |
| changes setup, scripts or environment variables           | `README.md`                   |

A milestone plan records what we decided before we built it. Keep it current until the milestone ships, then leave it as it is.

When you rename or move a file, function, type or term, search the living docs for the old name and update what you find. Before review, read the docs against your diff, because no check tells you whether a description is still true.
