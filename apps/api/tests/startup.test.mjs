import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

test("el proceso falla antes de escuchar si el entorno es inválido, sin revelar valores", () => {
  const result = spawnSync(
    process.execPath,
    [resolve(import.meta.dirname, "../dist/main.js")],
    {
      env: { ...process.env, NODE_ENV: "test", PORT: "invalid-private-secret" },
      encoding: "utf8",
      timeout: 10000,
    },
  );
  assert.equal(result.status, 1);
  assert.ok(!result.error);
  assert.match(result.stderr, /api_startup_failed/);
  assert.ok(!result.stderr.includes("invalid-private-secret"));
  assert.ok(!result.stderr.includes("Error:"));
});
