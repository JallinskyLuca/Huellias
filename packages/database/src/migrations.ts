import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Pool } from "pg";

export const migrationsDirectory = resolve(
  import.meta.dirname,
  "../migrations",
);
const lockKey = 1901202601;
export async function migrate(
  pool: Pool,
  directory = migrationsDirectory,
): Promise<number> {
  const files = (await readdir(directory))
    .filter((name) => /^\d{3}_[a-z_]+\.sql$/.test(name))
    .sort();
  if (!files.length) throw new Error("MIGRATIONS_EMPTY");
  const migrations = await Promise.all(
    files.map(async (name) => {
      const sql = await readFile(resolve(directory, name), "utf8");
      return {
        name,
        sql,
        checksum: createHash("sha256").update(sql).digest("hex"),
      };
    }),
  );
  const client = await pool.connect();
  let locked = false;
  try {
    await client.query("SELECT pg_advisory_lock($1)", [lockKey]);
    locked = true;
    await client.query("CREATE SCHEMA IF NOT EXISTS huellia_meta");
    await client.query(
      "CREATE TABLE IF NOT EXISTS huellia_meta.migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const applied = await client.query<{ name: string; checksum: string }>(
      "SELECT name,checksum FROM huellia_meta.migrations ORDER BY name",
    );
    for (const [i, row] of applied.rows.entries()) {
      if (migrations[i]?.name !== row.name)
        throw new Error("MIGRATION_HISTORY_MISMATCH");
      if (migrations[i].checksum !== row.checksum)
        throw new Error("MIGRATION_CHECKSUM_MISMATCH");
    }
    for (const migration of migrations.slice(applied.rowCount ?? 0)) {
      await client.query("BEGIN");
      try {
        await client.query(migration.sql);
        await client.query(
          "INSERT INTO huellia_meta.migrations(name,checksum) VALUES ($1,$2)",
          [migration.name, migration.checksum],
        );
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
    return migrations.length - (applied.rowCount ?? 0);
  } finally {
    try {
      if (locked)
        await client.query("SELECT pg_advisory_unlock($1)", [lockKey]);
    } finally {
      client.release();
    }
  }
}
