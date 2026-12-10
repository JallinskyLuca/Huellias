import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

export default defineConfig({
  testDir: "tests",
  workers: process.env.CI ? 1 : 2,
  forbidOnly: Boolean(process.env.CI),
  timeout: 45000,
  expect: { timeout: 6500 },
  use: {
    actionTimeout: 5500,
    baseURL: "http://127.0.0.1:4187",
    channel: "chrome",
    viewport: { width: 390, height: 844 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      "npm run preview -- --host 127.0.0.1 --port 4187 --strictPort --bypass-lock",
    cwd: fileURLToPath(new URL(".", import.meta.url)),
    url: "http://127.0.0.1:4187",
    reuseExistingServer: false,
  },
});
