import assert from "node:assert/strict";
import {
  chmodSync,
  closeSync,
  constants,
  mkdtempSync,
  openSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import type {
  RegistryAuthenticatedRequestContextV12,
} from "./registry-admin-policy-v12.ts";
import {
  initializeRegistryModelOnlyMessagePreviewV12,
  openRegistryModelOnlyMessagePreviewV12,
  RegistryModelOnlyMessagePreviewV12Error,
  type RegistryAcceptedModelOnlyTurnV12,
  type RegistryModelOnlyMessageAuthorizationInputV12,
  type RegistryModelOnlyMessagePreviewKernelV12,
  type RegistryModelOnlyMessageScopeV12,
  type RegistryModelOnlyModelResultV12,
} from "./registry-model-only-message-preview-v12.ts";

const id = (prefix: string, fill: string): string => prefix + fill.repeat(22);

const REQUEST = Object.freeze({
  orgId: "org-preview",
  applicationId: "app-preview",
  installationId: id("ins_", "I"),
  authSessionId: id("was_", "W"),
  actorId: id("act_", "A"),
  providerIssuer: "https://issuer.example",
  expiresAtMs: 1_000_000n,
}) satisfies RegistryAuthenticatedRequestContextV12;

const SCOPE = Object.freeze({
  orgId: REQUEST.orgId,
  applicationId: REQUEST.applicationId,
  installationId: REQUEST.installationId,
  conversationId: id("cnv_", "C"),
  agentId: id("agt_", "G"),
  sessionId: id("ses_", "S"),
}) satisfies RegistryModelOnlyMessageScopeV12;

interface Harness {
  readonly directory: string;
  readonly databasePath: string;
  readonly handleRoot: Uint8Array;
  readonly acceptedRequests: WeakSet<object>;
  readonly authorizations: RegistryModelOnlyMessageAuthorizationInputV12[];
  readonly invocations: unknown[];
  readonly kernel: RegistryModelOnlyMessagePreviewKernelV12;
  now: number;
}

function expectCode(code: string): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    assert(error instanceof RegistryModelOnlyMessagePreviewV12Error);
    assert.equal(error.code, code);
    return true;
  };
}

function createHarness(options: Readonly<{
  cap?: number;
  model?: (input: unknown) => Promise<RegistryModelOnlyModelResultV12>;
}> = {}): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-message-preview-v12-"));
  chmodSync(directory, 0o700);
  const databasePath = join(directory, "message-sidecar.sqlite");
  closeSync(openSync(databasePath, constants.O_CREAT | constants.O_EXCL | constants.O_RDWR, 0o600));
  const cap = options.cap ?? 2;
  initializeRegistryModelOnlyMessagePreviewV12({ databasePath, globalActiveTurnCap: cap });
  const acceptedRequests = new WeakSet<object>();
  acceptedRequests.add(REQUEST);
  const authorizations: RegistryModelOnlyMessageAuthorizationInputV12[] = [];
  const invocations: unknown[] = [];
  let entropyCounter = 0;
  const harness = {
    directory,
    databasePath,
    handleRoot: new Uint8Array(32).fill(0x5a),
    acceptedRequests,
    authorizations,
    invocations,
    now: 10_000,
  } as Omit<Harness, "kernel"> & { kernel?: RegistryModelOnlyMessagePreviewKernelV12 };
  const kernel = openRegistryModelOnlyMessagePreviewV12({
    databasePath,
    expectedGlobalActiveTurnCap: cap,
    handleRoot: harness.handleRoot,
    requestAcceptor: Object.freeze({
      accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
        if ((typeof value !== "object" && typeof value !== "function") || value === null || !acceptedRequests.has(value)) {
          throw new Error("foreign request");
        }
        return value as RegistryAuthenticatedRequestContextV12;
      },
    }),
    authorizationPort: Object.freeze({
      authorize(input: RegistryModelOnlyMessageAuthorizationInputV12): void {
        authorizations.push(input);
      },
    }),
    modelPort: Object.freeze({
      async invoke(input: unknown): Promise<RegistryModelOnlyModelResultV12> {
        invocations.push(input);
        return options.model === undefined
          ? Object.freeze({ assistantText: "assistant answer" })
          : options.model(input);
      },
    }),
    clock: (): number => harness.now,
    entropy: (): Uint8Array => {
      entropyCounter += 1;
      const bytes = new Uint8Array(16);
      new DataView(bytes.buffer).setUint32(12, entropyCounter, false);
      return bytes;
    },
  });
  harness.kernel = kernel;
  return harness as Harness;
}

function dispose(harness: Harness): void {
  try { harness.kernel.close(); } finally { rmSync(harness.directory, { recursive: true, force: true }); }
}

function prepare(
  harness: Harness,
  scope: RegistryModelOnlyMessageScopeV12 = SCOPE,
  text = "hello model",
) {
  return harness.kernel.prepareMessage(REQUEST, { ...scope, text });
}

test("prepare retains exact bytes; handle-only delivery admits a durable user and commits stable transcript", async () => {
  const harness = createHarness();
  try {
    const prepared = prepare(harness);
    assert.match(prepared.operationHandle, /^pmh1_[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}$/);
    for (const privateValue of [
      prepared.sourceEventId,
      REQUEST.orgId,
      REQUEST.applicationId,
      REQUEST.installationId,
      REQUEST.authSessionId,
      REQUEST.actorId,
      REQUEST.providerIssuer,
      SCOPE.conversationId,
      SCOPE.agentId,
      SCOPE.sessionId,
    ]) {
      assert.equal(prepared.operationHandle.includes(privateValue), false);
    }
    assert.deepEqual(harness.authorizations.map((entry) => entry.phase), ["PREPARE"]);
    const copy = prepared.copyCanonicalRequestBytes();
    copy.fill(0);
    assert.notDeepEqual(prepared.copyCanonicalRequestBytes(), copy);

    const accepted = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(accepted.kind, "ACCEPTED");
    assert.deepEqual(harness.authorizations.map((entry) => entry.phase), ["PREPARE", "DELIVER"]);
    const admitted = harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE);
    assert.equal(admitted.length, 1);
    assert.deepEqual(
      { role: admitted[0]!.role, text: admitted[0]!.text, turnId: admitted[0]!.turnId },
      { role: "user", text: "hello model", turnId: accepted.turnId },
    );
    assert.match(admitted[0]!.messageId, /^pmm_[A-Za-z0-9_-]{22}$/);
    assert.equal(admitted[0]!.createdAtMs, String(harness.now));
    assert.equal(accepted.invocation.mode, "MODEL_ONLY");
    assert.deepEqual(accepted.invocation.tools, []);
    assert.deepEqual(accepted.invocation.skills, []);
    assert.equal(accepted.invocation.workspace, null);
    assert.deepEqual(accepted.invocation.messages, admitted);
    assert.deepEqual({ ...harness.kernel.readTurnStateForRuntime(SCOPE, accepted.turnId) }, {
      turnId: accepted.turnId,
      status: "RUNNING",
      failureCode: null,
    });

    const runningReplay = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.deepEqual(
      { kind: runningReplay.kind, status: runningReplay.kind === "REPLAYED" ? runningReplay.status : null },
      { kind: "REPLAYED", status: "RUNNING" },
    );

    harness.now += 25;
    const committed = await harness.kernel.runAcceptedTurn(accepted.turn);
    assert.equal(committed.status, "COMMITTED");
    const transcript = harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE);
    assert.equal(transcript.length, 2);
    assert.equal(transcript[0]!.messageId, admitted[0]!.messageId);
    assert.deepEqual(transcript.map(({ role, text }) => ({ role, text })), [
      { role: "user", text: "hello model" },
      { role: "assistant", text: "assistant answer" },
    ]);
    assert.match(transcript[1]!.messageId, /^pmm_[A-Za-z0-9_-]{22}$/);
    assert.notEqual(transcript[1]!.messageId, transcript[0]!.messageId);
    assert.equal(transcript[1]!.createdAtMs, String(harness.now));
    assert.deepEqual({ ...harness.kernel.readTurnStateForRuntime(SCOPE, accepted.turnId) }, {
      turnId: accepted.turnId,
      status: "COMMITTED",
      failureCode: null,
    });
    const committedReplay = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(committedReplay.kind, "REPLAYED");
    if (committedReplay.kind === "REPLAYED") {
      assert.equal(committedReplay.status, "COMMITTED");
      assert.equal(committedReplay.assistantText, "assistant answer");
    }
    assert.equal(harness.invocations.length, 1);
  } finally {
    dispose(harness);
  }
});

test("delivery fails closed for foreign provenance, tampering, identity mismatch, expiry, and revoked authorization", () => {
  const harness = createHarness();
  try {
    const prepared = prepare(harness);
    const phasesBefore = harness.authorizations.length;
    const foreign = Object.freeze({ ...REQUEST });
    assert.throws(
      () => harness.kernel.acceptDelivery(foreign, prepared.operationHandle),
      expectCode("UNAUTHENTICATED"),
    );
    assert.equal(harness.authorizations.length, phasesBefore);

    const replacement = prepared.operationHandle.endsWith("A") ? "B" : "A";
    assert.throws(
      () => harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle.slice(0, -1) + replacement),
      expectCode("INVALID_HANDLE"),
    );

    const otherActor = Object.freeze({ ...REQUEST, actorId: id("act_", "B") });
    harness.acceptedRequests.add(otherActor);
    assert.throws(
      () => harness.kernel.acceptDelivery(otherActor, prepared.operationHandle),
      expectCode("HANDLE_MISMATCH"),
    );

    harness.now = Number(prepared.expiresAtMs);
    assert.throws(
      () => harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle),
      expectCode("HANDLE_EXPIRED"),
    );
    assert.equal(harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE).length, 0);

    harness.now = 20_000;
    const revokePrepared = prepare(harness, SCOPE, "revoked");
    const authorizationCount = harness.authorizations.length;
    Object.defineProperty(harness.authorizations, "push", {
      configurable: true,
      value(input: RegistryModelOnlyMessageAuthorizationInputV12): never {
        if (input.phase === "DELIVER") throw new Error("revoked");
        throw new Error("unexpected authorization");
      },
    });
    assert.throws(
      () => harness.kernel.acceptDelivery(REQUEST, revokePrepared.operationHandle),
      expectCode("FORBIDDEN"),
    );
    assert.equal(harness.authorizations.length, authorizationCount);
    assert.equal(harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE).length, 0);
  } finally {
    dispose(harness);
  }
});

test("one active Turn per Session and composition cap reject before any second durable admission", async () => {
  const harness = createHarness({ cap: 1 });
  try {
    const first = prepare(harness, SCOPE, "first");
    const accepted = harness.kernel.acceptDelivery(REQUEST, first.operationHandle);
    assert.equal(accepted.kind, "ACCEPTED");

    const sameSession = prepare(harness, SCOPE, "second");
    assert.throws(
      () => harness.kernel.acceptDelivery(REQUEST, sameSession.operationHandle),
      expectCode("SESSION_BUSY"),
    );
    const otherScope = Object.freeze({ ...SCOPE, sessionId: id("ses_", "T") });
    const otherSession = prepare(harness, otherScope, "other session");
    assert.throws(
      () => harness.kernel.acceptDelivery(REQUEST, otherSession.operationHandle),
      expectCode("GLOBAL_CAPACITY_EXHAUSTED"),
    );
    assert.equal(harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE).length, 1);
    assert.equal(harness.kernel.readAuthoritativeTranscriptForRuntime(otherScope).length, 0);

    if (accepted.kind !== "ACCEPTED") assert.fail("expected accepted Turn");
    await harness.kernel.runAcceptedTurn(accepted.turn);
    const secondAccepted = harness.kernel.acceptDelivery(REQUEST, sameSession.operationHandle);
    assert.equal(secondAccepted.kind, "ACCEPTED");
    if (secondAccepted.kind === "ACCEPTED") await harness.kernel.runAcceptedTurn(secondAccepted.turn);
  } finally {
    dispose(harness);
  }
});

test("operator abort is authorized, idempotent, fences late model output, and preserves accepted user", async () => {
  let release!: (value: RegistryModelOnlyModelResultV12) => void;
  const pending = new Promise<RegistryModelOnlyModelResultV12>((resolve) => { release = resolve; });
  const harness = createHarness({ model: async () => pending });
  try {
    const prepared = prepare(harness, SCOPE, "cancel this");
    const delivered = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(delivered.kind, "ACCEPTED");
    if (delivered.kind !== "ACCEPTED") assert.fail("expected accepted Turn");
    const running = harness.kernel.runAcceptedTurn(delivered.turn);
    await Promise.resolve();

    const aborted = harness.kernel.abortTurn(REQUEST, SCOPE, delivered.turnId);
    assert.deepEqual(
      { status: aborted.status, failureCode: aborted.failureCode },
      { status: "ABORTED", failureCode: "OPERATOR_ABORT" },
    );
    const repeated = harness.kernel.abortTurn(REQUEST, SCOPE, delivered.turnId);
    assert.deepEqual(repeated, aborted);
    assert.deepEqual(harness.authorizations.slice(-2).map((entry) => entry.phase), ["ABORT", "ABORT"]);

    release(Object.freeze({ assistantText: "must never publish" }));
    await assert.rejects(running, expectCode("TURN_ABORTED"));
    const transcript = harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE);
    assert.deepEqual(transcript.map(({ role, text }) => ({ role, text })), [
      { role: "user", text: "cancel this" },
    ]);
    const replay = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(replay.kind, "REPLAYED");
    if (replay.kind === "REPLAYED") {
      assert.equal(replay.status, "ABORTED");
      assert.equal(replay.failureCode, "OPERATOR_ABORT");
    }
  } finally {
    dispose(harness);
  }
});

test("message bounds are UTF-8 byte exact and model failure leaves admitted user durable", async () => {
  const harness = createHarness({ model: async () => { throw new Error("provider down"); } });
  try {
    assert.throws(() => prepare(harness, SCOPE, "x".repeat(8_193)), expectCode("INVALID_INPUT"));
    assert.throws(() => prepare(harness, SCOPE, "\ud800"), expectCode("INVALID_INPUT"));
    assert.throws(() => prepare(harness, SCOPE, "contains\0nul"), expectCode("INVALID_INPUT"));
    const boundary = prepare(harness, SCOPE, "é".repeat(4_096));
    const accepted = harness.kernel.acceptDelivery(REQUEST, boundary.operationHandle);
    assert.equal(accepted.kind, "ACCEPTED");
    if (accepted.kind !== "ACCEPTED") assert.fail("expected accepted Turn");
    await assert.rejects(harness.kernel.runAcceptedTurn(accepted.turn), expectCode("MODEL_FAILED"));
    const transcript = harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE);
    assert.equal(transcript.length, 1);
    assert.equal(new TextEncoder().encode(transcript[0]!.text).byteLength, 8_192);
    const replay = harness.kernel.acceptDelivery(REQUEST, boundary.operationHandle);
    assert.equal(replay.kind, "REPLAYED");
    if (replay.kind === "REPLAYED") assert.equal(replay.status, "ABORTED");
  } finally {
    dispose(harness);
  }
});

test("oversized assistant output durably fails without publishing provisional text", async () => {
  const harness = createHarness({
    model: async () => Object.freeze({ assistantText: "x".repeat(262_145) }),
  });
  try {
    const prepared = prepare(harness, SCOPE, "oversized result");
    const accepted = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(accepted.kind, "ACCEPTED");
    if (accepted.kind !== "ACCEPTED") assert.fail("expected accepted Turn");
    await assert.rejects(harness.kernel.runAcceptedTurn(accepted.turn), expectCode("MODEL_FAILED"));
    assert.deepEqual(
      harness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE).map(({ role, text }) => ({ role, text })),
      [{ role: "user", text: "oversized result" }],
    );
    const replay = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(replay.kind, "REPLAYED");
    if (replay.kind === "REPLAYED") {
      assert.equal(replay.status, "ABORTED");
      assert.equal(replay.failureCode, "MODEL_FAILED");
    }
  } finally {
    dispose(harness);
  }
});

test("prepared-intent and per-Session Transcript budgets reject before durable admission", async () => {
  const assistantText = "a".repeat(262_144);
  const harness = createHarness({
    model: async () => Object.freeze({ assistantText }),
  });
  try {
    const prepared = Array.from({ length: 64 }, (_, index) =>
      prepare(harness, Object.freeze({ ...SCOPE, sessionId: id("ses_", String.fromCharCode(65 + index % 26)) }), `intent-${index}`)
    );
    assert.equal(prepared.length, 64);
    assert.throws(
      () => prepare(harness, Object.freeze({ ...SCOPE, sessionId: id("ses_", "Z") }), "capacity"),
      expectCode("GLOBAL_CAPACITY_EXHAUSTED"),
    );
    harness.now += 60_001;
    const recovered = prepare(harness, SCOPE, "recovered");
    assert.match(recovered.operationHandle, /^pmh1_/);
  } finally {
    dispose(harness);
  }

  const transcriptHarness = createHarness({
    model: async () => Object.freeze({ assistantText }),
  });
  try {
    for (let index = 0; index < 3; index += 1) {
      const prepared = prepare(transcriptHarness, SCOPE, "u");
      const accepted = transcriptHarness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
      assert.equal(accepted.kind, "ACCEPTED");
      if (accepted.kind === "ACCEPTED") {
        await transcriptHarness.kernel.runAcceptedTurn(accepted.turn);
      }
    }
    const overBudget = prepare(transcriptHarness, SCOPE, "u");
    assert.throws(
      () => transcriptHarness.kernel.acceptDelivery(REQUEST, overBudget.operationHandle),
      expectCode("GLOBAL_CAPACITY_EXHAUSTED"),
    );
    assert.equal(transcriptHarness.kernel.readAuthoritativeTranscriptForRuntime(SCOPE).length, 6);
  } finally {
    dispose(transcriptHarness);
  }
});

test("close durably aborts owned RUNNING Turns and reopen retains transcript and idempotency", () => {
  const harness = createHarness();
  let reopened: RegistryModelOnlyMessagePreviewKernelV12 | null = null;
  try {
    const prepared = prepare(harness, SCOPE, "shutdown message");
    const accepted = harness.kernel.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(accepted.kind, "ACCEPTED");
    harness.kernel.close();

    reopened = openRegistryModelOnlyMessagePreviewV12({
      databasePath: harness.databasePath,
      expectedGlobalActiveTurnCap: 2,
      handleRoot: new Uint8Array(harness.handleRoot),
      requestAcceptor: Object.freeze({ accept: (value: unknown) => value as RegistryAuthenticatedRequestContextV12 }),
      authorizationPort: Object.freeze({ authorize: (_input: RegistryModelOnlyMessageAuthorizationInputV12): void => {} }),
      modelPort: Object.freeze({ invoke: async (): Promise<RegistryModelOnlyModelResultV12> => ({ assistantText: "unused" }) }),
      clock: (): number => harness.now,
    });
    const replay = reopened.acceptDelivery(REQUEST, prepared.operationHandle);
    assert.equal(replay.kind, "REPLAYED");
    if (replay.kind === "REPLAYED") {
      assert.equal(replay.status, "ABORTED");
      assert.equal(replay.failureCode, "RUNTIME_SHUTDOWN");
    }
    assert.deepEqual(reopened.readAuthoritativeTranscriptForRuntime(SCOPE).map(({ role, text }) => ({ role, text })), [
      { role: "user", text: "shutdown message" },
    ]);
  } finally {
    reopened?.close();
    rmSync(harness.directory, { recursive: true, force: true });
  }
});
