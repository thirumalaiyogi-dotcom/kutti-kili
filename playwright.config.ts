import { defineConfig, devices } from "@playwright/test";

/** Smoke tests against the production build: `npm run build && npm run e2e`. */
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3200",
    ...devices["Pixel 7"],
    timezoneId: "Asia/Kolkata",
    trace: "off",
  },
  webServer: {
    command: "npx next start -p 3200",
    url: "http://localhost:3200/help",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
