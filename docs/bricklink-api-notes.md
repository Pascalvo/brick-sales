# BrickLink API notes

Research from 2026-12-10, from the [BrickLink API manual](https://static.bricklink.com/alpha/default/api_wiki.html) unless a line says otherwise.

## Access

- The base URL is `https://api.bricklink.com/api/store/v1`. Every response is JSON with a `meta` block and a `data` block.
- Requests use OAuth 1.0 with HMAC-SHA1 signatures and four credentials: consumer key, consumer secret, token and token secret. You get them on BrickLink's API registration page.
- BrickLink ties each token to an IP address. The [bricklink-api README](https://github.com/ryansh100/bricklink-api) and a [seller guide](https://sites.google.com/view/brick-seller-companion/ip-address-error) say that IP 0.0.0.0 with mask 0.0.0.0 accepts any address. The manual doesn't mention that option.
- The manual names no rate limit. A [forum thread](https://www.bricklink.com/messageThread.asp?ID=309446) reports a cap of 5,000 calls a day, after which BrickLink locks API access until its help desk unlocks it.
- The API sends no CORS headers, so a browser can't read its responses. Every call has to come from a server.

## Orders

- `GET /orders?direction=in` returns every received order in one call. It has no paging and no date filter. `status` takes a comma-separated list, and a leading minus excludes a status.
- `GET /orders/{id}/items` returns the order lines as a list of batches, each a list of lines.
- The manual doesn't list the line fields. Lines from a live store on 2026-12-10 had `inventory_id`, `item`, `color_id`, `color_name`, `quantity`, `new_or_used`, `unit_price`, `unit_price_final`, `disp_unit_price`, `disp_unit_price_final`, `order_cost`, `currency_code`, `disp_currency_code`, `description`, `remarks` and `weight`.
- Prices are strings with four decimals, such as `"0.0315"`.
- `inventory_id` links a line to the lot it came from.

## Inventory

- `GET /inventories` returns all lots in one call. Filters cover item type, status, category and color. Status covers available, stockroom A, B or C, unavailable and reserved.
- A lot has `inventory_id`, `item`, `color_id`, `quantity`, `new_or_used`, `unit_price`, `description`, `remarks`, `is_retain`, `is_stock_room`, `stock_room_id` and `date_created`.
- `is_retain` keeps a lot after it sells out. The manual doesn't say what happens to a sold-out lot without it. In a live store, such a lot is gone from `GET /inventories`, and `GET /inventories/{id}` answers 404 `RESOURCE_NOT_FOUND`.
- `PUT /inventories/{id}` changes quantity only by a relative amount, such as `+5` or `-2`.

## Text fields

These come from a live store on 2026-12-10, not from the manual.

- Item names and remarks, on lots and on order lines, can hold HTML entities such as `&#40;`, `&#41;` and `&#39;`. BrickLink isn't consistent, and some names keep plain brackets. The app decodes names and remarks once.
- A lot or line without remarks either has an empty `remarks` or leaves the field out.

## Notifications

- BrickLink can POST to a callback URL when an order arrives, changes status, or gains or loses lines, and for new messages and feedback. The manual says it doesn't guarantee delivery.
- `GET /notifications` returns the unread notifications.

## The bricklink-api package

- Version 3.0.1 came out in September 2026 and ships TypeScript types generated from its JavaScript source.
- It covers catalog items, item images, the price guide, colors, categories and inventory lots. It has no order calls.
- `client.send()` takes any request object with `method`, `uri`, `params`, `callback` and `resource`. The package doesn't export its request class, so order calls pass a plain object with those fields.
- Its `Inventory` class turns a quantity of 0 into `undefined`, so the app reads a missing quantity as 0.
- It imports the `debug` package without declaring it as a dependency. `pnpm-workspace.yaml` declares it for the package through `packageExtensions`, so an install without dev dependencies still works.
