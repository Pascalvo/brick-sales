import { BrickLinkApiError } from "bricklink-api";
import { afterEach, expect, test, vi } from "vitest";

import { createBrickLinkSource } from "./bricklinkSource";

const API_URL = "https://api.bricklink.com/api/store/v1";
const OK = { code: 200, message: "OK", description: "OK" };

const credentials = {
  consumerKey: "consumer-key",
  consumerSecret: "consumer-secret",
  token: "token",
  tokenSecret: "token-secret",
};

function respondWith(data: unknown, meta = OK) {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue({ json: async () => ({ meta, data }) } as Response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function requestOf(fetchMock: ReturnType<typeof respondWith>) {
  const [url, init] = fetchMock.mock.calls[0];
  return {
    url,
    method: init?.method,
    authorization: (init?.headers as Record<string, string>).Authorization,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("lists received orders with a signed request and keeps only open ones", async () => {
  const fetchMock = respondWith([
    { order_id: 1, status: "PAID" },
    { order_id: 2, status: "SHIPPED" },
    { order_id: 3, status: "PENDING" },
  ]);

  const orders = await createBrickLinkSource(credentials).listOpenOrders();

  expect(orders.map((order) => order.order_id)).toEqual([1, 3]);
  const request = requestOf(fetchMock);
  expect(request.url).toBe(`${API_URL}/orders?direction=in`);
  expect(request.method).toBe("get");
  expect(request.authorization).toMatch(/^OAuth /);
  expect(request.authorization).toContain('oauth_signature_method="HMAC-SHA1"');
});

function orderLine(inventoryId: number, overrides: object = {}) {
  return {
    inventory_id: inventoryId,
    item: { no: "3001", name: "Brick 2 x 4", type: "PART" },
    remarks: "A-03",
    ...overrides,
  };
}

test("flattens the batches of an order's items", async () => {
  const fetchMock = respondWith([
    [orderLine(11), orderLine(12)],
    [orderLine(13)],
  ]);

  const items = await createBrickLinkSource(credentials).listOrderItems(7);

  expect(items.map((item) => item.inventory_id)).toEqual([11, 12, 13]);
  expect(requestOf(fetchMock).url).toBe(`${API_URL}/orders/7/items`);
});

test("decodes the HTML entities BrickLink puts in part names and remarks", async () => {
  respondWith([
    [
      orderLine(11, {
        item: {
          no: "21459",
          name: "Shamshir / Katana &#40;Square Guard&#41;",
          type: "PART",
        },
        remarks: "D041 &#40;top shelf&#41;",
      }),
    ],
  ]);

  const [line] = await createBrickLinkSource(credentials).listOrderItems(7);

  expect(line.item.name).toBe("Shamshir / Katana (Square Guard)");
  expect(line.remarks).toBe("D041 (top shelf)");
});

test("keeps a line that has no remarks", async () => {
  respondWith([[orderLine(11, { remarks: undefined })]]);

  const [line] = await createBrickLinkSource(credentials).listOrderItems(7);

  expect(line.remarks).toBeUndefined();
});

test("lists every inventory lot and keeps a retained lot at quantity 0", async () => {
  const brick = { no: "3001", name: "Brick 2 x 4", type: "PART" };
  const fetchMock = respondWith([
    { inventory_id: 21, item: brick, quantity: 0, is_retain: true },
    { inventory_id: 22, item: brick, quantity: 5, is_retain: false },
  ]);

  const lots = await createBrickLinkSource(credentials).listInventoryLots();

  expect(lots).toEqual([
    { inventory_id: 21, quantity: 0 },
    { inventory_id: 22, quantity: 5 },
  ]);
  expect(requestOf(fetchMock).url).toBe(`${API_URL}/inventories`);
});

test("turns a protocol-relative thumbnail into an https URL", async () => {
  const fetchMock = respondWith({
    type: "PART",
    no: "3001",
    color_id: 5,
    thumbnail_url: "//img.bricklink.com/ItemImage/PT/5/3001.t1.png",
  });

  const url = await createBrickLinkSource(credentials).findItemImageUrl(
    { type: "PART", no: "3001", name: "Brick 2 x 4" },
    5,
  );

  expect(url).toBe("https://img.bricklink.com/ItemImage/PT/5/3001.t1.png");
  expect(requestOf(fetchMock).url).toBe(`${API_URL}/items/PART/3001/images/5`);
});

test("returns no image when BrickLink has none for the color", async () => {
  respondWith(null, {
    code: 404,
    message: "RESOURCE_NOT_FOUND",
    description: "Resource not found",
  });

  const url = await createBrickLinkSource(credentials).findItemImageUrl(
    { type: "PART", no: "3001", name: "Brick 2 x 4" },
    999,
  );

  expect(url).toBeNull();
});

test("rejects with the BrickLink error when the API refuses a request", async () => {
  respondWith(null, {
    code: 401,
    message: "BAD_OAUTH_REQUEST",
    description: "TOKEN_IP_MISMATCHED",
  });

  await expect(
    createBrickLinkSource(credentials).listOpenOrders(),
  ).rejects.toBeInstanceOf(BrickLinkApiError);
});
