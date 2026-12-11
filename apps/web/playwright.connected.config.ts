import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";
import base from "./playwright.config";
export default defineConfig({
  ...base,
  testDir: "tests-connected",
  workers: 1,
  use: { ...base.use, baseURL: "http://127.0.0.1:4188" },
  webServer: {
    command:
      "npm run preview -- --host 127.0.0.1 --port 4188 --strictPort --bypass-lock",
    cwd: fileURLToPath(new URL(".", import.meta.url)),
    url: "http://127.0.0.1:4188",
    reuseExistingServer: false,
    env: { API_PROXY_TARGET: "http://127.0.0.1:4190" },
  },
});
