import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;
const STUB_API_PORT = 5199;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "github" : "html",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node e2e/stub-api.mjs",
      url: `http://localhost:${STUB_API_PORT}/api/resume/me`,
      env: { STUB_API_PORT: String(STUB_API_PORT) },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run start",
      url: BASE_URL,
      env: { API_BASE_URL: `http://localhost:${STUB_API_PORT}` },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
