import * as crypto from "node:crypto";
import assert from "node:assert/strict";
import {
  type PreparedRouteBatch,
  type PreparedRouteHealthObservation,
  type PreparedRouteHealthyReceipt,
  type PreparedRoutePhysicalAttestation,
  type RigControlPlaneAuthority,
  type RouteCredential,
  type RouteSpec,
} from "./control-plane-authority.ts";

const TEST_SERVICE_PRINCIPAL = "service:test/prepared-route";
const TEST_HEALTH_OBSERVATION: PreparedRouteHealthObservation = Object.freeze({
  root: "/",
  openat2ResolveSupported: true,
  kernel: "authority-test-kernel",
  isolated: true,
  networkIsolated: true,
  tenantExecHardened: true,
});

export function syntheticRouteSpecInfrastructureForTests(
  namespace: string,
  hostPort: number,
): Pick<
  RouteSpec,
  | "baseImageDigest"
  | "bootstrapBaseRoot"
  | "skillsMountSource"
  | "workspaceBaseRoot"
  | "hostIp"
  | "hostPort"
  | "guestPort"
> {
  const namespaceDigest = crypto.createHash("sha256").update(namespace).digest("hex");
  const root = `/tmp/agent-platform-authority-tests/${namespaceDigest}`;
  return Object.freeze({
    baseImageDigest: crypto.createHash("sha256").update(`authority-test-image:${namespace}`).digest("hex"),
    bootstrapBaseRoot: `${root}/bootstrap`,
    skillsMountSource: `${root}/skills`,
    workspaceBaseRoot: `${root}/workspaces`,
    hostIp: "127.0.0.1",
    hostPort,
    guestPort: 9090,
  });
}

function physicalAttestation(
  route: RouteCredential,
  observedRunning: boolean,
): PreparedRoutePhysicalAttestation {
  return Object.freeze({
    containerName: route.containerName,
    containerId: crypto.createHash("sha256").update(route.routeId).digest("hex"),
    baseImageDigest: route.baseImageDigest,
    platformLabels: route.labelSet,
    bindMounts: Object.freeze([
      Object.freeze({ source: route.bootstrapRef, destination: "/rig-token" as const, mode: "rw" as const }),
      Object.freeze({ source: route.skillsMountSource, destination: "/skills-src" as const, mode: "ro" as const }),
      Object.freeze({ source: route.workspaceMountSource, destination: "/sessions/one" as const, mode: "rw" as const }),
    ]),
    publishedPorts: Object.freeze([
      Object.freeze({
        hostIp: route.hostIp,
        hostPort: route.hostPort,
        guestPort: route.guestPort,
        protocol: "tcp" as const,
      }),
    ]),
    observedRunning,
    observedPaused: false,
  });
}

/**
 * Authority-only tests have no real sandbox to hydrate, create, inspect, start, or
 * Health-check. They still cross the exact v11 restore, stopped ALLOCATED,
 * authenticated HEALTHY, post-Health inspection, and ordered whole-batch activation
 * gates with explicit synthetic receipts. Production code must never import this module.
 */
export function unsafeActivatePreparedRouteBatchForTests(
  authority: RigControlPlaneAuthority,
  batch: PreparedRouteBatch,
): readonly RouteCredential[] {
  const healthyReceipts: PreparedRouteHealthyReceipt[] = [];
  for (const route of batch.routes) {
    const intended = authority.getPreparedRouteStartupAttestation(route.routeId);
    assert.ok(intended, "prepared route must have an explicit INTENDED startup row");
    assert.equal(intended.state, "INTENDED");
    assert.equal(intended.expectedWorkspaceManifestId, route.expectedWorkspaceManifestId);
    assert.equal(intended.expectedWorkspaceRevision, route.expectedWorkspaceRevision);

    const lease = authority.beginServicePreparedRouteRestore(batch, route, {
      mutationId: `test_restore_${crypto.randomUUID()}`,
      servicePrincipalId: TEST_SERVICE_PRINCIPAL,
      traceId: `trace_test_restore_${crypto.randomUUID()}`,
      leaseTtlMs: 30_000,
    });
    const plan = authority.planWorkspaceRestore(lease);
    assert.equal(plan.expectedWorkspaceRevision, route.expectedWorkspaceRevision);
    if (route.expectedWorkspaceManifestId === null) {
      assert.equal(plan.kind, "CLEAN", "null frozen Workspace manifest requires an exact clean restore");
    } else {
      assert.equal(plan.kind, "BUNDLE", "non-null frozen Workspace manifest requires its exact bundle restore");
      assert.equal(plan.manifestId, route.expectedWorkspaceManifestId);
    }
    authority.finishMutation(lease, { workspaceRestore: plan });

    const stopped = physicalAttestation(route, false);
    const allocated = authority.recordPreparedRouteAllocated(batch, route, {
      ...stopped,
      healthTtlMs: 10_000,
    });
    assert.deepEqual(
      authority.recordPreparedRouteAllocated(batch, route, { ...stopped, healthTtlMs: 10_000 }),
      allocated,
      "byte-identical ALLOCATED replay must return the exact durable receipt",
    );

    const running = physicalAttestation(route, true);
    const healthy = authority.recordPreparedRouteHealthy(batch, route, {
      ...running,
      authenticated: true,
      observation: TEST_HEALTH_OBSERVATION,
    });
    assert.deepEqual(
      authority.recordPreparedRouteHealthy(batch, route, {
        ...running,
        authenticated: true,
        observation: TEST_HEALTH_OBSERVATION,
      }),
      healthy,
      "byte-identical HEALTHY replay must return the exact durable receipt",
    );
    healthyReceipts.push(healthy);
  }
  return authority.activatePreparedRouteBatch(batch, healthyReceipts);
}
