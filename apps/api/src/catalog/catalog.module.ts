import { Module, type DynamicModule } from "@nestjs/common";
import type { ApiEnvironment } from "../config/environment.js";
import { createPool, loadDatabaseConfig } from "@huellia/database";
import { CatalogController } from "./catalog.controller.js";
import { CatalogService, CATALOG_POOL } from "./catalog.service.js";
@Module({})
export class CatalogModule {
  static register(environment: ApiEnvironment): DynamicModule {
    return {
      module: CatalogModule,
      controllers: [CatalogController],
      providers: [
        CatalogService,
        {
          provide: CATALOG_POOL,
          useFactory: () => {
            if (
              environment.nodeEnv === "test" &&
              process.env.DATABASE_ENV !== "test"
            )
              return null;
            try {
              return createPool(
                loadDatabaseConfig(
                  environment.nodeEnv === "production"
                    ? "production"
                    : undefined,
                ),
              );
            } catch {
              return null;
            }
          },
        },
      ],
    };
  }
}
