import assert from "node:assert/strict";
import test from "node:test";
import {
  createVerifiedWebInteractionPair,
  WebInteractionVerificationError,
  type TrustedWebInteractionVerifier,
  type VerifiedWebInteractionIssuer,
} from "./verified-web-interaction.ts";
import { createVerifiedWebIdentityPair } from "./verified-web-identity.ts";

type AssertNever<T extends never> = T;
type LegacyInteractionExportMustRemainAbsent = AssertNever<Extract<
  keyof typeof import("./verified-web-interaction.ts"),
  "WebInteractionBoundary" | "requireVerifiedWebInteractionContext"
>>;

function interactionIssuer<Evidence>(
  verifier: TrustedWebInteractionVerifier<Evidence>,
): VerifiedWebInteractionIssuer<Evidence> {
  return createVerifiedWebInteractionPair(verifier).issuer;
}

test("interaction provenance belongs to one private issuer/acceptor pair", async () => {
  const makePair = () => createVerifiedWebInteractionPair({
    verify() {
      return { applicationId: "web", conversationId: "conversation-alpha" };
    },
  });
  const first = makePair();
  const second = makePair();
  const context = first.issuer.verify(undefined);
  const { verify } = first.issuer;
  const { accept } = first.acceptor;

  assert.equal(accept(context), context);
  assert.equal(first.acceptor.accept(verify(undefined)).applicationId, "web");
  assert.ok(Object.isFrozen(first));
  assert.ok(Object.isFrozen(first.issuer));
  assert.ok(Object.isFrozen(first.acceptor));
  assert.ok(Object.isFrozen(first.issuer.verify));
  assert.ok(Object.isFrozen(first.acceptor.accept));
  assert.deepEqual(Reflect.ownKeys(first), ["issuer", "acceptor"]);
  assert.deepEqual(Reflect.ownKeys(first.issuer), ["verify"]);
  assert.deepEqual(Reflect.ownKeys(first.acceptor), ["accept"]);
  const crossKindIdentity = await createVerifiedWebIdentityPair(
    {
      async verify() {
        return {
          issuer: "issuer",
          subject: "subject",
          providerIssuedAtMs: 1,
          providerExpiresAtMs: 2,
        };
      },
    },
    { maxIdentityTtlMs: 1, clock: () => 1 },
  ).issuer.verify(undefined);
  for (const candidate of [
    { ...context },
    new Proxy(context, {}),
    second.issuer.verify(undefined),
    crossKindIdentity,
  ]) {
    assert.throws(
      () => first.acceptor.accept(candidate),
      (error: unknown) =>
        error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
    );
  }
  assert.equal(Reflect.set(context, "conversationId", "changed"), false);
  assert.equal(first.acceptor.accept(context), context, "failed mutation does not alter provenance");

  const duplicateSpecifier = new URL("./verified-web-interaction.ts?duplicate-provenance", import.meta.url).href;
  const duplicateModule = await import(duplicateSpecifier) as typeof import("./verified-web-interaction.ts");
  const duplicatePair = duplicateModule.createVerifiedWebInteractionPair({
    verify() {
      return { applicationId: "web", conversationId: "conversation-alpha" };
    },
  });
  assert.throws(
    () => first.acceptor.accept(duplicatePair.issuer.verify(undefined)),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
  );
});

test("legacy interaction constructors and global acceptors are not exported", async () => {
  const module = await import("./verified-web-interaction.ts");
  assert.equal("WebInteractionBoundary" in module, false);
  assert.equal("requireVerifiedWebInteractionContext" in module, false);
});

test("interaction pair captures the verifier method once at composition", () => {
  const verifier = {
    verify() {
      return { applicationId: "original-web", conversationId: "conversation" };
    },
  };
  const pair = createVerifiedWebInteractionPair(verifier);
  verifier.verify = () => {
    throw new Error("replacement must not enter the established composition");
  };
  assert.equal(pair.issuer.verify(undefined).applicationId, "original-web");
});

test("interaction pair rejects verifier proxies and accessors without executing them", () => {
  let reads = 0;
  const proxyVerifier = new Proxy(
    {
      verify() {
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
  }) as TrustedWebInteractionVerifier<unknown>;

  for (const verifier of [proxyVerifier, accessorVerifier]) {
    assert.throws(
      () => createVerifiedWebInteractionPair(verifier),
      (error: unknown) =>
        error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
    );
  }
  assert.equal(reads, 0);
});

test("only the trusted application boundary can issue an interaction context", () => {
  const pair = createVerifiedWebInteractionPair({
    verify(evidence: { readonly routeKey: string }) {
      assert.equal(evidence.routeKey, "server-resolved-route");
      return { applicationId: "web", conversationId: "conversation-alpha" };
    },
  });
  const verified = pair.issuer.verify({ routeKey: "server-resolved-route" });
  assert.equal(pair.acceptor.accept(verified), verified);
  assert.throws(
    () => pair.acceptor.accept({ ...verified }),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
  );
  assert.throws(
    () => pair.acceptor.accept({
      applicationId: "web",
      conversationId: "conversation-alpha",
    }),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
  );
});

test("malformed or unavailable interaction metadata fails closed", () => {
  const malformed = interactionIssuer({
    verify() {
      return { applicationId: "web", conversationId: "" };
    },
  });
  assert.throws(
    () => malformed.verify(undefined),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
  );

  const unavailable = interactionIssuer({
    verify(): never {
      throw new Error("provider lookup failed");
    },
  });
  assert.throws(
    () => unavailable.verify(undefined),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError && error.code === "VERIFIER_UNAVAILABLE",
  );
});

test("interaction identity preserves exact Unicode scalars and enforces UTF-8 byte bounds", () => {
  const verify = (applicationId: string, conversationId: string) => interactionIssuer({
    verify() {
      return { applicationId, conversationId };
    },
  }).verify(undefined);

  const exact = verify("\ufeffweb\n", "e\u0301");
  assert.equal(exact.applicationId, "\ufeffweb\n");
  assert.equal(exact.conversationId, "e\u0301");
  assert.equal(verify("web", "a".repeat(1_024)).conversationId, "a".repeat(1_024));
  assert.equal(verify("web", "\u00e9".repeat(512)).conversationId, "\u00e9".repeat(512));
  assert.equal(verify("web", "\u{1f600}".repeat(256)).conversationId, "\u{1f600}".repeat(256));
  assert.notEqual(verify("web", "\u00e9").conversationId, verify("web", "e\u0301").conversationId);

  for (const [applicationId, conversationId] of [
    ["\ud800", "conversation"],
    ["web", "\udc00"],
    ["web", "a".repeat(1_025)],
    ["web", "\u00e9".repeat(513)],
    ["web", "\u{1f600}".repeat(257)],
  ] as const) {
    assert.throws(
      () => verify(applicationId, conversationId),
      (error: unknown) =>
        error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
    );
  }
});

test("unreadable interaction claims are classified as invalid context", () => {
  let trapRuns = 0;
  const boundary = interactionIssuer({
    verify() {
      return new Proxy({}, {
        get() {
          trapRuns += 1;
          throw new Error("hostile context getter");
        },
      }) as never;
    },
  });

  assert.throws(
    () => boundary.verify(undefined),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
  );
  assert.equal(trapRuns, 0, "context validation must not execute identity-field traps");
});

test("interaction claims must be exact plain data without accessors", () => {
  let getterRuns = 0;
  const accessorClaims = Object.defineProperty({ conversationId: "conversation" }, "applicationId", {
    enumerable: true,
    get() {
      getterRuns += 1;
      return "web";
    },
  });
  const verifyClaims = (claims: unknown) => interactionIssuer({
    verify() {
      return claims as never;
    },
  }).verify(undefined);

  assert.throws(
    () => verifyClaims(accessorClaims),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
  );
  assert.equal(getterRuns, 0, "context accessors must never execute");

  for (const claims of [
    { applicationId: "web", conversationId: "conversation", extra: "forbidden" },
    Object.assign(Object.create({ inherited: true }), {
      applicationId: "web",
      conversationId: "conversation",
    }),
  ]) {
    assert.throws(
      () => verifyClaims(claims),
      (error: unknown) =>
        error instanceof WebInteractionVerificationError && error.code === "INVALID_CONTEXT",
    );
  }
});

test("hostile interaction verifier failures are unavailable without coercion", () => {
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
  const boundary = interactionIssuer({
    verify(): never {
      throw thrown;
    },
  });
  assert.throws(
    () => boundary.verify(undefined),
    (error: unknown) =>
      error instanceof WebInteractionVerificationError &&
      error.code === "VERIFIER_UNAVAILABLE" &&
      error.message === "trusted Web interaction verifier failed",
  );
  assert.equal(trapRuns, 0);
});

test("typed interaction verifier failures retain their exact classification", () => {
  const expected = new WebInteractionVerificationError("INVALID_CONTEXT", "provider rejected the route");
  const boundary = interactionIssuer({
    verify(): never {
      throw expected;
    },
  });
  assert.throws(() => boundary.verify(undefined), (error: unknown) => error === expected);
});
