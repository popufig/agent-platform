import type {
  PreparedRouteHealthObservation,
  PreparedRoutePhysicalAttestation,
  PreparedRouteStartupAttestationSnapshot,
  RigRouteLifecycleSnapshot,
} from "./control-plane-authority.ts";
import type { AgentSpec, SessionRoute } from "./fleet.ts";

/** Narrow authority surface used by Web's continuing route-admission proof. */
export interface WebDockerRouteAuthority {
  assertCurrentRoute(route: SessionRoute): void;
  getRouteLifecycle(routeId: string): RigRouteLifecycleSnapshot | null;
  getPreparedRouteStartupAttestation(routeId: string): PreparedRouteStartupAttestationSnapshot | null;
}

function sameStringMap(
  actual: Readonly<Record<string, string>>,
  expected: Readonly<Record<string, string>>,
): boolean {
  const actualEntries = Object.entries(actual).sort(([a], [b]) => a.localeCompare(b));
  const expectedEntries = Object.entries(expected).sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify(actualEntries) === JSON.stringify(expectedEntries);
}

function canonicalMounts(value: PreparedRoutePhysicalAttestation["bindMounts"]): string {
  return JSON.stringify(
    value
      .map((mount) => ({
        source: mount.source,
        destination: mount.destination,
        mode: mount.mode,
      }))
      .sort((a, b) => a.destination.localeCompare(b.destination)),
  );
}

function canonicalPorts(value: PreparedRoutePhysicalAttestation["publishedPorts"]): string {
  return JSON.stringify(
    value
      .map((port) => ({
        hostIp: port.hostIp,
        hostPort: port.hostPort,
        guestPort: port.guestPort,
        protocol: port.protocol,
      }))
      .sort((a, b) =>
        a.guestPort - b.guestPort || a.hostPort - b.hostPort || a.protocol.localeCompare(b.protocol)
      ),
  );
}

function assertAcceptedHealth(
  slotId: string,
  source: "durable HEALTHY receipt" | "continuing authenticated Health",
  health: PreparedRouteHealthObservation,
): void {
  if (
    health.root !== "/" ||
    health.openat2ResolveSupported !== true ||
    health.isolated !== true ||
    health.networkIsolated !== true ||
    health.tenantExecHardened !== true
  ) {
    throw new Error(
      `slot ${slotId}: ${source} did not prove root=/, openat2, ` +
        "mount isolation, network isolation, and hardened tenant execution",
    );
  }
}

function assertCompleteActiveStartup(
  spec: AgentSpec,
  route: SessionRoute,
  lifecycle: RigRouteLifecycleSnapshot,
  startup: PreparedRouteStartupAttestationSnapshot,
): void {
  const identityMismatches = [
    ["orgId", lifecycle.orgId, route.orgId],
    ["agentId", lifecycle.agentId, route.agentId],
    ["sessionId", lifecycle.sessionId, route.sessionId],
    ["scopeId", lifecycle.scopeId, route.scopeId],
    ["scopeEpoch", lifecycle.scopeEpoch, route.scopeEpoch],
    ["batchId", lifecycle.batchId, route.batchId],
    ["batchMemberOrdinal", lifecycle.batchMemberOrdinal, route.batchMemberOrdinal],
    ["deploymentEpoch", lifecycle.deploymentEpoch, route.deploymentEpoch],
    ["routeId", lifecycle.routeId, route.routeId],
    ["generation", lifecycle.generation, route.generation],
    ["lifecycleRigSlotId", lifecycle.rigSlotId, route.rigSlotId],
    ["routeRigSlotId", route.rigSlotId, spec.id],
    ["routeSlotId", route.slotId, spec.id],
    ["sandboxInstanceId", lifecycle.sandboxInstanceId, route.sandboxInstanceId],
    ["configRevision", lifecycle.configRevision, route.configRevision],
    ["transport", lifecycle.transport, route.transport],
  ].filter(([, actual, expected]) => actual !== expected);
  if (identityMismatches.length > 0) {
    throw new Error(
      `slot ${spec.id}: route lifecycle identity mismatch in ` +
        identityMismatches.map(([field]) => field).join(", "),
    );
  }
  if (lifecycle.routeState !== "ACTIVE") {
    throw new Error(`slot ${spec.id}: route ${route.routeId} is ${lifecycle.routeState}, not ACTIVE`);
  }
  if (lifecycle.startupState !== "ACTIVE") {
    throw new Error(
      `slot ${spec.id}: route ${route.routeId} startup is ${lifecycle.startupState}, not ACTIVE`,
    );
  }

  const startupMismatches = [
    ["orgId", startup.orgId, route.orgId],
    ["agentId", startup.agentId, route.agentId],
    ["sessionId", startup.sessionId, route.sessionId],
    ["scopeId", startup.scopeId, route.scopeId],
    ["scopeEpoch", startup.scopeEpoch, route.scopeEpoch],
    ["batchId", startup.batchId, route.batchId],
    ["batchMemberOrdinal", startup.batchMemberOrdinal, route.batchMemberOrdinal],
    ["deploymentEpoch", startup.deploymentEpoch, route.deploymentEpoch],
    ["routeId", startup.routeId, route.routeId],
    ["generation", startup.generation, route.generation],
    ["sandboxInstanceId", startup.sandboxInstanceId, route.sandboxInstanceId],
    ["configRevision", startup.configRevision, route.configRevision],
    ["containerName", startup.containerName, route.containerName],
    ["bootstrapRef", startup.bootstrapRef, route.bootstrapRef],
    ["expectedWorkspaceManifestId", startup.expectedWorkspaceManifestId, route.expectedWorkspaceManifestId],
    ["expectedWorkspaceRevision", startup.expectedWorkspaceRevision, route.expectedWorkspaceRevision],
    ["baseImageDigest", startup.baseImageDigest, route.baseImageDigest],
    ["labelSetDigest", startup.labelSetDigest, route.labelSetDigest],
    ["skillsMountSource", startup.skillsMountSource, route.skillsMountSource],
    ["workspaceMountSource", startup.workspaceMountSource, route.workspaceMountSource],
    ["transport", startup.transport, route.transport],
    ["hostIp", startup.hostIp, route.hostIp],
    ["hostPort", startup.hostPort, route.hostPort],
    ["guestPort", startup.guestPort, route.guestPort],
    ["specConfigRevision", route.configRevision, spec.configRevision],
    ["specAgentId", route.agentId, spec.agentId],
    ["specSessionId", route.sessionId, spec.sessionId],
    ["specConfigVersion", route.configVersion, spec.configVersion],
    ["specConfigDigest", route.configDigest, spec.configDigest],
    ["specResolvedBundleDigest", route.resolvedBundleDigest, spec.resolvedBundleDigest],
    ["specHostPort", route.hostPort, spec.daemonPort],
  ].filter(([, actual, expected]) => actual !== expected);
  if (startupMismatches.length > 0) {
    throw new Error(
      `slot ${spec.id}: startup attestation identity mismatch in ` +
        startupMismatches.map(([field]) => field).join(", "),
    );
  }
  if (!sameStringMap(startup.labelSet, route.labelSet)) {
    throw new Error(`slot ${spec.id}: startup platform-label set does not match route authority`);
  }

  const intendedMounts = [
    { source: route.bootstrapRef, destination: "/rig-token" as const, mode: "rw" as const },
    { source: route.skillsMountSource, destination: "/skills-src" as const, mode: "ro" as const },
    { source: route.workspaceMountSource, destination: "/sessions/one" as const, mode: "rw" as const },
  ];
  const intendedPorts = [{
    hostIp: route.hostIp,
    hostPort: route.hostPort,
    guestPort: route.guestPort,
    protocol: "tcp" as const,
  }];
  if (startup.bindMounts.length !== 3 || canonicalMounts(startup.bindMounts) !== canonicalMounts(intendedMounts)) {
    throw new Error(`slot ${spec.id}: startup attestation does not contain the exact three-bind set`);
  }
  if (
    startup.publishedPorts.length !== 1 ||
    canonicalPorts(startup.publishedPorts) !== canonicalPorts(intendedPorts)
  ) {
    throw new Error(`slot ${spec.id}: startup attestation does not contain the sole loopback management port`);
  }

  if (
    startup.state !== "ACTIVE" ||
    startup.containerId === null ||
    startup.allocatedAtMs === null ||
    startup.allocationObservedRunning !== false ||
    startup.allocationObservedPaused !== false ||
    startup.allocationBindingDigest === null ||
    startup.healthTtlMs === null ||
    startup.healthTtlMs <= 0 ||
    startup.healthDeadlineAtMs === null ||
    startup.healthDeadlineAtMs <= startup.allocatedAtMs ||
    startup.healthAuthenticated !== true ||
    startup.healthObservation === null ||
    startup.healthObservationDigest === null ||
    startup.healthyAtMs === null ||
    startup.healthyAtMs < startup.allocatedAtMs ||
    startup.healthyAtMs > startup.healthDeadlineAtMs ||
    startup.healthObservedRunning !== true ||
    startup.healthObservedPaused !== false ||
    startup.healthBindingDigest === null
  ) {
    throw new Error(
      `slot ${spec.id}: ACTIVE route ${route.routeId} lacks a complete durable ALLOCATED and HEALTHY attestation`,
    );
  }
  assertAcceptedHealth(spec.id, "durable HEALTHY receipt", startup.healthObservation);
  if (
    lifecycle.allocatedContainerId !== startup.containerId ||
    lifecycle.allocatedContainerName !== startup.containerName ||
    lifecycle.allocatedHostIp !== startup.hostIp ||
    lifecycle.allocatedHostPort !== startup.hostPort ||
    lifecycle.allocatedGuestPort !== startup.guestPort
  ) {
    throw new Error(`slot ${spec.id}: lifecycle and startup allocation receipts disagree`);
  }
  if (lifecycle.startupCleanupState !== null || lifecycle.startupCleanupReason !== null) {
    throw new Error(`slot ${spec.id}: ACTIVE route unexpectedly carries prepared-startup cleanup authority`);
  }
}

/**
 * Complete Web's continuing admission proof after route-token-authenticated Health and
 * exact Docker reinspection. This is not the first activation receipt: only the control
 * plane's durable ALLOCATED/HEALTHY chain and whole-batch activation can publish a route.
 */
export function assertCurrentWebDockerRouteBinding(
  authority: WebDockerRouteAuthority,
  spec: AgentSpec,
  route: SessionRoute,
  health: PreparedRouteHealthObservation,
  observed: PreparedRoutePhysicalAttestation,
): void {
  // buildSlot performed the pre-Health CAS. Recheck immediately after the caller's
  // physical inspection before trusting any lifecycle/startup snapshot below.
  authority.assertCurrentRoute(route);
  assertAcceptedHealth(spec.id, "continuing authenticated Health", health);

  const lifecycle = authority.getRouteLifecycle(route.routeId);
  if (!lifecycle) {
    throw new Error(`slot ${spec.id}: current route ${route.routeId} has no lifecycle record`);
  }
  const startup = authority.getPreparedRouteStartupAttestation(route.routeId);
  if (!startup) {
    throw new Error(`slot ${spec.id}: current route ${route.routeId} has no durable startup attestation`);
  }
  assertCompleteActiveStartup(spec, route, lifecycle, startup);

  if (
    observed.containerId !== startup.containerId ||
    observed.containerName !== startup.containerName ||
    observed.baseImageDigest !== startup.baseImageDigest
  ) {
    throw new Error(`slot ${spec.id}: post-Health Docker identity does not match the durable allocation receipt`);
  }
  if (!sameStringMap(observed.platformLabels, startup.labelSet)) {
    throw new Error(`slot ${spec.id}: post-Health Docker platform labels do not exactly match route authority`);
  }
  if (
    observed.bindMounts.length !== 3 ||
    canonicalMounts(observed.bindMounts) !== canonicalMounts(startup.bindMounts)
  ) {
    throw new Error(`slot ${spec.id}: post-Health Docker bind mounts do not exactly match route authority`);
  }
  if (
    observed.publishedPorts.length !== 1 ||
    canonicalPorts(observed.publishedPorts) !== canonicalPorts(startup.publishedPorts)
  ) {
    throw new Error(`slot ${spec.id}: post-Health Docker port binding does not exactly match route authority`);
  }
  if (observed.observedRunning !== true || observed.observedPaused !== false) {
    throw new Error(`slot ${spec.id}: post-Health Docker state is not running and unpaused`);
  }

  // This CAS occurs after Health, Docker inspection, and every immutable comparison.
  // A route/container/port substitution or old-first retirement in that interval must
  // never admit the stale slot on the strength of an earlier snapshot.
  authority.assertCurrentRoute(route);
}
