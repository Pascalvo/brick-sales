import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";

import type { OrderItem } from "@/bricklink/types";
import type { LineMarker } from "@/picking/markLines";
import type { PickList, PickLine } from "@/picking/loadPickList";
import { render } from "@/test-utils/render";

import { PickListView } from "./PickListView";

function line(
  remarks: string,
  marker: LineMarker,
  overrides: Partial<OrderItem> = {},
): PickLine {
  const item: OrderItem = {
    inventory_id: 1,
    item: { no: "3001", name: "Brick 2 x 4", type: "PART" },
    color_id: 5,
    color_name: "Red",
    quantity: 12,
    unit_price_final: "0.2500",
    currency_code: "USD",
    remarks,
    ...overrides,
  };
  return { item, marker, imageUrl: null };
}

function pickListWith(
  lines: PickLine[],
  source: PickList["source"] = "bricklink",
): PickList {
  return {
    source,
    orders: [
      {
        summary: {
          order_id: 2002,
          date_ordered: "2026-12-08T09:30:00.000Z",
          buyer_name: "minifig_mike",
          status: "PENDING",
        },
        lines,
      },
    ],
  };
}

function rowWithRemarks(remarks: string) {
  const row = screen.getByRole("cell", { name: remarks }).closest("tr");
  if (!row) {
    throw new Error(`No table row holds the remarks ${remarks}`);
  }
  return within(row);
}

test("tells you which lines empty their lot and which you need to count", () => {
  render(
    <PickListView
      pickList={pickListWith([
        line("A-03", { kind: "takeWholeLot" }),
        line("C-07", { kind: "splitWholeLot", orderIds: [2002, 2003] }),
        line("B-12", { kind: "count" }),
      ])}
    />,
  );

  expect(rowWithRemarks("A-03").getByText("Take the whole lot")).toBeVisible();
  expect(rowWithRemarks("C-07").getByText("Whole lot, split")).toBeVisible();
  expect(
    rowWithRemarks("C-07").getByText("Split between orders 2002 and 2003"),
  ).toBeVisible();
  expect(rowWithRemarks("B-12").queryByText(/whole lot/i)).toBeNull();
});

test("shows the order, the part, the quantity and the unit price", () => {
  render(
    <PickListView pickList={pickListWith([line("A-03", { kind: "count" })])} />,
  );

  expect(
    screen.getByRole("heading", { level: 2, name: "Order 2002" }),
  ).toBeVisible();
  const row = rowWithRemarks("A-03");
  expect(row.getByText("Brick 2 x 4")).toBeVisible();
  expect(row.getByText("Red")).toBeVisible();
  expect(row.getByText("12")).toBeVisible();
  expect(row.getByText("$0.25")).toBeVisible();
});

test("shows a sub-cent price with all its decimals", () => {
  render(
    <PickListView
      pickList={pickListWith([
        line(
          "D219",
          { kind: "count" },
          {
            unit_price_final: "0.0315",
            currency_code: "EUR",
          },
        ),
      ])}
    />,
  );

  expect(rowWithRemarks("D219").getByText("€0.0315")).toBeVisible();
});

test("says when a lot is split between lines of the same order", () => {
  render(
    <PickListView
      pickList={pickListWith([
        line("C-07", { kind: "splitWholeLot", orderIds: [2002] }),
      ])}
    />,
  );

  expect(screen.getByText("Split across lines in this order")).toBeVisible();
});

test("warns when the page shows sample data", () => {
  render(<PickListView pickList={pickListWith([], "sample")} />);

  expect(screen.getByRole("alert")).toHaveTextContent("Sample data");
});

test("says so when there is nothing to pick", () => {
  render(<PickListView pickList={{ source: "bricklink", orders: [] }} />);

  expect(screen.getByText("No orders to pick.")).toBeVisible();
  expect(screen.queryByRole("alert")).toBeNull();
});
