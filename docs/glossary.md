# Glossary

These are the words the code, the page and the docs use for the store and for picking. Each term lists BrickLink's name for it and where it appears in the code. Use these words in new code, page text and docs, and add a term here when you introduce one.

## Store

| Term          | Meaning                                                                                                                   | BrickLink           | Code                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------- |
| Order         | A purchase a buyer made in your store.                                                                                    | order               | `OrderSummary`, `order_id`                |
| Buyer         | The BrickLink member who placed the order.                                                                                | buyer               | `buyer_name`                              |
| Open order    | An order you still need to pick. Its status is Pending, Updated, Processing, Ready or Paid.                               |                     | `OPEN_ORDER_STATUSES`, `listOpenOrders`   |
| Order line    | One entry in an order. It holds a quantity of one item in one color, taken from one lot.                                  | order item          | `OrderItem`                               |
| Batch         | A group of order lines. BrickLink returns an order's lines as a list of batches, and the app flattens them into one list. | batch               | `listOrderItems`                          |
| Item          | A catalog entry, such as part 3001, Brick 2 x 4. Its type and number identify it.                                         | catalog item        | `CatalogItemRef`                          |
| Lot           | A stack of one item in one color and condition at one price, in your inventory.                                           | inventory, lot      | `InventoryLot`                            |
| Lot ID        | The number that ties an order line to the lot it came from.                                                               | `inventory_id`      | `inventory_id`                            |
| Quantity left | How many pieces a lot holds now. BrickLink subtracts an order's lines from their lots when the buyer orders.              | `quantity` on a lot | `InventoryLot.quantity`                   |
| Retain        | A lot setting that keeps a sold-out lot at quantity 0. Without it, BrickLink deletes the lot when it sells out.           | `is_retain`         | `soldOutLotWithoutRetain` in `markLines`  |
| Remarks       | Free text on a lot, which BrickLink copies to the order line. You keep the bin location there.                            | `remarks`           | `OrderItem.remarks`                       |
| Credentials   | The four OAuth values BrickLink gives you for the API. You keep them in `.env.local`.                                     | consumer key, token | `BrickLinkCredentials`, `readCredentials` |

## Picking

| Term               | Meaning                                                                                                                               | Code                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Picking            | Collecting an order's lines from your bins.                                                                                           |                            |
| Pick list          | The page. It shows the open orders, newest first, with a marker on each line.                                                         | `PickList`, `loadPickList` |
| Marker             | What the pick list tells you about a line. Each line gets one of the three markers below.                                             | `LineMarker`               |
| Take the whole lot | The line emptied its lot, and no other open line drew from it. Take everything in the bin without counting.                           | `takeWholeLot`             |
| Whole lot, split   | The lot is empty, and more than one open line drew from it. Count the bin's contents out over those lines. The page names the orders. | `splitWholeLot`            |
| Count              | The lot still holds pieces, so count out the line's quantity. The page shows no badge.                                                | `count`                    |

## App

| Term        | Meaning                                                                                                                                                        | Code                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Data source | Where the app reads orders and lots. It's either BrickLink's API or the sample data.                                                                           | `PickListSource`, `createPickListSource` |
| Sample data | Saved BrickLink responses in `fixtures/`. The app uses them when `.env.local` has no credentials or sets `BRICKLINK_DATA_SOURCE=sample`, and in the e2e tests. | `createSampleSource`                     |
