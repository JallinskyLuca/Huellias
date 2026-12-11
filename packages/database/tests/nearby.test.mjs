import { test } from "node:test";
import assert from "node:assert/strict";
import { findNearbyListings, NEARBY_SQL } from "../dist/nearby.js";
import { seedDemo } from "../dist/seed.js";

test("consulta parametrizada con longitud primero y unidades en metros", async () => {
  let captured;
  const pool = {
    query: async (...args) => {
      captured = args;
      return { rows: [] };
    },
  };
  await findNearbyListings(pool, {
    latitude: -34.588,
    longitude: -58.425,
    radiusMeters: 1000,
  });
  assert.equal(captured[0], NEARBY_SQL);
  assert.deepEqual(captured[1], [-58.425, -34.588, 1000, 20]);
  assert.match(NEARBY_SQL, /ST_DWithin/);
});
test("rechaza coordenadas, radios y límites inválidos antes de consultar", async () => {
  const base = { latitude: -34.588, longitude: -58.425, radiusMeters: 1000 };
  const pool = {
    query: () => {
      throw new Error("No debe consultar");
    },
  };
  for (const invalid of [
    { latitude: NaN },
    { latitude: 91 },
    { longitude: -181 },
    { longitude: "0);DROP TABLE pet_listings" },
    { radiusMeters: 0 },
    { radiusMeters: 50001 },
    { limit: 101 },
    { limit: 1.5 },
  ]) {
    await assert.rejects(findNearbyListings(pool, { ...base, ...invalid }), {
      message: "NEARBY_SEARCH_INVALID",
    });
  }
});
test("los datos demo se rechazan en producción antes de abrir una conexión", async () => {
  const pool = {
    connect: () => {
      throw new Error("No debe conectar");
    },
  };
  await assert.rejects(seedDemo(pool, "production"), {
    message: "DEMO_SEED_FORBIDDEN",
  });
});
