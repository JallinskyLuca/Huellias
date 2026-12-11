import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApplication } from "../dist/application.js";
import { parseEnvironment } from "../dist/config/environment.js";
import { EventLogger } from "../dist/common/event-logger.js";
import { CATALOG_POOL } from "../dist/catalog/catalog.service.js";
import { createPool, loadDatabaseConfig } from "@huellia/database";
const luna = "20000000-0000-4000-8000-000000000001";
describe("catálogo HTTP con PostgreSQL real", () => {
  let app, url, owner;
  before(async () => {
    assert.equal(process.env.DATABASE_ENV, "test");
    owner = createPool(loadDatabaseConfig(), "owner");
    app = await createApplication(parseEnvironment({ NODE_ENV: "test" }));
    app.get(EventLogger).requestCompleted = () => {};
    await app.listen(0, "127.0.0.1");
    url =
      "http://127.0.0.1:" +
      app.getHttpServer().address().port +
      "/api/v1/catalog";
  });
  after(async () => {
    await app?.close();
    await owner?.end();
  });
  test("listado, filtros y paginación vienen del catálogo", async () => {
    const all = await (await fetch(url)).json();
    assert.equal(all.total, 3);
    assert.equal(all.items[0].name, "Luna");
    assert.ok(all.items.every((row) => row.isDemo));
    const cats = await (await fetch(url + "?species=cat")).json();
    assert.equal(cats.total, 1);
    assert.equal(cats.items[0].name, "Milo");
    assert.equal(
      (await (await fetch(url + "?category=alerts")).json()).total,
      0,
    );
    const page = await (await fetch(url + "?page=2&limit=2")).json();
    assert.equal(page.total, 3);
    assert.equal(page.items.length, 1);
    const empty = await (await fetch(url + "?page=99&limit=2")).json();
    assert.equal(empty.total, 3);
    assert.equal(empty.items.length, 0);
  });
  test("la ficha refleja un cambio confirmado en la base", async () => {
    try {
      await owner.query(
        "UPDATE public.pet_listings SET name='Luna desde PostgreSQL' WHERE id=$1",
        [luna],
      );
      const response = await fetch(url + "/" + luna);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("cache-control"), "no-store");
      const item = await response.json();
      assert.equal(item.name, "Luna desde PostgreSQL");
      assert.ok(!("public_location" in item));
      assert.ok(!("photoKey" in item));
      assert.equal(item.photoUrl, "/images/luna.webp");
    } finally {
      await owner.query(
        "UPDATE public.pet_listings SET name='Luna' WHERE id=$1",
        [luna],
      );
    }
  });
  test("la consulta geográfica usa metros y ordena por cercanía", async () => {
    const page = await (
      await fetch(url + "?latitude=-34.588&longitude=-58.425&radiusMeters=1000")
    ).json();
    assert.equal(page.total, 2);
    assert.deepEqual(
      page.items.map((row) => row.name),
      ["Milo", "Luna"],
    );
    assert.ok(
      page.items.every(
        (row) => row.distanceMeters > 0 && row.distanceMeters <= 1000,
      ),
    );
  });
  test("rechaza filtros inválidos, campos desconocidos y coordenadas incompletas", async () => {
    for (const query of [
      "?species=dog%27%3BDROP",
      "?page=0",
      "?limit=51",
      "?latitude=-34.5",
      "?radiusMeters=10",
      "?category=invalid",
      "?private=value",
    ]) {
      const response = await fetch(url + query);
      assert.equal(response.status, 400, query);
      const error = await response.json();
      assert.equal(error.code, "VALIDATION_ERROR");
    }
    assert.equal((await fetch(url + "/invalid")).status, 400);
  });
  test("una ficha inexistente o pausada devuelve 404", async () => {
    assert.equal(
      (await fetch(url + "/90000000-0000-4000-8000-000000000000")).status,
      404,
    );
    try {
      await owner.query(
        "UPDATE public.pet_listings SET status='paused' WHERE id=$1",
        [luna],
      );
      assert.equal((await fetch(url + "/" + luna)).status, 404);
      assert.equal((await (await fetch(url)).json()).total, 2);
    } finally {
      await owner.query(
        "UPDATE public.pet_listings SET status='active' WHERE id=$1",
        [luna],
      );
    }
  });
  test("no hay endpoints de escritura y la API usa el rol de lectura", async () => {
    const identity = await app
      .get(CATALOG_POOL)
      .query("SELECT current_user AS role");
    assert.equal(identity.rows[0].role, "huellia_app");
    assert.equal(
      (
        await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: '{"name":"No publicar"}',
        })
      ).status,
      404,
    );
  });
  test("OpenAPI documenta listado, ficha y respuesta de indisponibilidad", async () => {
    const spec = await (
      await fetch(url.replace("/v1/catalog", "/openapi.json"))
    ).json();
    assert.ok(spec.paths["/api/v1/catalog"].get.responses["503"]);
    assert.ok(spec.paths["/api/v1/catalog/{id}"].get.responses["404"]);
    assert.ok(spec.components.schemas.CatalogPage);
  });
  test("un pool cerrado responde 503 con el contrato uniforme", async () => {
    await app.get(CATALOG_POOL).end();
    const response = await fetch(url);
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.code, "SERVICE_UNAVAILABLE");
    assert.ok(!JSON.stringify(body).includes("password"));
    // Avoid attempting to close the same pool twice during application teardown.
    app.get(CATALOG_POOL).end = async () => {};
  });
});
