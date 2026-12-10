import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { NotFoundException, type Type } from "@nestjs/common";
import { type NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { json, urlencoded } from "express";
import type { NextFunction, Response } from "express";
import helmet from "helmet";
import { AppModule } from "./app.module.js";
import { loadEnvironment, type ApiEnvironment } from "./config/environment.js";
import { EventLogger } from "./common/event-logger.js";
import {
  requestContext,
  type TrackedRequest,
} from "./common/request-context.js";
import { HttpErrorFilter } from "./common/http-error.filter.js";
import { ApiError } from "./common/api-error.js";
import { validationPipe } from "./common/validation.js";

export function configureApplication(
  app: NestExpressApplication,
  environment: ApiEnvironment,
): void {
  app.disable("x-powered-by");
  app.setGlobalPrefix("api/v1");
  app.use(requestContext(app.get(EventLogger)));
  app.use(helmet());
  app.use(json({ limit: "32kb" }));
  app.use(urlencoded({ limit: "32kb", extended: false }));
  app.enableCors({
    origin: environment.corsOrigins,
    credentials: false,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["x-request-id"],
  });
  app.useGlobalPipes(validationPipe());
  app.useGlobalFilters(new HttpErrorFilter());
  app.enableShutdownHooks();
  if (environment.docsEnabled) {
    const config = new DocumentBuilder()
      .setTitle("Huellia API")
      .setDescription(
        "Base HTTP de Huellia. La salud indica que el proceso responde.",
      )
      .setVersion("0.1.0")
      .build();
    const document = SwaggerModule.createDocument(app, config, {
      extraModels: [ApiError],
    });
    SwaggerModule.setup("api/docs", app, document, {
      jsonDocumentUrl: "api/openapi.json",
      yamlDocumentUrl: "api/openapi.yaml",
    });
  }
}

export async function createApplication(
  environment: ApiEnvironment = loadEnvironment(),
  testModule?: Type<unknown>,
): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(
    testModule ?? AppModule.register(environment),
    { logger: false, bodyParser: false, abortOnError: false },
  );
  configureApplication(app, environment);
  await app.init();
  // Nest's prefixed router handles API failures. Apply the same contract to
  // unmatched URLs and parser errors outside that prefix.
  app.use((_req: TrackedRequest, _res: Response, next: NextFunction) =>
    next(new NotFoundException()),
  );
  app.use(
    (
      error: unknown,
      req: TrackedRequest,
      res: Response,
      next: NextFunction,
    ) => {
      // Express identifies error middleware by its four-argument signature.
      void next;
      new HttpErrorFilter().respond(error, req, res);
    },
  );
  return app;
}
