import { expect, test } from "vitest";

import { createSampleSource } from "@/bricklink/sampleSource";

import { loadPickList } from "./loadPickList";

test("lists the open sample orders newest first and leaves out shipped ones", async () => {
  const pickList = await loadPickList(createSampleSource());

  expect(pickList.source).toBe("sample");
  expect(pickList.orders.map((order) => order.summary.order_id)).toEqual([
    2003, 2002, 2001,
  ]);
});

test("marks each sample line and adds its image", async () => {
  const pickList = await loadPickList(createSampleSource());

  const lines = pickList.orders.flatMap((order) =>
    order.lines.map((line) => ({
      orderId: order.summary.order_id,
      lotId: line.item.inventory_id,
      marker: line.marker,
      imageUrl: line.imageUrl,
    })),
  );

  expect(lines).toEqual([
    {
      orderId: 2003,
      lotId: 9003,
      marker: { kind: "splitWholeLot", orderIds: [2002, 2003] },
      imageUrl: "https://img.bricklink.com/ItemImage/PT/86/3023.t1.png",
    },
    {
      orderId: 2002,
      lotId: 9003,
      marker: { kind: "splitWholeLot", orderIds: [2002, 2003] },
      imageUrl: "https://img.bricklink.com/ItemImage/PT/86/3023.t1.png",
    },
    {
      orderId: 2002,
      lotId: 9004,
      marker: { kind: "takeWholeLot" },
      imageUrl: "https://img.bricklink.com/ItemImage/PT/1/3069.t1.png",
    },
    {
      orderId: 2001,
      lotId: 9001,
      marker: { kind: "takeWholeLot" },
      imageUrl: "https://img.bricklink.com/ItemImage/PT/5/3001.t1.png",
    },
    {
      orderId: 2001,
      lotId: 9002,
      marker: { kind: "count" },
      imageUrl: "https://img.bricklink.com/ItemImage/PT/11/3020.t1.png",
    },
  ]);
});
