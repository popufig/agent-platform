import assert from "node:assert/strict";
import test from "node:test";

import {
  REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES,
} from "../../registry-web-wire-limits.ts";
import { ApiError, readRegistryJsonResponse } from "./api-client.ts";

const TEXT_ENCODER = new TextEncoder();

function jsonResponse(bytes: Uint8Array, contentLength = String(bytes.byteLength)): Response {
  const body = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Response(body, {
    status: 200,
    headers: {
      "content-length": contentLength,
      "content-type": "application/json; charset=utf-8",
    },
  });
}

test("bounded JSON reader accepts a valid escaped payload above the old 2 MiB character cap", async () => {
  const raw = "\u0001".repeat(400_000);
  const bytes = TEXT_ENCODER.encode(JSON.stringify({ raw }));
  assert.ok(bytes.byteLength > 2 * 1_024 * 1_024);
  assert.ok(bytes.byteLength < REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES);
  const parsed = await readRegistryJsonResponse(jsonResponse(bytes)) as { raw: string };
  assert.equal(parsed.raw, raw);
});

test("bounded JSON reader rejects an oversized declared Content-Length before body allocation", async () => {
  await assert.rejects(
    readRegistryJsonResponse(jsonResponse(
      TEXT_ENCODER.encode("{}"),
      String(REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES + 1),
    )),
    (error: unknown) => error instanceof ApiError && error.code === "INVALID_RESPONSE",
  );
});

test("bounded JSON reader rejects a chunked body at the shared wire-byte boundary", async () => {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES));
      controller.enqueue(new Uint8Array([0x20]));
      controller.close();
    },
  });
  await assert.rejects(
    readRegistryJsonResponse(new Response(stream, {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8" },
    })),
    (error: unknown) => error instanceof ApiError && error.code === "INVALID_RESPONSE",
  );
});

test("bounded JSON reader requires canonical length and UTF-8", async () => {
  await assert.rejects(
    readRegistryJsonResponse(jsonResponse(TEXT_ENCODER.encode("{}"), "02")),
    (error: unknown) => error instanceof ApiError && error.code === "INVALID_RESPONSE",
  );
  await assert.rejects(
    readRegistryJsonResponse(jsonResponse(TEXT_ENCODER.encode("{}"), "1")),
    (error: unknown) => error instanceof ApiError && error.code === "INVALID_RESPONSE",
  );
  await assert.rejects(
    readRegistryJsonResponse(jsonResponse(new Uint8Array([0xff]))),
    (error: unknown) => error instanceof ApiError && error.code === "INVALID_RESPONSE",
  );
});

test("bounded JSON reader rejects a Content-Type prefix lookalike", async () => {
  const bytes = TEXT_ENCODER.encode("{}");
  await assert.rejects(
    readRegistryJsonResponse(new Response(bytes.buffer as ArrayBuffer, {
      status: 200,
      headers: {
        "content-length": String(bytes.byteLength),
        "content-type": "application/jsonp",
      },
    })),
    (error: unknown) => error instanceof ApiError && error.code === "INVALID_RESPONSE",
  );
});
