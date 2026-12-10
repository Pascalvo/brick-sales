import { expect, test, type Page } from "@playwright/test";

function order(page: Page, orderId: number) {
  return page.getByRole("region", { name: `Order ${orderId}` });
}

function rowWithRemarks(page: Page, orderId: number, remarks: string) {
  return order(page, orderId)
    .getByRole("row")
    .filter({ has: page.getByRole("cell", { name: remarks, exact: true }) });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
});

test("lists the open sample orders newest first", async ({ page }) => {
  await expect(page).toHaveTitle("brick-sales");
  await expect(
    page.getByRole("heading", { level: 1, name: "Orders to pick" }),
  ).toBeVisible();
  await expect(page.getByRole("alert", { name: "Sample data" })).toBeVisible();

  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "Order 2003",
    "Order 2002",
    "Order 2001",
  ]);
});

test("marks the lines that empty their lot", async ({ page }) => {
  await expect(rowWithRemarks(page, 2001, "A-03")).toContainText(
    "Take the whole lot",
  );
  await expect(rowWithRemarks(page, 2002, "D-02")).toContainText(
    "Take the whole lot",
  );
  await expect(rowWithRemarks(page, 2001, "B-12")).not.toContainText(
    "whole lot",
  );
});

test("marks a lot that two open orders emptied together as split", async ({
  page,
}) => {
  for (const orderId of [2002, 2003]) {
    await expect(rowWithRemarks(page, orderId, "C-07")).toContainText(
      "Split between orders 2002 and 2003",
    );
  }
});

test("gives every order the same column widths, whatever the part names", async ({
  page,
}) => {
  const columnWidthsPerOrder = await page
    .getByRole("table")
    .evaluateAll((tables) =>
      tables.map((table) =>
        [...table.querySelectorAll("th")].map((header) =>
          Math.round(header.getBoundingClientRect().width),
        ),
      ),
    );

  expect(columnWidthsPerOrder).toHaveLength(3);
  for (const columnWidths of columnWidthsPerOrder) {
    expect(columnWidths).toEqual(columnWidthsPerOrder[0]);
  }
});

test.describe("in a narrow window", () => {
  test.use({ viewport: { width: 600, height: 800 } });

  test("shows the whole label of every lot badge", async ({ page }) => {
    const labels = page.getByText(/^(Take the whole lot|Whole lot, split)$/);
    await expect(labels).toHaveCount(4);

    for (const label of await labels.all()) {
      const isCutOff = await label.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      );
      expect(isCutOff, await label.innerText()).toBe(false);
    }
  });
});
