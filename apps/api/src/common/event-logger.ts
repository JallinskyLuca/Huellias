import { Injectable } from "@nestjs/common";

export interface RequestEvent {
  event: "http_request";
  requestId: string;
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
}
@Injectable()
export class EventLogger {
  requestCompleted(event: RequestEvent): void {
    // Whitelist fields. Never serialize a request, headers, body or exception.
    console.log(
      JSON.stringify({
        event: event.event,
        requestId: event.requestId,
        method: event.method,
        route: event.route,
        statusCode: event.statusCode,
        durationMs: event.durationMs,
      }),
    );
  }
  started(host: string, port: number): void {
    console.log(JSON.stringify({ event: "api_started", host, port }));
  }
  startupFailed(): void {
    console.error(
      JSON.stringify({
        event: "api_startup_failed",
        message: "La API no pudo iniciar. Revisá la configuración y el puerto.",
      }),
    );
  }
}
