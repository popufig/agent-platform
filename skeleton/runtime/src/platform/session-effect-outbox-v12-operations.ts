/** B3 effect-intent and append-only audit operations. */
import { createHash } from "node:crypto";

export type EffectIntentStateV12 =
  | "PENDING" | "DISPATCHABLE" | "DISPATCHING"
  | "SUCCEEDED" | "FAILED" | "UNKNOWN" | "CANCELLED";

export interface EffectIntentInputV12 {
  readonly ownerMutationId: string;
  readonly effectId: string;
  readonly effectSequence: number;
  readonly operationKind: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly providerIdempotencyKey: string | null;
  readonly dispatchClass: "DEFERRED" | "SYNCHRONOUS";
}

export interface EffectAuditInputV12 {
  readonly effectId: string;
  readonly auditEventId: string;
  readonly servicePrincipalId: string;
  readonly auditKind:
    | "AUTHORIZED" | "CLAIMED" | "SUCCEEDED" | "FAILED"
    | "UNKNOWN" | "LATE_SUCCEEDED" | "LATE_FAILED";
  readonly canonicalPayloadBytes: Uint8Array;
}

export interface B3EffectOutboxRoleV12 {
  writeEffectIntentV12(input: EffectIntentInputV12): Readonly<{ readonly state: "PENDING"; readonly requestDigest: string }>;
  transitionEffectIntentV12(effectId: string, expected: EffectIntentStateV12, next: EffectIntentStateV12): void;
  appendEffectAuditV12(input: EffectAuditInputV12): number;
  close(): void;
}

export interface B3EffectOutboxFixedStatementsV12 {
  insertEffectIntent(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly ownerMutationId: string;
    readonly effectId: string;
    readonly effectSequence: number;
    readonly operationKind: string;
    readonly canonicalRequestBytes: Uint8Array;
    readonly requestDigest: Uint8Array;
    readonly providerIdempotencyKey: string | null;
    readonly dispatchClass: "DEFERRED" | "SYNCHRONOUS";
  }>): void;
  transitionEffectIntent(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly effectId: string;
    readonly expected: EffectIntentStateV12;
    readonly next: EffectIntentStateV12;
  }>): boolean;
  appendEffectAudit(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly effectId: string;
    readonly auditEventId: string;
    readonly servicePrincipalId: string;
    readonly auditKind: EffectAuditInputV12["auditKind"];
    readonly canonicalPayloadBytes: Uint8Array;
    readonly payloadDigest: Uint8Array;
  }>): number;
}

interface State {
  readonly statements: B3EffectOutboxFixedStatementsV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  closed: boolean;
}
const states = new WeakMap<B3EffectOutboxRoleV12, State>();

function requireText(value: unknown, name: string): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    throw new TypeError(`${name} must be non-empty NUL-free text`);
  }
  return value;
}

function stateFor(role: B3EffectOutboxRoleV12): State {
  const state = states.get(role);
  if (!state || state.closed) throw new TypeError("invalid or closed B3 effect role");
  return state;
}

function writeEffectIntentV12(
  role: B3EffectOutboxRoleV12,
  input: EffectIntentInputV12,
): Readonly<{ readonly state: "PENDING"; readonly requestDigest: string }> {
  const state = stateFor(role);
  requireText(input.ownerMutationId, "ownerMutationId");
  requireText(input.effectId, "effectId");
  requireText(input.operationKind, "operationKind");
  if (!Number.isSafeInteger(input.effectSequence) || input.effectSequence <= 0) {
    throw new TypeError("effectSequence must be a positive safe integer");
  }
  if (!(input.canonicalRequestBytes instanceof Uint8Array)) throw new TypeError("canonicalRequestBytes must be Uint8Array");
  const requestBytes = Uint8Array.from(input.canonicalRequestBytes);
  const digest = createHash("sha256").update(requestBytes).digest();
  state.statements.insertEffectIntent(Object.freeze({
    orgId: state.orgId,
    agentId: state.agentId,
    sessionId: state.sessionId,
    ownerMutationId: input.ownerMutationId,
    effectId: input.effectId,
    effectSequence: input.effectSequence,
    operationKind: input.operationKind,
    canonicalRequestBytes: requestBytes,
    requestDigest: Uint8Array.from(digest),
    providerIdempotencyKey: input.providerIdempotencyKey,
    dispatchClass: input.dispatchClass,
  }));
  return Object.freeze({ state: "PENDING" as const, requestDigest: digest.toString("hex") });
}

function transitionEffectIntentV12(
  role: B3EffectOutboxRoleV12,
  effectId: string,
  expected: EffectIntentStateV12,
  next: EffectIntentStateV12,
): void {
  const state = stateFor(role);
  const legal: Readonly<Record<EffectIntentStateV12, readonly EffectIntentStateV12[]>> = {
    PENDING: ["DISPATCHABLE", "SUCCEEDED", "FAILED", "UNKNOWN", "CANCELLED"],
    DISPATCHABLE: ["DISPATCHING", "CANCELLED"],
    DISPATCHING: ["SUCCEEDED", "FAILED", "UNKNOWN"],
    UNKNOWN: ["SUCCEEDED", "FAILED"],
    SUCCEEDED: [], FAILED: [], CANCELLED: [],
  };
  if (!Object.prototype.hasOwnProperty.call(legal, expected) ||
      !Object.prototype.hasOwnProperty.call(legal, next) ||
      !legal[expected].includes(next)) {
    throw new TypeError("effect transition is outside the closed state graph");
  }
  if (!state.statements.transitionEffectIntent(Object.freeze({
    orgId: state.orgId,
    agentId: state.agentId,
    sessionId: state.sessionId,
    effectId: requireText(effectId, "effectId"),
    expected,
    next,
  }))) throw new Error("effect state precondition failed");
}

function appendEffectAuditV12(
  role: B3EffectOutboxRoleV12,
  input: EffectAuditInputV12,
): number {
  const state = stateFor(role);
  if (!(input.canonicalPayloadBytes instanceof Uint8Array)) throw new TypeError("canonicalPayloadBytes must be Uint8Array");
  const payload = Uint8Array.from(input.canonicalPayloadBytes);
  const digest = createHash("sha256").update(payload).digest();
  const sequence = state.statements.appendEffectAudit(Object.freeze({
    orgId: state.orgId,
    agentId: state.agentId,
    sessionId: state.sessionId,
    effectId: requireText(input.effectId, "effectId"),
    auditEventId: requireText(input.auditEventId, "auditEventId"),
    servicePrincipalId: requireText(input.servicePrincipalId, "servicePrincipalId"),
    auditKind: input.auditKind,
    canonicalPayloadBytes: payload,
    payloadDigest: Uint8Array.from(digest),
  }));
  if (!Number.isSafeInteger(sequence) || sequence <= 0) {
    throw new Error("effect audit allocator is corrupt");
  }
  return sequence;
}

export function createB3EffectOutboxRoleV12(
  statements: B3EffectOutboxFixedStatementsV12,
  scope: Readonly<{ readonly orgId: string; readonly agentId: string; readonly sessionId: string }>,
): B3EffectOutboxRoleV12 {
  const state: State = {
    statements,
    orgId: requireText(scope.orgId, "orgId"),
    agentId: requireText(scope.agentId, "agentId"),
    sessionId: requireText(scope.sessionId, "sessionId"),
    closed: false,
  };
  const facade = Object.create(null) as B3EffectOutboxRoleV12;
  Object.defineProperties(facade, {
    writeEffectIntentV12: { enumerable: true, value: function write(this: B3EffectOutboxRoleV12, input: EffectIntentInputV12) {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      return writeEffectIntentV12(facade, input);
    } },
    transitionEffectIntentV12: { enumerable: true, value: function transition(this: B3EffectOutboxRoleV12, effectId: string, expected: EffectIntentStateV12, next: EffectIntentStateV12) {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      return transitionEffectIntentV12(facade, effectId, expected, next);
    } },
    appendEffectAuditV12: { enumerable: true, value: function append(this: B3EffectOutboxRoleV12, input: EffectAuditInputV12) {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      return appendEffectAuditV12(facade, input);
    } },
    close: { enumerable: true, value: function close(this: B3EffectOutboxRoleV12): void {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      state.closed = true;
    } },
  });
  states.set(facade, state);
  return Object.freeze(facade);
}
