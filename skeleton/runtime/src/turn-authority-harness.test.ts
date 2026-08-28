import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import test from "node:test";
import { createModels, fauxAssistantMessage, fauxProvider, fauxToolCall, Type } from "@earendil-works/pi-ai";
import { AgentHarness, Session, type AgentTool, type ExecutionEnv } from "@earendil-works/pi-agent-core";
import { AuthoritySessionBackend } from "./authority-session-backend.ts";
import {
  AuthorityError,
  RigControlPlaneAuthority,
  type MutationLease,
  type RouteCredential,
} from "./control-plane-authority.ts";
import { FencedSessionStorage } from "./fenced-session-storage.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import {
  syntheticRouteSpecInfrastructureForTests,
  unsafeActivatePreparedRouteBatchForTests,
} from "./authority-test-route-support.ts";

const TEST_MODEL_PROFILE = Object.freeze({
  modelProfileId: "test-model-profile-v1",
  modelProfileDigest: "3".repeat(64),
});

function configPrecondition(product: ExplicitRigProductBootstrap, agentId: string) {
  const resolved = product.resolveCurrentConfigurationAssets(agentId);
  return { expectedConfigVersion: resolved.configVersion, expectedConfigDigest: resolved.configDigest };
}

type HarnessKey = { readonly orgId: string; readonly agentId: string; readonly sessionId: string };

function findAuthorityError(error: unknown, seen = new Set<unknown>()): AuthorityError | undefined {
  if (error instanceof AuthorityError) return error;
  if (typeof error !== "object" || error === null || seen.has(error)) return undefined;
  seen.add(error);
  if (error instanceof AggregateError) {
    for (const nested of error.errors) {
      const found = findAuthorityError(nested, seen);
      if (found) return found;
    }
  }
  return "cause" in error ? findAuthorityError((error as { cause?: unknown }).cause, seen) : undefined;
}

function begin(
  authority: RigControlPlaneAuthority,
  product: ExplicitRigProductBootstrap,
  route: RouteCredential,
  turnId: string,
): MutationLease {
  return authority.beginTurn(route, {
    ...TEST_MODEL_PROFILE,
    turnId,
    purpose: "HARNESS_TEST",
    ingress: { text: "hello" },
    actorAssertionId: product.authorizeSessionMessage(route.agentId, route.sessionId).actorAssertionId,
    leaseTtlMs: 10_000,
  });
}

function harnessFor(
  authority: RigControlPlaneAuthority,
  route: RouteCredential,
  key: HarnessKey,
  tools: readonly AgentTool[] = [],
) {
  const models = createModels();
  const faux = fauxProvider({ provider: `faux-${Math.random()}` });
  models.setProvider(faux.provider);
  const storage = new FencedSessionStorage({
    metadata: { id: key.sessionId, createdAt: new Date().toISOString() },
    backend: new AuthoritySessionBackend(authority, key),
  });
  const harness = new AgentHarness({
    models,
    env: {} as ExecutionEnv,
    session: new Session(storage),
    model: faux.getModel(),
    tools: [...tools],
    // AgentHarness 0.80.10 does not expose a toolExecution option. Its loop
    // treats the absent option as parallel unless any tool in the batch declares
    // executionMode="sequential". The Stage 04 gate below pins the all-parallel
    // observable contract and will fail if a dependency update serializes it.
    systemPrompt: "test",
  });
  harness.on("before_provider_request", async () => {
    await storage.assertCurrentMutation();
    return undefined;
  });
  harness.on("tool_call", async () => {
    await storage.assertCurrentMutation();
    return undefined;
  });
  return { faux, harness, storage };
}

test("real AgentHarness cannot publish assistant or failure-report rows after mid-model trusted controller crash recovery", async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-harness-o12-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-harness-model" });
  const agent = product.createAgent("Harness Model Agent");
  const session = product.createSession(agent.agentId);
  const key = { orgId: session.orgId, agentId: session.agentId, sessionId: session.sessionId };
  const authority = new RigControlPlaneAuthority(databasePath);
  try {
    const firstBatch = authority.prepareRouteBatch({
      scopeId: "scope",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        {
          ...key,
          rigSlotId: "slot",
          ...configPrecondition(product, key.agentId),
          ...syntheticRouteSpecInfrastructureForTests("harness-mid-model-old", 9_999),
        },
      ],
    });
    const [oldRoute] = unsafeActivatePreparedRouteBatchForTests(authority, firstBatch);
    const old = harnessFor(authority, oldRoute!, key);
    let providerStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      providerStarted = resolve;
    });
    let releaseProvider!: () => void;
    const providerGate = new Promise<void>((resolve) => {
      releaseProvider = resolve;
    });
    old.faux.setResponses([
      async () => {
        providerStarted();
        await providerGate;
        return fauxAssistantMessage("must not commit");
      },
    ]);

    const oldLease = begin(authority, product, oldRoute!, "turn-mid-model");
    const run = old.storage.runWithMutationContext(oldLease, () => old.harness.prompt("hello"));
    await started;
    const lifecycle = authority.getRouteLifecycle(oldRoute!.routeId);
    assert.ok(lifecycle?.allocatedContainerId, "ACTIVE synthetic route must retain its exact ALLOCATED container id");
    const recovered = authority.recoverRouteAfterControllerCrash({
      orgId: oldRoute!.orgId,
      agentId: oldRoute!.agentId,
      sessionId: oldRoute!.sessionId,
      scopeId: oldRoute!.scopeId,
      scopeEpoch: oldRoute!.scopeEpoch,
      batchId: oldRoute!.batchId,
      deploymentEpoch: oldRoute!.deploymentEpoch,
      routeId: oldRoute!.routeId,
      generation: oldRoute!.generation,
      sandboxInstanceId: oldRoute!.sandboxInstanceId,
      allocatedContainerId: lifecycle.allocatedContainerId,
      retirementId: null,
      recoveryOperationId: "recovery-harness-mid-model-controller-crash",
      servicePrincipalId: "service:test/harness-controller-recovery",
      traceId: "trace-harness-mid-model-controller-recovery",
    });
    assert.deepEqual(
      {
        recoveryKind: recovered.recoveryKind,
        priorRouteState: recovered.priorRouteState,
        resultRouteState: recovered.resultRouteState,
        abortedMutationId: recovered.abortedMutationId,
        abortReason: recovered.abortReason,
        servicePrincipalId: recovered.servicePrincipalId,
        traceId: recovered.traceId,
      },
      {
        recoveryKind: "ACTIVE_MUTATION_ABORTED",
        priorRouteState: "ACTIVE",
        resultRouteState: "RETIRED",
        abortedMutationId: oldLease.turnId,
        abortReason: "CONTROLLER_CRASH_RECOVERY",
        servicePrincipalId: "service:test/harness-controller-recovery",
        traceId: "trace-harness-mid-model-controller-recovery",
      },
    );
    assert.deepEqual(authority.loadActiveRoutes("scope"), []);
    const replacement = authority.prepareRouteBatch({
      scopeId: "scope",
      expectedScopeEpoch: 2,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        {
          ...key,
          rigSlotId: "slot",
          ...configPrecondition(product, key.agentId),
          ...syntheticRouteSpecInfrastructureForTests("harness-mid-model-replacement", 9_999),
        },
      ],
    });
    releaseProvider();
    await assert.rejects(run, (error: unknown) => findAuthorityError(error)?.code === "MUTATION_NOT_RUNNING");
    assert.throws(() => authority.finishMutation(oldLease), (error: unknown) => {
      return error instanceof AuthorityError && error.code === "MUTATION_NOT_RUNNING";
    });
    assert.deepEqual(authority.readCommittedTranscript(key), []);
    const abortedAudit = authority.listStagedTranscriptAudit(key);
    assert.ok(abortedAudit.length > 0, "the blocked old Harness must leave attributed staging evidence");
    assert.ok(
      abortedAudit.every((entry) => {
        return entry.visibility === "ABORTED" && entry.abortReason === "CONTROLLER_CRASH_RECOVERY";
      }),
      "controller recovery keeps all old Harness staging auditable and unpublished",
    );

    const [freshRoute] = unsafeActivatePreparedRouteBatchForTests(authority, replacement);
    const fresh = harnessFor(authority, freshRoute!, key);
    fresh.faux.setResponses([fauxAssistantMessage("fresh commits")]);
    const freshLease = begin(authority, product, freshRoute!, "turn-fresh");
    await fresh.storage.runWithMutationContext(freshLease, () => fresh.harness.prompt("hello again"));
    authority.finishMutation(freshLease);
    assert.equal(authority.readCommittedTranscript(key).length, 2, "fresh user and assistant rows commit together");
  } finally {
    authority.close();
    product.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("a durably aborted real AgentHarness cannot turn cancellation output into a commit", async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-harness-abort-o12-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-harness-abort" });
  const agent = product.createAgent("Harness Abort Agent");
  const session = product.createSession(agent.agentId);
  const key = { orgId: session.orgId, agentId: session.agentId, sessionId: session.sessionId };
  const authority = new RigControlPlaneAuthority(databasePath);
  try {
    const prepared = authority.prepareRouteBatch({
      scopeId: "scope",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        {
          ...key,
          rigSlotId: "slot",
          ...configPrecondition(product, key.agentId),
          ...syntheticRouteSpecInfrastructureForTests("harness-operator-abort-old", 9_999),
        },
      ],
    });
    const [route] = unsafeActivatePreparedRouteBatchForTests(authority, prepared);
    const current = harnessFor(authority, route!, key);
    let providerStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      providerStarted = resolve;
    });
    let releaseProvider!: () => void;
    const providerGate = new Promise<void>((resolve) => {
      releaseProvider = resolve;
    });
    current.faux.setResponses([
      async () => {
        providerStarted();
        await providerGate;
        return fauxAssistantMessage("cancelled reply must not commit");
      },
    ]);

    const lease = begin(authority, product, route!, "turn-operator-abort");
    const run = current.storage.runWithMutationContext(lease, () => current.harness.prompt("stop me"));
    await started;
    assert.equal(authority.abortMutation(lease, "OPERATOR_ABORT"), true);

    // The durable TURN abort atomically retires its tainted route, so a different
    // controller may prepare replacement while cancellation unwinds. The old
    // Harness still must not return to the healthy pool after it settles.
    const peer = new RigControlPlaneAuthority(databasePath);
    try {
      peer.prepareRouteBatch({
        scopeId: "scope",
        expectedScopeEpoch: 2,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [
          {
            ...key,
            rigSlotId: "slot",
            ...configPrecondition(product, key.agentId),
            ...syntheticRouteSpecInfrastructureForTests("harness-operator-abort-replacement", 9_999),
          },
        ],
      });
    } finally {
      peer.close();
    }
    assert.throws(
      () => authority.assertCurrentRoute(route!),
      (error: unknown) => error instanceof AuthorityError && error.code === "ROUTE_NOT_CURRENT",
      "post-abort release must recheck and poison a route superseded during Harness unwind",
    );

    const aborting = current.harness.abort();
    releaseProvider();
    await Promise.allSettled([aborting, run]);

    assert.throws(
      () => authority.finishMutation(lease),
      (error: unknown) => error instanceof AuthorityError && error.code === "MUTATION_NOT_RUNNING",
    );
    assert.deepEqual(authority.readCommittedTranscript(key), []);
    assert.ok(
      authority.listStagedTranscriptAudit(key).every((entry) => entry.visibility === "ABORTED"),
      "all pre-cancellation staging remains auditable but unpublished",
    );
  } finally {
    authority.close();
    product.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("parallel tools finish out of order but publish unique source-ordered action sequences", { timeout: 15_000 }, async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-harness-parallel-tools-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-harness-parallel-tools" });
  const agent = product.createAgent("Harness Parallel Tool Agent");
  const session = product.createSession(agent.agentId);
  const key = { orgId: session.orgId, agentId: session.agentId, sessionId: session.sessionId };
  const authority = new RigControlPlaneAuthority(databasePath);
  let releaseSlow: () => void = () => {};
  let turnRun: Promise<unknown> | undefined;
  try {
    const prepared = authority.prepareRouteBatch({
      scopeId: "scope",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        {
          ...key,
          rigSlotId: "slot",
          ...configPrecondition(product, key.agentId),
          ...syntheticRouteSpecInfrastructureForTests("harness-parallel-tools", 9_999),
        },
      ],
    });
    const [route] = unsafeActivatePreparedRouteBatchForTests(authority, prepared);
    assert.ok(route);

    const parameters = Type.Object({});
    let markSlowStarted!: () => void;
    const slowStarted = new Promise<void>((resolve) => { markSlowStarted = resolve; });
    let markFastFinished!: () => void;
    const fastFinished = new Promise<void>((resolve) => { markFastFinished = resolve; });
    const slowGate = new Promise<void>((resolve) => { releaseSlow = resolve; });
    const completionOrder: string[] = [];
    const tools: AgentTool[] = [
      {
        name: "slow_tool",
        label: "Slow tool",
        description: "A deterministic first source-order tool that finishes second",
        parameters,
        execute: async () => {
          markSlowStarted();
          await slowGate;
          completionOrder.push("slow_tool");
          return { content: [{ type: "text", text: "slow result" }], details: undefined };
        },
      },
      {
        name: "fast_tool",
        label: "Fast tool",
        description: "A deterministic second source-order tool that finishes first",
        parameters,
        execute: async () => {
          completionOrder.push("fast_tool");
          markFastFinished();
          return { content: [{ type: "text", text: "fast result" }], details: undefined };
        },
      },
    ];
    assert.ok(
      tools.every((tool) => (tool as AgentTool & { executionMode?: string }).executionMode === undefined),
      "this gate covers a batch whose tools all permit parallel execution",
    );
    const current = harnessFor(authority, route, key, tools);
    const slowCall = fauxToolCall("slow_tool", {}, { id: "slow-call" });
    const fastCall = fauxToolCall("fast_tool", {}, { id: "fast-call" });
    current.faux.setResponses([
      fauxAssistantMessage([slowCall, fastCall]),
      fauxAssistantMessage("parallel batch complete"),
    ]);

    const lease = begin(authority, product, route, "turn-parallel-tools");
    turnRun = current.storage.runWithMutationContext(lease, () => current.harness.prompt("run both tools"));
    await slowStarted;
    await Promise.race([
      fastFinished,
      new Promise<never>((_, reject) => {
        const timer = setTimeout(() => reject(new Error("fast tool did not finish while slow tool was blocked")), 2_000);
        timer.unref();
      }),
    ]);
    assert.deepEqual(completionOrder, ["fast_tool"], "the second source-order tool really finished first");
    releaseSlow();
    await turnRun;
    authority.finishMutation(lease);

    const committed = authority.readCommittedTranscript(key);
    assert.deepEqual(committed.map((entry) => entry.turnSequence), [1, 2, 3, 4, 5]);
    assert.deepEqual(committed.map((entry) => entry.sessionSequence), [1, 2, 3, 4, 5]);
    assert.equal(new Set(committed.map((entry) => entry.turnSequence)).size, committed.length);
    assert.equal(new Set(committed.map((entry) => entry.sessionSequence)).size, committed.length);
    assert.ok(committed.every((entry) => entry.actorId === lease.actorId), "every action retains the admitted actor");
    assert.ok(committed.every((entry) => entry.traceId === lease.traceId), "every action retains the admitted trace");

    const messageEntries = committed.map((entry) => entry.entry as {
      type?: string;
      message?: {
        role?: string;
        toolCallId?: string;
        toolName?: string;
      };
    });
    assert.ok(messageEntries.every((entry) => entry.type === "message" && entry.message));
    const messages = messageEntries.map((entry) => entry.message!);
    assert.deepEqual(messages.map((message) => message.role), [
      "user",
      "assistant",
      "toolResult",
      "toolResult",
      "assistant",
    ]);
    assert.deepEqual(
      messages.filter((message) => message.role === "toolResult").map((message) => ({
        toolCallId: message.toolCallId,
        toolName: message.toolName,
      })),
      [
        { toolCallId: slowCall.id, toolName: "slow_tool" },
        { toolCallId: fastCall.id, toolName: "fast_tool" },
      ],
      "durable tool results follow assistant source order, not completion order",
    );
    assert.deepEqual(completionOrder, ["fast_tool", "slow_tool"]);
  } finally {
    releaseSlow();
    if (turnRun) await Promise.allSettled([turnRun]);
    authority.close();
    product.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
