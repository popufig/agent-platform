import { types as nodeUtilTypes } from "node:util";

/** Trusted Web identity verification and composition-private provenance. */

const MAX_IDENTITY_BYTES = 1_024;
const MAX_SUBJECTS_PER_KIND = 128;
export const WEB_IDENTITY_HARD_MAX_TTL_MS = 15 * 60 * 1_000;

export interface TrustedWebIdentityClaims {
  readonly issuer: string;
  readonly subject: string;
  readonly groups?: readonly string[];
  readonly roles?: readonly string[];
  readonly providerIssuedAtMs: number;
  readonly providerExpiresAtMs: number;
}

export interface TrustedWebIdentityVerifier<Evidence> {
  verify(evidence: Evidence): Promise<TrustedWebIdentityClaims>;
}

export class WebIdentityVerificationError extends Error {
  constructor(
    readonly code: "INVALID_IDENTITY" | "IDENTITY_EXPIRED" | "VERIFIER_UNAVAILABLE",
    message: string,
  ) {
    super(message);
    this.name = "WebIdentityVerificationError";
  }
}

export interface VerifiedWebIdentity {
  readonly issuer: string;
  readonly subject: string;
  readonly groups: readonly string[];
  readonly roles: readonly string[];
  readonly providerIssuedAtMs: number;
  readonly providerExpiresAtMs: number;
  readonly verifiedAtMs: number;
  /** Effective local expiry, never later than the provider expiry. */
  readonly expiresAtMs: number;
}

export interface VerifiedWebIdentityIssuer<Evidence> {
  verify(evidence: Evidence): Promise<VerifiedWebIdentity>;
}

export interface VerifiedWebIdentityAcceptor {
  accept(value: unknown): VerifiedWebIdentity;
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
    Buffer.byteLength(value, "utf8") > MAX_IDENTITY_BYTES
  ) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      `${name} must contain 1..${MAX_IDENTITY_BYTES} UTF-8 bytes of Unicode scalars without NUL`,
    );
  }
  return value;
}

function exactIdentityClaims(value: unknown): Readonly<Record<string, unknown>> {
  if (value === null || typeof value !== "object" || nodeUtilTypes.isProxy(value)) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      "trusted identity claims must be one exact plain data object",
    );
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      "trusted identity claims must be one exact plain data object",
    );
  }
  const required = new Set([
    "issuer",
    "subject",
    "providerIssuedAtMs",
    "providerExpiresAtMs",
  ]);
  const allowed = new Set([...required, "groups", "roles"]);
  const keys = Reflect.ownKeys(value);
  if (
    keys.some((key) => typeof key !== "string" || !allowed.has(key)) ||
    [...required].some((key) => !keys.includes(key))
  ) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      "trusted identity claims contain missing or undeclared fields",
    );
  }
  const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  for (const key of keys as string[]) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw new WebIdentityVerificationError(
        "INVALID_IDENTITY",
        `trusted identity claim ${key} must be an enumerable data property`,
      );
    }
    snapshot[key] = descriptor.value;
  }
  return Object.freeze(snapshot);
}

function exactSubjectArray(values: unknown, name: string): readonly unknown[] {
  if (
    !Array.isArray(values) ||
    nodeUtilTypes.isProxy(values) ||
    Object.getPrototypeOf(values) !== Array.prototype
  ) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      `${name} must be one exact plain array`,
    );
  }
  const lengthDescriptor = Object.getOwnPropertyDescriptor(values, "length");
  const length = lengthDescriptor && "value" in lengthDescriptor
    ? lengthDescriptor.value
    : undefined;
  if (!Number.isSafeInteger(length) || length < 0 || length > MAX_SUBJECTS_PER_KIND) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      `${name} must contain at most ${MAX_SUBJECTS_PER_KIND} verified subjects`,
    );
  }
  const keys = Reflect.ownKeys(values);
  if (keys.length !== length + 1 || !keys.includes("length")) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      `${name} must be dense and contain no undeclared fields`,
    );
  }
  const snapshot: unknown[] = [];
  for (let index = 0; index < length; index += 1) {
    const key = String(index);
    const descriptor = Object.getOwnPropertyDescriptor(values, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw new WebIdentityVerificationError(
        "INVALID_IDENTITY",
        `${name}[${index}] must be an enumerable data property`,
      );
    }
    snapshot.push(descriptor.value);
  }
  return Object.freeze(snapshot);
}

function subjects(values: unknown, name: string): readonly string[] {
  if (values === undefined) return Object.freeze([]);
  const snapshot = exactSubjectArray(values, name);
  const normalized = snapshot.map((value, index) => requiredText(value, `${name}[${index}]`));
  const byteOrder = (left: string, right: string): number =>
    Buffer.compare(Buffer.from(left, "utf8"), Buffer.from(right, "utf8"));
  return Object.freeze([...new Set(normalized)].sort(byteOrder));
}

function captureVerifierMethod<Evidence>(
  verifier: TrustedWebIdentityVerifier<Evidence>,
): TrustedWebIdentityVerifier<Evidence>["verify"] {
  if (
    verifier === null ||
    (typeof verifier !== "object" && typeof verifier !== "function") ||
    nodeUtilTypes.isProxy(verifier)
  ) {
    throw new WebIdentityVerificationError("INVALID_IDENTITY", "a trusted identity verifier is required");
  }
  let owner: object | null = verifier;
  while (owner !== null) {
    if (nodeUtilTypes.isProxy(owner)) {
      throw new WebIdentityVerificationError("INVALID_IDENTITY", "a trusted identity verifier is required");
    }
    const descriptor = Object.getOwnPropertyDescriptor(owner, "verify");
    if (descriptor !== undefined) {
      if (typeof descriptor.value !== "function" || nodeUtilTypes.isProxy(descriptor.value)) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "a trusted identity verifier is required");
      }
      return descriptor.value as TrustedWebIdentityVerifier<Evidence>["verify"];
    }
    owner = Object.getPrototypeOf(owner);
  }
  throw new WebIdentityVerificationError("INVALID_IDENTITY", "a trusted identity verifier is required");
}

/**
 * Creates one non-serializable provenance domain for a trusted provider adapter
 * and its exact identity-callback consumer. The issuer and acceptor must be
 * distributed separately by the composition root.
 */
export function createVerifiedWebIdentityPair<Evidence>(
  verifier: TrustedWebIdentityVerifier<Evidence>,
  options: {
    readonly maxIdentityTtlMs: number;
    readonly clock?: () => number;
  },
): Readonly<{
  readonly issuer: VerifiedWebIdentityIssuer<Evidence>;
  readonly acceptor: VerifiedWebIdentityAcceptor;
}> {
  const verifyEvidence = captureVerifierMethod(verifier);
  if (
    !Number.isSafeInteger(options?.maxIdentityTtlMs) ||
    options.maxIdentityTtlMs < 1 ||
    options.maxIdentityTtlMs > WEB_IDENTITY_HARD_MAX_TTL_MS
  ) {
    throw new WebIdentityVerificationError(
      "INVALID_IDENTITY",
      `maxIdentityTtlMs must be a positive integer no greater than ${WEB_IDENTITY_HARD_MAX_TTL_MS}`,
    );
  }
  const maxIdentityTtlMs = options.maxIdentityTtlMs;
  const clock = options.clock ?? Date.now;
  const verifiedIdentities = new WeakSet<object>();

  const verify = async (evidence: Evidence): Promise<VerifiedWebIdentity> => {
    let claims: TrustedWebIdentityClaims;
    try {
      claims = await Reflect.apply(verifyEvidence, verifier, [evidence]);
    } catch (error) {
      if (
        !nodeUtilTypes.isProxy(error) &&
        nodeUtilTypes.isNativeError(error) &&
        error instanceof WebIdentityVerificationError
      ) {
        throw error;
      }
      throw new WebIdentityVerificationError(
        "VERIFIER_UNAVAILABLE",
        "trusted identity verifier failed",
      );
    }

    try {
      const snapshot = exactIdentityClaims(claims);
      const verifiedAtMs = clock();
      if (!Number.isSafeInteger(verifiedAtMs) || verifiedAtMs < 0) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "identity boundary clock is invalid");
      }
      if (!Number.isSafeInteger(snapshot.providerIssuedAtMs)) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "provider identity issue time is invalid");
      }
      if (!Number.isSafeInteger(snapshot.providerExpiresAtMs)) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "provider identity expiry is invalid");
      }
      const providerIssuedAtMs = snapshot.providerIssuedAtMs as number;
      const providerExpiresAtMs = snapshot.providerExpiresAtMs as number;
      if (providerIssuedAtMs < 0) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "provider identity issue time is invalid");
      }
      if (providerExpiresAtMs < 0) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "provider identity expiry is invalid");
      }
      if (providerExpiresAtMs <= providerIssuedAtMs) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "provider identity lifetime must be positive");
      }
      if (providerIssuedAtMs > verifiedAtMs) {
        throw new WebIdentityVerificationError("INVALID_IDENTITY", "provider identity was issued in the future");
      }
      if (providerExpiresAtMs <= verifiedAtMs) {
        throw new WebIdentityVerificationError("IDENTITY_EXPIRED", "provider identity is already expired");
      }

      const providerLifetimeMs = providerExpiresAtMs - providerIssuedAtMs;
      if (providerLifetimeMs > WEB_IDENTITY_HARD_MAX_TTL_MS) {
        throw new WebIdentityVerificationError(
          "INVALID_IDENTITY",
          `provider identity lifetime must not exceed ${WEB_IDENTITY_HARD_MAX_TTL_MS} milliseconds`,
        );
      }
      const expiresAtMs = providerLifetimeMs <= maxIdentityTtlMs
        ? providerExpiresAtMs
        : providerIssuedAtMs + maxIdentityTtlMs;
      if (expiresAtMs <= verifiedAtMs) {
        throw new WebIdentityVerificationError(
          "IDENTITY_EXPIRED",
          "provider identity claims are too stale to create a verified snapshot",
        );
      }

      const identity = Object.freeze({
        issuer: requiredText(snapshot.issuer, "issuer"),
        subject: requiredText(snapshot.subject, "subject"),
        groups: subjects(snapshot.groups, "groups"),
        roles: subjects(snapshot.roles, "roles"),
        providerIssuedAtMs,
        providerExpiresAtMs,
        verifiedAtMs,
        expiresAtMs,
      });
      verifiedIdentities.add(identity);
      return identity;
    } catch (error) {
      if (error instanceof WebIdentityVerificationError) throw error;
      throw new WebIdentityVerificationError(
        "INVALID_IDENTITY",
        "trusted identity verifier returned unreadable claims",
      );
    }
  };
  const accept = (value: unknown): VerifiedWebIdentity => {
    if (value === null || typeof value !== "object" || !verifiedIdentities.has(value)) {
      throw new WebIdentityVerificationError(
        "INVALID_IDENTITY",
        "identity was not issued by the matching trusted Web identity issuer",
      );
    }
    return value as VerifiedWebIdentity;
  };

  Object.freeze(verify);
  Object.freeze(accept);
  return Object.freeze({
    issuer: Object.freeze({ verify }),
    acceptor: Object.freeze({ accept }),
  });
}
