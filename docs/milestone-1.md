# Milestone 1: pick list

Approved on 2026-12-10 and shipped the same day in commit 4a94c32. This plan records what we decided before building and no longer changes. The [architecture overview](architecture.md) describes the app as it is now.

## Goal

When you open the app, it lists the BrickLink orders you still need to pick and flags each order line that empties its inventory lot. A flagged line means you can take the whole lot without counting.

## What the page shows

The app runs on your Mac at `http://localhost:3000` and has one page. It lists received orders with status Pending, Updated, Processing, Ready or Paid, newest first. Each order shows its lines with the part image, name, color, quantity, unit price and the lot's remarks, which hold the bin location.

Each line gets one of three markers:

- "Take the whole lot" when this line empties the lot on its own.
- "Whole lot, split between orders 123 and 456" when the lot is now empty but more than one open order took from it.
- No marker when the lot still has stock, so you need to count.

The app counts a lot as empty when it's gone from the inventory or still listed with quantity 0. The second case covers retained lots.

## How it works

Each time the page loads, the server makes these calls to the BrickLink API:

1. `GET /orders` for all received orders. The manual doesn't say whether its status filter is case sensitive, so the app keeps the five statuses itself.
2. `GET /orders/{id}/items` for each of those orders
3. `GET /inventories` once, to get all lots
4. One image lookup per distinct part and color

With a few orders a month, that's a few dozen calls per page load, far below the reported limit of 5,000 a day. The remarks come from the order line, not from the lot, because a sold-out lot without retain no longer exists.

When BrickLink refuses a request, for example because the token's IP address doesn't match, the page shows BrickLink's error instead of the list.

The app checks each line against the lot as it is now. If you restocked a lot after the order came in, the bin holds more than the order, so you need to count.

## Code layout

- `src/bricklink/` wraps the `bricklink-api` package. Inventory and images use its built-in calls. Orders go through `client.send()` with our own TypeScript types, because the package has no order calls or order types.
- `src/picking/` holds one function without side effects. It takes the open orders and the inventory and returns the marker for each line. Most tests cover this function.
- `src/app/page.tsx` is a server component that loads the data, and `src/components/PickListView.tsx` shows it with Mantine components.
- `fixtures/` holds sample responses shaped like the API's. The app uses them while `.env.local` has no credentials, or when `BRICKLINK_DATA_SOURCE` is `sample`. They cover a line that empties its lot, a shared lot, a lot with stock left, a retained lot at 0 and a lot that's gone.

## Setup

- Next.js 16 with the App Router, TypeScript, pnpm and Node 24.
- Mantine 9 with `@mantine/core` and `@mantine/hooks`, added by hand following Mantine's Next.js guide. Mantine's official Next.js template uses Jest, so the project starts from `create-next-app` instead.
- ESLint and Prettier.
- Vitest with React Testing Library and jsdom for the logic and the components, and Playwright to test the page against the sample data.
- A `.env.example` that names the four credentials. The real values go in `.env.local`, which git ignores.
- A README with setup steps and how to get API credentials, including the IP address note.
- A `CLAUDE.md` with the branch and merge rules for this repo.

## Git workflow

- The repo stays local, with `main` as its main branch.
- `chore/project-setup` holds the scaffold, the tooling and the test setup.
- `feat/pick-list` holds the page, the BrickLink wrapper, the logic and the sample data.
- Each branch waits for review and gets squash-merged into `main` after approval.

## Choices made in this plan

- Images come from the API's item image call, one call per line. BrickLink's image URLs seem to follow a pattern the app could build without a call, but the manual doesn't document that pattern.
- The page loads fresh data each time you open or reload it. It has no refresh button and doesn't refresh on its own.
- Orders show newest first.
- The app reads all lots, including stockroom lots, so lines from stockroom lots get the same check.

## Out of scope

Login, cloud hosting, storage and push notifications wait for [milestone 2](milestone-2.md). Price guide data and comparing orders with each other are out of scope, because neither helps with picking.
