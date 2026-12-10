import { MantineProvider } from "@mantine/core";
import { render as renderWithoutMantine } from "@testing-library/react";
import type { ReactNode } from "react";

import { theme } from "@/theme";

export function render(ui: ReactNode) {
  return renderWithoutMantine(ui, {
    wrapper: ({ children }) => (
      <MantineProvider theme={theme}>{children}</MantineProvider>
    ),
  });
}
