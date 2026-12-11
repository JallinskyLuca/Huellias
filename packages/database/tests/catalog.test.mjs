import { test } from "node:test";
import assert from "node:assert/strict";
import { listCatalog, getCatalogListing } from "../dist/catalog.js";
test("el lector del catálogo rechaza parámetros inválidos antes de conectar", async () => {
  const pool = {
    connect: () => {
      throw new Error("No debe conectar");
    },
  };
  for (const filter of [
    { page: 0 },
    { limit: 51 },
    { species: "dog';DROP" },
    { category: "invalid" },
    { latitude: 91, longitude: 0 },
    { longitude: 10 },
    { radiusMeters: 10 },
  ]) {
    await assert.rejects(listCatalog(pool, filter), RangeError);
  }
});
test("la ficha rechaza identificadores inválidos antes de consultar", async () => {
  await assert.rejects(
    getCatalogListing(
      {
        query: () => {
          throw new Error("No debe consultar");
        },
      },
      "invalid",
    ),
    RangeError,
  );
});
test("listado y conteo usan parámetros y una misma transacción de lectura", async () => {
  const calls = [];
  const client = {
    query: async (sql, params) => {
      calls.push({ sql, params });
      return { rows: sql.includes("count(*)") ? [{ total: 3 }] : [] };
    },
    release: () => {
      calls.push({ released: true });
    },
  };
  const page = await listCatalog(
    { connect: async () => client },
    { species: "dog", page: 2, limit: 2 },
  );
  assert.equal(page.total, 3);
  assert.equal(page.page, 2);
  assert.match(calls[0].sql, /REPEATABLE READ READ ONLY/);
  assert.deepEqual(calls[1].params, [["adoption", "transit"], "dog"]);
  assert.deepEqual(calls[2].params, [["adoption", "transit"], "dog", 2, 2]);
  assert.equal(calls.at(-2).sql, "COMMIT");
  assert.equal(calls.at(-1).released, true);
});
