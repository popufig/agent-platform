/** Closure-private Runtime-producer evidence bridge for B3. */
import { createHash } from "node:crypto";

export interface RuntimeProducerEvidenceV12 {
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly producerEvidenceId: string;
  readonly producerServiceIdentity: string;
  readonly canonicalMessageBytes: Uint8Array;
  readonly consumptionNonce: Uint8Array;
}

export interface SessionRuntimeProducerBridgeV12 {
  mintRuntimeProducerReferralV12(input: RuntimeProducerEvidenceV12): unknown;
  consumeRuntimeProducerReferralV12(referral: unknown): void;
  close(): void;
}

export interface SessionRuntimeProducerFixedStatementsV12 {
  insertRuntimeProducer(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly actionId: string;
    readonly ownerMutationId: string;
    readonly producerEvidenceId: string;
    readonly producerServiceIdentity: string;
    readonly canonicalMessageBytes: Uint8Array;
    readonly canonicalMessageDigest: Uint8Array;
    readonly consumptionNonce: Uint8Array;
  }>): void;
}

interface CapturedEvidence extends Omit<RuntimeProducerEvidenceV12, "canonicalMessageBytes" | "consumptionNonce"> {
  readonly canonicalMessageBytes: Uint8Array;
  readonly consumptionNonce: Uint8Array;
}

function requireText(value: unknown, name: string): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    throw new TypeError(`${name} must be non-empty NUL-free text`);
  }
  return value;
}

export function createSessionRuntimeProducerBridgeV12(
  statements: SessionRuntimeProducerFixedStatementsV12,
  scope: Readonly<{ readonly orgId: string; readonly agentId: string; readonly sessionId: string }>,
): SessionRuntimeProducerBridgeV12 {
  const orgId = requireText(scope.orgId, "orgId");
  const agentId = requireText(scope.agentId, "agentId");
  const sessionId = requireText(scope.sessionId, "sessionId");
  const referrals = new WeakMap<object, CapturedEvidence>();
  const consumed = new WeakSet<object>();
  let closed = false;
  const facade = Object.create(null) as SessionRuntimeProducerBridgeV12;
  Object.defineProperties(facade, {
    mintRuntimeProducerReferralV12: {
      enumerable: true,
      value: function mint(this: SessionRuntimeProducerBridgeV12, input: RuntimeProducerEvidenceV12): unknown {
        if (this !== facade || closed) throw new TypeError("invalid or closed Runtime-producer bridge");
        if (!(input.canonicalMessageBytes instanceof Uint8Array) || !(input.consumptionNonce instanceof Uint8Array)) {
          throw new TypeError("Runtime producer bytes must be Uint8Array");
        }
        if (input.consumptionNonce.byteLength !== 32) throw new TypeError("consumptionNonce must be 32 bytes");
        const captured: CapturedEvidence = Object.freeze({
          actionId: requireText(input.actionId, "actionId"),
          ownerMutationId: requireText(input.ownerMutationId, "ownerMutationId"),
          producerEvidenceId: requireText(input.producerEvidenceId, "producerEvidenceId"),
          producerServiceIdentity: requireText(input.producerServiceIdentity, "producerServiceIdentity"),
          canonicalMessageBytes: Uint8Array.from(input.canonicalMessageBytes),
          consumptionNonce: Uint8Array.from(input.consumptionNonce),
        });
        const referral = Object.freeze(Object.create(null));
        referrals.set(referral, captured);
        return referral;
      },
    },
    consumeRuntimeProducerReferralV12: {
      enumerable: true,
      value: function consume(this: SessionRuntimeProducerBridgeV12, referral: unknown): void {
        if (this !== facade || closed) throw new TypeError("invalid or closed Runtime-producer bridge");
        if (typeof referral !== "object" || referral === null || consumed.has(referral)) {
          throw new TypeError("Runtime-producer referral is forged or replayed");
        }
        const evidence = referrals.get(referral);
        if (!evidence) throw new TypeError("Runtime-producer referral belongs to another bridge");
        consumed.add(referral);
        referrals.delete(referral);
        const digest = createHash("sha256").update(evidence.canonicalMessageBytes).digest();
        statements.insertRuntimeProducer(Object.freeze({
          orgId,
          agentId,
          sessionId,
          actionId: evidence.actionId,
          ownerMutationId: evidence.ownerMutationId,
          producerEvidenceId: evidence.producerEvidenceId,
          producerServiceIdentity: evidence.producerServiceIdentity,
          canonicalMessageBytes: Uint8Array.from(evidence.canonicalMessageBytes),
          canonicalMessageDigest: Uint8Array.from(digest),
          consumptionNonce: Uint8Array.from(evidence.consumptionNonce),
        }));
      },
    },
    close: {
      enumerable: true,
      value: function close(this: SessionRuntimeProducerBridgeV12): void {
        if (this !== facade) throw new TypeError("invalid Runtime-producer bridge receiver");
        closed = true;
      },
    },
  });
  return Object.freeze(facade);
}
