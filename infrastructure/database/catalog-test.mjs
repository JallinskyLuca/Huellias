import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import {
  createPool,
  loadDatabaseConfig,
  migrate,
  seedDemo,
} from "../../packages/database/dist/index.js";
import { createApplication } from "../../apps/api/dist/application.js";
import { parseEnvironment } from "../../apps/api/dist/config/environment.js";
import { EventLogger } from "../../apps/api/dist/common/event-logger.js";
const root = resolve(import.meta.dirname, "../..");
if (process.env.DATABASE_ENV !== "test")
  throw new Error("Solo se ejecuta en la base temporal.");
const config = loadDatabaseConfig();
if (config.database !== "huellia_test")
  throw new Error("La base de pruebas no coincide.");
const owner = createPool(config, "owner");
try {
  await migrate(owner);
  await seedDemo(owner, "test");
} finally {
  await owner.end();
}
const apiTests = spawnSync(
  process.execPath,
  ["--test", "apps/api/tests/catalog.integration.mjs"],
  { cwd: root, stdio: "inherit" },
);
if (apiTests.status !== 0) process.exitCode = apiTests.status ?? 1;
else {
  const app = await createApplication(parseEnvironment({ NODE_ENV: "test" }));
  app.get(EventLogger).requestCompleted = () => {};
  try {
    await app.listen(4190, "127.0.0.1");
    // Async spawn keeps the API event loop serving the browser during the tests.
    const { spawn } = await import("node:child_process");
    const browser = spawn(
      process.execPath,
      [
        "node_modules/@playwright/test/cli.js",
        "test",
        "--config",
        "apps/web/playwright.connected.config.ts",
      ],
      { cwd: root, stdio: "inherit" },
    );
    process.exitCode = await new Promise((resolve) => {
      browser.on("error", () => resolve(1));
      browser.on("exit", (code) => resolve(code ?? 1));
    });
  } finally {
    await app.close();
  }
}
