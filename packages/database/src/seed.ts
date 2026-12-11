import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Pool } from "pg";
import type { DatabaseEnvironment } from "./config.js";

export async function seedDemo(
  pool: Pool,
  environment: DatabaseEnvironment,
): Promise<void> {
  if (environment === "production") throw new Error("DEMO_SEED_FORBIDDEN");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      await readFile(resolve(import.meta.dirname, "../seeds/demo.sql"), "utf8"),
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
