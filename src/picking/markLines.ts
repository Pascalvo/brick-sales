import type { InventoryLot, OrderItem, OrderSummary } from "@/bricklink/types";

export type LineMarker =
  | { kind: "takeWholeLot" }
  | { kind: "splitWholeLot"; orderIds: number[] }
  | { kind: "count" };

export interface OpenOrder {
  summary: OrderSummary;
  items: OrderItem[];
}

export interface MarkedLine {
  item: OrderItem;
  marker: LineMarker;
}

export interface MarkedOrder {
  summary: OrderSummary;
  lines: MarkedLine[];
}

export function markLines(
  orders: OpenOrder[],
  lots: InventoryLot[],
): MarkedOrder[] {
  const quantityByLot = new Map(
    lots.map((lot) => [lot.inventory_id, lot.quantity]),
  );
  const orderIdsByLot = orderIdPerLineByLot(orders);

  function quantityLeftInLot(lotId: number): number {
    const soldOutLotWithoutRetain = 0;
    return quantityByLot.get(lotId) ?? soldOutLotWithoutRetain;
  }

  function markerFor(item: OrderItem): LineMarker {
    if (quantityLeftInLot(item.inventory_id) > 0) {
      return { kind: "count" };
    }
    const orderIdPerLine = orderIdsByLot.get(item.inventory_id) ?? [];
    if (orderIdPerLine.length === 1) {
      return { kind: "takeWholeLot" };
    }
    const orderIds = [...new Set(orderIdPerLine)].sort((a, b) => a - b);
    return { kind: "splitWholeLot", orderIds };
  }

  return orders.map((order) => ({
    summary: order.summary,
    lines: order.items.map((item) => ({ item, marker: markerFor(item) })),
  }));
}

function orderIdPerLineByLot(orders: OpenOrder[]): Map<number, number[]> {
  const orderIdsByLot = new Map<number, number[]>();
  for (const order of orders) {
    for (const item of order.items) {
      const orderIds = orderIdsByLot.get(item.inventory_id) ?? [];
      orderIds.push(order.summary.order_id);
      orderIdsByLot.set(item.inventory_id, orderIds);
    }
  }
  return orderIdsByLot;
}
