import assert from "node:assert/strict";
import test from "node:test";

import { abortableDelay } from "./abortable-delay.ts";

class CountingAbortSignal {
  aborted = false;
  reason: unknown = undefined;
  listener: (() => void) | null = null;
  additions = 0;
  removals = 0;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
  ): void {
    assert.equal(type, "abort");
    assert.equal(typeof listener, "function");
    this.additions += 1;
    this.listener = listener as () => void;
  }

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
  ): void {
    assert.equal(type, "abort");
    if (this.listener === listener) this.listener = null;
    this.removals += 1;
  }

  abort(reason: unknown): void {
    this.aborted = true;
    this.reason = reason;
    this.listener?.();
  }
}

test("abortable delay removes its listener after completion and abort", async () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    },
  });
  try {
    const counted = new CountingAbortSignal();
    await abortableDelay(0, counted as unknown as AbortSignal);
    assert.equal(counted.additions, 1);
    assert.equal(counted.removals, 1);
    assert.equal(counted.listener, null);

    const cancelled = new CountingAbortSignal();
    const reason = new Error("cancelled");
    const pending = abortableDelay(1_000, cancelled as unknown as AbortSignal);
    cancelled.abort(reason);
    await assert.rejects(pending, (error: unknown) => error === reason);
    assert.equal(cancelled.additions, 1);
    assert.equal(cancelled.removals, 1);
    assert.equal(cancelled.listener, null);
  } finally {
    if (previousWindow === undefined) delete (globalThis as { window?: unknown }).window;
    else Object.defineProperty(globalThis, "window", previousWindow);
  }
});
