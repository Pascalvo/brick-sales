import { expect, test } from "vitest";

import type { InventoryLot, OrderItem } from "@/bricklink/types";

import { markLines, type OpenOrder } from "./markLines";

function line(lotId: number, quantity = 1): OrderItem {
  return {
    inventory_id: lotId,
    item: { no: "3001", name: "Brick 2 x 4", type: "PART" },
    color_id: 5,
    color_name: "Red",
    quantity,
    unit_price_final: "0.1000",
    currency_code: "USD",
    remarks: "A-01",
  };
}

function order(orderId: number, ...items: OrderItem[]): OpenOrder {
  return {
    summary: {
      order_id: orderId,
      date_ordered: "2026-12-01T10:00:00.000Z",
      buyer_name: "buyer",
      status: "PAID",
    },
    items,
  };
}

function lot(lotId: number, quantity: number): InventoryLot {
  return { inventory_id: lotId, quantity };
}

function markersOf(orders: OpenOrder[], lots: InventoryLot[]) {
  return markLines(orders, lots).map((marked) =>
    marked.lines.map((markedLine) => markedLine.marker),
  );
}

test("tells you to take the whole lot when the lot is gone from the inventory", () => {
  expect(markersOf([order(1, line(100))], [])).toEqual([
    [{ kind: "takeWholeLot" }],
  ]);
});

test("tells you to take the whole lot when a retained lot is at 0", () => {
  expect(markersOf([order(1, line(100))], [lot(100, 0)])).toEqual([
    [{ kind: "takeWholeLot" }],
  ]);
});

test("tells you to count when the lot still has stock", () => {
  expect(markersOf([order(1, line(100))], [lot(100, 3)])).toEqual([
    [{ kind: "count" }],
  ]);
});

test("marks an emptied lot as split when two orders took from it", () => {
  const orders = [order(2, line(100, 4)), order(1, line(100, 6))];

  expect(markersOf(orders, [])).toEqual([
    [{ kind: "splitWholeLot", orderIds: [1, 2] }],
    [{ kind: "splitWholeLot", orderIds: [1, 2] }],
  ]);
});

test("marks an emptied lot as split when two lines of one order took from it", () => {
  expect(markersOf([order(1, line(100), line(100))], [])).toEqual([
    [
      { kind: "splitWholeLot", orderIds: [1] },
      { kind: "splitWholeLot", orderIds: [1] },
    ],
  ]);
});

test("tells you to count when orders share a lot that still has stock", () => {
  const orders = [order(1, line(100)), order(2, line(100))];

  expect(markersOf(orders, [lot(100, 8)])).toEqual([
    [{ kind: "count" }],
    [{ kind: "count" }],
  ]);
});
