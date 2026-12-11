import { Module, type DynamicModule } from "@nestjs/common";
import { API_CONFIG, type ApiEnvironment } from "./config/environment.js";
import { EventLogger } from "./common/event-logger.js";
import { HealthModule } from "./health/health.module.js";
import { CatalogModule } from "./catalog/catalog.module.js";

@Module({})
export class AppModule {
  static register(environment: ApiEnvironment): DynamicModule {
    return {
      module: AppModule,
      imports: [HealthModule, CatalogModule.register(environment)],
      providers: [{ provide: API_CONFIG, useValue: environment }, EventLogger],
      exports: [API_CONFIG, EventLogger],
    };
  }
}
