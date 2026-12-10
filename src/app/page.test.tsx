import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { render } from "@/test-utils/render";

import Home from "./page";

test("shows the app name as the page heading", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: "brick-sales" }),
  ).toBeInTheDocument();
});
