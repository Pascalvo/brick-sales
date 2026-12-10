import type {
  CatalogItemRef,
  OrderItem,
  OrderSummary,
  PickListSource,
} from "@/bricklink/types";

import { markLines, type MarkedLine, type OpenOrder } from "./markLines";

export interface PickLine extends MarkedLine {
  imageUrl: string | null;
}

export interface PickOrder {
  summary: OrderSummary;
  lines: PickLine[];
}

export interface PickList {
  source: PickListSource["kind"];
  orders: PickOrder[];
}

export async function loadPickList(source: PickListSource): Promise<PickList> {
  const summaries = await source.listOpenOrders();
  const openOrders: OpenOrder[] = await Promise.all(
    summaries.map(async (summary) => ({
      summary,
      items: await source.listOrderItems(summary.order_id),
    })),
  );
  const lots = await source.listInventoryLots();
  const imageUrlOf = await loadImageUrls(
    source,
    openOrders.flatMap((order) => order.items),
  );

  const orders = markLines(openOrders, lots)
    .sort(
      (a, b) =>
        Date.parse(b.summary.date_ordered) - Date.parse(a.summary.date_ordered),
    )
    .map((order) => ({
      summary: order.summary,
      lines: order.lines.map((line) => ({
        ...line,
        imageUrl: imageUrlOf(line.item),
      })),
    }));

  return { source: source.kind, orders };
}

async function loadImageUrls(source: PickListSource, items: OrderItem[]) {
  const keyOf = (item: CatalogItemRef, colorId: number) =>
    `${item.type}/${item.no}/${colorId}`;

  const itemsByKey = new Map(
    items.map((orderItem) => [
      keyOf(orderItem.item, orderItem.color_id),
      orderItem,
    ]),
  );
  const urlsByKey = new Map(
    await Promise.all(
      [...itemsByKey].map(
        async ([key, orderItem]) =>
          [
            key,
            await source.findItemImageUrl(orderItem.item, orderItem.color_id),
          ] as const,
      ),
    ),
  );

  return (orderItem: OrderItem) =>
    urlsByKey.get(keyOf(orderItem.item, orderItem.color_id)) ?? null;
}
