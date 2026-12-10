import { resolve } from "node:path";
import { config as loadDotenv } from "dotenv";

export interface ApiEnvironment {
  nodeEnv: "development" | "test" | "production";
  host: string;
  port: number;
  docsEnabled: boolean;
  corsOrigins: string[];
}
export const API_CONFIG = Symbol("API_CONFIG");

export function parseEnvironment(values: NodeJS.ProcessEnv): ApiEnvironment {
  const nodeEnv = values.NODE_ENV ?? "development";
  if (!["development", "test", "production"].includes(nodeEnv)) {
    throw new Error("Configuración inválida en NODE_ENV.");
  }
  const port = values.PORT ?? "3001";
  if (!/^[0-9]+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error("Configuración inválida en PORT.");
  }
  const host = values.HOST ?? "127.0.0.1";
  if (!["127.0.0.1", "0.0.0.0", "::1", "::"].includes(host)) {
    throw new Error("Configuración inválida en HOST.");
  }
  const docs =
    values.API_DOCS_ENABLED ?? (nodeEnv === "production" ? "false" : "true");
  if (!["true", "false"].includes(docs)) {
    throw new Error("Configuración inválida en API_DOCS_ENABLED.");
  }
  const origins =
    values.CORS_ORIGINS ??
    (nodeEnv === "production"
      ? ""
      : "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173");
  const corsOrigins =
    origins === "" ? [] : origins.split(",").map((origin) => origin.trim());
  for (const origin of corsOrigins) {
    try {
      const url = new URL(origin);
      if (
        !["http:", "https:"].includes(url.protocol) ||
        url.origin !== origin ||
        url.username ||
        url.password
      )
        throw new Error();
    } catch {
      throw new Error("Configuración inválida en CORS_ORIGINS.");
    }
  }
  return {
    nodeEnv: nodeEnv as ApiEnvironment["nodeEnv"],
    host,
    port: Number(port),
    docsEnabled: docs === "true",
    corsOrigins: [...new Set(corsOrigins)],
  };
}

export function loadEnvironment(): ApiEnvironment {
  // dist/config/environment.js resolves the workspace file independently of cwd.
  const loaded = loadDotenv({
    path: resolve(import.meta.dirname, "../../.env"),
    quiet: true,
  });
  if (
    loaded.error &&
    (loaded.error as NodeJS.ErrnoException).code !== "ENOENT"
  ) {
    throw new Error("No se pudo leer la configuración del entorno.");
  }
  return parseEnvironment(process.env);
}
