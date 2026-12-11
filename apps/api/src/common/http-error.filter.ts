import {
  ArgumentsHost,
  Catch,
  HttpException,
  type ExceptionFilter,
} from "@nestjs/common";
import type { Response } from "express";
import type { TrackedRequest } from "./request-context.js";

const errors: Record<number, [string, string]> = {
  400: ["BAD_REQUEST", "La solicitud no es válida."],
  401: ["UNAUTHORIZED", "Necesitás iniciar sesión."],
  403: ["FORBIDDEN", "No tenés permiso para esta acción."],
  404: ["NOT_FOUND", "El recurso no está disponible."],
  405: ["METHOD_NOT_ALLOWED", "El método no está permitido."],
  409: ["CONFLICT", "La solicitud entra en conflicto con el estado actual."],
  413: ["PAYLOAD_TOO_LARGE", "El contenido supera el tamaño permitido."],
  415: ["UNSUPPORTED_MEDIA_TYPE", "El formato enviado no está permitido."],
  429: ["TOO_MANY_REQUESTS", "Esperá antes de volver a intentar."],
  503: [
    "SERVICE_UNAVAILABLE",
    "El catálogo no está disponible. Volvé a intentar en unos momentos.",
  ],
};
@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const request = host.switchToHttp().getRequest<TrackedRequest>();
    const response = host.switchToHttp().getResponse<Response>();
    this.respond(exception, request, response);
  }

  respond(
    exception: unknown,
    request: TrackedRequest,
    response: Response,
  ): void {
    const parserType =
      typeof exception === "object" && exception !== null && "type" in exception
        ? exception.type
        : undefined;
    const raw =
      exception instanceof HttpException
        ? exception.getStatus()
        : parserType === "entity.parse.failed"
          ? 400
          : parserType === "entity.too.large"
            ? 413
            : 500;
    const status = raw >= 400 && raw <= 599 ? raw : 500;
    const [code, message] = errors[status] ?? [
      status >= 500 ? "INTERNAL_ERROR" : "REQUEST_FAILED",
      status >= 500
        ? "Ocurrió un error interno."
        : "No se pudo completar la solicitud.",
    ];
    const payload =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const isValidation =
      status === 400 &&
      typeof payload === "object" &&
      payload !== null &&
      "code" in payload &&
      payload.code === "VALIDATION_ERROR";
    const fields =
      isValidation && "fields" in payload && Array.isArray(payload.fields)
        ? payload.fields.filter(
            (item): item is string => typeof item === "string",
          )
        : [];
    response.status(status).json({
      statusCode: status,
      code: isValidation ? "VALIDATION_ERROR" : code,
      message: isValidation ? "Revisá los campos enviados." : message,
      requestId: request.requestId,
      timestamp: new Date().toISOString(),
      ...(isValidation ? { fields } : {}),
    });
  }
}
