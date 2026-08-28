import { types as nodeUtilTypes } from "node:util";

/** Trusted Web interaction verification and composition-private provenance. */

const MAX_CONTEXT_BYTES = 1_024;
export interface TrustedWebInteractionClaims {
  readonly applicationId: string;
  readonly conversationId: string;
}

export interface TrustedWebInteractionVerifier<Evidence> {
  verify(evidence: Evidence): TrustedWebInteractionClaims;
}

export interface VerifiedWebInteractionContext {
  readonly applicationId: string;
  readonly conversationId: string;
}

export interface VerifiedWebInteractionIssuer<Evidence> {
  verify(evidence: Evidence): VerifiedWebInteractionContext;
}

export interface VerifiedWebInteractionAcceptor {
  accept(value: unknown): VerifiedWebInteractionContext;
}

export class WebInteractionVerificationError extends Error {
  constructor(
    readonly code: "INVALID_CONTEXT" | "VERIFIER_UNAVAILABLE",
    message: string,
  ) {
    super(message);
    this.name = "WebInteractionVerificationError";
  }
}

function hasOnlyUnicodeScalars(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function requiredText(value: unknown, name: string): string {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.includes("\0") ||
    !hasOnlyUnicodeScalars(value) ||
    Buffer.byteLength(value, "utf8") > MAX_CONTEXT_BYTES
  ) {
    throw new WebInteractionVerificationError(
      "INVALID_CONTEXT",
      `${name} must contain 1..${MAX_CONTEXT_BYTES} UTF-8 bytes of Unicode scalars without NUL`,
    );
  }
  return value;
}

function exactInteractionClaims(value: unknown): Readonly<Record<string, unknown>> {
  if (value === null || typeof value !== "object" || nodeUtilTypes.isProxy(value)) {
    throw new WebInteractionVerificationError(
      "INVALID_CONTEXT",
      "trusted Web interaction claims must be one exact plain data object",
    );
  }
  const prototype = Object.getPrototypeOf(value);
  const keys = Reflect.ownKeys(value);
  if (
    (prototype !== Object.prototype && prototype !== null) ||
    keys.length !== 2 ||
    !keys.includes("applicationId") ||
    !keys.includes("conversationId")
  ) {
    throw new WebInteractionVerificationError(
      "INVALID_CONTEXT",
      "trusted Web interaction claims must contain exactly applicationId and conversationId",
    );
  }
  const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  for (const key of keys) {
    if (typeof key !== "string") {
      throw new WebInteractionVerificationError(
        "INVALID_CONTEXT",
        "trusted Web interaction claims must not contain symbol fields",
      );
    }
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw new WebInteractionVerificationError(
        "INVALID_CONTEXT",
        `trusted Web interaction claim ${key} must be an enumerable data property`,
      );
    }
    snapshot[key] = descriptor.value;
  }
  return Object.freeze(snapshot);
}

function captureVerifierMethod<Evidence>(
  verifier: TrustedWebInteractionVerifier<Evidence>,
): TrustedWebInteractionVerifier<Evidence>["verify"] {
  if (
    verifier === null ||
    (typeof verifier !== "object" && typeof verifier !== "function") ||
    nodeUtilTypes.isProxy(verifier)
  ) {
    throw new WebInteractionVerificationError(
      "INVALID_CONTEXT",
      "a trusted Web interaction verifier is required",
    );
  }
  let owner: object | null = verifier;
  while (owner !== null) {
    if (nodeUtilTypes.isProxy(owner)) {
      throw new WebInteractionVerificationError(
        "INVALID_CONTEXT",
        "a trusted Web interaction verifier is required",
      );
    }
    const descriptor = Object.getOwnPropertyDescriptor(owner, "verify");
    if (descriptor !== undefined) {
      if (typeof descriptor.value !== "function" || nodeUtilTypes.isProxy(descriptor.value)) {
        throw new WebInteractionVerificationError(
          "INVALID_CONTEXT",
          "a trusted Web interaction verifier is required",
        );
      }
      return descriptor.value as TrustedWebInteractionVerifier<Evidence>["verify"];
    }
    owner = Object.getPrototypeOf(owner);
  }
  throw new WebInteractionVerificationError(
    "INVALID_CONTEXT",
    "a trusted Web interaction verifier is required",
  );
}

/**
 * Creates one non-serializable provenance domain for a trusted application
 * adapter and its exact Web authority consumer.
 */
export function createVerifiedWebInteractionPair<Evidence>(
  verifier: TrustedWebInteractionVerifier<Evidence>,
): Readonly<{
  readonly issuer: VerifiedWebInteractionIssuer<Evidence>;
  readonly acceptor: VerifiedWebInteractionAcceptor;
}> {
  const verifyEvidence = captureVerifierMethod(verifier);
  const verifiedInteractionContexts = new WeakSet<object>();

  const verify = (evidence: Evidence): VerifiedWebInteractionContext => {
    let claims: TrustedWebInteractionClaims;
    try {
      claims = Reflect.apply(verifyEvidence, verifier, [evidence]);
    } catch (error) {
      if (
        !nodeUtilTypes.isProxy(error) &&
        nodeUtilTypes.isNativeError(error) &&
        error instanceof WebInteractionVerificationError
      ) {
        throw error;
      }
      throw new WebInteractionVerificationError(
        "VERIFIER_UNAVAILABLE",
        "trusted Web interaction verifier failed",
      );
    }
    try {
      const snapshot = exactInteractionClaims(claims);
      const context = Object.freeze({
        applicationId: requiredText(snapshot.applicationId, "applicationId"),
        conversationId: requiredText(snapshot.conversationId, "conversationId"),
      });
      verifiedInteractionContexts.add(context);
      return context;
    } catch (error) {
      if (error instanceof WebInteractionVerificationError) throw error;
      throw new WebInteractionVerificationError(
        "INVALID_CONTEXT",
        "trusted Web interaction verifier returned unreadable claims",
      );
    }
  };
  const accept = (value: unknown): VerifiedWebInteractionContext => {
    if (value === null || typeof value !== "object" || !verifiedInteractionContexts.has(value)) {
      throw new WebInteractionVerificationError(
        "INVALID_CONTEXT",
        "interaction context was not issued by the matching trusted Web interaction issuer",
      );
    }
    return value as VerifiedWebInteractionContext;
  };

  Object.freeze(verify);
  Object.freeze(accept);
  return Object.freeze({
    issuer: Object.freeze({ verify }),
    acceptor: Object.freeze({ accept }),
  });
}
