# Architecture

brick-sales is a Next.js app with one page. On every request, the server reads your open orders and your inventory from BrickLink, gives each order line a marker and renders the pick list. The app stores nothing. The [glossary](glossary.md) defines the terms this page uses.

## How a request flows

```text
src/app/page.tsx
├── createPickListSource(process.env)    picks BrickLink or the sample data
├── loadPickList(source)
│   ├── source.listOpenOrders()          1 call
│   ├── source.listOrderItems(orderId)   1 call per open order
│   ├── source.listInventoryLots()       1 call
│   ├── source.findItemImageUrl(…)       1 call per distinct item and color
│   └── markLines(orders, lots)          gives each line its marker
└── <PickListView pickList={…} />        renders the orders and markers
```

When BrickLink refuses a call or `.env.local` has only some of the credentials, the page shows the reason in a red alert instead of the pick list.

## Folders

| Folder           | What it holds                                                                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`        | The layout and the page. The page picks the data source, loads the pick list and turns errors into a message.                                                                    |
| `src/components` | `PickListView`, which renders a pick list from its props and loads nothing itself.                                                                                               |
| `src/picking`    | `loadPickList`, which gathers the data, and `markLines`, which decides each marker. Both use only the `PickListSource` interface, so they can't tell real data from sample data. |
| `src/bricklink`  | Both data sources, the credentials check and the types that mirror BrickLink's responses. Every fix for a BrickLink quirk lives here.                                            |
| `fixtures`       | Saved BrickLink responses for the sample data source.                                                                                                                            |
| `e2e`            | Playwright tests against a production build with the sample data.                                                                                                                |

## Decisions so far

- Every BrickLink call runs on the server. The API sends no CORS headers, and the browser must never see the credentials.
- The page renders on every request through `connection()`, so it always shows the current orders. The app has no cache and no database.
- A marker compares the line with its lot's quantity left. BrickLink subtracts each order from its lots when the buyer orders, so a lot at 0, or a lot BrickLink deleted, means the open lines emptied it. The app doesn't need to remember earlier quantities.
- Both data sources implement `PickListSource`. The sample source lets you run the app and the e2e tests without credentials.
- The BrickLink source fixes BrickLink's quirks before the data leaves `src/bricklink`. It decodes HTML entities in names and remarks and reads a missing lot quantity as 0. The [BrickLink API notes](bricklink-api-notes.md) list every quirk.
- bricklink-api has no order calls. The BrickLink source sends order requests through the library's `client.send()` with a plain request object, so OAuth signing still happens in the library.

## Limits

- Each page load makes 3 calls plus 1 per open order and 1 per distinct item and color. With three open orders and ten lines, that came to 15 calls. BrickLink reportedly locks API access after 5,000 calls a day.
- BrickLink accepts the token only from the IP address you registered, so the app runs on your Mac for now.

## Decision records

Milestone 2 brings the first decisions with real trade-offs: where to host, which IP address the token allows and what kind of login to use. Record each one in `docs/decisions/` when you make it. Give each record the context, the options, the choice and what it changes.
