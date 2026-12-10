import { defineConfig, devices } from "@playwright/test";

const e2ePort = 3100;

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: `http://localhost:${e2ePort}`,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm build && pnpm start --port ${e2ePort}`,
    url: `http://localhost:${e2ePort}`,
    env: { BRICKLINK_DATA_SOURCE: "sample" },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
