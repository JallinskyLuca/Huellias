import { Pool } from "pg";
import type { DatabaseConfig } from "./config.js";

export function createPool(
  config: DatabaseConfig,
  role: "owner" | "app" = "app",
): Pool {
  if (role === "owner" && !config.ownerPassword) {
    throw new Error("DATABASE_OWNER_CONFIG_MISSING");
  }
  const pool = new Pool({
    host: config.host,
    port: config.port,
    database: config.database,
    user: role === "owner" ? "huellia_owner" : "huellia_app",
    password: role === "owner" ? config.ownerPassword : config.appPassword,
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 3000,
    statement_timeout: 10000,
    query_timeout: 12000,
    application_name: "huellia-" + role,
  });
  pool.on("error", () =>
    console.error(JSON.stringify({ event: "database_connection_error" })),
  );
  return pool;
}
