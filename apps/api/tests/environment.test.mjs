import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEnvironment } from "../.test-build/src/config/environment.js";

test("configuración de desarrollo con valores predeterminados explícitos", () => {
  const config = parseEnvironment({});
  assert.equal(config.port, 3001);
  assert.equal(config.host, "127.0.0.1");
  assert.equal(config.docsEnabled, true);
  assert.ok(config.corsOrigins.includes("http://127.0.0.1:5173"));
});
test("producción sin documentación ni orígenes abiertos por defecto", () => {
  const config = parseEnvironment({ NODE_ENV: "production" });
  assert.equal(config.docsEnabled, false);
  assert.deepEqual(config.corsOrigins, []);
});
test("rechaza valores inválidos sin exponer el valor de la configuración", () => {
  for (const [field, value] of [
    ["PORT", "0"],
    ["PORT", "65536"],
    ["PORT", "3001abc"],
    ["PORT", "1.5"],
    ["PORT", ""],
    ["HOST", "private.internal.example"],
    ["NODE_ENV", "invalid-secret"],
    ["API_DOCS_ENABLED", "yes"],
    ["CORS_ORIGINS", "*"],
    ["CORS_ORIGINS", "https://user:pass@example.com"],
    ["CORS_ORIGINS", "https://example.com/path"],
    ["CORS_ORIGINS", "http://example.com/"],
    ["CORS_ORIGINS", "https://example.com,"],
  ]) {
    assert.throws(
      () => parseEnvironment({ [field]: value }),
      (error) => {
        assert.ok(error.message.includes(field));
        assert.ok(!error.message.includes(value) || value === "");
        return true;
      },
    );
  }
});
test("acepta valores válidos y elimina orígenes duplicados", () => {
  const config = parseEnvironment({
    NODE_ENV: "production",
    HOST: "0.0.0.0",
    PORT: "8080",
    API_DOCS_ENABLED: "true",
    CORS_ORIGINS: "https://huellia.example, https://huellia.example",
  });
  assert.equal(config.port, 8080);
  assert.equal(config.docsEnabled, true);
  assert.deepEqual(config.corsOrigins, ["https://huellia.example"]);
});
