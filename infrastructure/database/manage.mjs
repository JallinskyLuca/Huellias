import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(import.meta.dirname, "../..");
const dir = import.meta.dirname;
const action = process.argv[2];
if (!["up", "down", "test", "catalog-test"].includes(action))
  throw new Error("Comando de base inválido.");
const testing = action === "test" || action === "catalog-test";
const file = resolve(dir, testing ? ".env.test" : ".env");
if (!existsSync(file)) {
  const content = [
    "DB_HOST=127.0.0.1",
    "DB_PORT=" + (testing ? "55433" : "56432"),
    "DB_NAME=" + (testing ? "huellia_test" : "huellia"),
    "DB_OWNER_PASSWORD=" + randomBytes(24).toString("hex"),
    "DB_APP_PASSWORD=" + randomBytes(24).toString("hex"),
    "",
  ].join("\n");
  writeFileSync(file, content, { flag: "wx", mode: 0o600 });
}
const compose = [
  "compose",
  "--project-name",
  testing ? "huellia-db-test" : "huellia-db",
  "--env-file",
  file,
  "-f",
  resolve(dir, testing ? "compose.test.yml" : "compose.yml"),
];
function run(command, args, extra = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    ...extra,
  });
  if (result.error) {
    console.error("No se pudo ejecutar la herramienta requerida.");
    return 1;
  }
  return result.status ?? 1;
}
if (action === "down") process.exitCode = run("docker", [...compose, "down"]);
else if (!testing)
  process.exitCode = run("docker", [
    ...compose,
    "up",
    "-d",
    "--wait",
    "--wait-timeout",
    "90",
  ]);
else {
  let status = 1;
  let started = false;
  try {
    // Fail instead of reusing an existing test service that may contain old state.
    const existing = spawnSync("docker", [...compose, "ps", "-aq"], {
      cwd: root,
      encoding: "utf8",
    });
    if (existing.status !== 0) throw new Error("No se pudo consultar Docker.");
    if (existing.stdout.trim())
      throw new Error(
        "Ya existe el servicio de pruebas. Cerralo antes de volver a ejecutar test:db.",
      );
    started = true;
    status = run("docker", [
      ...compose,
      "up",
      "-d",
      "--wait",
      "--wait-timeout",
      "90",
    ]);
    if (status === 0)
      status = run(
        process.execPath,
        [
          ...(action === "catalog-test"
            ? ["infrastructure/database/catalog-test.mjs"]
            : [
                "--test",
                "--test-concurrency=1",
                "packages/database/tests/database.integration.mjs",
              ]),
        ],
        { env: { ...process.env, DATABASE_ENV: "test" } },
      );
  } catch (error) {
    console.error(
      error instanceof Error
        ? error.message
        : "No se pudo iniciar la base de pruebas.",
    );
  } finally {
    // This project has no persistent volume and is never the development project.
    // Do not remove a pre-existing service if the guard above rejected it.
    if (started) {
      const cleanup = run("docker", [...compose, "down"]);
      if (status === 0 && cleanup !== 0) status = cleanup;
    }
  }
  process.exitCode = status;
}
