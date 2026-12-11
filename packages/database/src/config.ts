import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "dotenv";

export type DatabaseEnvironment = "development" | "test" | "production";
export interface DatabaseConfig {
  environment: DatabaseEnvironment;
  host: string;
  port: number;
  database: string;
  ownerPassword?: string;
  appPassword: string;
}
export function loadDatabaseConfig(
  override?: DatabaseEnvironment,
): DatabaseConfig {
  const environment = override ?? process.env.DATABASE_ENV ?? "development";
  if (!["development", "test", "production"].includes(environment))
    throw new Error("DATABASE_ENV inválido.");
  const path = resolve(
    import.meta.dirname,
    "../../../infrastructure/database",
    environment === "test" ? ".env.test" : ".env",
  );
  let file: Record<string, string> = {};
  if (environment !== "production") {
    try {
      file = parse(readFileSync(path));
    } catch {
      throw new Error("Falta la configuración local. Ejecutá db:up o test:db.");
    }
  }
  const values = environment === "test" ? file : { ...file, ...process.env };
  const port = Number(values.DB_PORT);
  if (
    !values.DB_HOST ||
    !values.DB_NAME ||
    !values.DB_APP_PASSWORD ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  )
    throw new Error("Configuración de base incompleta o inválida.");
  return {
    environment: environment as DatabaseEnvironment,
    host: values.DB_HOST,
    port,
    database: values.DB_NAME,
    ownerPassword: values.DB_OWNER_PASSWORD,
    appPassword: values.DB_APP_PASSWORD,
  };
}
