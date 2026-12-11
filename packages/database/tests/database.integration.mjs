import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, dirname, basename } from "node:path";
import {
  loadDatabaseConfig,
  createPool,
  migrate,
  seedDemo,
  checkDatabase,
  findNearbyListings,
} from "../dist/index.js";
import { migrationsDirectory } from "../dist/migrations.js";
import { NEARBY_SQL } from "../dist/nearby.js";

async function removeTemporaryDirectory(directory) {
  const target = resolve(directory);
  if (
    dirname(target) !== resolve(tmpdir()) ||
    !basename(target).startsWith("huellia-")
  ) {
    throw new Error("La ruta temporal no pertenece a estas pruebas.");
  }
  await rm(target, { recursive: true, force: true });
}

describe("PostgreSQL y PostGIS reales en una base temporal nueva", () => {
  let owner, app;
  before(async () => {
    assert.equal(process.env.DATABASE_ENV, "test");
    const config = loadDatabaseConfig();
    assert.equal(
      config.database,
      "huellia_test",
      "Solo se prueba la base temporal de Huellia",
    );
    owner = createPool(config, "owner");
    app = createPool(config);
    const identity = await owner.query("SELECT current_database() AS name");
    assert.equal(identity.rows[0].name, "huellia_test");
  });
  after(async () => {
    await Promise.all([owner?.end(), app?.end()]);
  });
  test("arranque limpio con PostGIS y sin tablas de negocio previas", async () => {
    const result = await owner.query(
      "SELECT postgis_version() AS version, to_regclass('public.pet_listings') AS existing",
    );
    assert.match(result.rows[0].version, /^3\.7/);
    assert.equal(result.rows[0].existing, null);
  });
  test("migración inicial, segunda ejecución y concurrencia son repetibles", async () => {
    assert.equal(await migrate(owner), 1);
    assert.equal(await migrate(owner), 0);
    assert.deepEqual(
      await Promise.all([migrate(owner), migrate(owner)]),
      [0, 0],
    );
    const ledger = await owner.query(
      "SELECT name,checksum FROM huellia_meta.migrations",
    );
    assert.equal(ledger.rows.length, 1);
    assert.equal(ledger.rows[0].checksum.length, 64);
  });
  test("seed repetible con registros marcados demo y sin sobrescribir cambios", async () => {
    await seedDemo(owner, "test");
    await seedDemo(owner, "test");
    const counts = await owner.query(
      "SELECT count(*)::int AS n, bool_and(is_demo) AS demo FROM public.pet_listings",
    );
    assert.deepEqual(counts.rows[0], { n: 3, demo: true });
    assert.equal(
      (await owner.query("SELECT count(*)::int AS n FROM public.organizations"))
        .rows[0].n,
      2,
    );
    await owner.query(
      "UPDATE public.pet_listings SET name='Luna editada' WHERE name='Luna'",
    );
    await seedDemo(owner, "test");
    assert.equal(
      (
        await owner.query(
          "SELECT count(*)::int AS n FROM public.pet_listings WHERE name='Luna editada'",
        )
      ).rows[0].n,
      1,
    );
    await owner.query(
      "UPDATE public.pet_listings SET name='Luna' WHERE name='Luna editada'",
    );
    await checkDatabase(app);
  });
  test("consulta de cercanía usa metros, ordena resultados y respeta el radio", async () => {
    const search = {
      latitude: -34.588,
      longitude: -58.425,
      radiusMeters: 1000,
    };
    const near = await findNearbyListings(app, search);
    assert.deepEqual(
      near.map((row) => row.name),
      ["Milo", "Luna"],
    );
    assert.ok(near[0].distance_meters > 200 && near[0].distance_meters < 400);
    assert.ok(near[1].distance_meters > 400 && near[1].distance_meters < 600);
    const wider = await findNearbyListings(app, {
      ...search,
      radiusMeters: 5000,
    });
    assert.equal(wider.length, 3);
    assert.equal(wider[2].name, "Rocky");
    assert.ok(wider[2].distance_meters > 2000);
    assert.equal(
      (await findNearbyListings(app, { ...search, limit: 1 })).length,
      1,
    );
    assert.ok(wider.every((row) => row.is_demo));
  });
  test("publicaciones pausadas dejan de aparecer en consultas activas", async () => {
    await owner.query(
      "UPDATE public.pet_listings SET status='paused' WHERE name='Milo'",
    );
    const rows = await findNearbyListings(app, {
      latitude: -34.588,
      longitude: -58.425,
      radiusMeters: 1000,
    });
    assert.deepEqual(
      rows.map((row) => row.name),
      ["Luna"],
    );
    await owner.query(
      "UPDATE public.pet_listings SET status='active' WHERE name='Milo'",
    );
  });
  test("las restricciones y claves foráneas rechazan datos inconsistentes", async () => {
    await assert.rejects(
      owner.query(
        "UPDATE public.pet_listings SET species='invalid' WHERE name='Luna'",
      ),
      { code: "23514" },
    );
    await assert.rejects(
      owner.query(
        "UPDATE public.pet_listings SET age_months=-1 WHERE name='Luna'",
      ),
      { code: "23514" },
    );
    await assert.rejects(
      owner.query(
        "UPDATE public.pet_listings SET organization_id='90000000-0000-4000-8000-000000000000' WHERE name='Luna'",
      ),
      { code: "23503" },
    );
  });
  test("la cuenta de aplicación lee catálogo pero no escribe ni migra", async () => {
    const identity = await app.query(
      "SELECT rolsuper,rolcreatedb,rolcreaterole FROM pg_roles WHERE rolname=current_user",
    );
    assert.deepEqual(identity.rows[0], {
      rolsuper: false,
      rolcreatedb: false,
      rolcreaterole: false,
    });
    assert.equal(
      (await app.query("SELECT count(*)::int AS n FROM public.pet_listings"))
        .rows[0].n,
      3,
    );
    await assert.rejects(
      app.query("DELETE FROM public.pet_listings WHERE false"),
      { code: "42501" },
    );
    await assert.rejects(
      app.query("CREATE TABLE public.forbidden_table(id integer)"),
      { code: "42501" },
    );
    await assert.rejects(app.query("SELECT * FROM huellia_meta.migrations"), {
      code: "42501",
    });
  });
  test("SRID e índice GiST están disponibles para ST_DWithin", async () => {
    assert.equal(
      (
        await app.query(
          "SELECT DISTINCT ST_SRID(public_location::geometry) AS srid FROM public.pet_listings",
        )
      ).rows[0].srid,
      4326,
    );
    const client = await owner.connect();
    try {
      await client.query("BEGIN");
      // A three-row demo may legitimately use a cheaper plan. Add distant,
      // synthetic rows in this transaction to verify spatial selectivity.
      await client.query(`
        INSERT INTO public.pet_listings
        (organization_id,name,species,age_months,size,sex,listing_type,description,public_zone,public_location,is_demo)
        SELECT organization_id,'Spatial fixture',species,age_months,size,sex,listing_type,
        description,public_zone,
        ST_SetSRID(ST_MakePoint(-60 + n * 0.00001,-35),4326)::geography,true
        FROM public.pet_listings CROSS JOIN generate_series(1,5000) n
        WHERE name='Luna'
      `);
      await client.query("ANALYZE public.pet_listings");
      const plan = await client.query(
        "EXPLAIN (FORMAT JSON) " + NEARBY_SQL,
        [-58.425, -34.588, 1000, 20],
      );
      assert.ok(
        JSON.stringify(plan.rows).includes("pet_listings_active_location_idx"),
      );
    } finally {
      await client.query("ROLLBACK");
      client.release();
    }
  });
  test("rechaza cambios de checksum o eliminación de una migración aplicada", async () => {
    const dir = await mkdtemp(resolve(tmpdir(), "huellia-migrations-"));
    try {
      const original = await readFile(
        resolve(migrationsDirectory, "001_catalog.sql"),
        "utf8",
      );
      await writeFile(
        resolve(dir, "001_catalog.sql"),
        original + "\n-- changed",
      );
      await assert.rejects(migrate(owner, dir), {
        message: "MIGRATION_CHECKSUM_MISMATCH",
      });
      await rm(resolve(dir, "001_catalog.sql"));
      await writeFile(resolve(dir, "002_catalog.sql"), original);
      await assert.rejects(migrate(owner, dir), {
        message: "MIGRATION_HISTORY_MISMATCH",
      });
    } finally {
      await removeTemporaryDirectory(dir);
    }
  });
  test("un fallo revierte toda la migración y no la registra como aplicada", async () => {
    const dir = await mkdtemp(resolve(tmpdir(), "huellia-rollback-"));
    try {
      await writeFile(
        resolve(dir, "001_catalog.sql"),
        await readFile(resolve(migrationsDirectory, "001_catalog.sql")),
      );
      await writeFile(
        resolve(dir, "002_failure.sql"),
        "CREATE TABLE public.rollback_probe(id integer); SELECT 1/0;",
      );
      await assert.rejects(migrate(owner, dir), { code: "22012" });
      assert.equal(
        (
          await owner.query(
            "SELECT to_regclass('public.rollback_probe') AS probe",
          )
        ).rows[0].probe,
        null,
      );
      assert.equal(
        (
          await owner.query(
            "SELECT count(*)::int AS n FROM huellia_meta.migrations",
          )
        ).rows[0].n,
        1,
      );
      assert.equal(await migrate(owner), 0);
    } finally {
      await removeTemporaryDirectory(dir);
    }
  });
});
