import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import type { Request, Response, NextFunction } from "express";
import type { EventLogger } from "./event-logger.js";

export type TrackedRequest = Request & { requestId?: string };

export function requestContext(logger: EventLogger) {
  return (req: TrackedRequest, res: Response, next: NextFunction): void => {
    const requestId = randomUUID();
    req.requestId = requestId;
    res.setHeader("x-request-id", requestId);
    const started = performance.now();
    const method = [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "HEAD",
      "OPTIONS",
    ].includes(req.method)
      ? req.method
      : "OTHER";
    // Route templates can contain no personal identifiers. Unknown paths are omitted.
    const record = () =>
      logger.requestCompleted({
        event: "http_request",
        requestId,
        method,
        route:
          typeof req.route?.path === "string" ? req.route.path : "unmatched",
        statusCode: res.statusCode,
        durationMs: Math.round(performance.now() - started),
      });
    res.once("finish", record);
    next();
  };
}
