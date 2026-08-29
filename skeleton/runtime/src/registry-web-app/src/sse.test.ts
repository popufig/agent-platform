import assert from "node:assert/strict";
import test from "node:test";

import { ContractError } from "./contracts.ts";
import { StrictSseParser } from "./sse.ts";

const ENCODER = new TextEncoder();

test("SSE parser handles chunked CRLF and ignores heartbeat comments", () => {
  const parser = new StrictSseParser();
  assert.deepEqual(parser.push(ENCODER.encode(": keepalive\r\nevent: ready\r")), []);
  assert.deepEqual(parser.push(ENCODER.encode("\ndata: {}\r\n\r\n")), [
    { event: "ready", data: "{}" },
  ]);
  assert.deepEqual(parser.finish(), []);
});

test("SSE parser refuses a stream ending inside an event", () => {
  const parser = new StrictSseParser();
  parser.push(ENCODER.encode("event: assistant_delta\ndata: {}"));
  assert.throws(() => parser.finish(), ContractError);
});

test("SSE parser bounds accumulated data lines before event dispatch", () => {
  const parser = new StrictSseParser();
  const dataLine = ENCODER.encode(`data: ${"x".repeat(4_096)}\n`);
  for (let index = 0; index < 127; index += 1) {
    assert.deepEqual(parser.push(dataLine), []);
  }
  assert.throws(() => parser.push(dataLine), ContractError);
});

test("SSE parser permits a bounded event to terminate in a later chunk", () => {
  const parser = new StrictSseParser();
  const maximumLine = `data: ${"x".repeat(512 * 1_024 - 6)}\n`;
  assert.deepEqual(parser.push(ENCODER.encode(maximumLine)), []);
  const events = parser.push(ENCODER.encode("\n"));
  assert.equal(events.length, 1);
  assert.equal(events[0]?.data.length, 512 * 1_024 - 6);
});
