import { loadDatabaseConfig } from "./config.js";
import { createPool } from "./pool.js";
import { migrate } from "./migrations.js";
import { seedDemo } from "./seed.js";
import { checkDatabase } from "./check.js";

async function run(): Promise<void> {
  const command = process.argv[2];
  if (!["migrate", "seed", "check"].includes(command))
    throw new Error("DATABASE_COMMAND_INVALID");
  const config = loadDatabaseConfig();
  const pool = createPool(config, command === "check" ? "app" : "owner");
  try {
    if (command === "migrate")
      console.log(
        JSON.stringify({
          event: "database_migrated",
          applied: await migrate(pool),
        }),
      );
    if (command === "seed") {
      await seedDemo(pool, config.environment);
      console.log(JSON.stringify({ event: "database_demo_seeded" }));
    }
    if (command === "check") {
      await checkDatabase(pool);
      console.log(JSON.stringify({ event: "database_ready" }));
    }
  } finally {
    await pool.end();
  }
}
void run().catch(() => {
  console.error(
    JSON.stringify({
      event: "database_command_failed",
      message:
        "Revisá Docker, configuración, permisos e historial de migraciones.",
    }),
  );
  process.exitCode = 1;
});
