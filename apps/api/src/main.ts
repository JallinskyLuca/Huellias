import { createApplication } from "./application.js";
import { loadEnvironment } from "./config/environment.js";
import { EventLogger } from "./common/event-logger.js";

async function bootstrap(): Promise<void> {
  const environment = loadEnvironment();
  const app = await createApplication(environment);
  await app.listen(environment.port, environment.host);
  app.get(EventLogger).started(environment.host, environment.port);
}
void bootstrap().catch(() => {
  new EventLogger().startupFailed();
  process.exitCode = 1;
});
