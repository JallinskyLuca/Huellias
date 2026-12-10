import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApplication } from "../.test-build/src/application.js";
import { parseEnvironment } from "../.test-build/src/config/environment.js";
import { EventLogger } from "../.test-build/src/common/event-logger.js";
import { FixtureModule } from "../.test-build/tests/fixtures/fixture.module.js";

const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
describe("contrato HTTP de la API", () => {
  let app, url;
  const events = [];
  before(async () => {
    app = await createApplication(
      parseEnvironment({ NODE_ENV: "test" }),
      FixtureModule,
    );
    app.get(EventLogger).requestCompleted = (event) => events.push(event);
    await app.listen(0, "127.0.0.1");
    url = "http://127.0.0.1:" + app.getHttpServer().address().port;
  });
  after(async () => {
    if (app) await app.close();
  });
  async function errorResponse(path, options, status, code) {
    const response = await fetch(url + path, options);
    assert.equal(response.status, status);
    const body = await response.json();
    assert.equal(body.statusCode, status);
    assert.equal(body.code, code);
    assert.match(body.requestId, uuid);
    assert.equal(body.requestId, response.headers.get("x-request-id"));
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
    return body;
  }
  test("salud del proceso y cabeceras de seguridad", async () => {
    const response = await fetch(url + "/api/v1/health");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("x-request-id"), uuid);
    assert.equal(response.headers.get("x-powered-by"), null);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.ok(response.headers.get("content-security-policy"));
    const body = await response.json();
    assert.equal(body.status, "ok");
    assert.equal(body.service, "huellia-api");
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
  });
  test("identificador propio en cada solicitud, sin confiar en el recibido", async () => {
    const options = { headers: { "x-request-id": "untrusted-personal-value" } };
    const a = await fetch(url + "/api/v1/health", options);
    const b = await fetch(url + "/api/v1/health", options);
    assert.match(a.headers.get("x-request-id"), uuid);
    assert.notEqual(
      a.headers.get("x-request-id"),
      b.headers.get("x-request-id"),
    );
    await a.arrayBuffer();
    await b.arrayBuffer();
  });
  test("DTO válido con metadatos y validación reales", async () => {
    const response = await fetch(url + "/api/v1/fixtures", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Prueba" }),
    });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { name: "Prueba" });
  });
  test("rechaza campos extra, valores ausentes y tipos incorrectos sin coerción", async () => {
    for (const input of [
      { name: 7 },
      {},
      { name: "a" },
      { name: "Prueba", phone: "private-123456" },
    ]) {
      const body = await errorResponse(
        "/api/v1/fixtures",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
        400,
        "VALIDATION_ERROR",
      );
      assert.ok(body.fields.length > 0);
      assert.ok(!JSON.stringify(body).includes("private-123456"));
    }
  });
  test("JSON malformado y cuerpo excesivo conservan el formato de error", async () => {
    const headers = { "Content-Type": "application/json" };
    await errorResponse(
      "/api/v1/fixtures",
      { method: "POST", headers, body: '{"name":' },
      400,
      "BAD_REQUEST",
    );
    await errorResponse(
      "/api/v1/fixtures",
      {
        method: "POST",
        headers,
        body: JSON.stringify({ name: "x".repeat(40_000) }),
      },
      413,
      "PAYLOAD_TOO_LARGE",
    );
  });
  test("404 y errores inesperados no revelan rutas ni mensajes internos", async () => {
    const notFound = await errorResponse(
      "/private-personal-value?phone=123",
      {},
      404,
      "NOT_FOUND",
    );
    const internal = await errorResponse(
      "/api/v1/fixtures/failure",
      {},
      500,
      "INTERNAL_ERROR",
    );
    assert.ok(!JSON.stringify(notFound).includes("private-personal-value"));
    assert.ok(!JSON.stringify(internal).includes("secret-internal-detail"));
    assert.ok(!("stack" in internal));
  });
  test("CORS limita orígenes y permite la preflight configurada", async () => {
    const allowed = await fetch(url + "/api/v1/health", {
      headers: { Origin: "http://127.0.0.1:5173" },
    });
    assert.equal(
      allowed.headers.get("access-control-allow-origin"),
      "http://127.0.0.1:5173",
    );
    assert.equal(allowed.headers.get("access-control-allow-credentials"), null);
    await allowed.arrayBuffer();
    const denied = await fetch(url + "/api/v1/health", {
      headers: { Origin: "https://unknown.example" },
    });
    assert.equal(denied.headers.get("access-control-allow-origin"), null);
    await denied.arrayBuffer();
    const preflight = await fetch(url + "/api/v1/health", {
      method: "OPTIONS",
      headers: {
        Origin: "http://127.0.0.1:5173",
        "Access-Control-Request-Method": "GET",
      },
    });
    assert.equal(preflight.status, 204);
  });
  test("OpenAPI se genera de los controladores y DTOs, y Swagger se sirve", async () => {
    const response = await fetch(url + "/api/openapi.json");
    assert.equal(response.status, 200);
    const spec = await response.json();
    assert.equal(spec.info.title, "Huellia API");
    assert.ok(spec.paths["/api/v1/health"].get.responses["200"]);
    assert.ok(spec.components.schemas.HealthResponse);
    assert.ok(spec.components.schemas.ApiError.properties.requestId);
    assert.equal(
      spec.components.schemas.FixtureDto.properties.name.minLength,
      2,
    );
    const ui = await fetch(url + "/api/docs/");
    assert.equal(ui.status, 200);
    assert.match(await ui.text(), /Swagger UI/);
  });
  test("logs contienen solo metadatos permitidos", async () => {
    await (
      await fetch(
        url + "/api/v1/fixtures/records/private-id?phone=private-query",
        {
          headers: {
            Authorization: "Bearer private-token",
            Cookie: "session=private-cookie",
          },
        },
      )
    ).arrayBuffer();
    const log = events.find(
      (event) => event.route === "/api/v1/fixtures/records/:id",
    );
    assert.ok(log);
    assert.deepEqual(
      Object.keys(log).sort(),
      [
        "event",
        "requestId",
        "method",
        "route",
        "statusCode",
        "durationMs",
      ].sort(),
    );
    assert.match(log.requestId, uuid);
    assert.ok(log.durationMs >= 0);
    assert.ok(!JSON.stringify(events).includes("private-"));
    assert.ok(!JSON.stringify(events).includes("secret-internal-detail"));
  });
});
describe("superficie de producción", () => {
  let app, url;
  before(async () => {
    app = await createApplication(parseEnvironment({ NODE_ENV: "production" }));
    app.get(EventLogger).requestCompleted = () => {};
    await app.listen(0, "127.0.0.1");
    url = "http://127.0.0.1:" + app.getHttpServer().address().port;
  });
  after(async () => {
    if (app) await app.close();
  });
  test("documentación y controladores de prueba no existen por defecto", async () => {
    for (const path of [
      "/api/docs",
      "/api/openapi.json",
      "/api/openapi.yaml",
      "/api/v1/fixtures",
    ]) {
      const response = await fetch(url + path);
      assert.equal(response.status, 404, path);
      await response.arrayBuffer();
    }
  });
});
