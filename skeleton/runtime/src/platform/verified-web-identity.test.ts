import assert from "node:assert/strict";
import test from "node:test";
import {
  WEB_IDENTITY_HARD_MAX_TTL_MS,
  createVerifiedWebIdentityPair,
  WebIdentityVerificationError,
  type TrustedWebIdentityVerifier,
  type VerifiedWebIdentity,
  type VerifiedWebIdentityIssuer,
} from "./verified-web-identity.ts";
import { createVerifiedWebInteractionPair } from "./verified-web-interaction.ts";

type AssertNever<T extends never> = T;
type LegacyIdentityExportMustRemainAbsent = AssertNever<Extract<
  keyof typeof import("./verified-web-identity.ts"),
  "WebIdentityBoundary" | "requireVerifiedWebIdentity"
>>;

const NOW = 1_000_000;

function identityIssuer<Evidence>(
  verifier: TrustedWebIdentityVerifier<Evidence>,
  options: { readonly maxIdentityTtlMs: number; readonly clock?: () => number },
): VerifiedWebIdentityIssuer<Evidence> {
  return createVerifiedWebIdentityPair(verifier, options).issuer;
}

test("identity provenance belongs to one private issuer/acceptor pair", async () => {
  const makePair = () => createVerifiedWebIdentityPair(
    {
      async verify() {
        return {
          issuer: "issuer",
          subject: "subject",
          providerIssuedAtMs: NOW,
          providerExpiresAtMs: NOW + 1_000,
        };
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  const first = makePair();
  const second = makePair();
  const identity = await first.issuer.verify(undefined);
  const { verify } = first.issuer;
  const { accept } = first.acceptor;

  assert.equal(accept(identity), identity);
  assert.equal(first.acceptor.accept(await verify(undefined)).subject, "subject");
  assert.ok(Object.isFrozen(first));
  assert.ok(Object.isFrozen(first.issuer));
  assert.ok(Object.isFrozen(first.acceptor));
  assert.ok(Object.isFrozen(first.issuer.verify));
  assert.ok(Object.isFrozen(first.acceptor.accept));
  assert.deepEqual(Reflect.ownKeys(first), ["issuer", "acceptor"]);
  assert.deepEqual(Reflect.ownKeys(first.issuer), ["verify"]);
  assert.deepEqual(Reflect.ownKeys(first.acceptor), ["accept"]);
  for (const candidate of [
    { ...identity },
    new Proxy(identity, {}),
    await second.issuer.verify(undefined),
    createVerifiedWebInteractionPair({
      verify() {
        return { applicationId: "web", conversationId: "conversation" };
      },
    }).issuer.verify(undefined),
  ]) {
    assert.throws(
      () => first.acceptor.accept(candidate),
      (error: unknown) =>
        error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
    );
  }
  assert.equal(Reflect.set(identity, "subject", "changed"), false);
  assert.equal(first.acceptor.accept(identity), identity, "failed mutation does not alter provenance");

  const duplicateSpecifier = new URL("./verified-web-identity.ts?duplicate-provenance", import.meta.url).href;
  const duplicateModule = await import(duplicateSpecifier) as typeof import("./verified-web-identity.ts");
  const duplicatePair = duplicateModule.createVerifiedWebIdentityPair(
    {
      async verify() {
        return {
          issuer: "issuer",
          subject: "subject",
          providerIssuedAtMs: NOW,
          providerExpiresAtMs: NOW + 1_000,
        };
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  await assert.rejects(async () => {
    first.acceptor.accept(await duplicatePair.issuer.verify(undefined));
  }, (error: unknown) =>
    error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY");
});

test("legacy identity constructors and global acceptors are not exported", async () => {
  const module = await import("./verified-web-identity.ts");
  assert.equal("WebIdentityBoundary" in module, false);
  assert.equal("requireVerifiedWebIdentity" in module, false);
});

test("identity pair captures the verifier method once at composition", async () => {
  const verifier = {
    async verify() {
      return {
        issuer: "original-issuer",
        subject: "subject",
        providerIssuedAtMs: NOW,
        providerExpiresAtMs: NOW + 1_000,
      };
    },
  };
  const pair = createVerifiedWebIdentityPair(verifier, {
    maxIdentityTtlMs: 10_000,
    clock: () => NOW,
  });
  verifier.verify = async () => {
    throw new Error("replacement must not enter the established composition");
  };
  assert.equal((await pair.issuer.verify(undefined)).issuer, "original-issuer");
});

test("identity pair rejects verifier proxies and accessors without executing them", () => {
  let reads = 0;
  const proxyVerifier = new Proxy(
    {
      async verify() {
        throw new Error("must not run");
      },
    },
    {
      get() {
        reads += 1;
        throw new Error("verifier Proxy getter must not run");
      },
    },
  );
  const accessorVerifier = Object.defineProperty({}, "verify", {
    get() {
      reads += 1;
      throw new Error("verifier accessor must not run");
    },
  }) as TrustedWebIdentityVerifier<unknown>;

  for (const verifier of [proxyVerifier, accessorVerifier]) {
    assert.throws(
      () => createVerifiedWebIdentityPair(verifier, {
        maxIdentityTtlMs: 10_000,
        clock: () => NOW,
      }),
      (error: unknown) =>
        error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
    );
  }
  assert.equal(reads, 0);
});

test("only the trusted verifier boundary can issue a current identity", async () => {
  const verifier: TrustedWebIdentityVerifier<string> = {
    async verify(evidence) {
      assert.equal(evidence, "signed-provider-evidence");
      return {
        issuer: "https://identity.internal.example",
        subject: "provider-user-alice",
        groups: ["research", "research"],
        roles: ["developer"],
        providerIssuedAtMs: NOW,
        providerExpiresAtMs: NOW + 60_000,
      };
    },
  };
  const pair = createVerifiedWebIdentityPair(verifier, {
    maxIdentityTtlMs: 10_000,
    clock: () => NOW,
  });
  const identity = await pair.issuer.verify("signed-provider-evidence");

  assert.equal(pair.acceptor.accept(identity), identity);
  assert.deepEqual(identity.groups, ["research"]);
  assert.deepEqual(identity.roles, ["developer"]);
  assert.equal(identity.providerIssuedAtMs, NOW);
  assert.equal(identity.providerExpiresAtMs, NOW + 60_000);
  assert.equal(identity.expiresAtMs, NOW + 10_000, "local maximum TTL clamps the provider lifetime");
  assert.ok(Object.isFrozen(identity));
  assert.ok(Object.isFrozen(identity.groups));

  assert.throws(
    () => pair.acceptor.accept({ ...identity } as VerifiedWebIdentity),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );
});

test("expired, malformed, and unavailable provider claims fail closed", async () => {
  const expired = identityIssuer(
    {
      async verify() {
        return {
          issuer: "issuer",
          subject: "subject",
          providerIssuedAtMs: NOW - 1_000,
          providerExpiresAtMs: NOW,
        };
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  await assert.rejects(
    () => expired.verify(undefined),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "IDENTITY_EXPIRED",
  );

  const malformed = identityIssuer(
    {
      async verify() {
        return {
          issuer: "",
          subject: "subject",
          providerIssuedAtMs: NOW,
          providerExpiresAtMs: NOW + 1_000,
        };
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  await assert.rejects(
    () => malformed.verify(undefined),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );

  const unavailable = identityIssuer(
    {
      async verify(): Promise<never> {
        throw new Error("provider offline");
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  await assert.rejects(
    () => unavailable.verify(undefined),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "VERIFIER_UNAVAILABLE",
  );
});

test("nonpositive, future-issued, and stale provider claim snapshots fail closed", async () => {
  const verify = (providerIssuedAtMs: number, providerExpiresAtMs: number) =>
    identityIssuer(
      {
        async verify() {
          return { issuer: "issuer", subject: "subject", providerIssuedAtMs, providerExpiresAtMs };
        },
      },
      { maxIdentityTtlMs: 10_000, clock: () => NOW },
    ).verify(undefined);

  await assert.rejects(
    () => verify(NOW, NOW),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );
  await assert.rejects(
    () => verify(NOW + 1, NOW + 1_000),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );
  await assert.rejects(
    () => verify(NOW - 10_000, NOW + 1_000),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "IDENTITY_EXPIRED",
  );

  const boundaryIdentity = await identityIssuer(
    {
      async verify() {
        return {
          issuer: "issuer",
          subject: "subject",
          providerIssuedAtMs: NOW - 9_999,
          providerExpiresAtMs: NOW + 1_000,
        };
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  ).verify(undefined);
  assert.equal(boundaryIdentity.expiresAtMs, NOW + 1, "the exact freshness boundary retains one millisecond");
});

test("the 15-minute provider snapshot limit is a non-configurable hard maximum", async () => {
  assert.throws(
    () =>
      identityIssuer(
        {
          async verify() {
            return {
              issuer: "issuer",
              subject: "subject",
              providerIssuedAtMs: NOW,
              providerExpiresAtMs: NOW + WEB_IDENTITY_HARD_MAX_TTL_MS,
            };
          },
        },
        {
          maxIdentityTtlMs: WEB_IDENTITY_HARD_MAX_TTL_MS + 1,
          clock: () => NOW,
        },
      ),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );

  const exactlyAtLimit = await identityIssuer(
    {
      async verify() {
        return {
          issuer: "issuer",
          subject: "subject",
          providerIssuedAtMs: NOW,
          providerExpiresAtMs: NOW + WEB_IDENTITY_HARD_MAX_TTL_MS,
        };
      },
    },
    {
      maxIdentityTtlMs: WEB_IDENTITY_HARD_MAX_TTL_MS,
      clock: () => NOW,
    },
  ).verify(undefined);
  assert.equal(exactlyAtLimit.expiresAtMs, NOW + WEB_IDENTITY_HARD_MAX_TTL_MS);

  const overLimit = identityIssuer(
    {
      async verify() {
        return {
          issuer: "issuer",
          subject: "subject",
          providerIssuedAtMs: NOW,
          providerExpiresAtMs: NOW + WEB_IDENTITY_HARD_MAX_TTL_MS + 1,
        };
      },
    },
    {
      maxIdentityTtlMs: WEB_IDENTITY_HARD_MAX_TTL_MS,
      clock: () => NOW,
    },
  );
  await assert.rejects(
    () => overLimit.verify(undefined),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );
});

test("opaque identity text preserves exact Unicode scalars and uses UTF-8 byte order", async () => {
  const boundary = identityIssuer(
    {
      async verify() {
        return {
          issuer: "\ufeffissuer\n",
          subject: "e\u0301",
          groups: ["\u{10000}", "\ue000", "\u00e9", "e\u0301", "\u00e9"],
          roles: [" role "],
          providerIssuedAtMs: NOW,
          providerExpiresAtMs: NOW + 1_000,
        };
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );

  const identity = await boundary.verify(undefined);
  assert.equal(identity.issuer, "\ufeffissuer\n");
  assert.equal(identity.subject, "e\u0301");
  assert.deepEqual(identity.groups, ["e\u0301", "\u00e9", "\ue000", "\u{10000}"]);
  assert.deepEqual(identity.roles, [" role "]);
});

test("identity fields enforce Unicode-scalar and exact UTF-8 byte bounds", async () => {
  const verify = (overrides: Partial<{
    readonly issuer: string;
    readonly subject: string;
    readonly groups: readonly string[];
    readonly roles: readonly string[];
  }>) => identityIssuer(
    {
      async verify() {
        return {
          issuer: overrides.issuer ?? "issuer",
          subject: overrides.subject ?? "subject",
          groups: overrides.groups,
          roles: overrides.roles,
          providerIssuedAtMs: NOW,
          providerExpiresAtMs: NOW + 1_000,
        };
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  ).verify(undefined);

  assert.equal((await verify({ subject: "a".repeat(1_024) })).subject, "a".repeat(1_024));
  assert.equal((await verify({ subject: "\u00e9".repeat(512) })).subject, "\u00e9".repeat(512));
  assert.equal((await verify({ subject: "\u{1f600}".repeat(256) })).subject, "\u{1f600}".repeat(256));
  for (const overrides of [
    { issuer: "\ud800" },
    { subject: "\udc00" },
    { groups: ["valid", "\ud800"] },
    { roles: ["\udc00"] },
    { subject: "a".repeat(1_025) },
    { subject: "\u00e9".repeat(513) },
    { subject: "\u{1f600}".repeat(257) },
  ]) {
    await assert.rejects(
      () => verify(overrides),
      (error: unknown) =>
        error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
    );
  }
});

test("unreadable verifier claims are classified as invalid identity", async () => {
  let trapRuns = 0;
  const boundary = identityIssuer(
    {
      async verify() {
        return new Proxy({}, {
          get(_target, property) {
            if (property === "then") return undefined;
            trapRuns += 1;
            throw new Error("hostile claim getter");
          },
        }) as never;
      },
    },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );

  await assert.rejects(
    () => boundary.verify(undefined),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );
  assert.equal(trapRuns, 0, "claim validation must not execute identity-field traps");
});

test("identity claims and subject arrays must be exact plain data", async () => {
  let getterRuns = 0;
  const accessorClaims = Object.defineProperty({
    subject: "subject",
    providerIssuedAtMs: NOW,
    providerExpiresAtMs: NOW + 1_000,
  }, "issuer", {
    enumerable: true,
    get() {
      getterRuns += 1;
      return "issuer";
    },
  });
  const verifyClaims = (claims: unknown) => identityIssuer(
    { async verify() { return claims as never; } },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  ).verify(undefined);

  await assert.rejects(
    () => verifyClaims(accessorClaims),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );
  assert.equal(getterRuns, 0, "claim accessors must never execute");

  const groupArray = ["group"];
  Object.defineProperty(groupArray, "0", {
    enumerable: true,
    get() {
      getterRuns += 1;
      return "group";
    },
  });
  await assert.rejects(
    () => verifyClaims({
      issuer: "issuer",
      subject: "subject",
      groups: groupArray,
      providerIssuedAtMs: NOW,
      providerExpiresAtMs: NOW + 1_000,
    }),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
  );
  assert.equal(getterRuns, 0, "subject-array accessors must never execute");

  for (const claims of [
    {
      issuer: "issuer",
      subject: "subject",
      providerIssuedAtMs: NOW,
      providerExpiresAtMs: NOW + 1_000,
      extra: "not part of the trusted projection",
    },
    Object.assign(Object.create({ inherited: true }), {
      issuer: "issuer",
      subject: "subject",
      providerIssuedAtMs: NOW,
      providerExpiresAtMs: NOW + 1_000,
    }),
  ]) {
    await assert.rejects(
      () => verifyClaims(claims),
      (error: unknown) =>
        error instanceof WebIdentityVerificationError && error.code === "INVALID_IDENTITY",
    );
  }
});

test("hostile verifier failures are unavailable without coercion", async () => {
  let trapRuns = 0;
  const thrown = new Proxy({}, {
    get() {
      trapRuns += 1;
      throw new Error("must not run");
    },
    getPrototypeOf() {
      trapRuns += 1;
      throw new Error("must not run");
    },
  });
  const boundary = identityIssuer(
    { async verify(): Promise<never> { throw thrown; } },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  await assert.rejects(
    () => boundary.verify(undefined),
    (error: unknown) =>
      error instanceof WebIdentityVerificationError &&
      error.code === "VERIFIER_UNAVAILABLE" &&
      error.message === "trusted identity verifier failed",
  );
  assert.equal(trapRuns, 0);
});

test("typed verifier failures retain their exact classification", async () => {
  const expected = new WebIdentityVerificationError("IDENTITY_EXPIRED", "provider revoked the claim");
  const boundary = identityIssuer(
    { async verify(): Promise<never> { throw expected; } },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  await assert.rejects(() => boundary.verify(undefined), (error: unknown) => error === expected);
});

test("issued identity owns an immutable snapshot of mutable verifier claims", async () => {
  const groups = ["group-a"];
  const roles = ["role-a"];
  const claims = {
    issuer: "issuer-a",
    subject: "subject-a",
    groups,
    roles,
    providerIssuedAtMs: NOW,
    providerExpiresAtMs: NOW + 1_000,
  };
  const boundary = identityIssuer(
    { async verify() { return claims; } },
    { maxIdentityTtlMs: 10_000, clock: () => NOW },
  );
  const issued = await boundary.verify(undefined);
  groups[0] = "group-b";
  roles.push("role-b");
  claims.issuer = "issuer-b";
  claims.subject = "subject-b";
  assert.deepEqual(issued, {
    issuer: "issuer-a",
    subject: "subject-a",
    groups: ["group-a"],
    roles: ["role-a"],
    providerIssuedAtMs: NOW,
    providerExpiresAtMs: NOW + 1_000,
    verifiedAtMs: NOW,
    expiresAtMs: NOW + 1_000,
  });
});
