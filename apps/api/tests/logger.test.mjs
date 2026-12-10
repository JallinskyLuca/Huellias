import { test } from "node:test";
import assert from "node:assert/strict";
import { EventLogger } from "../.test-build/src/common/event-logger.js";
test("el serializador descarta propiedades adicionales aunque lleguen al logger", () => {
  const original = console.log;
  let output;
  console.log = (value) => {
    output = value;
  };
  try {
    new EventLogger().requestCompleted({
      event: "http_request",
      requestId: "example",
      method: "GET",
      route: "/api/v1/health",
      statusCode: 200,
      durationMs: 1,
      body: "private-body",
      authorization: "private-token",
    });
  } finally {
    console.log = original;
  }
  assert.ok(!output.includes("private"));
  assert.deepEqual(
    Object.keys(JSON.parse(output)).sort(),
    [
      "event",
      "requestId",
      "method",
      "route",
      "statusCode",
      "durationMs",
    ].sort(),
  );
});
