# brick-sales

brick-sales lists the BrickLink orders you still need to pick and flags each order line that empties its inventory lot. A flagged line means you can take the whole lot without counting.

## Requirements

- Node.js 24.15 or later
- pnpm

## Get started

Install the dependencies and the browser that the end-to-end tests use:

```bash
pnpm install
```

```bash
pnpm exec playwright install chromium
```

Create your local settings file, then fill it in as described in the next section:

```bash
cp .env.example .env.local
```

Start the app and open http://localhost:3000:

```bash
pnpm dev
```

Without credentials in `.env.local`, the app shows the sample orders in `fixtures/`. To see the sample orders while your credentials are set, add `BRICKLINK_DATA_SOURCE=sample` to `.env.local`. The end-to-end tests always use the sample orders.

## BrickLink API credentials

The app needs four values from BrickLink: a consumer key, a consumer secret, a token and a token secret.

1. Sign in to BrickLink and open the [API registration page](https://www.bricklink.com/v2/api/register_consumer.page).
2. If you registered before, check which IP address your token belongs to. BrickLink accepts calls only from that address.
3. Register the public IP address of your Mac, or IP 0.0.0.0 with mask 0.0.0.0 to accept any address. With the second option, anyone who has all four values can use them from anywhere.
4. Copy the four values into `.env.local`.

A home connection's public address can change. When it does, calls fail until you register the new address.

BrickLink reportedly locks API access after 5,000 calls in one day. The app makes a few dozen calls each time you load the page.

## Scripts

| Command             | What it does                                                         |
| ------------------- | -------------------------------------------------------------------- |
| `pnpm dev`          | Starts the app at http://localhost:3000                              |
| `pnpm lint`         | Runs ESLint                                                          |
| `pnpm format`       | Formats all files with Prettier                                      |
| `pnpm format:check` | Checks formatting without changing files                             |
| `pnpm typecheck`    | Checks types with the TypeScript compiler                            |
| `pnpm test`         | Runs the Vitest tests in watch mode                                  |
| `pnpm test:e2e`     | Builds the app, starts it on port 3100 and runs the Playwright tests |

## Guides

- [Architecture](docs/architecture.md)
- [Glossary](docs/glossary.md)
- [AGENTS.md](AGENTS.md) holds the code conventions, the testing rules and how to keep the docs current.

## Plans

- [Milestone 1: pick list](docs/milestone-1.md), shipped on 2026-12-10
- [Milestone 2: ideas](docs/milestone-2.md)
- [BrickLink API notes](docs/bricklink-api-notes.md)
