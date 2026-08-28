/**
 * RIG ONLY: an executable O12 control-plane authority contract.
 *
 * Production uses Postgres, CAS/object storage, and an external-effect broker. This
 * module deliberately implements only the transaction boundary those components
 * must preserve: a superseded generation cannot publish Transcript entries, a
 * Workspace manifest pointer, or external-effect intents.
 *
 * The database contains raw daemon activation tokens and route secrets because the
 * fleet-up and Web processes are separate in the rig. The file and its directory are
 * owner-only. Production credentials must instead use an in-process control-plane
 * handoff and must never be written to disk.
 */
import * as crypto from "node:crypto";
import * as nodePath from "node:path";
import type { DatabaseSync } from "node:sqlite";
import {
  PLATFORM_REGISTRY_COMPONENT_VERSION,
  SQLITE_NOW_MS,
  SqliteControlPlaneError,
  assertPlatformSessionExecutionSchema,
  isSqliteUnavailable,
  openControlPlaneWriterDatabase,
  sqliteNow,
} from "./platform/sqlite-control-plane.ts";

const AUTHORITY_SCHEMA_VERSION = 11;
const MAX_TTL_MS = 24 * 60 * 60 * 1_000;
const MAX_JSON_BYTES = 16 * 1024 * 1024;
const MAX_WORKSPACE_BUNDLE_BYTES = 1 * 1024 * 1024 * 1024;
const MAX_WORKSPACE_ENTRIES = 1_000_000;
const WORKSPACE_RETENTION_MS = 30 * 24 * 60 * 60 * 1_000;
const MAX_WORKSPACE_GRACE_MS = 365 * 24 * 60 * 60 * 1_000;
const MAX_WORKSPACE_RECONCILIATION_BATCH = 100;
const MAX_WORKSPACE_GC_BATCH = 100;
const MAX_ROUTE_LIFECYCLE_QUERY = 1_000;
const MAX_HEALTH_OBSERVATION_BYTES = 16 * 1024;
const MAX_PREPARED_HEALTH_TTL_MS = 30_000;

export type MutationKind = "TURN" | "ADMIN";
export type MutationStatus = "RUNNING" | "COMMITTED" | "ABORTED" | "STALE" | "EXPIRED";
export type ScopeState = "IDLE" | "PREPARING" | "ACTIVE" | "DRAINING";
export type RouteRetirementState =
  | "DRAINING"
  | "BOUND"
  | "FROZEN"
  | "CAPTURED"
  | "COMPUTE_LOST"
  | "REMOVED"
  | "CLEANED";
export type RouteRetirementOutcome = "CAPTURED" | "COMPUTE_LOST";
export type WorkspaceState = "ABSENT" | "PRESENT" | "EXPIRED";
export type WorkspaceCandidateState = "BUILDING" | "READY" | "ORPHANED" | "DELETING" | "DELETED";
export type WorkspaceOperationKind = "CAPTURE" | "RESTORE" | "EXPIRE" | "UPLOAD";
export type WorkspaceOperationState = "RUNNING" | "SUCCEEDED" | "FAILED" | "EXPIRED" | "ABORTED";
export type WorkspaceBackupState =
  | "RUNNING"
  | "COMMITTING"
  | "SUCCEEDED"
  | "FAILED"
  | "EXPIRED"
  | "ABORTED";
export type MutationAuthorityScope = "ROUTE" | "SESSION";
export type ControllerCrashRecoveryKind =
  | "ACTIVE_MUTATION_ABORTED"
  | "DRAINING_CAPTURE_ABORTED"
  | "EXPIRED_COMPUTE_CLAIMED";
export type PreparedRestoreCrashRecoveryState = "CLAIMED" | "COMPLETED";
export type PreparedRestoreCrashRecoveryResult = "FINISHED" | "TRUSTED_ABORTED";
export type PreparedRouteStartupState =
  | "INTENDED"
  | "ALLOCATED"
  | "HEALTHY"
  | "ACTIVE"
  | "CLEANUP_REQUIRED"
  | "FAILED";
export type PreparedRouteStartupCleanupOperationState = "RUNNING" | "COMPLETED";
export type PreparedRouteStartupCleanupCause =
  | "OWNER_FAILURE"
  | "TRUSTED_ABANDONMENT"
  | "DATABASE_TIME_EXPIRY";
export type PreparedRouteStartupCleanupState =
  | "CLAIMED"
  | "BOUND"
  | "COMPUTE_REMOVED"
  | "RESIDUE_REMOVED"
  | "COMPLETED";
export type StartupOrphanRecoveryState = "BOUND" | "REMOVED" | "ABSENT";
export type SessionAdminPurpose =
  | "WORKSPACE_UPLOAD"
  | "WORKSPACE_RESTORE"
  | "WORKSPACE_EXPIRE"
  | "WORKSPACE_EVICT_CAPTURE";

export type AuthorityErrorCode =
  | "INVALID_ARGUMENT"
  | "INSECURE_STATE_PATH"
  | "UNAVAILABLE"
  | "REGISTRY_NOT_INITIALIZED"
  | "SESSION_NOT_REGISTERED"
  | "SESSION_INACTIVE"
  | "CONFIG_NOT_PUBLISHED"
  | "ROUTE_CONFIG_STALE"
  | "ACTOR_ASSERTION_INVALID"
  | "ACTOR_ASSERTION_REPLAY"
  | "SCOPE_EPOCH_MISMATCH"
  | "BATCH_NOT_CURRENT"
  | "BATCH_EXPIRED"
  | "SCOPE_DRAIN_NOT_CURRENT"
  | "ROUTE_RETIREMENT_NOT_FOUND"
  | "ROUTE_RETIREMENT_STATE"
  | "PREPARED_RESTORE_REQUIRED"
  | "PREPARED_STARTUP_STATE"
  | "PREPARED_STARTUP_CONFLICT"
  | "PREPARED_STARTUP_CLEANUP_REQUIRED"
  | "STARTUP_IN_PROGRESS"
  | "RECOVERY_OPERATION_CONFLICT"
  | "STARTUP_ROUTE_NOT_CURRENT"
  | "ORPHAN_ALREADY_BOUND"
  | "ORPHAN_ROUTE_NOT_TERMINAL"
  | "ORPHAN_COMPUTE_CURRENT"
  | "INVALID_LEASE"
  | "ROUTE_NOT_CURRENT"
  | "ROUTE_EXPIRED"
  | "SESSION_OWNED_BY_OTHER_SCOPE"
  | "SESSION_BUSY"
  | "MUTATION_NOT_RUNNING"
  | "LEASE_EXPIRED"
  | "STALE_GENERATION"
  | "ENTRY_NOT_VISIBLE"
  | "TRANSCRIPT_HEAD_CONFLICT"
  | "WORKSPACE_HEAD_CONFLICT"
  | "WORKSPACE_CANDIDATE_NOT_FOUND"
  | "WORKSPACE_CANDIDATE_STATE"
  | "WORKSPACE_CLAIM_EXPIRED"
  | "WORKSPACE_DELETE_NOT_ALLOWED"
  | "WORKSPACE_RESTORE_STALE"
  | "WORKSPACE_NOT_PRESENT"
  | "WORKSPACE_NOT_EXPIRED"
  | "MAINTENANCE_ACTIVE"
  | "MAINTENANCE_NOT_HELD"
  | "DUPLICATE_ENTRY";

export interface StartupInProgressAuthorityDetail {
  readonly scopeId: string;
  readonly batchId: string;
  readonly prepareExpiresAtMs: number;
  readonly databaseNowMs: number;
}

export class AuthorityError extends Error {
  constructor(
    readonly code: AuthorityErrorCode,
    message: string,
    readonly detail: StartupInProgressAuthorityDetail | null = null,
  ) {
    super(message);
    this.name = "AuthorityError";
  }
}

export interface SessionKey {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
}

export interface RouteSpec extends SessionKey {
  /** Required fleet placement identity. It is never part of the product Session key. */
  readonly rigSlotId: string;
  /** Completed immutable binding precondition; never replaced with the current pointer silently. */
  readonly expectedConfigVersion: number;
  readonly expectedConfigDigest: string;
  readonly baseImageDigest: string;
  readonly bootstrapBaseRoot: string;
  readonly skillsMountSource: string;
  readonly workspaceBaseRoot: string;
  readonly hostIp: "127.0.0.1";
  readonly hostPort: number;
  readonly guestPort: 9090;
}

declare const routeCredentialBrand: unique symbol;
export interface RouteCredential extends SessionKey {
  readonly [routeCredentialBrand]: "RouteCredential";
  readonly rigSlotId: string;
  /** Authority-assigned stable member position in the complete prepared batch. */
  readonly batchMemberOrdinal: number;
  readonly sandboxInstanceId: string;
  readonly transport: string;
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  /** Invalidates every pre-restore credential even if a route/token snapshot is restored. */
  readonly deploymentEpoch: number;
  /** Opaque route identity; ordering this value has no authority meaning. */
  readonly routeId: string;
  /** Derived from the current immutable Agent config row; never caller supplied. */
  readonly configRevision: string;
  readonly configVersion: number;
  readonly configDigest: string;
  readonly resolvedBundleDigest: string;
  /** Monotonic per-Session generation allocated from platform_session_execution.next_generation. */
  readonly generation: number;
  readonly containerName: string;
  readonly bootstrapRef: string;
  /** Workspace head frozen atomically with INTENDED route creation. */
  readonly expectedWorkspaceManifestId: string | null;
  readonly expectedWorkspaceRevision: number;
  readonly baseImageDigest: string;
  readonly labelSetDigest: string;
  readonly labelSet: Readonly<Record<string, string>>;
  readonly skillsMountSource: string;
  readonly workspaceMountSource: string;
  readonly hostIp: "127.0.0.1";
  readonly hostPort: number;
  readonly guestPort: 9090;
  /** Raw rig credential, persisted only in the owner-only authority database. */
  readonly activationToken: string;
  /** Independent Runtime-to-control-plane lease secret. */
  readonly routeSecret: string;
  readonly expiresAtMs: number | null;
}

declare const batchCredentialBrand: unique symbol;
export interface PreparedRouteBatch {
  readonly [batchCredentialBrand]: "PreparedRouteBatch";
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly batchSecret: string;
  readonly prepareExpiresAtMs: number;
  readonly routes: readonly RouteCredential[];
}

declare const mutationLeaseBrand: unique symbol;
export interface MutationLease extends SessionKey {
  readonly [mutationLeaseBrand]: "MutationLease";
  readonly turnId: string;
  readonly kind: MutationKind;
  readonly purpose: string;
  readonly authorityScope: MutationAuthorityScope;
  readonly routeId: string | null;
  readonly generation: number | null;
  readonly deploymentEpoch: number;
  readonly configRevision: string;
  readonly modelProfileId: string | null;
  readonly modelProfileDigest: string | null;
  readonly actorId: string;
  readonly actorAssertionId: string | null;
  readonly traceId: string;
  readonly leaseSecret: string;
  readonly expiresAtMs: number;
  readonly expectedWorkspaceRevision: number;
  readonly expectedWorkspaceManifestId: string | null;
  /** Exact lifecycle target for route-less service work; never route authority. */
  readonly targetRouteId: string | null;
  readonly retirementId: string | null;
}

declare const scopeDrainLeaseBrand: unique symbol;
export interface ScopeDrainLease {
  readonly [scopeDrainLeaseBrand]: "ScopeDrainLease";
  readonly drainId: string;
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly deploymentEpoch: number;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly leaseSecret: string;
  readonly expiresAtMs: number;
  readonly routes: readonly RouteRetirementLease[];
}

declare const routeRetirementLeaseBrand: unique symbol;
export interface RouteRetirementLease extends SessionKey {
  readonly [routeRetirementLeaseBrand]: "RouteRetirementLease";
  readonly retirementId: string;
  readonly drainId: string;
  readonly scopeId: string;
  readonly batchId: string;
  readonly routeId: string;
  readonly generation: number;
  readonly sandboxInstanceId: string;
  readonly expectedWorkspaceRevision: number;
  readonly expectedManifestId: string | null;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly leaseSecret: string;
  readonly expiresAtMs: number;
}

export interface RouteRetirementSnapshot extends SessionKey {
  readonly retirementId: string;
  readonly routeId: string;
  readonly generation: number;
  readonly sandboxInstanceId: string;
  readonly state: RouteRetirementState;
  readonly expectedWorkspaceRevision: number;
  readonly expectedManifestId: string | null;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly containerId: string | null;
  readonly workspaceRoot: string | null;
  readonly baseImageDigest: string | null;
  readonly capturedManifestId: string | null;
  readonly capturedWorkspaceRevision: number | null;
  readonly outcome: RouteRetirementOutcome | null;
  readonly computeLostOperationId: string | null;
  readonly computeLostServicePrincipalId: string | null;
  readonly computeLostTraceId: string | null;
  readonly computeLostReason: string | null;
  readonly computeLostInputDigest: string | null;
  readonly computeLostAtMs: number | null;
  readonly updatedAtMs: number;
}

export interface ScopeDrainSnapshot {
  readonly drainId: string;
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly state: "DRAINING" | "RETIRED";
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly expiresAtMs: number;
  readonly routes: readonly RouteRetirementSnapshot[];
}

export interface RigRouteLifecycleSnapshot extends SessionKey {
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly deploymentEpoch: number;
  readonly routeId: string;
  readonly generation: number;
  readonly rigSlotId: string | null;
  readonly batchMemberOrdinal: number;
  readonly sandboxInstanceId: string;
  readonly configRevision: string;
  readonly transport: string;
  readonly routeState: "PREPARED" | "ACTIVE" | "DRAINING" | "SUPERSEDED" | "RETIRED" | "EXPIRED" | "FAILED";
  readonly startupState: PreparedRouteStartupState;
  /** Immutable compute identity recorded by the ALLOCATED receipt. */
  readonly allocatedContainerId: string | null;
  readonly allocatedContainerName: string | null;
  readonly allocatedHostIp: "127.0.0.1" | null;
  readonly allocatedHostPort: number | null;
  readonly allocatedGuestPort: number | null;
  readonly startupCleanupState: PreparedRouteStartupCleanupState | null;
  readonly startupCleanupReason: string | null;
  readonly retirementId: string | null;
  readonly retirementState: RouteRetirementState | null;
  readonly containerId: string | null;
  readonly workspaceRoot: string | null;
}

/**
 * Immutable route owner facts presented by the trusted lifecycle controller.
 * A PREPARED restore has no ALLOCATED receipt; ACTIVE, DRAINING, and EXPIRED
 * compute must carry the exact owner-recorded container id. DRAINING recovery
 * additionally binds the retained route-retirement identity.
 */
export interface ControllerCrashRouteIdentity extends SessionKey {
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly deploymentEpoch: number;
  readonly routeId: string;
  readonly generation: number;
  readonly sandboxInstanceId: string;
  readonly allocatedContainerId: string | null;
  readonly retirementId: string | null;
}

export interface ControllerCrashRecoverySnapshot extends ControllerCrashRouteIdentity {
  readonly recoveryOperationId: string;
  readonly recoveryKind: ControllerCrashRecoveryKind;
  readonly priorRouteState: "ACTIVE" | "DRAINING" | "EXPIRED";
  readonly resultRouteState: "RETIRED" | "DRAINING" | "EXPIRED";
  readonly abortedMutationId: string | null;
  readonly abortReason: "CONTROLLER_CRASH_RECOVERY" | null;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly recoveredAtMs: number;
}

export interface PreparedRouteAllocationReceipt {
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly batchMemberOrdinal: number;
  readonly routeId: string;
  readonly generation: number;
  readonly sandboxInstanceId: string;
  readonly configRevision: string;
  readonly deploymentEpoch: number;
  readonly containerName: string;
  readonly bootstrapRef: string;
  readonly expectedWorkspaceManifestId: string | null;
  readonly expectedWorkspaceRevision: number;
  readonly containerId: string;
  readonly baseImageDigest: string;
  readonly labelSetDigest: string;
  readonly labelSet: Readonly<Record<string, string>>;
  readonly skillsMountSource: string;
  readonly workspaceMountSource: string;
  readonly bindMounts: readonly PreparedRouteBindMount[];
  readonly mountSetDigest: string;
  readonly transport: string;
  readonly hostIp: "127.0.0.1";
  readonly hostPort: number;
  readonly guestPort: number;
  readonly publishedPorts: readonly PreparedRoutePublishedPort[];
  readonly allocatedAtMs: number;
  readonly healthTtlMs: number;
  readonly healthDeadlineAtMs: number;
  readonly allocationObservedRunning: false;
  readonly allocationObservedPaused: false;
  readonly allocationBindingDigest: string;
}

export interface PreparedRouteBindMount {
  readonly source: string;
  readonly destination: "/rig-token" | "/skills-src" | "/sessions/one";
  readonly mode: "ro" | "rw";
}

export interface PreparedRoutePublishedPort {
  readonly hostIp: "127.0.0.1";
  readonly hostPort: number;
  readonly guestPort: 9090;
  readonly protocol: "tcp";
}

export interface PreparedRoutePhysicalAttestation {
  readonly containerName: string;
  readonly containerId: string;
  readonly baseImageDigest: string;
  readonly platformLabels: Readonly<Record<string, string>>;
  readonly bindMounts: readonly PreparedRouteBindMount[];
  readonly publishedPorts: readonly PreparedRoutePublishedPort[];
  readonly observedRunning: boolean;
  readonly observedPaused: boolean;
}

export interface PreparedRouteHealthObservation {
  readonly root: string;
  readonly openat2ResolveSupported: boolean;
  readonly kernel: string;
  readonly isolated: boolean;
  readonly networkIsolated: boolean;
  readonly tenantExecHardened: boolean;
}

export interface PreparedRouteHealthyReceipt extends PreparedRouteAllocationReceipt {
  readonly authenticated: true;
  readonly observation: PreparedRouteHealthObservation;
  readonly observationDigest: string;
  readonly observedAtMs: number;
  readonly healthObservedRunning: true;
  readonly healthObservedPaused: false;
  readonly healthBindingDigest: string;
}

/**
 * Authority-owned immutable Docker intent and observed startup facts. Lifecycle
 * controllers consume this record verbatim when inspecting or removing retained
 * ACTIVE, DRAINING, EXPIRED, or failed-generation compute; they never recreate
 * labels, paths, mounts, or port bindings from current Agent configuration.
 */
export interface PreparedRouteStartupAttestationSnapshot extends PreparedRouteStartupCleanupIdentity {
  readonly state: PreparedRouteStartupState;
  readonly bootstrapRef: string;
  readonly expectedWorkspaceManifestId: string | null;
  readonly expectedWorkspaceRevision: number;
  readonly containerName: string;
  readonly containerId: string | null;
  readonly baseImageDigest: string;
  readonly labelSetDigest: string;
  readonly labelSet: Readonly<Record<string, string>>;
  readonly skillsMountSource: string;
  readonly workspaceMountSource: string;
  readonly bindMounts: readonly PreparedRouteBindMount[];
  readonly mountSetDigest: string;
  readonly transport: string;
  readonly hostIp: "127.0.0.1";
  readonly hostPort: number;
  readonly guestPort: 9090;
  readonly publishedPorts: readonly PreparedRoutePublishedPort[];
  readonly allocatedAtMs: number | null;
  readonly allocationObservedRunning: false | null;
  readonly allocationObservedPaused: false | null;
  readonly allocationBindingDigest: string | null;
  readonly healthTtlMs: number | null;
  readonly healthDeadlineAtMs: number | null;
  readonly healthAuthenticated: boolean;
  readonly healthObservation: PreparedRouteHealthObservation | null;
  readonly healthObservationDigest: string | null;
  readonly healthyAtMs: number | null;
  readonly healthObservedRunning: true | null;
  readonly healthObservedPaused: false | null;
  readonly healthBindingDigest: string | null;
  readonly cleanupReason: string | null;
  readonly createdAtMs: number;
  readonly updatedAtMs: number;
}

export interface PreparedRouteStartupCleanupIdentity extends SessionKey {
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly batchMemberOrdinal: number;
  readonly deploymentEpoch: number;
  readonly routeId: string;
  readonly generation: number;
  readonly sandboxInstanceId: string;
  readonly configRevision: string;
}

/**
 * Fully attributed, authority-first recovery of one crash-left PREPARED
 * Workspace restore. The cleanup cause is selected before this claim; this
 * record fences the old restore lease but does not authorize Docker or
 * filesystem cleanup.
 */
export interface PreparedRestoreCrashRecoveryRequest extends PreparedRouteStartupCleanupIdentity {
  readonly restoreRecoveryOperationId: string;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly reason: string;
  readonly cleanupCause: PreparedRouteStartupCleanupCause;
  readonly expectedWorkspaceManifestId: string | null;
  readonly expectedWorkspaceRevision: number;
  readonly restoreOperationId: string;
  readonly expectedRestoreState: "RUNNING";
}

export interface PreparedRestoreCrashRecoverySnapshot extends PreparedRestoreCrashRecoveryRequest {
  readonly immutableInputDigest: string;
  readonly state: PreparedRestoreCrashRecoveryState;
  readonly terminalRestoreResult: PreparedRestoreCrashRecoveryResult | null;
  readonly createdAtMs: number;
  readonly completedAtMs: number | null;
}

export interface PreparedRouteStartupCleanupRouteSnapshot extends PreparedRouteStartupCleanupIdentity {
  readonly recoveryOperationId: string;
  readonly state: PreparedRouteStartupCleanupState;
  readonly ordinal: number;
  readonly bootstrapRef: string;
  readonly expectedWorkspaceManifestId: string | null;
  readonly expectedWorkspaceRevision: number;
  readonly containerName: string;
  readonly containerId: string | null;
  readonly observedRunning: boolean | null;
  readonly observedPaused: false | null;
  readonly observedContainerBindingDigest: string | null;
  readonly baseImageDigest: string;
  readonly labelSetDigest: string;
  readonly labelSet: Readonly<Record<string, string>>;
  readonly skillsMountSource: string;
  readonly workspaceMountSource: string;
  readonly bindMounts: readonly PreparedRouteBindMount[];
  readonly mountSetDigest: string;
  readonly transport: string;
  readonly hostIp: "127.0.0.1";
  readonly hostPort: number;
  readonly guestPort: number;
  readonly publishedPorts: readonly PreparedRoutePublishedPort[];
  readonly createdAtMs: number;
  readonly updatedAtMs: number;
  readonly computeRemovedAtMs: number | null;
  readonly residueRemovedAtMs: number | null;
  readonly completedAtMs: number | null;
}

export interface PreparedRouteStartupCleanupSnapshot {
  readonly recoveryOperationId: string;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly reason: string;
  readonly cause: PreparedRouteStartupCleanupCause;
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly immutableInputDigest: string;
  readonly state: PreparedRouteStartupCleanupOperationState;
  readonly createdAtMs: number;
  readonly updatedAtMs: number;
  readonly completedAtMs: number | null;
  readonly terminalScopeEpoch: number | null;
  readonly terminalResultDigest: string | null;
  readonly routes: readonly PreparedRouteStartupCleanupRouteSnapshot[];
}

export interface PreparedRouteStartupCleanupRequest {
  readonly recoveryOperationId: string;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly reason: string;
  readonly scopeId: string;
  readonly scopeEpoch: number;
  readonly batchId: string;
  readonly routes: readonly PreparedRouteStartupCleanupIdentity[];
}

export interface StartupOrphanRecoverySnapshot extends PreparedRouteStartupCleanupIdentity {
  readonly orphanRecoveryOperationId: string;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly reason: string;
  readonly expectedStartupBindingDigest: string;
  readonly observedContainerId: string;
  readonly observedContainerBindingDigest: string;
  readonly immutableInputDigest: string;
  readonly state: StartupOrphanRecoveryState;
  readonly observedRunning: boolean;
  readonly observedPaused: false;
  readonly boundAtMs: number;
  readonly finishedAtMs: number | null;
}

export interface StartupOrphanRecoveryRequest {
  readonly orphanRecoveryOperationId: string;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly reason: string;
  readonly route: PreparedRouteStartupCleanupIdentity;
  readonly observed: PreparedRoutePhysicalAttestation;
}

export interface TranscriptAppend {
  readonly entryId: string;
  readonly parentEntryId: string | null;
  /** CAS input: the leaf observed by SessionStorage before constructing this entry. */
  readonly expectedLeafId: string | null;
  /** Usually entryId; may name another visible entry for an explicit tree operation. */
  readonly nextLeafId: string | null;
  readonly entry: unknown;
}

export interface VisibleTranscriptEntry extends SessionKey {
  readonly entryId: string;
  readonly parentEntryId: string | null;
  readonly turnId: string;
  readonly turnSequence: number;
  readonly sessionSequence: number | null;
  readonly actorId: string;
  readonly traceId: string;
  readonly generation: number;
  readonly configRevision: string;
  readonly state: "COMMITTED" | "PENDING";
  readonly entry: unknown;
}

export interface EffectIntent {
  readonly effectId: string;
  /** Unique per Agent; the broker must use it when executing the intent. */
  readonly idempotencyKey: string;
  readonly kind: string;
  readonly payload: unknown;
}

declare const workspaceCandidateClaimBrand: unique symbol;
export interface WorkspaceCandidateClaim extends SessionKey {
  readonly [workspaceCandidateClaimBrand]: "WorkspaceCandidateClaim";
  readonly manifestId: string;
  readonly manifestGeneration: number;
  readonly mutationId: string;
  readonly routeId: string | null;
  readonly routeGeneration: number | null;
  readonly expectedPriorManifestId: string | null;
  readonly objectKey: string;
  readonly bundleDigest: string;
  readonly bundleByteSize: number;
  readonly fileCount: number;
  readonly directoryCount: number;
  readonly baseImageDigest: string;
  readonly claimSecret: string;
  readonly claimExpiresAtMs: number;
}

export interface WorkspaceCandidateSnapshot extends SessionKey {
  readonly manifestId: string;
  readonly manifestGeneration: number;
  readonly mutationId: string;
  readonly routeId: string | null;
  readonly routeGeneration: number | null;
  readonly configRevision: string;
  readonly expectedPriorManifestId: string | null;
  readonly objectKey: string;
  readonly bundleDigest: string;
  readonly bundleByteSize: number;
  readonly fileCount: number;
  readonly directoryCount: number;
  readonly baseImageDigest: string;
  readonly state: WorkspaceCandidateState;
  readonly createdAtMs: number;
  readonly readyAtMs: number | null;
  readonly orphanedAtMs: number | null;
  readonly deletingAtMs: number | null;
  readonly deletedAtMs: number | null;
}

declare const workspaceDeletionClaimBrand: unique symbol;
export interface WorkspaceDeletionClaim extends SessionKey {
  readonly [workspaceDeletionClaimBrand]: "WorkspaceDeletionClaim";
  readonly manifestId: string;
  readonly objectKey: string;
  readonly bundleDigest: string;
  readonly bundleByteSize: number;
  readonly deletionSecret: string;
  readonly claimExpiresAtMs: number;
}

declare const maintenanceLeaseBrand: unique symbol;
export interface WorkspaceMaintenanceLease {
  readonly [maintenanceLeaseBrand]: "WorkspaceMaintenanceLease";
  readonly backupId: string;
  readonly leaseSecret: string;
  readonly expiresAtMs: number;
}

export interface WorkspaceSessionSnapshot extends SessionKey {
  readonly state: WorkspaceState;
  readonly nextManifestGeneration: number;
  readonly currentManifestGeneration: number | null;
  readonly currentManifestId: string | null;
  readonly lastPublishedAtMs: number | null;
  readonly expiredAtMs: number | null;
  readonly revision: number;
  readonly lastUsedAtMs: number | null;
  readonly expiresAtMs: number | null;
}

export interface WorkspaceBackupInventory {
  readonly authoritySchemaVersion: number;
  readonly deploymentEpoch: number;
  readonly candidates: readonly WorkspaceCandidateSnapshot[];
}

/**
 * Exact durable proof binding between one backup marker and its authority row.
 * This contains no capability: it can complete only the already prepared run
 * whose immutable identity and every digest/length field match.
 */
export interface WorkspaceBackupCommitBinding {
  readonly backupId: string;
  readonly deploymentEpoch: number;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly authoritySchemaVersion: number;
  readonly databaseDigest: string;
  readonly databaseByteSize: number;
  readonly objectInventoryDigest: string;
  readonly objectCount: number;
  readonly totalObjectBytes: number;
  readonly markerDigest: string;
  readonly markerByteSize: number;
}

export interface WorkspaceBackupRunSnapshot {
  readonly backupId: string;
  readonly deploymentEpoch: number;
  readonly state: WorkspaceBackupState;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly authoritySchemaVersion: number;
  readonly databaseDigest: string | null;
  readonly databaseByteSize: number | null;
  readonly objectInventoryDigest: string | null;
  readonly objectCount: number | null;
  readonly totalObjectBytes: number | null;
  readonly markerDigest: string | null;
  readonly markerByteSize: number | null;
  readonly committingAtMs: number | null;
  readonly errorCode: string | null;
  readonly errorDetail: string | null;
  readonly startedAtMs: number;
  readonly finishedAtMs: number | null;
}

export interface WorkspaceOperationSnapshot extends SessionKey {
  readonly operationId: string;
  readonly mutationId: string;
  readonly kind: WorkspaceOperationKind;
  readonly state: WorkspaceOperationState;
  readonly candidateGeneration: number | null;
  readonly expectedManifestId: string | null;
  readonly expectedWorkspaceRevision: number;
  readonly principalKind: "ACTOR" | "SERVICE";
  readonly principalId: string;
  readonly traceId: string;
  readonly targetRouteId: string | null;
  readonly retirementId: string | null;
  /** Exact final mount root recorded before a prepared-route restore effect. */
  readonly restoreDestinationRoot: string | null;
  /** Exact crash-recoverable sibling used while hydrating a prepared route. */
  readonly restoreStagingRoot: string | null;
  readonly errorCode: string | null;
  readonly errorDetail: string | null;
  readonly startedAtMs: number;
  readonly finishedAtMs: number | null;
}

export type WorkspaceRestorePlan =
  | (SessionKey & {
      readonly kind: "CLEAN";
      readonly operationId: string;
      readonly expectedWorkspaceRevision: number;
      readonly workspaceState: "ABSENT" | "EXPIRED";
      readonly restoreDestinationRoot: string | null;
      readonly restoreStagingRoot: string | null;
    })
  | (SessionKey & {
      readonly kind: "BUNDLE";
      readonly operationId: string;
      readonly expectedWorkspaceRevision: number;
      readonly manifestId: string;
      readonly manifestGeneration: number;
      readonly objectKey: string;
      readonly bundleDigest: string;
      readonly bundleByteSize: number;
      readonly fileCount: number;
      readonly directoryCount: number;
      readonly baseImageDigest: string;
      readonly restoreDestinationRoot: string | null;
      readonly restoreStagingRoot: string | null;
    });

export interface StoredEffectIntent extends SessionKey {
  readonly effectId: string;
  readonly turnId: string;
  readonly sequence: number;
  readonly actorId: string;
  readonly traceId: string;
  readonly generation: number;
  readonly configRevision: string;
  readonly idempotencyKey: string;
  readonly kind: string;
  readonly payload: unknown;
  readonly status: "DISPATCHABLE";
}

export interface StagedTranscriptAudit extends SessionKey {
  readonly turnId: string;
  readonly entryId: string;
  readonly sequence: number;
  readonly visibility: "PENDING" | "COMMITTED" | "ABORTED";
  readonly abortReason: string | null;
}

export interface ScopeSnapshot {
  readonly scopeId: string;
  readonly epoch: number;
  readonly state: ScopeState;
  readonly currentBatchId: string | null;
}

export interface ProductSessionSnapshot extends SessionKey {
  readonly status: "ACTIVE" | "ARCHIVED";
  readonly createdConfigVersion: number;
}

export interface SessionExecutionSnapshot extends SessionKey {
  readonly preparedRouteId: string | null;
  readonly currentRouteId: string | null;
  readonly currentGeneration: number | null;
  readonly nextGeneration: number;
  readonly committedLeafId: string | null;
  readonly workspaceManifestId: string | null;
  readonly revision: number;
  readonly runningTurnId: string | null;
}

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

const secret = (): string => crypto.randomBytes(32).toString("base64url");
const opaqueId = (prefix: string): string => `${prefix}_${crypto.randomBytes(16).toString("base64url")}`;
const secretHash = (domain: string, value: string): Buffer =>
  crypto.createHash("sha256").update(`agent-platform/o12/${domain}/v1\0`).update(value).digest();

function sameSecret(stored: unknown, domain: string, candidate: string): boolean {
  if (!(stored instanceof Uint8Array)) return false;
  const expected = Buffer.from(stored);
  const actual = secretHash(domain, candidate);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function required(value: string, name: string, max = 1_024): string {
  if (typeof value !== "string" || value.length === 0 || value.length > max || value.includes("\0")) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} must be a non-empty string of at most ${max} bytes`);
  }
  return value;
}

function ttl(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1 || value > MAX_TTL_MS) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} must be an integer between 1 and ${MAX_TTL_MS}`);
  }
  return value;
}

function epoch(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new AuthorityError("INVALID_ARGUMENT", "expectedScopeEpoch must be a non-negative integer");
  }
  return value;
}

function expectedConfigVersion(value: number): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new AuthorityError("INVALID_ARGUMENT", "expectedConfigVersion must be a positive integer");
  }
  return value;
}

function expectedConfigDigest(value: string): string {
  if (typeof value !== "string" || !/^[a-f0-9]{64}$/.test(value)) {
    throw new AuthorityError("INVALID_ARGUMENT", "expectedConfigDigest must be a lowercase SHA-256 digest");
  }
  return value;
}

function sha256Digest(value: string, name: string): string {
  if (typeof value !== "string" || !/^[a-f0-9]{64}$/.test(value)) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} must be a lowercase SHA-256 digest`);
  }
  return value;
}

function boundedNonnegativeInteger(value: number, name: string, maximum: number): number {
  if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} must be an integer between 0 and ${maximum}`);
  }
  return value;
}

function manifestGeneration(value: number): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new AuthorityError("INVALID_ARGUMENT", "manifestGeneration must be a positive integer");
  }
  return value;
}

function objectKeyComponent(value: string, name: string): string {
  const component = required(value, name, 128);
  if (!/^[A-Za-z0-9_-]+$/.test(component)) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} is not safe for a Workspace object key`);
  }
  return component;
}

function boundedPositiveInteger(value: number, name: string, maximum: number): number {
  if (!Number.isSafeInteger(value) || value < 1 || value > maximum) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} must be an integer between 1 and ${maximum}`);
  }
  return value;
}

function json(value: unknown, name: string): string {
  let encoded: string | undefined;
  try {
    encoded = JSON.stringify(value);
  } catch (error) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} is not JSON serializable: ${String(error)}`);
  }
  if (encoded === undefined || Buffer.byteLength(encoded) > MAX_JSON_BYTES) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} must encode to at most ${MAX_JSON_BYTES} bytes`);
  }
  return encoded;
}

function dockerContainerName(value: string): string {
  const name = required(value, "containerName", 128);
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(name)) {
    throw new AuthorityError("INVALID_ARGUMENT", "containerName is not a valid exact Docker name");
  }
  return name;
}

function canonicalAbsolutePath(value: string, name: string): string {
  const pathValue = required(value, name, 4_096);
  if (!nodePath.isAbsolute(pathValue) || nodePath.normalize(pathValue) !== pathValue || pathValue === nodePath.parse(pathValue).root) {
    throw new AuthorityError("INVALID_ARGUMENT", `${name} must be a canonical absolute non-root path`);
  }
  return pathValue;
}

function generationOwnedSuffix(routeId: string, generation: number, sandboxInstanceId: string): string {
  const digest = crypto.createHash("sha256")
    .update(`${routeId}\0${generation}\0${sandboxInstanceId}`)
    .digest("hex")
    .slice(0, 24);
  return `g${generation}-${digest}`;
}

function generationOwnedContainerName(routeId: string, generation: number, sandboxInstanceId: string): string {
  return dockerContainerName(`agent-route-${generationOwnedSuffix(routeId, generation, sandboxInstanceId)}`);
}

function generationOwnedPath(
  baseRoot: string,
  routeId: string,
  generation: number,
  sandboxInstanceId: string,
): string {
  return nodePath.join(baseRoot, generationOwnedSuffix(routeId, generation, sandboxInstanceId));
}

/**
 * Exact sibling owned by one prepared route's immutable Workspace intent.
 * Unlike the generic bundle hydrator's temporary, this path is recorded in the
 * restore operation before filesystem effects and is therefore recoverable after
 * controller SIGKILL.
 */
export function preparedRouteRestoreStagingRoot(workspaceMountSourceValue: string): string {
  const workspaceMountSource = required(workspaceMountSourceValue, "workspaceMountSource", 4_096);
  if (
    !nodePath.isAbsolute(workspaceMountSource) ||
    nodePath.resolve(workspaceMountSource) !== workspaceMountSource ||
    workspaceMountSource === nodePath.parse(workspaceMountSource).root
  ) {
    throw new AuthorityError("INVALID_ARGUMENT", "workspaceMountSource must be a canonical non-root absolute path");
  }
  return nodePath.join(
    nodePath.dirname(workspaceMountSource),
    `.${nodePath.basename(workspaceMountSource)}.restore-staging`,
  );
}

function intendedPlatformLabels(input: {
  readonly fleetOwner: string;
  readonly rigSlotId: string;
  readonly routeId: string;
  readonly generation: number;
  readonly sandboxInstanceId: string;
  readonly configRevision: string;
  readonly configVersion: number;
  readonly configDigest: string;
  readonly resolvedBundleDigest: string;
  readonly baseImageDigest: string;
}): { readonly labels: Readonly<Record<string, string>>; readonly encoded: string; readonly digest: string } {
  const entries: Array<readonly [string, string]> = [
    ["com.agent-platform.base-image-digest", input.baseImageDigest],
    ["com.agent-platform.config-digest", input.configDigest],
    ["com.agent-platform.config-revision", input.configRevision],
    ["com.agent-platform.config-version", String(input.configVersion)],
    ["com.agent-platform.fleet-owner", input.fleetOwner],
    ["com.agent-platform.generation", String(input.generation)],
    ["com.agent-platform.instance", input.sandboxInstanceId],
    ["com.agent-platform.resolved-bundle-digest", input.resolvedBundleDigest],
    ["com.agent-platform.route-id", input.routeId],
    ["com.agent-platform.slot", input.rigSlotId],
  ];
  entries.sort(([a], [b]) => a.localeCompare(b));
  const labels = Object.freeze(Object.fromEntries(entries));
  const encoded = JSON.stringify(labels);
  return Object.freeze({
    labels,
    encoded,
    digest: crypto.createHash("sha256").update(encoded).digest("hex"),
  });
}

function assertExactPlatformLabels(
  actual: Readonly<Record<string, string>>,
  expectedEncoded: string,
): void {
  if (!actual || typeof actual !== "object" || Array.isArray(actual)) {
    throw new AuthorityError("INVALID_ARGUMENT", "platformLabels must be an object");
  }
  const entries = Object.entries(actual)
    .filter(([key]) => key.startsWith("com.agent-platform."))
    .map(([key, value]) => {
      if (typeof value !== "string") {
        throw new AuthorityError("INVALID_ARGUMENT", `platformLabels.${key} must be a string`);
      }
      return [required(key, "platform label key", 256), required(value, `platformLabels.${key}`, 4_096)] as const;
    });
  entries.sort(([a], [b]) => a.localeCompare(b));
  if (JSON.stringify(Object.fromEntries(entries)) !== expectedEncoded) {
    throw new AuthorityError(
      "PREPARED_STARTUP_CONFLICT",
      "platform labels do not exactly match the authority-derived generation owner set",
    );
  }
}

function intendedBindMounts(input: {
  readonly bootstrapRef: string;
  readonly skillsMountSource: string;
  readonly workspaceMountSource: string;
}): readonly PreparedRouteBindMount[] {
  return Object.freeze([
    Object.freeze({ source: input.bootstrapRef, destination: "/rig-token", mode: "rw" }),
    Object.freeze({ source: input.skillsMountSource, destination: "/skills-src", mode: "ro" }),
    Object.freeze({ source: input.workspaceMountSource, destination: "/sessions/one", mode: "rw" }),
  ] as const);
}

function canonicalMountSetDigest(mounts: readonly PreparedRouteBindMount[]): string {
  return crypto.createHash("sha256").update(JSON.stringify(mounts)).digest("hex");
}

function assertExactBindMountSet(
  actual: readonly PreparedRouteBindMount[],
  expected: readonly PreparedRouteBindMount[],
): void {
  if (!Array.isArray(actual) || actual.length !== expected.length) {
    throw new AuthorityError("PREPARED_STARTUP_CONFLICT", "startup attestation must contain exactly three bind mounts");
  }
  const normalized = actual.map((mount, index) => {
    if (!mount || typeof mount !== "object") {
      throw new AuthorityError("INVALID_ARGUMENT", `bindMounts[${index}] must be an object`);
    }
    return {
      source: canonicalAbsolutePath(mount.source, `bindMounts[${index}].source`),
      destination: required(mount.destination, `bindMounts[${index}].destination`, 128),
      mode: required(mount.mode, `bindMounts[${index}].mode`, 2),
    };
  }).sort((a, b) => a.destination.localeCompare(b.destination));
  const canonicalExpected = [...expected].sort((a, b) => a.destination.localeCompare(b.destination));
  if (JSON.stringify(normalized) !== JSON.stringify(canonicalExpected)) {
    throw new AuthorityError(
      "PREPARED_STARTUP_CONFLICT",
      "startup bind mounts do not exactly match bootstrap RW, Skills RO, and Workspace RW intent",
    );
  }
}

function assertExactPublishedPortSet(
  actual: readonly PreparedRoutePublishedPort[],
  expected: PreparedRoutePublishedPort,
): void {
  if (!Array.isArray(actual) || actual.length !== 1) {
    throw new AuthorityError(
      "PREPARED_STARTUP_CONFLICT",
      "startup attestation must contain exactly one published management port",
    );
  }
  const [binding] = actual;
  if (
    !binding || binding.hostIp !== expected.hostIp || binding.hostPort !== expected.hostPort ||
    binding.guestPort !== expected.guestPort || binding.protocol !== expected.protocol
  ) {
    throw new AuthorityError(
      "PREPARED_STARTUP_CONFLICT",
      "startup published port does not match exact 127.0.0.1 host-to-9090/tcp intent",
    );
  }
}

function startupBindingDigest(input: {
  readonly containerName: string;
  readonly baseImageDigest: string;
  readonly labelSet: Readonly<Record<string, string>>;
  readonly bindMounts: readonly PreparedRouteBindMount[];
  readonly publishedPorts: readonly PreparedRoutePublishedPort[];
}): string {
  return crypto.createHash("sha256")
    .update("agent-platform/startup-binding/v1\0")
    .update(JSON.stringify({
      containerName: input.containerName,
      baseImageDigest: input.baseImageDigest,
      labelSet: input.labelSet,
      bindMounts: input.bindMounts,
      publishedPorts: input.publishedPorts,
    }))
    .digest("hex");
}

function observedContainerBindingDigest(input: {
  readonly containerName: string;
  readonly containerId: string;
  readonly baseImageDigest: string;
  readonly labelSet: Readonly<Record<string, string>>;
  readonly bindMounts: readonly PreparedRouteBindMount[];
  readonly publishedPorts: readonly PreparedRoutePublishedPort[];
  readonly observedRunning: boolean;
  readonly observedPaused: false;
}): string {
  return crypto.createHash("sha256")
    .update("agent-platform/observed-container-binding/v1\0")
    .update(JSON.stringify({
      containerName: input.containerName,
      containerId: input.containerId,
      baseImageDigest: input.baseImageDigest,
      labelSet: input.labelSet,
      bindMounts: input.bindMounts,
      publishedPorts: input.publishedPorts,
      observedRunning: input.observedRunning,
      observedPaused: input.observedPaused,
    }))
    .digest("hex");
}

function loopbackPort(value: number, name: "hostPort" | "guestPort"): number {
  return boundedPositiveInteger(value, name, 65_535);
}

function preparedRouteHealthObservation(value: PreparedRouteHealthObservation): {
  readonly observation: PreparedRouteHealthObservation;
  readonly encoded: string;
  readonly digest: string;
} {
  if (!value || typeof value !== "object") {
    throw new AuthorityError("INVALID_ARGUMENT", "health observation must be an object");
  }
  const boolean = (field: keyof PreparedRouteHealthObservation): boolean => {
    const candidate = value[field];
    if (typeof candidate !== "boolean") {
      throw new AuthorityError("INVALID_ARGUMENT", `health observation ${field} must be boolean`);
    }
    return candidate;
  };
  const observation = Object.freeze({
    root: required(value.root, "health.root", 4_096),
    openat2ResolveSupported: boolean("openat2ResolveSupported"),
    kernel: required(value.kernel, "health.kernel", 1_024),
    isolated: boolean("isolated"),
    networkIsolated: boolean("networkIsolated"),
    tenantExecHardened: boolean("tenantExecHardened"),
  });
  if (
    observation.root !== "/" || !observation.openat2ResolveSupported || !observation.isolated ||
    !observation.networkIsolated || !observation.tenantExecHardened
  ) {
    throw new AuthorityError(
      "PREPARED_STARTUP_STATE",
      "Health must prove root '/', openat2, mount isolation, network isolation, and hardened tenant exec",
    );
  }
  const encoded = json(observation, "health observation");
  if (Buffer.byteLength(encoded) > MAX_HEALTH_OBSERVATION_BYTES) {
    throw new AuthorityError(
      "INVALID_ARGUMENT",
      `health observation must encode to at most ${MAX_HEALTH_OBSERVATION_BYTES} bytes`,
    );
  }
  return Object.freeze({
    observation,
    encoded,
    digest: crypto.createHash("sha256").update(encoded).digest("hex"),
  });
}

function text(row: SqlRow, name: string): string {
  const value = row[name];
  if (typeof value !== "string") throw new Error(`corrupt authority row: ${name} is not text`);
  return value;
}

function nullableText(row: SqlRow, name: string): string | null {
  const value = row[name];
  if (value === null) return null;
  if (typeof value !== "string") throw new Error(`corrupt authority row: ${name} is not nullable text`);
  return value;
}

function number(row: SqlRow, name: string): number {
  const value = row[name];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`corrupt authority row: ${name} is not an integer`);
  }
  return value;
}

function nullableNumber(row: SqlRow, name: string): number | null {
  if (row[name] === null) return null;
  return number(row, name);
}

function workspaceBackupCommitBinding(
  input: WorkspaceBackupCommitBinding,
): WorkspaceBackupCommitBinding {
  const authoritySchemaVersion = boundedPositiveInteger(
    input.authoritySchemaVersion,
    "authoritySchemaVersion",
    Number.MAX_SAFE_INTEGER,
  );
  if (authoritySchemaVersion !== AUTHORITY_SCHEMA_VERSION) {
    throw new AuthorityError(
      "INVALID_ARGUMENT",
      `Workspace backup authority schema ${authoritySchemaVersion} is not current`,
    );
  }
  return Object.freeze({
    backupId: required(input.backupId, "backupId", 256),
    deploymentEpoch: boundedPositiveInteger(input.deploymentEpoch, "deploymentEpoch", Number.MAX_SAFE_INTEGER),
    servicePrincipalId: required(input.servicePrincipalId, "servicePrincipalId", 256),
    traceId: required(input.traceId, "traceId", 4_096),
    authoritySchemaVersion,
    databaseDigest: sha256Digest(input.databaseDigest, "databaseDigest"),
    databaseByteSize: boundedNonnegativeInteger(
      input.databaseByteSize,
      "databaseByteSize",
      Number.MAX_SAFE_INTEGER,
    ),
    objectInventoryDigest: sha256Digest(input.objectInventoryDigest, "objectInventoryDigest"),
    objectCount: boundedNonnegativeInteger(input.objectCount, "objectCount", MAX_WORKSPACE_ENTRIES),
    totalObjectBytes: boundedNonnegativeInteger(
      input.totalObjectBytes,
      "totalObjectBytes",
      Number.MAX_SAFE_INTEGER,
    ),
    markerDigest: sha256Digest(input.markerDigest, "markerDigest"),
    markerByteSize: boundedPositiveInteger(input.markerByteSize, "markerByteSize", MAX_JSON_BYTES),
  });
}

function workspaceBackupCommitBindingMatchesRow(
  binding: WorkspaceBackupCommitBinding,
  row: SqlRow,
): boolean {
  return text(row, "backup_id") === binding.backupId &&
    number(row, "deployment_epoch") === binding.deploymentEpoch &&
    text(row, "service_principal_id") === binding.servicePrincipalId &&
    text(row, "trace_id") === binding.traceId &&
    number(row, "authority_schema_version") === binding.authoritySchemaVersion &&
    nullableText(row, "database_digest") === binding.databaseDigest &&
    nullableNumber(row, "database_byte_size") === binding.databaseByteSize &&
    nullableText(row, "object_inventory_digest") === binding.objectInventoryDigest &&
    nullableNumber(row, "object_count") === binding.objectCount &&
    nullableNumber(row, "total_object_bytes") === binding.totalObjectBytes &&
    nullableText(row, "marker_digest") === binding.markerDigest &&
    nullableNumber(row, "marker_byte_size") === binding.markerByteSize;
}

function keyParams(key: SessionKey): { orgId: string; agentId: string; sessionId: string } {
  return {
    orgId: required(key.orgId, "orgId"),
    agentId: required(key.agentId, "agentId"),
    sessionId: required(key.sessionId, "sessionId"),
  };
}

export class RigControlPlaneAuthority {
  readonly #db: DatabaseSync;

  constructor(databasePath: string, options: { readonly timeoutMs?: number } = {}) {
    let database: DatabaseSync | undefined;
    try {
      database = openControlPlaneWriterDatabase(databasePath, options);
      this.#db = database;
      this.#requireInitializedRegistry();
      this.#migrate();
      this.#write(() => {
        const now = this.#now();
        this.#reconcileExpiredAuthority(now);
        this.#reconcileWorkspaceAuthority(now);
      });
    } catch (error) {
      database?.close();
      if (error instanceof SqliteControlPlaneError) {
        throw new AuthorityError(error.code, error.message);
      }
      throw error;
    }
  }

  close(): void {
    this.#db.close();
  }

  #migrate(): void {
    this.#write(() => {
      const current = this.#db
        .prepare(
          `SELECT COALESCE(MAX(version), 0) AS version
           FROM platform_schema_migrations WHERE component = 'route-turn-authority'`,
        )
        .get() as SqlRow;
      const version = number(current, "version");
      if (version !== 0 && version !== AUTHORITY_SCHEMA_VERSION) {
        throw new Error(`unsupported route-turn authority schema version ${version}`);
      }
      if (version === AUTHORITY_SCHEMA_VERSION) return;
      this.#db.exec(`
        CREATE TABLE platform_authority_state (
          singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          updated_at_ms INTEGER NOT NULL
        ) STRICT;
        INSERT INTO platform_authority_state(singleton, deployment_epoch, updated_at_ms)
        VALUES (1, 1, ${SQLITE_NOW_MS});

        CREATE TABLE route_scopes (
          scope_id TEXT PRIMARY KEY,
          epoch INTEGER NOT NULL CHECK (epoch >= 0),
          state TEXT NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
          current_batch_id TEXT,
          updated_at_ms INTEGER NOT NULL
        ) STRICT;

        CREATE TABLE route_batches (
          batch_id TEXT PRIMARY KEY,
          scope_id TEXT NOT NULL REFERENCES route_scopes(scope_id),
          scope_epoch INTEGER NOT NULL,
          batch_secret_hash BLOB NOT NULL CHECK (length(batch_secret_hash) = 32),
          state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'DRAINING', 'RETIRED', 'SUPERSEDED', 'ABORTED')),
          prepare_expires_at_ms INTEGER NOT NULL,
          route_ttl_ms INTEGER NOT NULL,
          created_at_ms INTEGER NOT NULL,
          activated_at_ms INTEGER,
          UNIQUE(scope_id, scope_epoch)
        ) STRICT;

        CREATE TABLE route_generations (
          route_id TEXT PRIMARY KEY,
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          generation INTEGER NOT NULL CHECK (generation > 0),
          scope_id TEXT NOT NULL,
          scope_epoch INTEGER NOT NULL,
          batch_id TEXT NOT NULL REFERENCES route_batches(batch_id),
          batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
          rig_slot_id TEXT,
          config_revision TEXT NOT NULL,
          sandbox_instance_id TEXT NOT NULL,
          transport TEXT NOT NULL,
          activation_token TEXT NOT NULL,
          activation_token_hash BLOB NOT NULL CHECK (length(activation_token_hash) = 32),
          route_secret TEXT NOT NULL,
          route_secret_hash BLOB NOT NULL CHECK (length(route_secret_hash) = 32),
          state TEXT NOT NULL CHECK (state IN ('PREPARED', 'ACTIVE', 'DRAINING', 'SUPERSEDED', 'RETIRED', 'EXPIRED', 'FAILED')),
          route_ttl_ms INTEGER NOT NULL,
          expires_at_ms INTEGER,
          created_at_ms INTEGER NOT NULL,
          activated_at_ms INTEGER,
          retired_at_ms INTEGER,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id),
          UNIQUE (org_id, agent_id, session_id, generation),
          UNIQUE (batch_id, batch_member_ordinal),
          UNIQUE (sandbox_instance_id)
        ) STRICT;
        CREATE UNIQUE INDEX live_route_transport
          ON route_generations(transport) WHERE state IN ('PREPARED', 'ACTIVE', 'DRAINING');
        CREATE UNIQUE INDEX live_route_session
          ON route_generations(org_id, agent_id, session_id) WHERE state IN ('PREPARED', 'ACTIVE', 'DRAINING');
        CREATE UNIQUE INDEX batch_rig_slot
          ON route_generations(batch_id, rig_slot_id) WHERE rig_slot_id IS NOT NULL;
        CREATE TRIGGER route_generation_identity_immutable
        BEFORE UPDATE ON route_generations
        WHEN NEW.route_id <> OLD.route_id
          OR NEW.org_id <> OLD.org_id
          OR NEW.agent_id <> OLD.agent_id
          OR NEW.session_id <> OLD.session_id
          OR NEW.deployment_epoch <> OLD.deployment_epoch
          OR NEW.generation <> OLD.generation
          OR NEW.scope_id <> OLD.scope_id
          OR NEW.scope_epoch <> OLD.scope_epoch
          OR NEW.batch_id <> OLD.batch_id
          OR NEW.batch_member_ordinal <> OLD.batch_member_ordinal
          OR NEW.rig_slot_id IS NOT OLD.rig_slot_id
          OR NEW.config_revision <> OLD.config_revision
          OR NEW.sandbox_instance_id <> OLD.sandbox_instance_id
          OR NEW.transport <> OLD.transport
          OR NEW.activation_token <> OLD.activation_token
          OR NEW.activation_token_hash <> OLD.activation_token_hash
          OR NEW.route_secret <> OLD.route_secret
          OR NEW.route_secret_hash <> OLD.route_secret_hash
          OR NEW.route_ttl_ms <> OLD.route_ttl_ms
          OR NEW.created_at_ms <> OLD.created_at_ms
        BEGIN
          SELECT RAISE(ABORT, 'Route generation identity is immutable');
        END;
        CREATE TRIGGER route_generation_state_monotonic
        BEFORE UPDATE ON route_generations
        WHEN NEW.state <> OLD.state AND NOT (
          (OLD.state = 'PREPARED' AND NEW.state IN ('ACTIVE', 'FAILED'))
          OR (OLD.state = 'ACTIVE' AND NEW.state IN ('DRAINING', 'SUPERSEDED', 'RETIRED', 'EXPIRED'))
          OR (OLD.state = 'DRAINING' AND NEW.state IN ('RETIRED', 'EXPIRED'))
          OR (OLD.state = 'SUPERSEDED' AND NEW.state = 'RETIRED')
        )
        BEGIN
          SELECT RAISE(ABORT, 'Route generation transition is not monotonic');
        END;
        CREATE TRIGGER route_generation_no_delete
        BEFORE DELETE ON route_generations
        BEGIN
          SELECT RAISE(ABORT, 'Route generations are retained');
        END;

        CREATE TABLE mutations (
          turn_id TEXT PRIMARY KEY,
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          authority_scope TEXT NOT NULL CHECK (authority_scope IN ('ROUTE', 'SESSION')),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          route_id TEXT REFERENCES route_generations(route_id),
          generation INTEGER,
          config_revision TEXT NOT NULL,
          model_profile_id TEXT,
          model_profile_digest TEXT CHECK (
            model_profile_digest IS NULL OR
            (length(model_profile_digest) = 64 AND model_profile_digest NOT GLOB '*[^0-9a-f]*')
          ),
          kind TEXT NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
          purpose TEXT NOT NULL,
          ingress_json TEXT,
          actor_id TEXT NOT NULL,
          principal_kind TEXT NOT NULL CHECK (principal_kind IN ('ACTOR', 'SERVICE')),
          service_principal_id TEXT,
          trace_id TEXT NOT NULL,
          actor_assertion_id TEXT UNIQUE,
          lease_secret_hash BLOB NOT NULL CHECK (length(lease_secret_hash) = 32),
          status TEXT NOT NULL CHECK (status IN ('RUNNING', 'COMMITTED', 'ABORTED', 'STALE', 'EXPIRED')),
          lease_expires_at_ms INTEGER NOT NULL,
          pending_leaf_id TEXT,
          workspace_base_manifest_id TEXT,
          workspace_base_revision INTEGER NOT NULL CHECK (workspace_base_revision >= 0),
          target_route_id TEXT REFERENCES route_generations(route_id),
          retirement_id TEXT REFERENCES route_retirements(retirement_id),
          started_at_ms INTEGER NOT NULL,
          finished_at_ms INTEGER,
          abort_reason TEXT,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id),
          FOREIGN KEY (actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
          CHECK (
            (authority_scope = 'ROUTE' AND route_id IS NOT NULL AND generation IS NOT NULL AND generation > 0)
            OR (authority_scope = 'SESSION' AND route_id IS NULL AND generation IS NULL)
          ),
          CHECK (
            (kind = 'TURN' AND authority_scope = 'ROUTE' AND principal_kind = 'ACTOR'
              AND actor_assertion_id IS NOT NULL AND service_principal_id IS NULL
              AND model_profile_id IS NOT NULL AND model_profile_digest IS NOT NULL)
            OR (kind = 'ADMIN' AND model_profile_id IS NULL AND model_profile_digest IS NULL
              AND ((principal_kind = 'ACTOR' AND actor_assertion_id IS NOT NULL AND service_principal_id IS NULL)
                OR (principal_kind = 'SERVICE' AND actor_assertion_id IS NULL AND service_principal_id IS NOT NULL)))
          )
        ) STRICT;
        CREATE UNIQUE INDEX one_running_mutation_per_session
          ON mutations(org_id, agent_id, session_id) WHERE status = 'RUNNING';

        CREATE TABLE scope_drains (
          drain_id TEXT PRIMARY KEY,
          scope_id TEXT NOT NULL REFERENCES route_scopes(scope_id),
          scope_epoch INTEGER NOT NULL,
          batch_id TEXT NOT NULL REFERENCES route_batches(batch_id),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          state TEXT NOT NULL CHECK (state IN ('DRAINING', 'RETIRED')),
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          lease_secret_hash BLOB NOT NULL CHECK (length(lease_secret_hash) = 32),
          lease_expires_at_ms INTEGER NOT NULL,
          started_at_ms INTEGER NOT NULL,
          finished_at_ms INTEGER,
          UNIQUE(scope_id, scope_epoch),
          CHECK ((state = 'DRAINING' AND finished_at_ms IS NULL)
              OR (state = 'RETIRED' AND finished_at_ms IS NOT NULL))
        ) STRICT;
        CREATE TRIGGER scope_drain_identity_immutable
        BEFORE UPDATE ON scope_drains
        WHEN NEW.drain_id <> OLD.drain_id
          OR NEW.scope_id <> OLD.scope_id
          OR NEW.scope_epoch <> OLD.scope_epoch
          OR NEW.batch_id <> OLD.batch_id
          OR NEW.deployment_epoch <> OLD.deployment_epoch
          OR NEW.service_principal_id <> OLD.service_principal_id
          OR NEW.trace_id <> OLD.trace_id
          OR NEW.started_at_ms <> OLD.started_at_ms
          OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
        BEGIN
          SELECT RAISE(ABORT, 'Scope drain identity is immutable');
        END;
        CREATE TRIGGER scope_drain_state_monotonic
        BEFORE UPDATE ON scope_drains
        WHEN NOT (
          NEW.state = OLD.state
          OR (OLD.state = 'DRAINING' AND NEW.state = 'RETIRED')
        )
        BEGIN
          SELECT RAISE(ABORT, 'Scope drain transition is not monotonic');
        END;
        CREATE TRIGGER scope_drain_no_delete
        BEFORE DELETE ON scope_drains
        BEGIN
          SELECT RAISE(ABORT, 'Scope drains are retained');
        END;
        CREATE TRIGGER scope_drain_terminal_immutable
        BEFORE UPDATE ON scope_drains
        WHEN OLD.state = 'RETIRED' AND (
          NEW.lease_secret_hash IS NOT OLD.lease_secret_hash
          OR NEW.lease_expires_at_ms <> OLD.lease_expires_at_ms
        )
        BEGIN
          SELECT RAISE(ABORT, 'Retired scope drain lease is immutable');
        END;

        CREATE TABLE route_retirements (
          retirement_id TEXT PRIMARY KEY,
          drain_id TEXT NOT NULL REFERENCES scope_drains(drain_id),
          route_id TEXT NOT NULL UNIQUE REFERENCES route_generations(route_id),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          generation INTEGER NOT NULL CHECK (generation > 0),
          sandbox_instance_id TEXT NOT NULL,
          state TEXT NOT NULL CHECK (state IN (
            'DRAINING','BOUND','FROZEN','CAPTURED','COMPUTE_LOST','REMOVED','CLEANED'
          )),
          expected_manifest_id TEXT,
          expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          lease_secret_hash BLOB NOT NULL CHECK (length(lease_secret_hash) = 32),
          lease_expires_at_ms INTEGER NOT NULL,
          container_id TEXT,
          workspace_root TEXT,
          base_image_digest TEXT,
          captured_manifest_id TEXT,
          captured_workspace_revision INTEGER,
          outcome TEXT CHECK (outcome IN ('CAPTURED','COMPUTE_LOST')),
          compute_lost_operation_id TEXT UNIQUE,
          compute_lost_service_principal_id TEXT,
          compute_lost_trace_id TEXT,
          compute_lost_reason TEXT,
          compute_lost_input_digest TEXT CHECK (
            compute_lost_input_digest IS NULL OR
            (length(compute_lost_input_digest) = 64
              AND compute_lost_input_digest NOT GLOB '*[^0-9a-f]*')
          ),
          compute_lost_at_ms INTEGER,
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id),
          CHECK ((container_id IS NULL AND workspace_root IS NULL AND base_image_digest IS NULL)
              OR (container_id IS NOT NULL AND workspace_root IS NOT NULL AND base_image_digest IS NOT NULL)),
          CHECK ((state = 'DRAINING' AND container_id IS NULL)
              OR (state <> 'DRAINING' AND container_id IS NOT NULL)),
          CHECK (base_image_digest IS NULL OR
            (length(base_image_digest) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*')),
          CHECK (
            (state IN ('DRAINING','BOUND','FROZEN')
              AND captured_manifest_id IS NULL AND captured_workspace_revision IS NULL
              AND outcome IS NULL AND compute_lost_operation_id IS NULL
              AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL
              AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL
              AND compute_lost_at_ms IS NULL)
            OR (state = 'CAPTURED'
              AND captured_manifest_id IS NOT NULL AND captured_workspace_revision >= 0
              AND outcome = 'CAPTURED' AND compute_lost_operation_id IS NULL
              AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL
              AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL
              AND compute_lost_at_ms IS NULL)
            OR (state = 'COMPUTE_LOST'
              AND captured_manifest_id IS NULL AND captured_workspace_revision IS NULL
              AND outcome = 'COMPUTE_LOST' AND compute_lost_operation_id IS NOT NULL
              AND compute_lost_service_principal_id IS NOT NULL AND compute_lost_trace_id IS NOT NULL
              AND compute_lost_reason IS NOT NULL AND compute_lost_input_digest IS NOT NULL
              AND compute_lost_at_ms IS NOT NULL)
            OR (state IN ('REMOVED','CLEANED') AND (
              (captured_manifest_id IS NOT NULL AND captured_workspace_revision >= 0
                AND outcome = 'CAPTURED' AND compute_lost_operation_id IS NULL
                AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL
                AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL
                AND compute_lost_at_ms IS NULL)
              OR (captured_manifest_id IS NULL AND captured_workspace_revision IS NULL
                AND outcome = 'COMPUTE_LOST' AND compute_lost_operation_id IS NOT NULL
                AND compute_lost_service_principal_id IS NOT NULL AND compute_lost_trace_id IS NOT NULL
                AND compute_lost_reason IS NOT NULL AND compute_lost_input_digest IS NOT NULL
                AND compute_lost_at_ms IS NOT NULL)
            ))
          )
        ) STRICT;
        CREATE INDEX route_retirements_by_drain ON route_retirements(drain_id, state, route_id);
        CREATE TRIGGER route_retirement_identity_immutable
        BEFORE UPDATE ON route_retirements
        WHEN NEW.retirement_id <> OLD.retirement_id
          OR NEW.drain_id <> OLD.drain_id
          OR NEW.route_id <> OLD.route_id
          OR NEW.org_id <> OLD.org_id
          OR NEW.agent_id <> OLD.agent_id
          OR NEW.session_id <> OLD.session_id
          OR NEW.generation <> OLD.generation
          OR NEW.sandbox_instance_id <> OLD.sandbox_instance_id
          OR NEW.expected_manifest_id IS NOT OLD.expected_manifest_id
          OR NEW.expected_workspace_revision <> OLD.expected_workspace_revision
          OR NEW.service_principal_id <> OLD.service_principal_id
          OR NEW.trace_id <> OLD.trace_id
          OR NEW.created_at_ms <> OLD.created_at_ms
          OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
          OR (OLD.workspace_root IS NOT NULL AND NEW.workspace_root IS NOT OLD.workspace_root)
          OR (OLD.base_image_digest IS NOT NULL AND NEW.base_image_digest IS NOT OLD.base_image_digest)
          OR (OLD.captured_manifest_id IS NOT NULL
            AND NEW.captured_manifest_id IS NOT OLD.captured_manifest_id)
          OR (OLD.captured_workspace_revision IS NOT NULL
            AND NEW.captured_workspace_revision IS NOT OLD.captured_workspace_revision)
          OR (OLD.outcome IS NOT NULL AND NEW.outcome IS NOT OLD.outcome)
        BEGIN
          SELECT RAISE(ABORT, 'Route retirement identity is immutable');
        END;
        CREATE TRIGGER route_retirement_state_monotonic
        BEFORE UPDATE ON route_retirements
        WHEN NOT (
          NEW.state = OLD.state
          OR (OLD.state = 'DRAINING' AND NEW.state = 'BOUND')
          OR (OLD.state = 'BOUND' AND NEW.state IN ('FROZEN', 'COMPUTE_LOST'))
          OR (OLD.state = 'FROZEN' AND NEW.state IN ('CAPTURED', 'COMPUTE_LOST'))
          OR (OLD.state IN ('CAPTURED', 'COMPUTE_LOST') AND NEW.state = 'REMOVED')
          OR (OLD.state = 'REMOVED' AND NEW.state = 'CLEANED')
        )
        BEGIN
          SELECT RAISE(ABORT, 'Route retirement transition is not monotonic');
        END;
        CREATE TRIGGER route_retirement_no_delete
        BEFORE DELETE ON route_retirements
        BEGIN
          SELECT RAISE(ABORT, 'Route retirements are retained');
        END;
        CREATE TRIGGER route_retirement_updated_at_monotonic
        BEFORE UPDATE ON route_retirements
        WHEN NEW.updated_at_ms < OLD.updated_at_ms
        BEGIN
          SELECT RAISE(ABORT, 'Route retirement updated_at is monotonic');
        END;
        CREATE TRIGGER route_retirement_parent_terminal_immutable
        BEFORE UPDATE ON route_retirements
        WHEN (SELECT state FROM scope_drains WHERE drain_id = OLD.drain_id) = 'RETIRED'
        BEGIN
          SELECT RAISE(ABORT, 'Route retirement is immutable after its scope drain retires');
        END;
        CREATE TRIGGER route_retirement_compute_loss_immutable
        BEFORE UPDATE ON route_retirements
        WHEN OLD.compute_lost_operation_id IS NOT NULL AND (
          NEW.compute_lost_operation_id IS NOT OLD.compute_lost_operation_id
          OR NEW.compute_lost_service_principal_id IS NOT OLD.compute_lost_service_principal_id
          OR NEW.compute_lost_trace_id IS NOT OLD.compute_lost_trace_id
          OR NEW.compute_lost_reason IS NOT OLD.compute_lost_reason
          OR NEW.compute_lost_input_digest IS NOT OLD.compute_lost_input_digest
          OR NEW.compute_lost_at_ms IS NOT OLD.compute_lost_at_ms
          OR NEW.outcome IS NOT OLD.outcome
        )
        BEGIN
          SELECT RAISE(ABORT, 'Route retirement compute-loss receipt is immutable');
        END;

        CREATE TABLE route_compute_failures (
          route_id TEXT PRIMARY KEY REFERENCES route_generations(route_id),
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          reason TEXT NOT NULL,
          retired_at_ms INTEGER NOT NULL
        ) STRICT;

        CREATE TABLE controller_crash_route_recoveries (
          recovery_operation_id TEXT PRIMARY KEY,
          route_id TEXT NOT NULL REFERENCES route_generations(route_id),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          scope_id TEXT NOT NULL,
          scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 0),
          batch_id TEXT NOT NULL REFERENCES route_batches(batch_id),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          generation INTEGER NOT NULL CHECK (generation > 0),
          sandbox_instance_id TEXT NOT NULL,
          retirement_id TEXT REFERENCES route_retirements(retirement_id),
          allocated_container_id TEXT CHECK (
            allocated_container_id IS NULL OR
            (length(allocated_container_id) = 64 AND allocated_container_id NOT GLOB '*[^0-9a-f]*')
          ),
          recovery_kind TEXT NOT NULL CHECK (recovery_kind IN (
            'ACTIVE_MUTATION_ABORTED',
            'DRAINING_CAPTURE_ABORTED',
            'EXPIRED_COMPUTE_CLAIMED'
          )),
          prior_route_state TEXT NOT NULL CHECK (prior_route_state IN ('ACTIVE', 'DRAINING', 'EXPIRED')),
          result_route_state TEXT NOT NULL CHECK (result_route_state IN ('RETIRED', 'DRAINING', 'EXPIRED')),
          aborted_mutation_id TEXT UNIQUE REFERENCES mutations(turn_id),
          abort_reason TEXT,
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          recovered_at_ms INTEGER NOT NULL,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id),
          CHECK (
            (recovery_kind = 'ACTIVE_MUTATION_ABORTED'
              AND prior_route_state = 'ACTIVE' AND result_route_state = 'RETIRED'
              AND allocated_container_id IS NOT NULL AND aborted_mutation_id IS NOT NULL
              AND retirement_id IS NULL AND abort_reason = 'CONTROLLER_CRASH_RECOVERY')
            OR (recovery_kind = 'DRAINING_CAPTURE_ABORTED'
              AND prior_route_state = 'DRAINING' AND result_route_state = 'DRAINING'
              AND allocated_container_id IS NOT NULL AND retirement_id IS NOT NULL
              AND aborted_mutation_id IS NOT NULL AND abort_reason = 'CONTROLLER_CRASH_RECOVERY')
            OR (recovery_kind = 'EXPIRED_COMPUTE_CLAIMED'
              AND prior_route_state = 'EXPIRED' AND result_route_state = 'EXPIRED'
              AND allocated_container_id IS NOT NULL AND aborted_mutation_id IS NULL
              AND retirement_id IS NULL AND abort_reason IS NULL)
          )
        ) STRICT;
        CREATE INDEX controller_crash_recoveries_by_scope
          ON controller_crash_route_recoveries(scope_id, scope_epoch, route_id, recovered_at_ms);
        CREATE UNIQUE INDEX one_expired_compute_claim_per_route
          ON controller_crash_route_recoveries(route_id)
          WHERE recovery_kind = 'EXPIRED_COMPUTE_CLAIMED';
        CREATE TRIGGER controller_crash_route_recovery_immutable
        BEFORE UPDATE ON controller_crash_route_recoveries
        BEGIN
          SELECT RAISE(ABORT, 'Controller crash recovery audit rows are immutable');
        END;
        CREATE TRIGGER controller_crash_route_recovery_no_delete
        BEFORE DELETE ON controller_crash_route_recoveries
        BEGIN
          SELECT RAISE(ABORT, 'Controller crash recovery audit rows are retained');
        END;

        CREATE TABLE prepared_restore_crash_recoveries (
          restore_recovery_operation_id TEXT PRIMARY KEY,
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          reason TEXT NOT NULL,
          cleanup_cause TEXT NOT NULL CHECK (cleanup_cause IN (
            'OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DATABASE_TIME_EXPIRY'
          )),
          scope_id TEXT NOT NULL,
          scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 0),
          batch_id TEXT NOT NULL REFERENCES route_batches(batch_id),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          route_id TEXT NOT NULL REFERENCES route_generations(route_id),
          batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          generation INTEGER NOT NULL CHECK (generation > 0),
          sandbox_instance_id TEXT NOT NULL,
          config_revision TEXT NOT NULL,
          expected_workspace_manifest_id TEXT,
          expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
          restore_operation_id TEXT NOT NULL UNIQUE REFERENCES workspace_operations(operation_id),
          expected_restore_state TEXT NOT NULL CHECK (expected_restore_state = 'RUNNING'),
          immutable_input_digest TEXT NOT NULL CHECK (
            length(immutable_input_digest) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'
          ),
          state TEXT NOT NULL CHECK (state IN ('CLAIMED', 'COMPLETED')),
          terminal_restore_result TEXT CHECK (terminal_restore_result IN ('FINISHED', 'TRUSTED_ABORTED')),
          created_at_ms INTEGER NOT NULL,
          completed_at_ms INTEGER,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id),
          CHECK (
            (state = 'CLAIMED' AND terminal_restore_result IS NULL AND completed_at_ms IS NULL)
            OR (state = 'COMPLETED' AND terminal_restore_result IS NOT NULL AND completed_at_ms IS NOT NULL)
          )
        ) STRICT;
        CREATE INDEX prepared_restore_crash_recoveries_by_batch
          ON prepared_restore_crash_recoveries(scope_id, scope_epoch, batch_id, route_id);
        CREATE TRIGGER prepared_restore_crash_recovery_immutable
        BEFORE UPDATE ON prepared_restore_crash_recoveries
        WHEN NEW.restore_recovery_operation_id <> OLD.restore_recovery_operation_id
          OR NEW.service_principal_id <> OLD.service_principal_id
          OR NEW.trace_id <> OLD.trace_id
          OR NEW.reason <> OLD.reason
          OR NEW.cleanup_cause <> OLD.cleanup_cause
          OR NEW.scope_id <> OLD.scope_id
          OR NEW.scope_epoch <> OLD.scope_epoch
          OR NEW.batch_id <> OLD.batch_id
          OR NEW.org_id <> OLD.org_id
          OR NEW.agent_id <> OLD.agent_id
          OR NEW.session_id <> OLD.session_id
          OR NEW.route_id <> OLD.route_id
          OR NEW.batch_member_ordinal <> OLD.batch_member_ordinal
          OR NEW.deployment_epoch <> OLD.deployment_epoch
          OR NEW.generation <> OLD.generation
          OR NEW.sandbox_instance_id <> OLD.sandbox_instance_id
          OR NEW.config_revision <> OLD.config_revision
          OR NEW.expected_workspace_manifest_id IS NOT OLD.expected_workspace_manifest_id
          OR NEW.expected_workspace_revision <> OLD.expected_workspace_revision
          OR NEW.restore_operation_id <> OLD.restore_operation_id
          OR NEW.expected_restore_state <> OLD.expected_restore_state
          OR NEW.immutable_input_digest <> OLD.immutable_input_digest
          OR NEW.created_at_ms <> OLD.created_at_ms
        BEGIN
          SELECT RAISE(ABORT, 'Prepared restore crash recovery identity is immutable');
        END;
        CREATE TRIGGER prepared_restore_crash_recovery_monotonic
        BEFORE UPDATE ON prepared_restore_crash_recoveries
        WHEN NOT (OLD.state = 'CLAIMED' AND NEW.state = 'COMPLETED')
        BEGIN
          SELECT RAISE(ABORT, 'Prepared restore crash recovery state is monotonic');
        END;
        CREATE TRIGGER prepared_restore_crash_recovery_no_delete
        BEFORE DELETE ON prepared_restore_crash_recoveries
        BEGIN
          SELECT RAISE(ABORT, 'Prepared restore crash recovery rows are retained');
        END;

        CREATE TABLE pending_transcript_entries (
          turn_id TEXT NOT NULL REFERENCES mutations(turn_id),
          sequence INTEGER NOT NULL CHECK (sequence > 0),
          entry_id TEXT NOT NULL UNIQUE,
          parent_entry_id TEXT,
          entry_json TEXT NOT NULL,
          visibility TEXT NOT NULL DEFAULT 'PENDING' CHECK (visibility IN ('PENDING', 'COMMITTED', 'ABORTED')),
          created_at_ms INTEGER NOT NULL,
          finalized_at_ms INTEGER,
          abort_reason TEXT,
          PRIMARY KEY (turn_id, sequence)
        ) STRICT;

        CREATE TABLE transcript_entries (
          entry_id TEXT PRIMARY KEY,
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          turn_id TEXT NOT NULL REFERENCES mutations(turn_id),
          turn_sequence INTEGER NOT NULL CHECK (turn_sequence > 0),
          session_sequence INTEGER NOT NULL CHECK (session_sequence > 0),
          parent_entry_id TEXT,
          actor_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          generation INTEGER NOT NULL,
          config_revision TEXT NOT NULL,
          entry_json TEXT NOT NULL,
          committed_at_ms INTEGER NOT NULL,
          UNIQUE (org_id, agent_id, session_id, session_sequence)
        ) STRICT;

        CREATE TABLE workspace_publications (
          turn_id TEXT PRIMARY KEY REFERENCES mutations(turn_id),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          previous_manifest_id TEXT,
          manifest_id TEXT,
          published_at_ms INTEGER NOT NULL
        ) STRICT;

        CREATE TABLE effect_outbox (
          effect_id TEXT PRIMARY KEY,
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          turn_id TEXT NOT NULL REFERENCES mutations(turn_id),
          sequence INTEGER NOT NULL CHECK (sequence > 0),
          actor_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          generation INTEGER NOT NULL,
          config_revision TEXT NOT NULL,
          idempotency_key TEXT NOT NULL,
          kind TEXT NOT NULL,
          payload_json TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status = 'DISPATCHABLE'),
          published_at_ms INTEGER NOT NULL,
          UNIQUE (org_id, agent_id, idempotency_key),
          UNIQUE (turn_id, sequence)
        ) STRICT;

        CREATE TABLE workspace_session_state (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          next_manifest_generation INTEGER NOT NULL DEFAULT 1 CHECK (next_manifest_generation > 0),
          state TEXT NOT NULL DEFAULT 'ABSENT' CHECK (state IN ('ABSENT', 'PRESENT', 'EXPIRED')),
          current_manifest_generation INTEGER CHECK (
            current_manifest_generation IS NULL OR current_manifest_generation > 0
          ),
          revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
          last_published_at_ms INTEGER,
          last_used_at_ms INTEGER,
          expires_at_ms INTEGER,
          expired_at_ms INTEGER,
          PRIMARY KEY (org_id, agent_id, session_id),
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id) ON DELETE RESTRICT,
          FOREIGN KEY (org_id, agent_id, session_id, current_manifest_generation)
            REFERENCES workspace_manifest_candidates(org_id, agent_id, session_id, manifest_generation)
            DEFERRABLE INITIALLY DEFERRED,
          CHECK (
            (state = 'ABSENT' AND current_manifest_generation IS NULL
              AND last_published_at_ms IS NULL AND last_used_at_ms IS NULL
              AND expires_at_ms IS NULL AND expired_at_ms IS NULL)
            OR (state = 'PRESENT' AND current_manifest_generation IS NOT NULL
              AND last_published_at_ms IS NOT NULL AND last_used_at_ms IS NOT NULL
              AND expires_at_ms IS NOT NULL AND expired_at_ms IS NULL)
            OR (state = 'EXPIRED' AND current_manifest_generation IS NULL
              AND expires_at_ms IS NULL AND expired_at_ms IS NOT NULL)
          )
        ) STRICT;
        CREATE INDEX workspace_sessions_by_state_expiry
          ON workspace_session_state(state, expires_at_ms, org_id, agent_id, session_id);

        CREATE TABLE workspace_manifest_candidates (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          manifest_generation INTEGER NOT NULL CHECK (manifest_generation > 0),
          manifest_id TEXT NOT NULL UNIQUE,
          mutation_id TEXT NOT NULL REFERENCES mutations(turn_id),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          route_id TEXT REFERENCES route_generations(route_id),
          route_generation INTEGER,
          config_revision TEXT NOT NULL,
          expected_prior_manifest_id TEXT,
          object_key TEXT NOT NULL UNIQUE,
          bundle_digest TEXT NOT NULL CHECK (
            length(bundle_digest) = 64 AND bundle_digest NOT GLOB '*[^0-9a-f]*'
          ),
          bundle_byte_size INTEGER NOT NULL CHECK (
            bundle_byte_size >= 0 AND bundle_byte_size <= ${MAX_WORKSPACE_BUNDLE_BYTES}
          ),
          file_count INTEGER NOT NULL CHECK (file_count >= 0 AND file_count <= ${MAX_WORKSPACE_ENTRIES}),
          directory_count INTEGER NOT NULL CHECK (
            directory_count >= 0 AND directory_count <= ${MAX_WORKSPACE_ENTRIES}
          ),
          base_image_digest TEXT NOT NULL CHECK (
            length(base_image_digest) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*'
          ),
          state TEXT NOT NULL CHECK (state IN ('BUILDING', 'READY', 'ORPHANED', 'DELETING', 'DELETED')),
          claim_secret_hash BLOB CHECK (claim_secret_hash IS NULL OR length(claim_secret_hash) = 32),
          claim_expires_at_ms INTEGER,
          deletion_secret_hash BLOB CHECK (deletion_secret_hash IS NULL OR length(deletion_secret_hash) = 32),
          deletion_claim_expires_at_ms INTEGER,
          created_at_ms INTEGER NOT NULL,
          ready_at_ms INTEGER,
          orphaned_at_ms INTEGER,
          deleting_at_ms INTEGER,
          deleted_at_ms INTEGER,
          PRIMARY KEY (org_id, agent_id, session_id, manifest_generation),
          UNIQUE (mutation_id),
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES workspace_session_state(org_id, agent_id, session_id) ON DELETE RESTRICT,
          CHECK (
            (route_id IS NULL AND route_generation IS NULL)
            OR (route_id IS NOT NULL AND route_generation IS NOT NULL AND route_generation > 0)
          ),
          CHECK (
            (state = 'BUILDING' AND claim_secret_hash IS NOT NULL AND claim_expires_at_ms IS NOT NULL
              AND ready_at_ms IS NULL AND orphaned_at_ms IS NULL
              AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
            OR (state = 'READY' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL
              AND ready_at_ms IS NOT NULL AND orphaned_at_ms IS NULL
              AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
            OR (state = 'ORPHANED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL
              AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
            OR (state = 'DELETING' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL
              AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NULL)
            OR (state = 'DELETED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL
              AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NOT NULL)
          ),
          CHECK (
            (state = 'DELETING' AND deletion_secret_hash IS NOT NULL
              AND deletion_claim_expires_at_ms IS NOT NULL)
            OR (state <> 'DELETING' AND deletion_secret_hash IS NULL
              AND deletion_claim_expires_at_ms IS NULL)
          )
        ) STRICT;
        CREATE INDEX workspace_candidates_by_state
          ON workspace_manifest_candidates(state, orphaned_at_ms, manifest_id);
        CREATE INDEX workspace_candidates_by_mutation
          ON workspace_manifest_candidates(mutation_id, state);
        CREATE INDEX workspace_candidates_by_build_expiry
          ON workspace_manifest_candidates(state, claim_expires_at_ms, manifest_id);
        CREATE INDEX workspace_candidates_by_delete_expiry
          ON workspace_manifest_candidates(state, deletion_claim_expires_at_ms, manifest_id);

        CREATE TABLE workspace_operations (
          operation_id TEXT PRIMARY KEY,
          mutation_id TEXT NOT NULL UNIQUE REFERENCES mutations(turn_id),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          kind TEXT NOT NULL CHECK (kind IN ('CAPTURE', 'RESTORE', 'EXPIRE', 'UPLOAD')),
          state TEXT NOT NULL CHECK (state IN ('RUNNING', 'SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')),
          candidate_generation INTEGER,
          expected_manifest_id TEXT,
          expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
          principal_kind TEXT NOT NULL CHECK (principal_kind IN ('ACTOR', 'SERVICE')),
          principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          target_route_id TEXT REFERENCES route_generations(route_id),
          retirement_id TEXT REFERENCES route_retirements(retirement_id),
          restore_destination_root TEXT,
          restore_staging_root TEXT,
          error_code TEXT,
          error_detail TEXT,
          started_at_ms INTEGER NOT NULL,
          finished_at_ms INTEGER,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES workspace_session_state(org_id, agent_id, session_id) ON DELETE RESTRICT,
          FOREIGN KEY (org_id, agent_id, session_id, candidate_generation)
            REFERENCES workspace_manifest_candidates(org_id, agent_id, session_id, manifest_generation)
            DEFERRABLE INITIALLY DEFERRED,
          CHECK (
            (state = 'RUNNING' AND finished_at_ms IS NULL)
            OR (state <> 'RUNNING' AND finished_at_ms IS NOT NULL)
          ),
          CHECK (
            (kind = 'RESTORE' AND target_route_id IS NOT NULL
              AND restore_destination_root IS NOT NULL AND restore_staging_root IS NOT NULL
              AND restore_destination_root <> restore_staging_root)
            OR (NOT (kind = 'RESTORE' AND target_route_id IS NOT NULL)
              AND restore_destination_root IS NULL AND restore_staging_root IS NULL)
          )
        ) STRICT;
        CREATE INDEX workspace_operations_by_state
          ON workspace_operations(state, started_at_ms, operation_id);
        CREATE TRIGGER workspace_operation_restore_roots_immutable
        BEFORE UPDATE ON workspace_operations
        WHEN NEW.restore_destination_root IS NOT OLD.restore_destination_root
          OR NEW.restore_staging_root IS NOT OLD.restore_staging_root
        BEGIN
          SELECT RAISE(ABORT, 'Workspace restore roots are immutable');
        END;

        CREATE TABLE prepared_workspace_restores (
          route_id TEXT PRIMARY KEY REFERENCES route_generations(route_id),
          operation_id TEXT NOT NULL UNIQUE REFERENCES workspace_operations(operation_id),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          manifest_id TEXT,
          workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
          installed_at_ms INTEGER NOT NULL,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id)
        ) STRICT;

        CREATE TABLE prepared_route_startups (
          route_id TEXT PRIMARY KEY REFERENCES route_generations(route_id),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          scope_id TEXT NOT NULL,
          scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 0),
          batch_id TEXT NOT NULL REFERENCES route_batches(batch_id),
          batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          generation INTEGER NOT NULL CHECK (generation > 0),
          sandbox_instance_id TEXT NOT NULL,
          config_revision TEXT NOT NULL,
          state TEXT NOT NULL CHECK (state IN (
            'INTENDED', 'ALLOCATED', 'HEALTHY', 'ACTIVE', 'CLEANUP_REQUIRED', 'FAILED'
          )),
          bootstrap_ref TEXT NOT NULL UNIQUE,
          expected_workspace_manifest_id TEXT,
          expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
          container_name TEXT NOT NULL UNIQUE,
          container_id TEXT UNIQUE CHECK (
            container_id IS NULL OR
            (length(container_id) = 64 AND container_id NOT GLOB '*[^0-9a-f]*')
          ),
          base_image_digest TEXT NOT NULL CHECK (
            length(base_image_digest) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*'
          ),
          label_set_digest TEXT NOT NULL CHECK (
            length(label_set_digest) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*'
          ),
          label_set_json TEXT NOT NULL,
          skills_mount_source TEXT NOT NULL,
          workspace_mount_source TEXT NOT NULL UNIQUE,
          mount_set_digest TEXT NOT NULL CHECK (
            length(mount_set_digest) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*'
          ),
          transport TEXT NOT NULL,
          host_ip TEXT NOT NULL CHECK (host_ip = '127.0.0.1'),
          host_port INTEGER NOT NULL CHECK (host_port BETWEEN 1 AND 65535),
          guest_port INTEGER NOT NULL CHECK (guest_port = 9090),
          health_authenticated INTEGER CHECK (health_authenticated IS NULL OR health_authenticated = 1),
          health_observation_json TEXT,
          health_observation_digest TEXT CHECK (
            health_observation_digest IS NULL OR
            (length(health_observation_digest) = 64
              AND health_observation_digest NOT GLOB '*[^0-9a-f]*')
          ),
          allocated_at_ms INTEGER,
          allocation_running INTEGER CHECK (allocation_running IS NULL OR allocation_running = 0),
          allocation_paused INTEGER CHECK (allocation_paused IS NULL OR allocation_paused = 0),
          allocation_binding_digest TEXT CHECK (
            allocation_binding_digest IS NULL OR
            (length(allocation_binding_digest) = 64
              AND allocation_binding_digest NOT GLOB '*[^0-9a-f]*')
          ),
          healthy_at_ms INTEGER,
          health_running INTEGER CHECK (health_running IS NULL OR health_running = 1),
          health_paused INTEGER CHECK (health_paused IS NULL OR health_paused = 0),
          health_binding_digest TEXT CHECK (
            health_binding_digest IS NULL OR
            (length(health_binding_digest) = 64
              AND health_binding_digest NOT GLOB '*[^0-9a-f]*')
          ),
          health_ttl_ms INTEGER CHECK (health_ttl_ms IS NULL OR health_ttl_ms BETWEEN 1 AND 30000),
          health_deadline_at_ms INTEGER,
          cleanup_reason TEXT CHECK (
            cleanup_reason IS NULL OR cleanup_reason IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DATABASE_TIME_EXPIRY')
          ),
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id),
          CHECK (
            (state = 'INTENDED' AND container_id IS NULL AND allocated_at_ms IS NULL
              AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL
              AND health_authenticated IS NULL AND health_observation_json IS NULL
              AND health_observation_digest IS NULL AND healthy_at_ms IS NULL
              AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL
              AND health_ttl_ms IS NULL AND health_deadline_at_ms IS NULL AND cleanup_reason IS NULL)
            OR (state = 'ALLOCATED' AND container_id IS NOT NULL AND allocated_at_ms IS NOT NULL
              AND allocation_running = 0 AND allocation_paused = 0 AND allocation_binding_digest IS NOT NULL
              AND health_ttl_ms IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND health_authenticated IS NULL
              AND health_observation_json IS NULL AND health_observation_digest IS NULL
              AND healthy_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL
              AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
            OR (state IN ('HEALTHY', 'ACTIVE') AND container_id IS NOT NULL
              AND allocated_at_ms IS NOT NULL AND health_ttl_ms IS NOT NULL AND health_deadline_at_ms IS NOT NULL
              AND allocation_running = 0 AND allocation_paused = 0 AND allocation_binding_digest IS NOT NULL
              AND health_authenticated = 1
              AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL
              AND healthy_at_ms IS NOT NULL AND health_running = 1 AND health_paused = 0
              AND health_binding_digest IS NOT NULL AND cleanup_reason IS NULL)
            OR (state = 'CLEANUP_REQUIRED' AND cleanup_reason IS NOT NULL)
            OR (state = 'FAILED' AND cleanup_reason IS NOT NULL)
          )
        ) STRICT;
        CREATE INDEX prepared_route_startups_by_host_port
          ON prepared_route_startups(host_ip, host_port);
        CREATE TRIGGER prepared_route_startup_identity_immutable
        BEFORE UPDATE ON prepared_route_startups
        WHEN NEW.route_id <> OLD.route_id
          OR NEW.org_id <> OLD.org_id
          OR NEW.agent_id <> OLD.agent_id
          OR NEW.session_id <> OLD.session_id
          OR NEW.scope_id <> OLD.scope_id
          OR NEW.scope_epoch <> OLD.scope_epoch
          OR NEW.batch_id <> OLD.batch_id
          OR NEW.batch_member_ordinal <> OLD.batch_member_ordinal
          OR NEW.deployment_epoch <> OLD.deployment_epoch
          OR NEW.generation <> OLD.generation
          OR NEW.sandbox_instance_id <> OLD.sandbox_instance_id
          OR NEW.config_revision <> OLD.config_revision
          OR NEW.bootstrap_ref <> OLD.bootstrap_ref
          OR NEW.expected_workspace_manifest_id IS NOT OLD.expected_workspace_manifest_id
          OR NEW.expected_workspace_revision <> OLD.expected_workspace_revision
          OR NEW.container_name <> OLD.container_name
          OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
          OR NEW.base_image_digest <> OLD.base_image_digest
          OR NEW.label_set_digest <> OLD.label_set_digest
          OR NEW.label_set_json <> OLD.label_set_json
          OR NEW.skills_mount_source <> OLD.skills_mount_source
          OR NEW.workspace_mount_source <> OLD.workspace_mount_source
          OR NEW.mount_set_digest <> OLD.mount_set_digest
          OR NEW.transport <> OLD.transport
          OR NEW.host_ip <> OLD.host_ip
          OR NEW.host_port <> OLD.host_port
          OR NEW.guest_port <> OLD.guest_port
          OR NEW.created_at_ms <> OLD.created_at_ms
          OR (OLD.allocated_at_ms IS NOT NULL AND NEW.allocated_at_ms IS NOT OLD.allocated_at_ms)
          OR (OLD.allocation_running IS NOT NULL AND NEW.allocation_running IS NOT OLD.allocation_running)
          OR (OLD.allocation_paused IS NOT NULL AND NEW.allocation_paused IS NOT OLD.allocation_paused)
          OR (OLD.allocation_binding_digest IS NOT NULL
            AND NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest)
          OR (OLD.health_deadline_at_ms IS NOT NULL AND NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
          OR (OLD.health_ttl_ms IS NOT NULL AND NEW.health_ttl_ms IS NOT OLD.health_ttl_ms)
          OR (OLD.health_observation_digest IS NOT NULL
            AND NEW.health_observation_digest IS NOT OLD.health_observation_digest)
          OR (OLD.health_observation_json IS NOT NULL
            AND NEW.health_observation_json IS NOT OLD.health_observation_json)
          OR (OLD.health_authenticated IS NOT NULL AND NEW.health_authenticated IS NOT OLD.health_authenticated)
          OR (OLD.healthy_at_ms IS NOT NULL AND NEW.healthy_at_ms IS NOT OLD.healthy_at_ms)
          OR (OLD.health_running IS NOT NULL AND NEW.health_running IS NOT OLD.health_running)
          OR (OLD.health_paused IS NOT NULL AND NEW.health_paused IS NOT OLD.health_paused)
          OR (OLD.health_binding_digest IS NOT NULL
            AND NEW.health_binding_digest IS NOT OLD.health_binding_digest)
          OR (OLD.cleanup_reason IS NOT NULL AND NEW.cleanup_reason IS NOT OLD.cleanup_reason)
        BEGIN
          SELECT RAISE(ABORT, 'Prepared route startup identity is immutable');
        END;
        CREATE TRIGGER prepared_route_startup_state_monotonic
        BEFORE UPDATE ON prepared_route_startups
        WHEN NOT (
          (OLD.state = 'INTENDED' AND NEW.state = 'ALLOCATED')
          OR (OLD.state = 'ALLOCATED' AND NEW.state = 'HEALTHY')
          OR (OLD.state = 'HEALTHY' AND NEW.state = 'ACTIVE')
          OR (OLD.state IN ('INTENDED', 'ALLOCATED', 'HEALTHY') AND NEW.state = 'CLEANUP_REQUIRED')
          OR (OLD.state = 'CLEANUP_REQUIRED' AND NEW.state = 'FAILED')
        )
        BEGIN
          SELECT RAISE(ABORT, 'Prepared route startup transition is not monotonic');
        END;
        CREATE TRIGGER prepared_route_startup_no_delete
        BEFORE DELETE ON prepared_route_startups
        BEGIN
          SELECT RAISE(ABORT, 'Prepared route startup receipts are retained');
        END;

        CREATE TABLE prepared_route_startup_cleanup_operations (
          recovery_operation_id TEXT PRIMARY KEY,
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          cause TEXT NOT NULL CHECK (cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DATABASE_TIME_EXPIRY')),
          reason TEXT NOT NULL,
          scope_id TEXT NOT NULL REFERENCES route_scopes(scope_id),
          scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 0),
          batch_id TEXT NOT NULL UNIQUE REFERENCES route_batches(batch_id),
          immutable_input_digest TEXT NOT NULL CHECK (
            length(immutable_input_digest) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'
          ),
          state TEXT NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          completed_at_ms INTEGER,
          terminal_scope_epoch INTEGER CHECK (terminal_scope_epoch IS NULL OR terminal_scope_epoch >= 0),
          terminal_result_digest TEXT CHECK (
            terminal_result_digest IS NULL OR
            (length(terminal_result_digest) = 64 AND terminal_result_digest NOT GLOB '*[^0-9a-f]*')
          ),
          CHECK (
            (state = 'RUNNING' AND completed_at_ms IS NULL AND terminal_scope_epoch IS NULL
              AND terminal_result_digest IS NULL)
            OR (state = 'COMPLETED' AND completed_at_ms IS NOT NULL AND terminal_scope_epoch IS NOT NULL
              AND terminal_result_digest IS NOT NULL)
          )
        ) STRICT;
        CREATE TRIGGER prepared_route_startup_cleanup_operation_identity_immutable
        BEFORE UPDATE ON prepared_route_startup_cleanup_operations
        WHEN NEW.recovery_operation_id <> OLD.recovery_operation_id
          OR NEW.service_principal_id <> OLD.service_principal_id
          OR NEW.trace_id <> OLD.trace_id
          OR NEW.cause <> OLD.cause
          OR NEW.reason <> OLD.reason
          OR NEW.scope_id <> OLD.scope_id
          OR NEW.scope_epoch <> OLD.scope_epoch
          OR NEW.batch_id <> OLD.batch_id
          OR NEW.immutable_input_digest <> OLD.immutable_input_digest
          OR NEW.created_at_ms <> OLD.created_at_ms
        BEGIN
          SELECT RAISE(ABORT, 'Prepared startup cleanup operation identity is immutable');
        END;
        CREATE TRIGGER prepared_route_startup_cleanup_operation_state_monotonic
        BEFORE UPDATE ON prepared_route_startup_cleanup_operations
        WHEN NOT (
          (OLD.state = 'RUNNING' AND NEW.state = 'COMPLETED')
        )
        BEGIN
          SELECT RAISE(ABORT, 'Prepared startup cleanup operation state is monotonic');
        END;
        CREATE TRIGGER prepared_route_startup_cleanup_operation_no_delete
        BEFORE DELETE ON prepared_route_startup_cleanup_operations
        BEGIN
          SELECT RAISE(ABORT, 'Prepared startup cleanup operations are retained');
        END;

        CREATE TABLE prepared_route_startup_cleanup_routes (
          recovery_operation_id TEXT NOT NULL
            REFERENCES prepared_route_startup_cleanup_operations(recovery_operation_id),
          route_id TEXT NOT NULL REFERENCES prepared_route_startups(route_id),
          ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          scope_id TEXT NOT NULL,
          scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 0),
          batch_id TEXT NOT NULL REFERENCES route_batches(batch_id),
          batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          generation INTEGER NOT NULL CHECK (generation > 0),
          sandbox_instance_id TEXT NOT NULL,
          config_revision TEXT NOT NULL,
          state TEXT NOT NULL CHECK (state IN (
            'CLAIMED', 'BOUND', 'COMPUTE_REMOVED', 'RESIDUE_REMOVED', 'COMPLETED'
          )),
          bootstrap_ref TEXT NOT NULL,
          expected_workspace_manifest_id TEXT,
          expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
          container_name TEXT NOT NULL,
          container_id TEXT CHECK (
            container_id IS NULL OR
            (length(container_id) = 64 AND container_id NOT GLOB '*[^0-9a-f]*')
          ),
          observed_running INTEGER CHECK (observed_running IS NULL OR observed_running IN (0, 1)),
          observed_paused INTEGER CHECK (observed_paused IS NULL OR observed_paused = 0),
          observed_container_binding_digest TEXT CHECK (
            observed_container_binding_digest IS NULL OR
            (length(observed_container_binding_digest) = 64
              AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*')
          ),
          base_image_digest TEXT NOT NULL CHECK (
            length(base_image_digest) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*'
          ),
          label_set_digest TEXT NOT NULL CHECK (
            length(label_set_digest) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*'
          ),
          label_set_json TEXT NOT NULL,
          skills_mount_source TEXT NOT NULL,
          workspace_mount_source TEXT NOT NULL,
          mount_set_digest TEXT NOT NULL,
          transport TEXT NOT NULL,
          host_ip TEXT NOT NULL CHECK (host_ip = '127.0.0.1'),
          host_port INTEGER NOT NULL CHECK (host_port BETWEEN 1 AND 65535),
          guest_port INTEGER NOT NULL CHECK (guest_port = 9090),
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          compute_removed_at_ms INTEGER,
          residue_removed_at_ms INTEGER,
          completed_at_ms INTEGER,
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_session_execution(org_id, agent_id, session_id),
          PRIMARY KEY (recovery_operation_id, route_id),
          UNIQUE (recovery_operation_id, ordinal),
          CHECK (
            (state = 'CLAIMED' AND container_id IS NULL AND observed_running IS NULL
              AND observed_paused IS NULL AND observed_container_binding_digest IS NULL
              AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
            OR (state = 'BOUND' AND container_id IS NOT NULL AND observed_running IS NOT NULL
              AND observed_paused = 0 AND observed_container_binding_digest IS NOT NULL
              AND compute_removed_at_ms IS NULL
              AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
            OR (state = 'COMPUTE_REMOVED' AND compute_removed_at_ms IS NOT NULL
              AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL
              AND ((container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL
                    AND observed_container_binding_digest IS NULL)
                OR (container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused = 0
                    AND observed_container_binding_digest IS NOT NULL)))
            OR (state = 'RESIDUE_REMOVED' AND compute_removed_at_ms IS NOT NULL
              AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NULL
              AND ((container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL
                    AND observed_container_binding_digest IS NULL)
                OR (container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused = 0
                    AND observed_container_binding_digest IS NOT NULL)))
            OR (state = 'COMPLETED' AND compute_removed_at_ms IS NOT NULL
              AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NOT NULL
              AND ((container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL
                    AND observed_container_binding_digest IS NULL)
                OR (container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused = 0
                    AND observed_container_binding_digest IS NOT NULL)))
          )
        ) STRICT;
        CREATE TRIGGER prepared_route_startup_cleanup_identity_immutable
        BEFORE UPDATE ON prepared_route_startup_cleanup_routes
        WHEN NEW.recovery_operation_id <> OLD.recovery_operation_id
          OR NEW.route_id <> OLD.route_id
          OR NEW.ordinal <> OLD.ordinal
          OR NEW.org_id <> OLD.org_id
          OR NEW.agent_id <> OLD.agent_id
          OR NEW.session_id <> OLD.session_id
          OR NEW.scope_id <> OLD.scope_id
          OR NEW.scope_epoch <> OLD.scope_epoch
          OR NEW.batch_id <> OLD.batch_id
          OR NEW.batch_member_ordinal <> OLD.batch_member_ordinal
          OR NEW.deployment_epoch <> OLD.deployment_epoch
          OR NEW.generation <> OLD.generation
          OR NEW.sandbox_instance_id <> OLD.sandbox_instance_id
          OR NEW.config_revision <> OLD.config_revision
          OR NEW.bootstrap_ref <> OLD.bootstrap_ref
          OR NEW.expected_workspace_manifest_id IS NOT OLD.expected_workspace_manifest_id
          OR NEW.expected_workspace_revision <> OLD.expected_workspace_revision
          OR NEW.container_name <> OLD.container_name
          OR ((NEW.container_id IS NOT OLD.container_id
              OR NEW.observed_running IS NOT OLD.observed_running
              OR NEW.observed_paused IS NOT OLD.observed_paused
              OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
            AND NOT (OLD.state = 'CLAIMED' AND NEW.state = 'BOUND'))
          OR NEW.base_image_digest <> OLD.base_image_digest
          OR NEW.label_set_digest <> OLD.label_set_digest
          OR NEW.label_set_json <> OLD.label_set_json
          OR NEW.skills_mount_source <> OLD.skills_mount_source
          OR NEW.workspace_mount_source <> OLD.workspace_mount_source
          OR NEW.mount_set_digest <> OLD.mount_set_digest
          OR NEW.transport <> OLD.transport
          OR NEW.host_ip <> OLD.host_ip
          OR NEW.host_port <> OLD.host_port
          OR NEW.guest_port <> OLD.guest_port
          OR NEW.created_at_ms <> OLD.created_at_ms
        BEGIN
          SELECT RAISE(ABORT, 'Prepared route startup cleanup identity is immutable');
        END;
        CREATE TRIGGER prepared_route_startup_cleanup_state_monotonic
        BEFORE UPDATE ON prepared_route_startup_cleanup_routes
        WHEN NOT (
          (OLD.state = 'CLAIMED' AND NEW.state = 'BOUND')
          OR (OLD.state IN ('CLAIMED', 'BOUND') AND NEW.state = 'COMPUTE_REMOVED')
          OR (OLD.state = 'COMPUTE_REMOVED' AND NEW.state = 'RESIDUE_REMOVED')
          OR (OLD.state = 'RESIDUE_REMOVED' AND NEW.state = 'COMPLETED')
        )
        BEGIN
          SELECT RAISE(ABORT, 'Prepared route startup cleanup state is monotonic');
        END;
        CREATE TRIGGER prepared_route_startup_cleanup_no_delete
        BEFORE DELETE ON prepared_route_startup_cleanup_routes
        BEGIN
          SELECT RAISE(ABORT, 'Prepared route startup cleanup audit rows are retained');
        END;

        CREATE TABLE startup_orphan_recovery (
          orphan_recovery_operation_id TEXT PRIMARY KEY,
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          reason TEXT NOT NULL,
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          route_id TEXT NOT NULL REFERENCES prepared_route_startups(route_id),
          generation INTEGER NOT NULL CHECK (generation > 0),
          sandbox_instance_id TEXT NOT NULL,
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          batch_id TEXT NOT NULL REFERENCES route_batches(batch_id),
          batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
          scope_id TEXT NOT NULL,
          scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 0),
          config_revision TEXT NOT NULL,
          expected_startup_binding_digest TEXT NOT NULL CHECK (
            length(expected_startup_binding_digest) = 64
              AND expected_startup_binding_digest NOT GLOB '*[^0-9a-f]*'
          ),
          observed_container_id TEXT NOT NULL CHECK (
            length(observed_container_id) = 64
              AND observed_container_id NOT GLOB '*[^0-9a-f]*'
          ),
          observed_container_binding_digest TEXT NOT NULL CHECK (
            length(observed_container_binding_digest) = 64
              AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*'
          ),
          observed_running INTEGER NOT NULL CHECK (observed_running IN (0, 1)),
          observed_paused INTEGER NOT NULL CHECK (observed_paused = 0),
          immutable_input_digest TEXT NOT NULL CHECK (
            length(immutable_input_digest) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'
          ),
          state TEXT NOT NULL CHECK (state IN ('BOUND', 'REMOVED', 'ABSENT')),
          bound_at_ms INTEGER NOT NULL,
          finished_at_ms INTEGER,
          UNIQUE (route_id, observed_container_id),
          CHECK ((state = 'BOUND' AND finished_at_ms IS NULL)
            OR (state IN ('REMOVED', 'ABSENT') AND finished_at_ms IS NOT NULL))
        ) STRICT;
        CREATE TRIGGER startup_orphan_recovery_identity_immutable
        BEFORE UPDATE ON startup_orphan_recovery
        WHEN NEW.orphan_recovery_operation_id <> OLD.orphan_recovery_operation_id
          OR NEW.service_principal_id <> OLD.service_principal_id
          OR NEW.trace_id <> OLD.trace_id
          OR NEW.reason <> OLD.reason
          OR NEW.org_id <> OLD.org_id
          OR NEW.agent_id <> OLD.agent_id
          OR NEW.session_id <> OLD.session_id
          OR NEW.route_id <> OLD.route_id
          OR NEW.generation <> OLD.generation
          OR NEW.sandbox_instance_id <> OLD.sandbox_instance_id
          OR NEW.deployment_epoch <> OLD.deployment_epoch
          OR NEW.batch_id <> OLD.batch_id
          OR NEW.batch_member_ordinal <> OLD.batch_member_ordinal
          OR NEW.scope_id <> OLD.scope_id
          OR NEW.scope_epoch <> OLD.scope_epoch
          OR NEW.config_revision <> OLD.config_revision
          OR NEW.expected_startup_binding_digest <> OLD.expected_startup_binding_digest
          OR NEW.observed_container_id <> OLD.observed_container_id
          OR NEW.observed_container_binding_digest <> OLD.observed_container_binding_digest
          OR NEW.observed_running <> OLD.observed_running
          OR NEW.observed_paused <> OLD.observed_paused
          OR NEW.immutable_input_digest <> OLD.immutable_input_digest
          OR NEW.bound_at_ms <> OLD.bound_at_ms
        BEGIN
          SELECT RAISE(ABORT, 'Startup orphan recovery identity is immutable');
        END;
        CREATE TRIGGER startup_orphan_recovery_state_monotonic
        BEFORE UPDATE ON startup_orphan_recovery
        WHEN NOT (OLD.state = 'BOUND' AND NEW.state IN ('REMOVED', 'ABSENT'))
        BEGIN
          SELECT RAISE(ABORT, 'Startup orphan recovery transition is not monotonic');
        END;
        CREATE TRIGGER startup_orphan_recovery_no_delete
        BEFORE DELETE ON startup_orphan_recovery
        BEGIN
          SELECT RAISE(ABORT, 'Startup orphan recovery records are retained');
        END;

        CREATE TRIGGER workspace_candidate_identity_immutable
        BEFORE UPDATE ON workspace_manifest_candidates
        WHEN NEW.org_id <> OLD.org_id
          OR NEW.agent_id <> OLD.agent_id
          OR NEW.session_id <> OLD.session_id
          OR NEW.manifest_generation <> OLD.manifest_generation
          OR NEW.manifest_id <> OLD.manifest_id
          OR NEW.mutation_id <> OLD.mutation_id
          OR NEW.deployment_epoch <> OLD.deployment_epoch
          OR NEW.route_id IS NOT OLD.route_id
          OR NEW.route_generation IS NOT OLD.route_generation
          OR NEW.config_revision <> OLD.config_revision
          OR NEW.expected_prior_manifest_id IS NOT OLD.expected_prior_manifest_id
          OR NEW.object_key <> OLD.object_key
          OR NEW.bundle_digest <> OLD.bundle_digest
          OR NEW.bundle_byte_size <> OLD.bundle_byte_size
          OR NEW.file_count <> OLD.file_count
          OR NEW.directory_count <> OLD.directory_count
          OR NEW.base_image_digest <> OLD.base_image_digest
          OR NEW.created_at_ms <> OLD.created_at_ms
        BEGIN
          SELECT RAISE(ABORT, 'Workspace candidate identity is immutable');
        END;

        CREATE TRIGGER workspace_candidate_no_delete
        BEFORE DELETE ON workspace_manifest_candidates
        BEGIN
          SELECT RAISE(ABORT, 'Workspace candidate tombstones are retained');
        END;

        CREATE TRIGGER orphan_workspace_candidates_on_terminal_mutation
        AFTER UPDATE OF status ON mutations
        WHEN OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTED', 'ABORTED', 'STALE', 'EXPIRED')
        BEGIN
          UPDATE workspace_manifest_candidates
          SET state = 'ORPHANED', claim_secret_hash = NULL, claim_expires_at_ms = NULL,
              orphaned_at_ms = COALESCE(NEW.finished_at_ms, ${SQLITE_NOW_MS})
          WHERE mutation_id = NEW.turn_id AND state IN ('BUILDING', 'READY')
            AND manifest_id IS NOT (
              SELECT workspace_manifest_id FROM platform_session_execution
              WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id
            );
        END;

        CREATE TRIGGER finish_workspace_operation_on_terminal_mutation
        AFTER UPDATE OF status ON mutations
        WHEN OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTED', 'ABORTED', 'STALE', 'EXPIRED')
        BEGIN
          UPDATE workspace_operations
          SET state = CASE NEW.status
                WHEN 'COMMITTED' THEN 'SUCCEEDED'
                WHEN 'EXPIRED' THEN 'EXPIRED'
                ELSE 'ABORTED'
              END,
              error_code = CASE WHEN NEW.status = 'COMMITTED' THEN NULL ELSE NEW.abort_reason END,
              finished_at_ms = COALESCE(NEW.finished_at_ms, ${SQLITE_NOW_MS})
          WHERE mutation_id = NEW.turn_id AND state = 'RUNNING';
        END;

        CREATE TABLE workspace_maintenance_lease (
          singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
          backup_id TEXT NOT NULL,
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          lease_secret_hash BLOB NOT NULL CHECK (length(lease_secret_hash) = 32),
          expires_at_ms INTEGER NOT NULL,
          acquired_at_ms INTEGER NOT NULL
        ) STRICT;

        CREATE TABLE workspace_backup_runs (
          backup_id TEXT PRIMARY KEY,
          deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
          state TEXT NOT NULL CHECK (
            state IN ('RUNNING', 'COMMITTING', 'SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')
          ),
          service_principal_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          authority_schema_version INTEGER NOT NULL CHECK (authority_schema_version > 0),
          lease_secret_hash BLOB NOT NULL CHECK (length(lease_secret_hash) = 32),
          database_digest TEXT CHECK (
            database_digest IS NULL OR
            (length(database_digest) = 64 AND database_digest NOT GLOB '*[^0-9a-f]*')
          ),
          database_byte_size INTEGER CHECK (database_byte_size IS NULL OR database_byte_size >= 0),
          object_inventory_digest TEXT CHECK (
            object_inventory_digest IS NULL OR
            (length(object_inventory_digest) = 64 AND object_inventory_digest NOT GLOB '*[^0-9a-f]*')
          ),
          object_count INTEGER CHECK (object_count IS NULL OR object_count >= 0),
          total_object_bytes INTEGER CHECK (total_object_bytes IS NULL OR total_object_bytes >= 0),
          marker_digest TEXT CHECK (
            marker_digest IS NULL OR
            (length(marker_digest) = 64 AND marker_digest NOT GLOB '*[^0-9a-f]*')
          ),
          marker_byte_size INTEGER CHECK (marker_byte_size IS NULL OR marker_byte_size > 0),
          committing_at_ms INTEGER,
          error_code TEXT,
          error_detail TEXT,
          started_at_ms INTEGER NOT NULL,
          finished_at_ms INTEGER,
          CHECK (
            (state = 'RUNNING' AND finished_at_ms IS NULL
              AND database_digest IS NULL AND database_byte_size IS NULL
              AND object_inventory_digest IS NULL AND object_count IS NULL
              AND total_object_bytes IS NULL AND marker_digest IS NULL
              AND marker_byte_size IS NULL AND committing_at_ms IS NULL
              AND error_code IS NULL AND error_detail IS NULL)
            OR (state = 'COMMITTING' AND finished_at_ms IS NULL
              AND database_digest IS NOT NULL AND database_byte_size IS NOT NULL
              AND object_inventory_digest IS NOT NULL AND object_count IS NOT NULL
              AND total_object_bytes IS NOT NULL AND marker_digest IS NOT NULL
              AND marker_byte_size IS NOT NULL AND committing_at_ms IS NOT NULL
              AND error_code IS NULL AND error_detail IS NULL)
            OR (state = 'SUCCEEDED' AND finished_at_ms IS NOT NULL
              AND database_digest IS NOT NULL AND database_byte_size IS NOT NULL
              AND object_inventory_digest IS NOT NULL AND object_count IS NOT NULL
              AND total_object_bytes IS NOT NULL AND marker_digest IS NOT NULL
              AND marker_byte_size IS NOT NULL AND committing_at_ms IS NOT NULL
              AND error_code IS NULL AND error_detail IS NULL)
            OR (state IN ('FAILED', 'EXPIRED', 'ABORTED') AND finished_at_ms IS NOT NULL
              AND database_digest IS NULL AND database_byte_size IS NULL
              AND object_inventory_digest IS NULL AND object_count IS NULL
              AND total_object_bytes IS NULL AND marker_digest IS NULL
              AND marker_byte_size IS NULL AND committing_at_ms IS NULL
              AND error_code IS NOT NULL)
            OR (state = 'ABORTED' AND finished_at_ms IS NOT NULL
              AND database_digest IS NOT NULL AND database_byte_size IS NOT NULL
              AND object_inventory_digest IS NOT NULL AND object_count IS NOT NULL
              AND total_object_bytes IS NOT NULL AND marker_digest IS NOT NULL
              AND marker_byte_size IS NOT NULL AND committing_at_ms IS NOT NULL
              AND error_code IS NOT NULL)
          )
        ) STRICT;
        CREATE INDEX workspace_backup_runs_by_state
          ON workspace_backup_runs(state, started_at_ms, backup_id);
        CREATE TRIGGER workspace_backup_run_no_delete
        BEFORE DELETE ON workspace_backup_runs
        BEGIN
          SELECT RAISE(ABORT, 'Workspace backup audit rows are retained');
        END;
      `);
      this.#db.exec(`
        INSERT INTO workspace_session_state(org_id, agent_id, session_id)
        SELECT org_id, agent_id, session_id FROM platform_session_execution;
      `);
      this.#db
        .prepare(
          `INSERT INTO platform_schema_migrations(component, version, applied_at_ms)
           VALUES ('route-turn-authority', ?, ?)`,
        )
        .run(AUTHORITY_SCHEMA_VERSION, sqliteNow(this.#db));
    });
  }

  #requireInitializedRegistry(): void {
    let row: SqlRow | undefined;
    try {
      row = this.#db
        .prepare(
          `SELECT COALESCE(MAX(version), 0) AS version
           FROM platform_schema_migrations WHERE component = 'registry'`,
        )
        .get() as SqlRow | undefined;
    } catch (error) {
      if (error instanceof Error && /no such table/i.test(error.message)) {
        throw new AuthorityError(
          "REGISTRY_NOT_INITIALIZED",
          "the product registry must be initialized before route-turn authority",
        );
      }
      throw error;
    }
    if (!row || number(row, "version") !== PLATFORM_REGISTRY_COMPONENT_VERSION) {
      throw new AuthorityError(
        "REGISTRY_NOT_INITIALIZED",
        `product registry schema ${PLATFORM_REGISTRY_COMPONENT_VERSION} is required`,
      );
    }
    try {
      assertPlatformSessionExecutionSchema(this.#db);
    } catch {
      throw new AuthorityError(
        "REGISTRY_NOT_INITIALIZED",
        "product Session execution integration schema is missing or invalid",
      );
    }
  }

  #write<T>(fn: () => T): T {
    try {
      this.#db.exec("BEGIN IMMEDIATE");
      const result = fn();
      this.#db.exec("COMMIT");
      return result;
    } catch (error) {
      if (this.#db.isTransaction) {
        // `#requireMutation` records EXPIRED plus aborted pending entries before it
        // throws LEASE_EXPIRED, so that classification must commit. Mutation
        // callers must therefore run `#requireMutation` before any unrelated
        // durable write; otherwise this exceptional commit would include it too.
        if (
          error instanceof AuthorityError &&
          ([
            "LEASE_EXPIRED",
            "ACTOR_ASSERTION_INVALID",
            "ROUTE_EXPIRED",
            "MAINTENANCE_NOT_HELD",
          ] as const)
            .includes(error.code as "LEASE_EXPIRED")
        ) this.#db.exec("COMMIT");
        else this.#db.exec("ROLLBACK");
      }
      if (isSqliteUnavailable(error)) {
        throw new AuthorityError("UNAVAILABLE", "control-plane authority is temporarily unavailable");
      }
      throw error;
    }
  }

  #read<T>(fn: () => T): T {
    try {
      return fn();
    } catch (error) {
      if (isSqliteUnavailable(error)) {
        throw new AuthorityError("UNAVAILABLE", "control-plane authority is temporarily unavailable");
      }
      throw error;
    }
  }

  #now(): number {
    return sqliteNow(this.#db);
  }

  #deploymentEpoch(): number {
    const row = this.#db
      .prepare("SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1")
      .get() as SqlRow | undefined;
    if (!row) throw new Error("corrupt authority state: deployment epoch is missing");
    return number(row, "deployment_epoch");
  }

  #ensureWorkspaceSessionState(keyValue: SessionKey): SqlRow {
    const key = keyParams(keyValue);
    this.#db
      .prepare(`INSERT OR IGNORE INTO workspace_session_state(org_id, agent_id, session_id)
                VALUES (?, ?, ?)`)
      .run(key.orgId, key.agentId, key.sessionId);
    const row = this.#db
      .prepare(`SELECT w.*, s.workspace_manifest_id
                FROM workspace_session_state w
                JOIN platform_session_execution s USING(org_id, agent_id, session_id)
                WHERE w.org_id = ? AND w.agent_id = ? AND w.session_id = ?`)
      .get(key.orgId, key.agentId, key.sessionId) as SqlRow | undefined;
    if (!row) throw new AuthorityError("SESSION_NOT_REGISTERED", "Workspace Session state is missing");
    const state = text(row, "state") as WorkspaceState;
    const currentGeneration = nullableNumber(row, "current_manifest_generation");
    const currentManifestId = nullableText(row, "workspace_manifest_id");
    if ((state === "PRESENT") !== (currentGeneration !== null && currentManifestId !== null)) {
      throw new Error("corrupt Workspace authority: state and current pointer disagree");
    }
    if (state !== "PRESENT" && currentManifestId !== null) {
      throw new Error("corrupt Workspace authority: non-present Workspace has an execution pointer");
    }
    if (state === "PRESENT") {
      const candidate = this.#db
        .prepare(`SELECT manifest_id, state FROM workspace_manifest_candidates
                  WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?`)
        .get(key.orgId, key.agentId, key.sessionId, currentGeneration) as SqlRow | undefined;
      if (
        !candidate ||
        text(candidate, "state") !== "READY" ||
        text(candidate, "manifest_id") !== currentManifestId
      ) {
        throw new Error("corrupt Workspace authority: current pointer does not name a READY candidate");
      }
    }
    return row;
  }

  #reconcileWorkspaceAuthority(now: number): void {
    this.#db
      .prepare(`UPDATE workspace_manifest_candidates
                SET state = 'ORPHANED', claim_secret_hash = NULL, claim_expires_at_ms = NULL,
                    orphaned_at_ms = ?
                WHERE rowid IN (
                  SELECT rowid FROM workspace_manifest_candidates
                  WHERE state = 'BUILDING' AND claim_expires_at_ms <= ?
                  ORDER BY claim_expires_at_ms, manifest_id LIMIT ?
                )`)
      .run(now, now, MAX_WORKSPACE_RECONCILIATION_BATCH);
    this.#db
      .prepare(`UPDATE workspace_manifest_candidates
                SET state = 'ORPHANED', claim_secret_hash = NULL, claim_expires_at_ms = NULL,
                    orphaned_at_ms = ?
                WHERE rowid IN (
                  SELECT candidate.rowid FROM workspace_manifest_candidates candidate
                  JOIN mutations mutation ON mutation.turn_id = candidate.mutation_id
                  LEFT JOIN platform_session_execution session
                    ON session.org_id = candidate.org_id
                   AND session.agent_id = candidate.agent_id
                   AND session.session_id = candidate.session_id
                  WHERE candidate.state IN ('BUILDING', 'READY')
                    AND candidate.manifest_id IS NOT session.workspace_manifest_id
                    AND mutation.status IN ('COMMITTED', 'ABORTED', 'STALE', 'EXPIRED')
                  ORDER BY candidate.created_at_ms, candidate.manifest_id LIMIT ?
                )`)
      .run(now, MAX_WORKSPACE_RECONCILIATION_BATCH);
    this.#expireWorkspaceMaintenance(now);
  }

  #reconcileExpiredAuthority(now: number): void {
    const taintedTurns = this.#db
      .prepare(`SELECT * FROM mutations
                WHERE status = 'RUNNING' AND lease_expires_at_ms <= ?
                  AND authority_scope = 'ROUTE' AND kind = 'TURN'`)
      .all(now) as SqlRow[];
    this.#db
      .prepare(`UPDATE pending_transcript_entries
                SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'LEASE_EXPIRED'
                WHERE visibility = 'PENDING' AND turn_id IN (
                  SELECT turn_id FROM mutations
                  WHERE status = 'RUNNING' AND lease_expires_at_ms <= ?
                    AND NOT (
                      purpose = 'WORKSPACE_RESTORE' AND target_route_id IN (
                        SELECT route_id FROM route_generations WHERE state = 'PREPARED'
                      )
                    )
                )`)
      .run(now, now);
    this.#db
      .prepare(`UPDATE mutations SET status = 'EXPIRED', abort_reason = 'LEASE_EXPIRED', finished_at_ms = ?
                WHERE status = 'RUNNING' AND lease_expires_at_ms <= ?
                  AND NOT (
                    purpose = 'WORKSPACE_RESTORE' AND target_route_id IN (
                      SELECT route_id FROM route_generations WHERE state = 'PREPARED'
                    )
                  )`)
      .run(now, now);
    this.#db
      .prepare(`UPDATE platform_session_execution
                SET running_mutation_id = NULL, running_mutation_expires_at_ms = NULL,
                    updated_at_ms = ?
                WHERE running_mutation_id IN (
                  SELECT turn_id FROM mutations WHERE status = 'EXPIRED'
                )`)
      .run(now);
    for (const mutation of taintedTurns) this.#retireTaintedTurnRoute(mutation, now);

    const expiredScopes = this.#db
      .prepare(
        `SELECT DISTINCT route.scope_id
         FROM route_generations route
         JOIN route_batches batch ON batch.batch_id = route.batch_id
         WHERE (route.state = 'PREPARED' AND batch.prepare_expires_at_ms <= ?)
            OR (route.state = 'ACTIVE' AND route.expires_at_ms <= ?)`,
      )
      .all(now, now) as SqlRow[];
    for (const row of expiredScopes) this.#expireScope(text(row, "scope_id"), now);
  }

  #expireScope(scopeId: string, now: number): void {
    const prepared = this.#db
      .prepare(`SELECT route.route_id
                FROM route_generations route
                JOIN route_batches batch ON batch.batch_id = route.batch_id
                WHERE route.scope_id = ? AND route.state = 'PREPARED'
                  AND batch.state IN ('PREPARED', 'CLEANING') LIMIT 1`)
      .get(scopeId) as SqlRow | undefined;
    if (prepared) {
      const runningRestore = this.#db
        .prepare(`SELECT mutation.turn_id
                  FROM mutations mutation
                  WHERE mutation.status = 'RUNNING' AND mutation.purpose = 'WORKSPACE_RESTORE'
                    AND mutation.target_route_id IN (
                      SELECT route_id FROM route_generations
                      WHERE scope_id = ? AND state = 'PREPARED'
                    )
                  LIMIT 1`)
        .get(scopeId) as SqlRow | undefined;
      if (runningRestore) {
        // Database-time expiry selects the recovery cause but cannot itself
        // abort a crash-left restore. A separately attributed recovery claim
        // must fence and terminalize that exact operation first.
        return;
      }
      this.#enterPreparedStartupCleanupRequired(scopeId, "DATABASE_TIME_EXPIRY", now);
      return;
    }
    this.#db
      .prepare(`UPDATE pending_transcript_entries
                SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'ROUTE_EXPIRED'
                WHERE visibility = 'PENDING' AND turn_id IN (
                  SELECT turn_id FROM mutations WHERE status = 'RUNNING' AND (
                    route_id IN (
                      SELECT route_id FROM route_generations
                      WHERE scope_id = ? AND state IN ('PREPARED', 'ACTIVE')
                    ) OR target_route_id IN (
                      SELECT route_id FROM route_generations
                      WHERE scope_id = ? AND state IN ('PREPARED', 'ACTIVE')
                    )
                  )
                )`)
      .run(now, scopeId, scopeId);
    this.#db
      .prepare(`UPDATE mutations SET status = 'EXPIRED', abort_reason = 'ROUTE_EXPIRED', finished_at_ms = ?
                WHERE status = 'RUNNING' AND (
                  route_id IN (
                    SELECT route_id FROM route_generations
                    WHERE scope_id = ? AND state IN ('PREPARED', 'ACTIVE')
                  ) OR target_route_id IN (
                    SELECT route_id FROM route_generations
                    WHERE scope_id = ? AND state IN ('PREPARED', 'ACTIVE')
                  )
                )`)
      .run(now, scopeId, scopeId);
    this.#db
      .prepare(`UPDATE platform_session_execution
                SET prepared_route_id = NULL, prepared_route_expires_at_ms = NULL,
                    current_route_id = NULL, current_generation = NULL,
                    current_route_expires_at_ms = NULL,
                    running_mutation_id = NULL, running_mutation_expires_at_ms = NULL,
                    updated_at_ms = ?
                WHERE prepared_route_id IN (
                    SELECT route_id FROM route_generations
                    WHERE scope_id = ? AND state = 'ACTIVE'
                  ) OR current_route_id IN (
                    SELECT route_id FROM route_generations
                    WHERE scope_id = ? AND state = 'ACTIVE'
                  )`)
      .run(now, scopeId, scopeId);
    this.#db
      .prepare(`UPDATE route_generations SET state = 'EXPIRED', retired_at_ms = ?
                WHERE scope_id = ? AND state = 'ACTIVE'`)
      .run(now, scopeId);
    this.#db
      .prepare(`UPDATE route_batches SET state = 'ABORTED'
                WHERE scope_id = ? AND state = 'ACTIVE'`)
      .run(scopeId);
    this.#db
      .prepare(`UPDATE route_scopes
                SET epoch = epoch + 1, state = 'IDLE', current_batch_id = NULL, updated_at_ms = ?
                WHERE scope_id = ? AND state <> 'IDLE'`)
      .run(now, scopeId);
  }

  getScope(scopeIdValue: string): ScopeSnapshot {
    const scopeId = required(scopeIdValue, "scopeId");
    return this.#read(() => {
      const row = this.#db
        .prepare("SELECT scope_id, epoch, state, current_batch_id FROM route_scopes WHERE scope_id = ?")
        .get(scopeId) as SqlRow | undefined;
      if (!row) return { scopeId, epoch: 0, state: "IDLE", currentBatchId: null };
      return {
        scopeId: text(row, "scope_id"),
        epoch: number(row, "epoch"),
        state: text(row, "state") as ScopeState,
        currentBatchId: nullableText(row, "current_batch_id"),
      };
    });
  }

  beginScopeDrain(input: {
    readonly scopeId: string;
    readonly expectedScopeEpoch: number;
    readonly servicePrincipalId: string;
    readonly traceId: string;
    readonly leaseTtlMs: number;
  }): ScopeDrainLease {
    const scopeId = required(input.scopeId, "scopeId");
    const expectedScopeEpoch = epoch(input.expectedScopeEpoch);
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId");
    const traceId = required(input.traceId, "traceId");
    const leaseTtlMs = ttl(input.leaseTtlMs, "leaseTtlMs");
    return this.#write(() => {
      const now = this.#now();
      this.#reconcileExpiredAuthority(now);
      const scope = this.getScope(scopeId);
      if (scope.epoch !== expectedScopeEpoch) {
        throw new AuthorityError(
          "SCOPE_EPOCH_MISMATCH",
          `scope ${scopeId} is at epoch ${scope.epoch}, expected ${expectedScopeEpoch}`,
        );
      }
      if (scope.state !== "ACTIVE" || scope.currentBatchId === null) {
        throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "only the current ACTIVE scope can begin draining");
      }
      const batch = this.#db
        .prepare("SELECT * FROM route_batches WHERE batch_id = ? AND scope_id = ? AND state = 'ACTIVE'")
        .get(scope.currentBatchId, scopeId) as SqlRow | undefined;
      if (!batch) throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "scope has no current ACTIVE route batch");
      const routes = this.#db
        .prepare(`SELECT route.*, workspace.revision AS workspace_revision,
                         execution.workspace_manifest_id AS expected_manifest_id
                  FROM route_generations route
                  JOIN platform_session_execution execution
                    USING(org_id, agent_id, session_id)
                  JOIN workspace_session_state workspace
                    USING(org_id, agent_id, session_id)
                  WHERE route.batch_id = ? AND route.state = 'ACTIVE'
                  ORDER BY route.batch_member_ordinal`)
        .all(scope.currentBatchId) as SqlRow[];
      if (routes.length === 0) {
        throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "ACTIVE route batch has no ACTIVE routes");
      }
      const running = this.#db
        .prepare(`SELECT mutation.turn_id
                  FROM mutations mutation
                  JOIN route_generations route
                    ON route.org_id = mutation.org_id
                   AND route.agent_id = mutation.agent_id
                   AND route.session_id = mutation.session_id
                  WHERE route.batch_id = ? AND route.state = 'ACTIVE'
                    AND mutation.status = 'RUNNING'
                  LIMIT 1`)
        .get(scope.currentBatchId) as SqlRow | undefined;
      if (running) {
        throw new AuthorityError(
          "SESSION_BUSY",
          `scope cannot drain while mutation ${text(running, "turn_id")} is RUNNING`,
        );
      }

      const deploymentEpoch = this.#deploymentEpoch();
      const drainId = opaqueId("drain");
      const leaseSecret = secret();
      const expiresAtMs = now + leaseTtlMs;
      this.#db
        .prepare(`INSERT INTO scope_drains
          (drain_id, scope_id, scope_epoch, batch_id, deployment_epoch, state,
           service_principal_id, trace_id, lease_secret_hash, lease_expires_at_ms,
           started_at_ms, finished_at_ms)
          VALUES (?, ?, ?, ?, ?, 'DRAINING', ?, ?, ?, ?, ?, NULL)`)
        .run(
          drainId,
          scopeId,
          expectedScopeEpoch,
          scope.currentBatchId,
          deploymentEpoch,
          servicePrincipalId,
          traceId,
          secretHash("scope-drain", leaseSecret),
          expiresAtMs,
          now,
        );
      const retirementLeases: RouteRetirementLease[] = [];
      for (const route of routes) {
        const retirementId = opaqueId("retire");
        const retirementSecret = secret();
        this.#db
          .prepare(`INSERT INTO route_retirements
            (retirement_id, drain_id, route_id, org_id, agent_id, session_id, generation,
             sandbox_instance_id, state, expected_manifest_id, expected_workspace_revision,
             service_principal_id, trace_id, lease_secret_hash, lease_expires_at_ms,
             container_id, workspace_root, base_image_digest, captured_manifest_id,
             captured_workspace_revision, outcome, compute_lost_operation_id,
             compute_lost_service_principal_id, compute_lost_trace_id, compute_lost_reason,
             compute_lost_input_digest, compute_lost_at_ms,
             created_at_ms, updated_at_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'DRAINING', ?, ?, ?, ?, ?, ?,
                    NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, ?, ?)`)
          .run(
            retirementId,
            drainId,
            text(route, "route_id"),
            text(route, "org_id"),
            text(route, "agent_id"),
            text(route, "session_id"),
            number(route, "generation"),
            text(route, "sandbox_instance_id"),
            nullableText(route, "expected_manifest_id"),
            number(route, "workspace_revision"),
            servicePrincipalId,
            traceId,
            secretHash("route-retirement", retirementSecret),
            expiresAtMs,
            now,
            now,
          );
        retirementLeases.push({
          orgId: text(route, "org_id"),
          agentId: text(route, "agent_id"),
          sessionId: text(route, "session_id"),
          retirementId,
          drainId,
          scopeId,
          batchId: scope.currentBatchId,
          routeId: text(route, "route_id"),
          generation: number(route, "generation"),
          sandboxInstanceId: text(route, "sandbox_instance_id"),
          expectedWorkspaceRevision: number(route, "workspace_revision"),
          expectedManifestId: nullableText(route, "expected_manifest_id"),
          servicePrincipalId,
          traceId,
          leaseSecret: retirementSecret,
          expiresAtMs,
        } as RouteRetirementLease);
      }
      const routeUpdate = this.#db
        .prepare("UPDATE route_generations SET state = 'DRAINING' WHERE batch_id = ? AND state = 'ACTIVE'")
        .run(scope.currentBatchId);
      if (routeUpdate.changes !== routes.length) {
        throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "ACTIVE route set changed while drain began");
      }
      this.#db.prepare("UPDATE route_batches SET state = 'DRAINING' WHERE batch_id = ? AND state = 'ACTIVE'")
        .run(scope.currentBatchId);
      this.#db
        .prepare(`UPDATE route_scopes SET state = 'DRAINING', updated_at_ms = ?
                  WHERE scope_id = ? AND epoch = ? AND state = 'ACTIVE' AND current_batch_id = ?`)
        .run(now, scopeId, expectedScopeEpoch, scope.currentBatchId);
      return {
        drainId,
        scopeId,
        scopeEpoch: expectedScopeEpoch,
        batchId: scope.currentBatchId,
        deploymentEpoch,
        servicePrincipalId,
        traceId,
        leaseSecret,
        expiresAtMs,
        routes: Object.freeze(retirementLeases),
      } as ScopeDrainLease;
    });
  }

  resumeScopeDrain(input: {
    readonly scopeId: string;
    readonly servicePrincipalId: string;
    readonly leaseTtlMs: number;
  }): ScopeDrainLease {
    const scopeId = required(input.scopeId, "scopeId");
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId");
    const leaseTtlMs = ttl(input.leaseTtlMs, "leaseTtlMs");
    return this.#write(() => {
      const now = this.#now();
      const drain = this.#db
        .prepare("SELECT * FROM scope_drains WHERE scope_id = ? AND state = 'DRAINING'")
        .get(scopeId) as SqlRow | undefined;
      if (!drain || text(drain, "service_principal_id") !== servicePrincipalId) {
        throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "no recoverable drain belongs to this service");
      }
      const leaseSecret = secret();
      const expiresAtMs = now + leaseTtlMs;
      this.#db
        .prepare("UPDATE scope_drains SET lease_secret_hash = ?, lease_expires_at_ms = ? WHERE drain_id = ?")
        .run(secretHash("scope-drain", leaseSecret), expiresAtMs, text(drain, "drain_id"));
      const routes = this.#db
        .prepare("SELECT * FROM route_retirements WHERE drain_id = ? ORDER BY route_id")
        .all(text(drain, "drain_id")) as SqlRow[];
      const routeLeases = routes.map((route) => {
        const routeSecret = secret();
        this.#db
          .prepare(`UPDATE route_retirements SET lease_secret_hash = ?, lease_expires_at_ms = ?, updated_at_ms = ?
                    WHERE retirement_id = ?`)
          .run(secretHash("route-retirement", routeSecret), expiresAtMs, now, text(route, "retirement_id"));
        return this.#routeRetirementLease(route, routeSecret, expiresAtMs);
      });
      return {
        drainId: text(drain, "drain_id"),
        scopeId,
        scopeEpoch: number(drain, "scope_epoch"),
        batchId: text(drain, "batch_id"),
        deploymentEpoch: number(drain, "deployment_epoch"),
        servicePrincipalId,
        traceId: text(drain, "trace_id"),
        leaseSecret,
        expiresAtMs,
        routes: Object.freeze(routeLeases),
      } as ScopeDrainLease;
    });
  }

  getScopeDrain(scopeIdValue: string): ScopeDrainSnapshot | null {
    const scopeId = required(scopeIdValue, "scopeId");
    return this.#read(() => {
      const drain = this.#db
        .prepare("SELECT * FROM scope_drains WHERE scope_id = ? ORDER BY started_at_ms DESC LIMIT 1")
        .get(scopeId) as SqlRow | undefined;
      if (!drain) return null;
      const routes = this.#db
        .prepare("SELECT * FROM route_retirements WHERE drain_id = ? ORDER BY route_id")
        .all(text(drain, "drain_id")) as SqlRow[];
      return this.#scopeDrainSnapshot(drain, routes);
    });
  }

  bindRouteRetirement(
    lease: RouteRetirementLease,
    input: { readonly containerId: string; readonly workspaceRoot: string; readonly baseImageDigest: string },
  ): RouteRetirementSnapshot {
    const containerId = required(input.containerId, "containerId", 64);
    if (!/^[a-f0-9]{64}$/.test(containerId)) {
      throw new AuthorityError("INVALID_ARGUMENT", "containerId must be an immutable lowercase Docker id");
    }
    const workspaceRoot = required(input.workspaceRoot, "workspaceRoot", 4_096);
    if (!workspaceRoot.startsWith("/") || workspaceRoot.includes("\0")) {
      throw new AuthorityError("INVALID_ARGUMENT", "workspaceRoot must be an absolute path without NUL");
    }
    const baseImageDigest = sha256Digest(input.baseImageDigest, "baseImageDigest");
    return this.#write(() => {
      const now = this.#now();
      const row = this.#requireRouteRetirement(lease, now);
      const state = text(row, "state") as RouteRetirementState;
      if (state === "DRAINING") {
        this.#db
          .prepare(`UPDATE route_retirements
                    SET state = 'BOUND', container_id = ?, workspace_root = ?, base_image_digest = ?, updated_at_ms = ?
                    WHERE retirement_id = ? AND state = 'DRAINING'`)
          .run(containerId, workspaceRoot, baseImageDigest, now, lease.retirementId);
      } else if (
        nullableText(row, "container_id") !== containerId ||
        nullableText(row, "workspace_root") !== workspaceRoot ||
        nullableText(row, "base_image_digest") !== baseImageDigest
      ) {
        throw new AuthorityError("ROUTE_RETIREMENT_STATE", "retirement is already bound to different immutable state");
      }
      return this.#readRouteRetirement(lease.retirementId);
    });
  }

  markRouteRetirementFrozen(lease: RouteRetirementLease): RouteRetirementSnapshot {
    return this.#write(() => {
      const now = this.#now();
      const row = this.#requireRouteRetirement(lease, now);
      const state = text(row, "state") as RouteRetirementState;
      if (state === "BOUND") {
        const advanced = this.#db
          .prepare("UPDATE route_retirements SET state = 'FROZEN', updated_at_ms = ? WHERE retirement_id = ? AND state = 'BOUND'")
          .run(now, lease.retirementId);
        if (advanced.changes !== 1) {
          throw new AuthorityError("ROUTE_RETIREMENT_STATE", "retirement changed before it could be frozen");
        }
      } else if (!["FROZEN", "CAPTURED", "COMPUTE_LOST", "REMOVED", "CLEANED"].includes(state)) {
        throw new AuthorityError("ROUTE_RETIREMENT_STATE", `cannot freeze ${state} retirement`);
      }
      return this.#readRouteRetirement(lease.retirementId);
    });
  }

  /**
   * Persist a hard-loss outcome without traversing or publishing the generation's
   * host Workspace root. The last committed authority head remains the result.
   */
  markRouteRetirementComputeLost(
    lease: RouteRetirementLease,
    input: {
      readonly recoveryOperationId: string;
      readonly servicePrincipalId: string;
      readonly traceId: string;
      readonly containerId: string;
      readonly reason: string;
    },
  ): RouteRetirementSnapshot {
    const recoveryOperationId = required(input.recoveryOperationId, "recoveryOperationId", 256);
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId", 256);
    const traceId = required(input.traceId, "traceId", 4_096);
    const containerId = required(input.containerId, "containerId", 64);
    if (!/^[a-f0-9]{64}$/.test(containerId)) {
      throw new AuthorityError("INVALID_ARGUMENT", "containerId must be an immutable lowercase Docker id");
    }
    const reason = required(input.reason, "reason", 4_096);
    return this.#write(() => {
      // Authenticate the retained credential identity first, but deliberately
      // do not require a live DRAINING scope or an unexpired lease yet. An exact
      // operation-id + digest replay is a read of an immutable receipt and must
      // remain available after finishScopeDrain terminalizes the route/scope.
      const retainedRow = this.#requireRouteRetirementLeaseIdentity(lease);
      let row = retainedRow;
      if (nullableText(row, "container_id") !== containerId) {
        throw new AuthorityError("ROUTE_RETIREMENT_STATE", "compute-loss container does not match exact bound id");
      }
      const immutableInputDigest = crypto.createHash("sha256")
        .update(json({
          recoveryOperationId,
          servicePrincipalId,
          traceId,
          reason,
          orgId: lease.orgId,
          agentId: lease.agentId,
          sessionId: lease.sessionId,
          scopeId: lease.scopeId,
          batchId: lease.batchId,
          retirementId: lease.retirementId,
          routeId: lease.routeId,
          generation: lease.generation,
          sandboxInstanceId: lease.sandboxInstanceId,
          expectedWorkspaceRevision: lease.expectedWorkspaceRevision,
          expectedManifestId: lease.expectedManifestId,
          containerId,
          workspaceRoot: nullableText(row, "workspace_root"),
          baseImageDigest: nullableText(row, "base_image_digest"),
        }, "route retirement compute-loss input"))
        .digest("hex");
      const operationOwner = this.#db
        .prepare("SELECT retirement_id FROM route_retirements WHERE compute_lost_operation_id = ?")
        .get(recoveryOperationId) as SqlRow | undefined;
      if (operationOwner && text(operationOwner, "retirement_id") !== lease.retirementId) {
        throw new AuthorityError(
          "RECOVERY_OPERATION_CONFLICT",
          "compute-loss recovery operation id already belongs to a different retirement",
        );
      }
      const retainedOperationId = nullableText(row, "compute_lost_operation_id");
      if (retainedOperationId !== null) {
        if (
          retainedOperationId === recoveryOperationId &&
          nullableText(row, "compute_lost_input_digest") === immutableInputDigest &&
          nullableText(row, "outcome") === "COMPUTE_LOST" &&
          ["COMPUTE_LOST", "REMOVED", "CLEANED"].includes(text(row, "state"))
        ) {
          return this.#routeRetirementSnapshot(row);
        }
        throw new AuthorityError(
          "RECOVERY_OPERATION_CONFLICT",
          "compute-loss retirement already carries a different immutable recovery receipt",
        );
      }

      const now = this.#now();
      row = this.#requireRouteRetirement(lease, now);
      const state = text(row, "state") as RouteRetirementState;
      if (state === "BOUND" || state === "FROZEN") {
        const running = this.#db
          .prepare("SELECT turn_id FROM mutations WHERE retirement_id = ? AND status = 'RUNNING'")
          .get(lease.retirementId) as SqlRow | undefined;
        if (running) {
          throw new AuthorityError(
            "SESSION_BUSY",
            `compute-loss retirement cannot bypass RUNNING mutation ${text(running, "turn_id")}`,
          );
        }
        const execution = this.#db
          .prepare(`SELECT current_route_id, current_generation, workspace_manifest_id
                    FROM platform_session_execution
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
          .get(lease.orgId, lease.agentId, lease.sessionId) as SqlRow;
        const workspace = this.#db
          .prepare(`SELECT revision FROM workspace_session_state
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
          .get(lease.orgId, lease.agentId, lease.sessionId) as SqlRow;
        if (
          nullableText(execution, "current_route_id") !== lease.routeId ||
          nullableNumber(execution, "current_generation") !== lease.generation ||
          nullableText(execution, "workspace_manifest_id") !== lease.expectedManifestId ||
          number(workspace, "revision") !== lease.expectedWorkspaceRevision
        ) {
          throw new AuthorityError(
            "ROUTE_RETIREMENT_STATE",
            "compute-loss retirement no longer owns the exact committed Workspace head",
          );
        }
        const advanced = this.#db
          .prepare(`UPDATE route_retirements
                    SET state = 'COMPUTE_LOST', outcome = 'COMPUTE_LOST',
                        compute_lost_operation_id = ?, compute_lost_service_principal_id = ?,
                        compute_lost_trace_id = ?, compute_lost_reason = ?,
                        compute_lost_input_digest = ?, compute_lost_at_ms = ?, updated_at_ms = ?
                    WHERE retirement_id = ? AND state IN ('BOUND','FROZEN')`)
          .run(
            recoveryOperationId,
            servicePrincipalId,
            traceId,
            reason,
            immutableInputDigest,
            now,
            now,
            lease.retirementId,
          );
        if (advanced.changes !== 1) {
          throw new AuthorityError("ROUTE_RETIREMENT_STATE", "retirement changed before compute loss was recorded");
        }
      } else if (
        !["COMPUTE_LOST", "REMOVED", "CLEANED"].includes(state) ||
        nullableText(row, "outcome") !== "COMPUTE_LOST" ||
        nullableText(row, "compute_lost_operation_id") !== recoveryOperationId ||
        nullableText(row, "compute_lost_input_digest") !== immutableInputDigest
      ) {
        throw new AuthorityError(
          "RECOVERY_OPERATION_CONFLICT",
          `compute-loss retirement is already bound or cannot be claimed from ${state}`,
        );
      }
      return this.#readRouteRetirement(lease.retirementId);
    });
  }

  markRouteRetirementRemoved(lease: RouteRetirementLease, containerIdValue: string): RouteRetirementSnapshot {
    const containerId = required(containerIdValue, "containerId", 64);
    return this.#write(() => {
      const now = this.#now();
      const row = this.#requireRouteRetirement(lease, now);
      if (nullableText(row, "container_id") !== containerId) {
        throw new AuthorityError("ROUTE_RETIREMENT_STATE", "removed container does not match exact bound id");
      }
      const state = text(row, "state") as RouteRetirementState;
      if (state === "CAPTURED" || state === "COMPUTE_LOST") {
        this.#db.prepare("UPDATE route_retirements SET state = 'REMOVED', updated_at_ms = ? WHERE retirement_id = ?")
          .run(now, lease.retirementId);
      } else if (state !== "REMOVED" && state !== "CLEANED") {
        throw new AuthorityError("ROUTE_RETIREMENT_STATE", `cannot mark ${state} retirement removed`);
      }
      return this.#readRouteRetirement(lease.retirementId);
    });
  }

  markRouteRetirementCleaned(lease: RouteRetirementLease): RouteRetirementSnapshot {
    return this.#write(() => {
      const now = this.#now();
      const row = this.#requireRouteRetirement(lease, now);
      const state = text(row, "state") as RouteRetirementState;
      if (state === "REMOVED") {
        const advanced = this.#db
          .prepare("UPDATE route_retirements SET state = 'CLEANED', updated_at_ms = ? WHERE retirement_id = ? AND state = 'REMOVED'")
          .run(now, lease.retirementId);
        if (advanced.changes !== 1) {
          throw new AuthorityError("ROUTE_RETIREMENT_STATE", "retirement changed before residue cleanup completed");
        }
      } else if (state !== "CLEANED") {
        throw new AuthorityError("ROUTE_RETIREMENT_STATE", `cannot clean ${state} retirement`);
      }
      return this.#readRouteRetirement(lease.retirementId);
    });
  }

  finishScopeDrain(lease: ScopeDrainLease): number {
    return this.#write(() => {
      const row = this.#db.prepare("SELECT * FROM scope_drains WHERE drain_id = ?").get(lease.drainId) as SqlRow | undefined;
      if (!row || !sameSecret(row.lease_secret_hash, "scope-drain", lease.leaseSecret)) {
        throw new AuthorityError("INVALID_LEASE", "invalid scope drain lease");
      }
      if (
        text(row, "scope_id") !== lease.scopeId || number(row, "scope_epoch") !== lease.scopeEpoch ||
        text(row, "batch_id") !== lease.batchId || number(row, "deployment_epoch") !== lease.deploymentEpoch ||
        lease.deploymentEpoch !== this.#deploymentEpoch() ||
        text(row, "service_principal_id") !== lease.servicePrincipalId || text(row, "trace_id") !== lease.traceId
      ) {
        throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "scope drain credential identity changed");
      }
      if (text(row, "state") === "RETIRED") return number(row, "scope_epoch") + 1;
      const now = this.#now();
      this.#requireScopeDrain(lease, now);
      const incomplete = this.#db
        .prepare("SELECT retirement_id FROM route_retirements WHERE drain_id = ? AND state <> 'CLEANED' LIMIT 1")
        .get(lease.drainId) as SqlRow | undefined;
      if (incomplete) {
        throw new AuthorityError("ROUTE_RETIREMENT_STATE", "every route must be CLEANED before scope retirement");
      }
      const retirements = this.#db
        .prepare("SELECT * FROM route_retirements WHERE drain_id = ? ORDER BY route_id")
        .all(lease.drainId) as SqlRow[];
      if (retirements.length === 0) throw new Error("corrupt scope drain has no route retirements");
      for (const retirement of retirements) {
        const execution = this.#db
          .prepare(`SELECT execution.current_route_id, execution.current_generation,
                           execution.workspace_manifest_id, workspace.revision AS workspace_revision
                    FROM platform_session_execution execution
                    JOIN workspace_session_state workspace USING(org_id, agent_id, session_id)
                    WHERE execution.org_id = ? AND execution.agent_id = ? AND execution.session_id = ?`)
          .get(
            text(retirement, "org_id"),
            text(retirement, "agent_id"),
            text(retirement, "session_id"),
          ) as SqlRow;
        const outcome = nullableText(retirement, "outcome") as RouteRetirementOutcome | null;
        const resultManifestId = outcome === "CAPTURED"
          ? nullableText(retirement, "captured_manifest_id")
          : outcome === "COMPUTE_LOST"
          ? nullableText(retirement, "expected_manifest_id")
          : null;
        const resultWorkspaceRevision = outcome === "CAPTURED"
          ? nullableNumber(retirement, "captured_workspace_revision")
          : outcome === "COMPUTE_LOST"
          ? number(retirement, "expected_workspace_revision")
          : null;
        if (
          nullableText(execution, "current_route_id") !== text(retirement, "route_id") ||
          nullableNumber(execution, "current_generation") !== number(retirement, "generation") ||
          outcome === null || resultWorkspaceRevision === null ||
          nullableText(execution, "workspace_manifest_id") !== resultManifestId ||
          number(execution, "workspace_revision") !== resultWorkspaceRevision
        ) {
          throw new AuthorityError("ROUTE_RETIREMENT_STATE", "cleaned route no longer matches its durable Workspace outcome");
        }
        this.#db
          .prepare(`UPDATE platform_session_execution
                    SET current_route_id = NULL, current_generation = NULL, current_route_expires_at_ms = NULL,
                        updated_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ? AND current_route_id = ?`)
          .run(
            now,
            text(retirement, "org_id"),
            text(retirement, "agent_id"),
            text(retirement, "session_id"),
            text(retirement, "route_id"),
          );
      }
      this.#db
        .prepare("UPDATE route_generations SET state = 'RETIRED', retired_at_ms = ? WHERE batch_id = ? AND state = 'DRAINING'")
        .run(now, lease.batchId);
      this.#db.prepare("UPDATE route_batches SET state = 'RETIRED' WHERE batch_id = ? AND state = 'DRAINING'")
        .run(lease.batchId);
      const nextEpoch = lease.scopeEpoch + 1;
      this.#db
        .prepare(`UPDATE route_scopes SET epoch = ?, state = 'IDLE', current_batch_id = NULL, updated_at_ms = ?
                  WHERE scope_id = ? AND epoch = ? AND state = 'DRAINING' AND current_batch_id = ?`)
        .run(nextEpoch, now, lease.scopeId, lease.scopeEpoch, lease.batchId);
      this.#db
        .prepare("UPDATE scope_drains SET state = 'RETIRED', finished_at_ms = ? WHERE drain_id = ? AND state = 'DRAINING'")
        .run(now, lease.drainId);
      return nextEpoch;
    });
  }

  /**
   * Claim one crash-left PREPARED Workspace restore before aborting it. The
   * transaction records the complete recovery input and rotates the old
   * mutation lease secret, so the crashed owner cannot finish after the claim.
   * It deliberately leaves the batch, route startup, and route generation in
   * PREPARED authority and grants no physical-cleanup permission.
   */
  claimPreparedRestoreAfterControllerCrash(
    input: PreparedRestoreCrashRecoveryRequest,
    ownerBatch: PreparedRouteBatch | null,
  ): PreparedRestoreCrashRecoverySnapshot {
    const identity = this.#preparedRouteStartupCleanupIdentity(input);
    const restoreRecoveryOperationId = required(
      input.restoreRecoveryOperationId,
      "restoreRecoveryOperationId",
      256,
    );
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId", 256);
    const traceId = required(input.traceId, "traceId", 4_096);
    const reason = required(input.reason, "reason", 4_096);
    const cleanupCause = input.cleanupCause;
    if (!(<readonly unknown[]>["OWNER_FAILURE", "TRUSTED_ABANDONMENT", "DATABASE_TIME_EXPIRY"]).includes(cleanupCause)) {
      throw new AuthorityError("INVALID_ARGUMENT", "invalid prepared restore cleanup cause");
    }
    const expectedWorkspaceManifestId = input.expectedWorkspaceManifestId === null
      ? null
      : required(input.expectedWorkspaceManifestId, "expectedWorkspaceManifestId", 128);
    const expectedWorkspaceRevision = boundedNonnegativeInteger(
      input.expectedWorkspaceRevision,
      "expectedWorkspaceRevision",
      Number.MAX_SAFE_INTEGER,
    );
    const restoreOperationId = required(input.restoreOperationId, "restoreOperationId", 256);
    if (input.expectedRestoreState !== "RUNNING") {
      throw new AuthorityError("INVALID_ARGUMENT", "expectedRestoreState must be RUNNING");
    }
    if ((cleanupCause === "OWNER_FAILURE") !== (ownerBatch !== null)) {
      throw new AuthorityError(
        "INVALID_ARGUMENT",
        "OWNER_FAILURE requires the exact owner batch and other cleanup causes forbid it",
      );
    }
    const digestInput = Object.freeze({
      restoreRecoveryOperationId,
      servicePrincipalId,
      traceId,
      reason,
      cleanupCause,
      ...identity,
      expectedWorkspaceManifestId,
      expectedWorkspaceRevision,
      restoreOperationId,
      expectedRestoreState: "RUNNING" as const,
    });
    const immutableInputDigest = crypto.createHash("sha256")
      .update(json(digestInput, "prepared restore crash recovery input"))
      .digest("hex");

    return this.#write(() => {
      const existing = this.#db
        .prepare("SELECT * FROM prepared_restore_crash_recoveries WHERE restore_recovery_operation_id = ?")
        .get(restoreRecoveryOperationId) as SqlRow | undefined;
      if (existing) {
        if (text(existing, "immutable_input_digest") !== immutableInputDigest) {
          throw new AuthorityError(
            "RECOVERY_OPERATION_CONFLICT",
            "prepared restore recovery operation id is bound to different immutable input",
          );
        }
        return this.#preparedRestoreCrashRecoverySnapshot(existing);
      }
      const prior = this.#db
        .prepare("SELECT restore_recovery_operation_id FROM prepared_restore_crash_recoveries WHERE restore_operation_id = ?")
        .get(restoreOperationId) as SqlRow | undefined;
      if (prior) {
        throw new AuthorityError(
          "RECOVERY_OPERATION_CONFLICT",
          `restore operation is already claimed by ${text(prior, "restore_recovery_operation_id")}`,
        );
      }

      const now = this.#now();
      const scope = this.getScope(identity.scopeId);
      const batch = this.#db.prepare("SELECT * FROM route_batches WHERE batch_id = ?")
        .get(identity.batchId) as SqlRow | undefined;
      const route = this.#db
        .prepare(`SELECT route.*, startup.state AS startup_state,
                         startup.expected_workspace_manifest_id,
                         startup.expected_workspace_revision,
                         startup.workspace_mount_source
                  FROM route_generations route
                  JOIN prepared_route_startups startup ON startup.route_id = route.route_id
                  WHERE route.route_id = ?`)
        .get(identity.routeId) as SqlRow | undefined;
      if (
        scope.state !== "PREPARING" || scope.epoch !== identity.scopeEpoch ||
        scope.currentBatchId !== identity.batchId || !batch || text(batch, "state") !== "PREPARED" ||
        text(batch, "scope_id") !== identity.scopeId || number(batch, "scope_epoch") !== identity.scopeEpoch ||
        !route || text(route, "state") !== "PREPARED" ||
        !this.#preparedRouteIdentityMatches(route, identity) ||
        !(["INTENDED", "ALLOCATED", "HEALTHY"] as const).includes(
          text(route, "startup_state") as "INTENDED",
        ) ||
        nullableText(route, "expected_workspace_manifest_id") !== expectedWorkspaceManifestId ||
        number(route, "expected_workspace_revision") !== expectedWorkspaceRevision
      ) {
        throw new AuthorityError("ROUTE_NOT_CURRENT", "prepared restore recovery identity is not exact current authority");
      }
      if (cleanupCause === "DATABASE_TIME_EXPIRY" && number(batch, "prepare_expires_at_ms") > now) {
        throw new AuthorityError(
          "STARTUP_IN_PROGRESS",
          "prepared restore recovery has not reached its database-time expiry",
          Object.freeze({
            scopeId: identity.scopeId,
            batchId: identity.batchId,
            prepareExpiresAtMs: number(batch, "prepare_expires_at_ms"),
            databaseNowMs: now,
          }),
        );
      }
      if (cleanupCause === "OWNER_FAILURE") {
        if (
          ownerBatch === null || ownerBatch.scopeId !== identity.scopeId ||
          ownerBatch.scopeEpoch !== identity.scopeEpoch || ownerBatch.batchId !== identity.batchId ||
          !sameSecret(batch.batch_secret_hash, "batch", ownerBatch.batchSecret)
        ) {
          throw new AuthorityError("INVALID_LEASE", "owner restore recovery requires the exact batch credential");
        }
      }

      const operation = this.#db.prepare("SELECT * FROM workspace_operations WHERE operation_id = ?")
        .get(restoreOperationId) as SqlRow | undefined;
      const mutation = operation
        ? this.#db.prepare("SELECT * FROM mutations WHERE turn_id = ?").get(text(operation, "mutation_id")) as
          | SqlRow
          | undefined
        : undefined;
      const execution = this.#db
        .prepare(`SELECT prepared_route_id, current_route_id, running_mutation_id
                  FROM platform_session_execution
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(identity.orgId, identity.agentId, identity.sessionId) as SqlRow | undefined;
      if (
        !operation || !mutation || !execution || text(operation, "kind") !== "RESTORE" ||
        text(operation, "org_id") !== identity.orgId || text(operation, "agent_id") !== identity.agentId ||
        text(operation, "session_id") !== identity.sessionId ||
        nullableText(operation, "target_route_id") !== identity.routeId ||
        nullableText(operation, "expected_manifest_id") !== expectedWorkspaceManifestId ||
        number(operation, "expected_workspace_revision") !== expectedWorkspaceRevision ||
        nullableText(operation, "restore_destination_root") !== text(route, "workspace_mount_source") ||
        nullableText(operation, "restore_staging_root") !==
          preparedRouteRestoreStagingRoot(text(route, "workspace_mount_source")) ||
        text(mutation, "purpose") !== "WORKSPACE_RESTORE" ||
        nullableText(mutation, "target_route_id") !== identity.routeId ||
        nullableText(execution, "prepared_route_id") !== identity.routeId ||
        nullableText(execution, "current_route_id") !== null
      ) {
        throw new AuthorityError("ROUTE_NOT_CURRENT", "prepared restore operation does not match recovery authority");
      }

      const operationState = text(operation, "state") as WorkspaceOperationState;
      let state: PreparedRestoreCrashRecoveryState;
      let terminalRestoreResult: PreparedRestoreCrashRecoveryResult | null;
      let completedAtMs: number | null;
      if (operationState === "RUNNING" && text(mutation, "status") === "RUNNING") {
        if (nullableText(execution, "running_mutation_id") !== text(mutation, "turn_id")) {
          throw new AuthorityError("SESSION_BUSY", "prepared restore running pointer is not exact");
        }
        state = "CLAIMED";
        terminalRestoreResult = null;
        completedAtMs = null;
      } else if (operationState === "SUCCEEDED" && text(mutation, "status") === "COMMITTED") {
        const installed = this.#db
          .prepare("SELECT operation_id FROM prepared_workspace_restores WHERE route_id = ?")
          .get(identity.routeId) as SqlRow | undefined;
        if (!installed || text(installed, "operation_id") !== restoreOperationId) {
          throw new AuthorityError("PREPARED_RESTORE_REQUIRED", "finished restore lacks its exact route attestation");
        }
        state = "COMPLETED";
        terminalRestoreResult = "FINISHED";
        completedAtMs = now;
      } else {
        throw new AuthorityError("MUTATION_NOT_RUNNING", `prepared restore is already ${operationState}`);
      }

      this.#db.prepare(`INSERT INTO prepared_restore_crash_recoveries
        (restore_recovery_operation_id, service_principal_id, trace_id, reason, cleanup_cause,
         scope_id, scope_epoch, batch_id, org_id, agent_id, session_id, route_id,
         batch_member_ordinal, deployment_epoch, generation, sandbox_instance_id, config_revision,
         expected_workspace_manifest_id, expected_workspace_revision, restore_operation_id,
         expected_restore_state, immutable_input_digest, state, terminal_restore_result,
         created_at_ms, completed_at_ms)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RUNNING', ?, ?, ?, ?, ?)`)
        .run(
          restoreRecoveryOperationId,
          servicePrincipalId,
          traceId,
          reason,
          cleanupCause,
          identity.scopeId,
          identity.scopeEpoch,
          identity.batchId,
          identity.orgId,
          identity.agentId,
          identity.sessionId,
          identity.routeId,
          identity.batchMemberOrdinal,
          identity.deploymentEpoch,
          identity.generation,
          identity.sandboxInstanceId,
          identity.configRevision,
          expectedWorkspaceManifestId,
          expectedWorkspaceRevision,
          restoreOperationId,
          immutableInputDigest,
          state,
          terminalRestoreResult,
          now,
          completedAtMs,
        );
      if (state === "CLAIMED") {
        const fenced = this.#db
          .prepare("UPDATE mutations SET lease_secret_hash = ? WHERE turn_id = ? AND status = 'RUNNING'")
          .run(secretHash("mutation", secret()), text(mutation, "turn_id"));
        if (fenced.changes !== 1) {
          throw new AuthorityError("MUTATION_NOT_RUNNING", "prepared restore changed before owner fencing");
        }
      }
      return this.getPreparedRestoreCrashRecovery(restoreRecoveryOperationId)!;
    });
  }

  finishPreparedRestoreCrashRecovery(
    recovery: PreparedRestoreCrashRecoverySnapshot,
  ): PreparedRestoreCrashRecoverySnapshot {
    return this.#write(() => {
      const row = this.#db
        .prepare("SELECT * FROM prepared_restore_crash_recoveries WHERE restore_recovery_operation_id = ?")
        .get(recovery.restoreRecoveryOperationId) as SqlRow | undefined;
      if (!row || text(row, "immutable_input_digest") !== recovery.immutableInputDigest) {
        throw new AuthorityError("RECOVERY_OPERATION_CONFLICT", "prepared restore recovery credential changed");
      }
      if (text(row, "state") === "COMPLETED") return this.#preparedRestoreCrashRecoverySnapshot(row);
      const operation = this.#db.prepare("SELECT * FROM workspace_operations WHERE operation_id = ?")
        .get(text(row, "restore_operation_id")) as SqlRow | undefined;
      if (!operation || text(operation, "state") !== "RUNNING") {
        throw new AuthorityError("MUTATION_NOT_RUNNING", "claimed prepared restore is no longer RUNNING");
      }
      const mutationId = text(operation, "mutation_id");
      const mutation = this.#db.prepare("SELECT * FROM mutations WHERE turn_id = ?").get(mutationId) as
        | SqlRow
        | undefined;
      if (!mutation || text(mutation, "status") !== "RUNNING") {
        throw new AuthorityError("MUTATION_NOT_RUNNING", "claimed prepared restore mutation is no longer RUNNING");
      }
      const now = this.#now();
      const operationAbort = this.#db
        .prepare(`UPDATE workspace_operations
                  SET state = 'ABORTED', error_code = 'CONTROLLER_CRASH_RECOVERY',
                      error_detail = ?, finished_at_ms = ?
                  WHERE operation_id = ? AND state = 'RUNNING'`)
        .run(text(row, "reason"), now, text(row, "restore_operation_id"));
      const mutationAbort = this.#db
        .prepare(`UPDATE mutations
                  SET status = 'ABORTED', abort_reason = 'CONTROLLER_CRASH_RECOVERY', finished_at_ms = ?
                  WHERE turn_id = ? AND status = 'RUNNING'`)
        .run(now, mutationId);
      if (operationAbort.changes !== 1 || mutationAbort.changes !== 1) {
        throw new AuthorityError("MUTATION_NOT_RUNNING", "prepared restore changed during trusted abort");
      }
      this.#db
        .prepare(`UPDATE pending_transcript_entries
                  SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'CONTROLLER_CRASH_RECOVERY'
                  WHERE turn_id = ? AND visibility = 'PENDING'`)
        .run(now, mutationId);
      const cleared = this.#db
        .prepare(`UPDATE platform_session_execution
                  SET running_mutation_id = NULL, running_mutation_expires_at_ms = NULL, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND prepared_route_id = ? AND current_route_id IS NULL AND running_mutation_id = ?`)
        .run(
          now,
          text(row, "org_id"),
          text(row, "agent_id"),
          text(row, "session_id"),
          text(row, "route_id"),
          mutationId,
        );
      if (cleared.changes !== 1) {
        throw new AuthorityError("ROUTE_NOT_CURRENT", "prepared restore pointer changed during trusted abort");
      }
      const completed = this.#db
        .prepare(`UPDATE prepared_restore_crash_recoveries
                  SET state = 'COMPLETED', terminal_restore_result = 'TRUSTED_ABORTED', completed_at_ms = ?
                  WHERE restore_recovery_operation_id = ? AND state = 'CLAIMED'`)
        .run(now, recovery.restoreRecoveryOperationId);
      if (completed.changes !== 1) {
        throw new AuthorityError("RECOVERY_OPERATION_CONFLICT", "prepared restore recovery lost ownership");
      }
      return this.getPreparedRestoreCrashRecovery(recovery.restoreRecoveryOperationId)!;
    });
  }

  getPreparedRestoreCrashRecovery(
    restoreRecoveryOperationIdValue: string,
  ): PreparedRestoreCrashRecoverySnapshot | null {
    const restoreRecoveryOperationId = required(
      restoreRecoveryOperationIdValue,
      "restoreRecoveryOperationId",
      256,
    );
    return this.#read(() => {
      const row = this.#db
        .prepare("SELECT * FROM prepared_restore_crash_recoveries WHERE restore_recovery_operation_id = ?")
        .get(restoreRecoveryOperationId) as SqlRow | undefined;
      return row ? this.#preparedRestoreCrashRecoverySnapshot(row) : null;
    });
  }

  #preparedRestoreCrashRecoverySnapshot(row: SqlRow): PreparedRestoreCrashRecoverySnapshot {
    return Object.freeze({
      restoreRecoveryOperationId: text(row, "restore_recovery_operation_id"),
      servicePrincipalId: text(row, "service_principal_id"),
      traceId: text(row, "trace_id"),
      reason: text(row, "reason"),
      cleanupCause: text(row, "cleanup_cause") as PreparedRouteStartupCleanupCause,
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      batchId: text(row, "batch_id"),
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      routeId: text(row, "route_id"),
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      deploymentEpoch: number(row, "deployment_epoch"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      configRevision: text(row, "config_revision"),
      expectedWorkspaceManifestId: nullableText(row, "expected_workspace_manifest_id"),
      expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
      restoreOperationId: text(row, "restore_operation_id"),
      expectedRestoreState: "RUNNING",
      immutableInputDigest: text(row, "immutable_input_digest"),
      state: text(row, "state") as PreparedRestoreCrashRecoveryState,
      terminalRestoreResult: nullableText(row, "terminal_restore_result") as
        | PreparedRestoreCrashRecoveryResult
        | null,
      createdAtMs: number(row, "created_at_ms"),
      completedAtMs: nullableNumber(row, "completed_at_ms"),
    });
  }

  /**
   * Trusted controller-only crash recovery. The caller presents immutable owner
   * facts, while this transaction derives the permitted recovery action from
   * durable route/mutation state. It never captures or publishes Workspace data.
   */
  recoverRouteAfterControllerCrash(
    input: ControllerCrashRouteIdentity & {
      readonly recoveryOperationId: string;
      readonly servicePrincipalId: string;
      readonly traceId: string;
    },
  ): ControllerCrashRecoverySnapshot {
    const key = keyParams(input);
    const scopeId = required(input.scopeId, "scopeId");
    const scopeEpoch = boundedNonnegativeInteger(input.scopeEpoch, "scopeEpoch", Number.MAX_SAFE_INTEGER);
    const batchId = required(input.batchId, "batchId");
    const deploymentEpoch = boundedPositiveInteger(
      input.deploymentEpoch,
      "deploymentEpoch",
      Number.MAX_SAFE_INTEGER,
    );
    const routeId = required(input.routeId, "routeId");
    const generation = boundedPositiveInteger(input.generation, "generation", Number.MAX_SAFE_INTEGER);
    const sandboxInstanceId = required(input.sandboxInstanceId, "sandboxInstanceId");
    const allocatedContainerId = input.allocatedContainerId === null
      ? null
      : required(input.allocatedContainerId, "allocatedContainerId", 64);
    if (allocatedContainerId !== null && !/^[a-f0-9]{64}$/.test(allocatedContainerId)) {
      throw new AuthorityError(
        "INVALID_ARGUMENT",
        "allocatedContainerId must be an immutable lowercase Docker id",
      );
    }
    const retirementId = input.retirementId === null ? null : required(input.retirementId, "retirementId");
    const recoveryOperationId = required(input.recoveryOperationId, "recoveryOperationId", 256);
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId");
    const traceId = required(input.traceId, "traceId", 4_096);

    return this.#write(() => {
      const now = this.#now();
      const existing = this.#db
        .prepare("SELECT * FROM controller_crash_route_recoveries WHERE recovery_operation_id = ?")
        .get(recoveryOperationId) as SqlRow | undefined;
      if (existing) {
        if (
          text(existing, "route_id") !== routeId ||
          text(existing, "org_id") !== key.orgId ||
          text(existing, "agent_id") !== key.agentId ||
          text(existing, "session_id") !== key.sessionId ||
          text(existing, "scope_id") !== scopeId ||
          number(existing, "scope_epoch") !== scopeEpoch ||
          text(existing, "batch_id") !== batchId ||
          number(existing, "deployment_epoch") !== deploymentEpoch ||
          number(existing, "generation") !== generation ||
          text(existing, "sandbox_instance_id") !== sandboxInstanceId ||
          nullableText(existing, "allocated_container_id") !== allocatedContainerId ||
          nullableText(existing, "retirement_id") !== retirementId ||
          text(existing, "service_principal_id") !== servicePrincipalId ||
          text(existing, "trace_id") !== traceId
        ) {
          throw new AuthorityError(
            "RECOVERY_OPERATION_CONFLICT",
            "controller recovery operation id is already bound to different immutable authority",
          );
        }
        return this.#controllerCrashRecoverySnapshot(existing);
      }

      const route = this.#db
        .prepare(`SELECT route.*, startup.container_id AS allocated_container_id,
                         retirement.retirement_id, retirement.state AS retirement_state,
                         retirement.container_id AS retirement_container_id
                  FROM route_generations route
                  LEFT JOIN prepared_route_startups startup ON startup.route_id = route.route_id
                  LEFT JOIN route_retirements retirement ON retirement.route_id = route.route_id
                  WHERE route.route_id = ?`)
        .get(routeId) as SqlRow | undefined;
      if (
        !route ||
        text(route, "org_id") !== key.orgId ||
        text(route, "agent_id") !== key.agentId ||
        text(route, "session_id") !== key.sessionId ||
        text(route, "scope_id") !== scopeId ||
        number(route, "scope_epoch") !== scopeEpoch ||
        text(route, "batch_id") !== batchId ||
        number(route, "deployment_epoch") !== deploymentEpoch ||
        number(route, "generation") !== generation ||
        text(route, "sandbox_instance_id") !== sandboxInstanceId ||
        nullableText(route, "allocated_container_id") !== allocatedContainerId ||
        nullableText(route, "retirement_id") !== retirementId
      ) {
        throw new AuthorityError("ROUTE_NOT_CURRENT", "controller recovery route identity does not match authority");
      }

      const execution = this.#db
        .prepare(`SELECT prepared_route_id, current_route_id, current_generation, running_mutation_id
                  FROM platform_session_execution
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow | undefined;
      if (!execution) throw new AuthorityError("SESSION_NOT_REGISTERED", "controller recovery Session is missing");

      const routeState = text(route, "state");
      let recoveryKind: ControllerCrashRecoveryKind;
      let resultRouteState: ControllerCrashRecoverySnapshot["resultRouteState"];
      let abortedMutationId: string | null = null;
      let abortReason: ControllerCrashRecoverySnapshot["abortReason"] = null;

      if (routeState === "PREPARED") {
        throw new AuthorityError(
          "PREPARED_RESTORE_REQUIRED",
          "PREPARED recovery requires the fully attributed restore-recovery claim",
        );
      } else if (routeState === "ACTIVE") {
        if (
          allocatedContainerId === null ||
          nullableText(execution, "prepared_route_id") !== null ||
          nullableText(execution, "current_route_id") !== routeId ||
          nullableNumber(execution, "current_generation") !== generation
        ) {
          throw new AuthorityError(
            "ROUTE_NOT_CURRENT",
            "ACTIVE recovery requires the exact current ALLOCATED route generation",
          );
        }
        const mutation = this.#controllerCrashRunningMutation(execution, key);
        if (
          text(mutation, "authority_scope") !== "ROUTE" ||
          nullableText(mutation, "route_id") !== routeId ||
          nullableNumber(mutation, "generation") !== generation
        ) {
          throw new AuthorityError("SESSION_BUSY", "ACTIVE recovery may abort only its exact route mutation");
        }
        abortedMutationId = text(mutation, "turn_id");
        this.#abortMutationForControllerCrash(mutation, now);
        const retired = this.#db
          .prepare("UPDATE route_generations SET state = 'RETIRED', retired_at_ms = ? WHERE route_id = ? AND state = 'ACTIVE'")
          .run(now, routeId);
        if (retired.changes !== 1) {
          throw new AuthorityError("ROUTE_NOT_CURRENT", "ACTIVE recovery route changed before retirement");
        }
        const cleared = this.#db
          .prepare(`UPDATE platform_session_execution
                    SET current_route_id = NULL, current_generation = NULL,
                        current_route_expires_at_ms = NULL,
                        running_mutation_id = NULL, running_mutation_expires_at_ms = NULL,
                        updated_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND prepared_route_id IS NULL
                      AND current_route_id = ? AND current_generation = ?
                      AND running_mutation_id = ?`)
          .run(now, key.orgId, key.agentId, key.sessionId, routeId, generation, abortedMutationId);
        if (cleared.changes !== 1) {
          throw new AuthorityError("ROUTE_NOT_CURRENT", "ACTIVE recovery pointer changed during retirement");
        }
        this.#finishActiveBatchAfterLastRoute({ scopeId, scopeEpoch, batchId }, now);
        recoveryKind = "ACTIVE_MUTATION_ABORTED";
        resultRouteState = "RETIRED";
        abortReason = "CONTROLLER_CRASH_RECOVERY";
      } else if (routeState === "DRAINING") {
        if (
          allocatedContainerId === null ||
          retirementId === null ||
          nullableText(route, "retirement_state") !== "FROZEN" ||
          nullableText(route, "retirement_container_id") !== allocatedContainerId ||
          nullableText(execution, "prepared_route_id") !== null ||
          nullableText(execution, "current_route_id") !== routeId ||
          nullableNumber(execution, "current_generation") !== generation
        ) {
          throw new AuthorityError(
            "ROUTE_NOT_CURRENT",
            "DRAINING recovery requires the exact FROZEN retirement and ALLOCATED container",
          );
        }
        const mutation = this.#controllerCrashRunningMutation(execution, key);
        if (
          text(mutation, "authority_scope") !== "SESSION" ||
          text(mutation, "kind") !== "ADMIN" ||
          text(mutation, "purpose") !== "WORKSPACE_EVICT_CAPTURE" ||
          nullableText(mutation, "route_id") !== null ||
          nullableNumber(mutation, "generation") !== null ||
          nullableText(mutation, "target_route_id") !== routeId ||
          nullableText(mutation, "retirement_id") !== retirementId
        ) {
          throw new AuthorityError(
            "SESSION_BUSY",
            "DRAINING recovery may abort only its exact crash-left eviction capture",
          );
        }
        abortedMutationId = text(mutation, "turn_id");
        this.#abortMutationForControllerCrash(mutation, now);
        const cleared = this.#db
          .prepare(`UPDATE platform_session_execution
                    SET running_mutation_id = NULL, running_mutation_expires_at_ms = NULL, updated_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND prepared_route_id IS NULL
                      AND current_route_id = ? AND current_generation = ?
                      AND running_mutation_id = ?`)
          .run(now, key.orgId, key.agentId, key.sessionId, routeId, generation, abortedMutationId);
        if (cleared.changes !== 1) {
          throw new AuthorityError("ROUTE_NOT_CURRENT", "DRAINING recovery pointer changed during abort");
        }
        recoveryKind = "DRAINING_CAPTURE_ABORTED";
        resultRouteState = "DRAINING";
        abortReason = "CONTROLLER_CRASH_RECOVERY";
      } else if (routeState === "EXPIRED") {
        if (
          allocatedContainerId === null ||
          nullableText(execution, "prepared_route_id") === routeId ||
          nullableText(execution, "current_route_id") === routeId ||
          nullableNumber(execution, "current_generation") === generation
        ) {
          throw new AuthorityError(
            "ROUTE_NOT_CURRENT",
            "EXPIRED recovery requires exact old compute that is no longer the Session route",
          );
        }
        const priorClaim = this.#db
          .prepare(`SELECT recovery_operation_id FROM controller_crash_route_recoveries
                    WHERE route_id = ? AND recovery_kind = 'EXPIRED_COMPUTE_CLAIMED'`)
          .get(routeId) as SqlRow | undefined;
        if (priorClaim) {
          throw new AuthorityError(
            "ROUTE_NOT_CURRENT",
            `EXPIRED compute is already claimed by recovery ${text(priorClaim, "recovery_operation_id")}`,
          );
        }
        recoveryKind = "EXPIRED_COMPUTE_CLAIMED";
        resultRouteState = "EXPIRED";
      } else {
        throw new AuthorityError(
          "ROUTE_NOT_CURRENT",
          `route state ${routeState} is not eligible for first-time controller crash recovery`,
        );
      }

      this.#db
        .prepare(`INSERT INTO controller_crash_route_recoveries
          (recovery_operation_id, route_id, org_id, agent_id, session_id, scope_id, scope_epoch, batch_id,
           deployment_epoch, generation, sandbox_instance_id, retirement_id, allocated_container_id,
           recovery_kind, prior_route_state, result_route_state, aborted_mutation_id,
           abort_reason, service_principal_id, trace_id, recovered_at_ms)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(
          recoveryOperationId,
          routeId,
          key.orgId,
          key.agentId,
          key.sessionId,
          scopeId,
          scopeEpoch,
          batchId,
          deploymentEpoch,
          generation,
          sandboxInstanceId,
          retirementId,
          allocatedContainerId,
          recoveryKind,
          routeState,
          resultRouteState,
          abortedMutationId,
          abortReason,
          servicePrincipalId,
          traceId,
          now,
        );
      return this.#controllerCrashRecoverySnapshot(
        this.#db
          .prepare("SELECT * FROM controller_crash_route_recoveries WHERE recovery_operation_id = ?")
          .get(recoveryOperationId) as SqlRow,
      );
    });
  }

  #controllerCrashRunningMutation(execution: SqlRow, key: SessionKey): SqlRow {
    const mutationId = nullableText(execution, "running_mutation_id");
    if (mutationId === null) {
      throw new AuthorityError("SESSION_BUSY", "controller recovery requires one crash-left RUNNING mutation");
    }
    const mutation = this.#db.prepare("SELECT * FROM mutations WHERE turn_id = ?").get(mutationId) as SqlRow | undefined;
    if (
      !mutation ||
      text(mutation, "org_id") !== key.orgId ||
      text(mutation, "agent_id") !== key.agentId ||
      text(mutation, "session_id") !== key.sessionId ||
      text(mutation, "status") !== "RUNNING"
    ) {
      throw new AuthorityError("SESSION_BUSY", "Session marker does not name an exact RUNNING mutation");
    }
    return mutation;
  }

  #abortMutationForControllerCrash(mutation: SqlRow, now: number): void {
    const mutationId = text(mutation, "turn_id");
    this.#db
      .prepare(`UPDATE pending_transcript_entries
                SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'CONTROLLER_CRASH_RECOVERY'
                WHERE turn_id = ? AND visibility = 'PENDING'`)
      .run(now, mutationId);
    const aborted = this.#db
      .prepare(`UPDATE mutations
                SET status = 'ABORTED', abort_reason = 'CONTROLLER_CRASH_RECOVERY', finished_at_ms = ?
                WHERE turn_id = ? AND status = 'RUNNING'`)
      .run(now, mutationId);
    if (aborted.changes !== 1) {
      throw new AuthorityError("MUTATION_NOT_RUNNING", "controller recovery mutation changed before abort");
    }
  }

  retireCurrentRouteAfterCommittedComputeFailure(
    route: RouteCredential,
    input: { readonly servicePrincipalId: string; readonly traceId: string; readonly reason: string },
  ): void {
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId");
    const traceId = required(input.traceId, "traceId");
    const reason = required(input.reason, "reason", 4_096);
    this.#write(() => {
      const now = this.#now();
      this.#requireRoute(route, now);
      const running = this.#db
        .prepare(`SELECT turn_id FROM mutations
                  WHERE org_id = ? AND agent_id = ? AND session_id = ? AND status = 'RUNNING'`)
        .get(route.orgId, route.agentId, route.sessionId) as SqlRow | undefined;
      if (running) {
        throw new AuthorityError("SESSION_BUSY", "committed compute failure cannot retire a route with running work");
      }
      this.#db
        .prepare(`INSERT INTO route_compute_failures
          (route_id, service_principal_id, trace_id, reason, retired_at_ms)
          VALUES (?, ?, ?, ?, ?)`)
        .run(route.routeId, servicePrincipalId, traceId, reason, now);
      const retired = this.#db
        .prepare("UPDATE route_generations SET state = 'RETIRED', retired_at_ms = ? WHERE route_id = ? AND state = 'ACTIVE'")
        .run(now, route.routeId);
      if (retired.changes !== 1) {
        throw new AuthorityError("ROUTE_NOT_CURRENT", "exact route was no longer ACTIVE at compute-failure retirement");
      }
      const cleared = this.#db
        .prepare(`UPDATE platform_session_execution
                  SET current_route_id = NULL, current_generation = NULL,
                      current_route_expires_at_ms = NULL, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND current_route_id = ? AND current_generation = ?`)
        .run(
          now,
          route.orgId,
          route.agentId,
          route.sessionId,
          route.routeId,
          route.generation,
        );
      if (cleared.changes !== 1) {
        throw new AuthorityError("ROUTE_NOT_CURRENT", "exact route pointer changed during compute-failure retirement");
      }
      this.#finishActiveBatchAfterLastRoute(route, now);
    });
  }

  listScopeRouteLifecycle(scopeIdValue: string, limitValue = MAX_ROUTE_LIFECYCLE_QUERY): readonly RigRouteLifecycleSnapshot[] {
    const scopeId = required(scopeIdValue, "scopeId");
    const limit = boundedPositiveInteger(limitValue, "limit", MAX_ROUTE_LIFECYCLE_QUERY);
    return this.#read(() => {
      const rows = this.#db
        .prepare(`SELECT route.*, retirement.retirement_id, retirement.state AS retirement_state,
                         retirement.container_id, retirement.workspace_root,
                         startup.state AS startup_state,
                         startup.container_id AS allocated_container_id,
                         startup.container_name AS allocated_container_name,
                         startup.host_ip AS allocated_host_ip,
                         startup.host_port AS allocated_host_port,
                         startup.guest_port AS allocated_guest_port,
                         startup.cleanup_reason AS startup_cleanup_reason,
                         cleanup.state AS startup_cleanup_state
                  FROM route_generations route
                  LEFT JOIN route_retirements retirement ON retirement.route_id = route.route_id
                  LEFT JOIN prepared_route_startups startup ON startup.route_id = route.route_id
                  LEFT JOIN prepared_route_startup_cleanup_routes cleanup ON cleanup.route_id = route.route_id
                  WHERE route.scope_id = ?
                  ORDER BY route.scope_epoch DESC, route.batch_member_ordinal LIMIT ?`)
        .all(scopeId, limit) as SqlRow[];
      return rows.map((row) => this.#routeLifecycleSnapshot(row));
    });
  }

  getRouteLifecycle(routeIdValue: string): RigRouteLifecycleSnapshot | null {
    const routeId = required(routeIdValue, "routeId");
    return this.#read(() => {
      const row = this.#db
        .prepare(`SELECT route.*, retirement.retirement_id, retirement.state AS retirement_state,
                         retirement.container_id, retirement.workspace_root,
                         startup.state AS startup_state,
                         startup.container_id AS allocated_container_id,
                         startup.container_name AS allocated_container_name,
                         startup.host_ip AS allocated_host_ip,
                         startup.host_port AS allocated_host_port,
                         startup.guest_port AS allocated_guest_port,
                         startup.cleanup_reason AS startup_cleanup_reason,
                         cleanup.state AS startup_cleanup_state
                  FROM route_generations route
                  LEFT JOIN route_retirements retirement ON retirement.route_id = route.route_id
                  LEFT JOIN prepared_route_startups startup ON startup.route_id = route.route_id
                  LEFT JOIN prepared_route_startup_cleanup_routes cleanup ON cleanup.route_id = route.route_id
                  WHERE route.route_id = ?`)
        .get(routeId) as SqlRow | undefined;
      return row ? this.#routeLifecycleSnapshot(row) : null;
    });
  }

  getPreparedRouteStartupAttestation(routeIdValue: string): PreparedRouteStartupAttestationSnapshot | null {
    const routeId = required(routeIdValue, "routeId");
    return this.#read(() => {
      const row = this.#db
        .prepare(`SELECT startup.*
                  FROM prepared_route_startups startup
                  WHERE startup.route_id = ?`)
        .get(routeId) as SqlRow | undefined;
      return row ? this.#preparedRouteStartupAttestationSnapshot(row) : null;
    });
  }

  #preparedRouteStartupAttestationSnapshot(row: SqlRow): PreparedRouteStartupAttestationSnapshot {
    const hostIp = text(row, "host_ip");
    const guestPort = number(row, "guest_port");
    if (hostIp !== "127.0.0.1" || guestPort !== 9090) {
      throw new Error("corrupt startup attestation published-port intent");
    }
    const bindMounts = intendedBindMounts({
      bootstrapRef: text(row, "bootstrap_ref"),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
    });
    if (canonicalMountSetDigest(bindMounts) !== text(row, "mount_set_digest")) {
      throw new Error("corrupt startup attestation mount-set binding");
    }
    const healthObservationJson = nullableText(row, "health_observation_json");
    const healthObservationDigest = nullableText(row, "health_observation_digest");
    let healthObservation: PreparedRouteHealthObservation | null = null;
    if (healthObservationJson !== null) {
      let parsed: PreparedRouteHealthObservation;
      try {
        parsed = JSON.parse(healthObservationJson) as PreparedRouteHealthObservation;
      } catch {
        throw new Error("corrupt startup attestation Health JSON");
      }
      const health = preparedRouteHealthObservation(parsed);
      if (health.encoded !== healthObservationJson || health.digest !== healthObservationDigest) {
        throw new Error("corrupt startup attestation Health binding");
      }
      healthObservation = health.observation;
    } else if (healthObservationDigest !== null) {
      throw new Error("corrupt startup attestation Health digest without observation");
    }
    const containerId = nullableText(row, "container_id");
    const allocationBindingDigest = nullableText(row, "allocation_binding_digest");
    if (containerId !== null && allocationBindingDigest !== this.#observedContainerBindingDigest(row, containerId, false)) {
      throw new Error("corrupt startup attestation allocation binding");
    }
    const healthBindingDigest = nullableText(row, "health_binding_digest");
    if (healthBindingDigest !== null && (
      containerId === null || healthBindingDigest !== this.#observedContainerBindingDigest(row, containerId, true)
    )) {
      throw new Error("corrupt startup attestation Health physical binding");
    }
    return Object.freeze({
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      batchId: text(row, "batch_id"),
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      deploymentEpoch: number(row, "deployment_epoch"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      configRevision: text(row, "config_revision"),
      state: text(row, "state") as PreparedRouteStartupState,
      bootstrapRef: text(row, "bootstrap_ref"),
      expectedWorkspaceManifestId: nullableText(row, "expected_workspace_manifest_id"),
      expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
      containerName: text(row, "container_name"),
      containerId,
      baseImageDigest: text(row, "base_image_digest"),
      labelSetDigest: text(row, "label_set_digest"),
      labelSet: this.#platformLabels(row),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
      bindMounts,
      mountSetDigest: text(row, "mount_set_digest"),
      transport: text(row, "transport"),
      hostIp,
      hostPort: number(row, "host_port"),
      guestPort: 9090,
      publishedPorts: Object.freeze([Object.freeze({
        hostIp,
        hostPort: number(row, "host_port"),
        guestPort: 9090 as const,
        protocol: "tcp" as const,
      })]),
      allocatedAtMs: nullableNumber(row, "allocated_at_ms"),
      allocationObservedRunning: nullableNumber(row, "allocation_running") === null ? null : false,
      allocationObservedPaused: nullableNumber(row, "allocation_paused") === null ? null : false,
      allocationBindingDigest,
      healthTtlMs: nullableNumber(row, "health_ttl_ms"),
      healthDeadlineAtMs: nullableNumber(row, "health_deadline_at_ms"),
      healthAuthenticated: nullableNumber(row, "health_authenticated") === 1,
      healthObservation,
      healthObservationDigest,
      healthyAtMs: nullableNumber(row, "healthy_at_ms"),
      healthObservedRunning: nullableNumber(row, "health_running") === null ? null : true,
      healthObservedPaused: nullableNumber(row, "health_paused") === null ? null : false,
      healthBindingDigest,
      cleanupReason: nullableText(row, "cleanup_reason"),
      createdAtMs: number(row, "created_at_ms"),
      updatedAtMs: number(row, "updated_at_ms"),
    });
  }

  #routeLifecycleSnapshot(row: SqlRow): RigRouteLifecycleSnapshot {
    const allocatedContainerId = nullableText(row, "allocated_container_id");
    if (allocatedContainerId !== null && !/^[a-f0-9]{64}$/.test(allocatedContainerId)) {
      throw new Error("corrupt route lifecycle: ALLOCATED container id is invalid");
    }
    const allocatedHostIp = nullableText(row, "allocated_host_ip");
    if (allocatedHostIp !== null && allocatedHostIp !== "127.0.0.1") {
      throw new Error("corrupt route lifecycle: startup host IP is not loopback");
    }
    const startupState = nullableText(row, "startup_state");
    if (startupState === null) {
      throw new Error("corrupt route lifecycle: retained route generation is missing its startup authority row");
    }
    return {
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      batchId: text(row, "batch_id"),
      deploymentEpoch: number(row, "deployment_epoch"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      rigSlotId: nullableText(row, "rig_slot_id"),
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      configRevision: text(row, "config_revision"),
      transport: text(row, "transport"),
      routeState: text(row, "state") as RigRouteLifecycleSnapshot["routeState"],
      startupState: startupState as PreparedRouteStartupState,
      allocatedContainerId,
      allocatedContainerName: nullableText(row, "allocated_container_name"),
      allocatedHostIp: allocatedHostIp as "127.0.0.1" | null,
      allocatedHostPort: nullableNumber(row, "allocated_host_port"),
      allocatedGuestPort: nullableNumber(row, "allocated_guest_port"),
      startupCleanupState: nullableText(row, "startup_cleanup_state") as PreparedRouteStartupCleanupState | null,
      startupCleanupReason: nullableText(row, "startup_cleanup_reason"),
      retirementId: nullableText(row, "retirement_id"),
      retirementState: nullableText(row, "retirement_state") as RouteRetirementState | null,
      containerId: nullableText(row, "container_id"),
      workspaceRoot: nullableText(row, "workspace_root"),
    };
  }

  #controllerCrashRecoverySnapshot(row: SqlRow): ControllerCrashRecoverySnapshot {
    const allocatedContainerId = nullableText(row, "allocated_container_id");
    if (allocatedContainerId !== null && !/^[a-f0-9]{64}$/.test(allocatedContainerId)) {
      throw new Error("corrupt controller crash recovery: ALLOCATED container id is invalid");
    }
    return Object.freeze({
      recoveryOperationId: text(row, "recovery_operation_id"),
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      batchId: text(row, "batch_id"),
      deploymentEpoch: number(row, "deployment_epoch"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      allocatedContainerId,
      retirementId: nullableText(row, "retirement_id"),
      recoveryKind: text(row, "recovery_kind") as ControllerCrashRecoveryKind,
      priorRouteState: text(row, "prior_route_state") as ControllerCrashRecoverySnapshot["priorRouteState"],
      resultRouteState: text(row, "result_route_state") as ControllerCrashRecoverySnapshot["resultRouteState"],
      abortedMutationId: nullableText(row, "aborted_mutation_id"),
      abortReason: nullableText(row, "abort_reason") as ControllerCrashRecoverySnapshot["abortReason"],
      servicePrincipalId: text(row, "service_principal_id"),
      traceId: text(row, "trace_id"),
      recoveredAtMs: number(row, "recovered_at_ms"),
    });
  }

  #routeRetirementLease(row: SqlRow, leaseSecret: string, expiresAtMs: number): RouteRetirementLease {
    const drain = this.#db.prepare("SELECT scope_id, batch_id FROM scope_drains WHERE drain_id = ?")
      .get(text(row, "drain_id")) as SqlRow;
    return {
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      retirementId: text(row, "retirement_id"),
      drainId: text(row, "drain_id"),
      scopeId: text(drain, "scope_id"),
      batchId: text(drain, "batch_id"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
      expectedManifestId: nullableText(row, "expected_manifest_id"),
      servicePrincipalId: text(row, "service_principal_id"),
      traceId: text(row, "trace_id"),
      leaseSecret,
      expiresAtMs,
    } as RouteRetirementLease;
  }

  #requireScopeDrain(lease: ScopeDrainLease, now: number): SqlRow {
    const row = this.#db.prepare("SELECT * FROM scope_drains WHERE drain_id = ?").get(lease.drainId) as SqlRow | undefined;
    if (!row || !sameSecret(row.lease_secret_hash, "scope-drain", lease.leaseSecret)) {
      throw new AuthorityError("INVALID_LEASE", "invalid scope drain lease");
    }
    if (
      text(row, "state") !== "DRAINING" || text(row, "scope_id") !== lease.scopeId ||
      number(row, "scope_epoch") !== lease.scopeEpoch || text(row, "batch_id") !== lease.batchId ||
      number(row, "deployment_epoch") !== lease.deploymentEpoch ||
      lease.deploymentEpoch !== this.#deploymentEpoch() ||
      text(row, "service_principal_id") !== lease.servicePrincipalId ||
      text(row, "trace_id") !== lease.traceId
    ) {
      throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "scope drain is not current");
    }
    if (number(row, "lease_expires_at_ms") <= now) throw new AuthorityError("LEASE_EXPIRED", "scope drain lease expired");
    const scope = this.getScope(lease.scopeId);
    if (scope.state !== "DRAINING" || scope.epoch !== lease.scopeEpoch || scope.currentBatchId !== lease.batchId) {
      throw new AuthorityError("SCOPE_DRAIN_NOT_CURRENT", "scope no longer names this drain");
    }
    return row;
  }

  #requireRouteRetirementLeaseIdentity(lease: RouteRetirementLease): SqlRow {
    const row = this.#db.prepare("SELECT * FROM route_retirements WHERE retirement_id = ?")
      .get(lease.retirementId) as SqlRow | undefined;
    if (!row || !sameSecret(row.lease_secret_hash, "route-retirement", lease.leaseSecret)) {
      throw new AuthorityError("INVALID_LEASE", "invalid route retirement lease");
    }
    if (
      text(row, "drain_id") !== lease.drainId || text(row, "route_id") !== lease.routeId ||
      number(row, "generation") !== lease.generation || text(row, "sandbox_instance_id") !== lease.sandboxInstanceId ||
      text(row, "org_id") !== lease.orgId || text(row, "agent_id") !== lease.agentId ||
      text(row, "session_id") !== lease.sessionId ||
      number(row, "expected_workspace_revision") !== lease.expectedWorkspaceRevision ||
      nullableText(row, "expected_manifest_id") !== lease.expectedManifestId ||
      text(row, "service_principal_id") !== lease.servicePrincipalId ||
      text(row, "trace_id") !== lease.traceId
    ) {
      throw new AuthorityError("ROUTE_RETIREMENT_NOT_FOUND", "route retirement lease identity changed");
    }
    const drain = this.#db
      .prepare("SELECT scope_id, batch_id FROM scope_drains WHERE drain_id = ?")
      .get(lease.drainId) as SqlRow | undefined;
    if (
      !drain || text(drain, "scope_id") !== lease.scopeId || text(drain, "batch_id") !== lease.batchId
    ) {
      throw new AuthorityError("ROUTE_RETIREMENT_NOT_FOUND", "route retirement drain identity changed");
    }
    return row;
  }

  #requireRouteRetirement(lease: RouteRetirementLease, now: number): SqlRow {
    const row = this.#requireRouteRetirementLeaseIdentity(lease);
    const drain = this.#db
      .prepare("SELECT deployment_epoch, state FROM scope_drains WHERE drain_id = ?")
      .get(lease.drainId) as SqlRow | undefined;
    if (
      !drain || text(drain, "state") !== "DRAINING" ||
      number(drain, "deployment_epoch") !== this.#deploymentEpoch()
    ) {
      throw new AuthorityError("ROUTE_RETIREMENT_NOT_FOUND", "route retirement drain is no longer current");
    }
    if (number(row, "lease_expires_at_ms") <= now) throw new AuthorityError("LEASE_EXPIRED", "route retirement lease expired");
    const route = this.#db.prepare("SELECT state FROM route_generations WHERE route_id = ?").get(lease.routeId) as SqlRow | undefined;
    if (!route || text(route, "state") !== "DRAINING") {
      throw new AuthorityError("ROUTE_RETIREMENT_STATE", "route is no longer DRAINING");
    }
    return row;
  }

  #readRouteRetirement(retirementId: string): RouteRetirementSnapshot {
    const row = this.#db.prepare("SELECT * FROM route_retirements WHERE retirement_id = ?").get(retirementId) as SqlRow | undefined;
    if (!row) throw new AuthorityError("ROUTE_RETIREMENT_NOT_FOUND", "route retirement does not exist");
    return this.#routeRetirementSnapshot(row);
  }

  #routeRetirementSnapshot(row: SqlRow): RouteRetirementSnapshot {
    return {
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      retirementId: text(row, "retirement_id"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      state: text(row, "state") as RouteRetirementState,
      expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
      expectedManifestId: nullableText(row, "expected_manifest_id"),
      servicePrincipalId: text(row, "service_principal_id"),
      traceId: text(row, "trace_id"),
      containerId: nullableText(row, "container_id"),
      workspaceRoot: nullableText(row, "workspace_root"),
      baseImageDigest: nullableText(row, "base_image_digest"),
      capturedManifestId: nullableText(row, "captured_manifest_id"),
      capturedWorkspaceRevision: nullableNumber(row, "captured_workspace_revision"),
      outcome: nullableText(row, "outcome") as RouteRetirementOutcome | null,
      computeLostOperationId: nullableText(row, "compute_lost_operation_id"),
      computeLostServicePrincipalId: nullableText(row, "compute_lost_service_principal_id"),
      computeLostTraceId: nullableText(row, "compute_lost_trace_id"),
      computeLostReason: nullableText(row, "compute_lost_reason"),
      computeLostInputDigest: nullableText(row, "compute_lost_input_digest"),
      computeLostAtMs: nullableNumber(row, "compute_lost_at_ms"),
      updatedAtMs: number(row, "updated_at_ms"),
    };
  }

  #scopeDrainSnapshot(drain: SqlRow, routes: readonly SqlRow[]): ScopeDrainSnapshot {
    return {
      drainId: text(drain, "drain_id"),
      scopeId: text(drain, "scope_id"),
      scopeEpoch: number(drain, "scope_epoch"),
      batchId: text(drain, "batch_id"),
      state: text(drain, "state") as ScopeDrainSnapshot["state"],
      servicePrincipalId: text(drain, "service_principal_id"),
      traceId: text(drain, "trace_id"),
      expiresAtMs: number(drain, "lease_expires_at_ms"),
      routes: Object.freeze(routes.map((route) => this.#routeRetirementSnapshot(route))),
    };
  }

  /**
   * Prepare a complete desired-scope batch only after the prior live batch has
   * reached an explicit terminal lifecycle state. An omitted Session remains
   * durable but receives no route, so callers must provide the complete desired set.
   */
  prepareRouteBatch(input: {
    readonly scopeId: string;
    readonly expectedScopeEpoch: number;
    readonly preparationTtlMs: number;
    readonly routeTtlMs: number;
    readonly routes: readonly RouteSpec[];
  }): PreparedRouteBatch {
    const scopeId = required(input.scopeId, "scopeId");
    const expected = epoch(input.expectedScopeEpoch);
    const preparationTtlMs = ttl(input.preparationTtlMs, "preparationTtlMs");
    const routeTtlMs = ttl(input.routeTtlMs, "routeTtlMs");
    if (input.routes.length === 0) throw new AuthorityError("INVALID_ARGUMENT", "routes must not be empty");

    const seenSessions = new Set<string>();
    const seenSlots = new Set<string>();
    const seenHostPorts = new Set<number>();
    const routeRequests = input.routes.map((route, batchMemberOrdinal) => {
      const key = keyParams(route);
      const sessionKey = JSON.stringify([key.orgId, key.agentId, key.sessionId]);
      if (seenSessions.has(sessionKey)) throw new AuthorityError("INVALID_ARGUMENT", "duplicate Session in route batch");
      seenSessions.add(sessionKey);
      const rigSlotId = required(route.rigSlotId, "rigSlotId");
      if (seenSlots.has(rigSlotId)) throw new AuthorityError("INVALID_ARGUMENT", "duplicate rigSlotId in route batch");
      seenSlots.add(rigSlotId);
      const hostPort = loopbackPort(route.hostPort, "hostPort");
      if (seenHostPorts.has(hostPort)) {
        throw new AuthorityError("INVALID_ARGUMENT", `duplicate loopback hostPort ${hostPort} in route batch`);
      }
      seenHostPorts.add(hostPort);
      return {
        ...key,
        batchMemberOrdinal,
        rigSlotId,
        expectedConfigVersion: expectedConfigVersion(route.expectedConfigVersion),
        expectedConfigDigest: expectedConfigDigest(route.expectedConfigDigest),
        baseImageDigest: sha256Digest(route.baseImageDigest, "baseImageDigest"),
        bootstrapBaseRoot: canonicalAbsolutePath(route.bootstrapBaseRoot, "bootstrapBaseRoot"),
        skillsMountSource: canonicalAbsolutePath(route.skillsMountSource, "skillsMountSource"),
        workspaceBaseRoot: canonicalAbsolutePath(route.workspaceBaseRoot, "workspaceBaseRoot"),
        hostIp: route.hostIp === "127.0.0.1"
          ? route.hostIp
          : (() => { throw new AuthorityError("INVALID_ARGUMENT", "hostIp must be exactly 127.0.0.1"); })(),
        hostPort,
        guestPort: route.guestPort === 9090
          ? route.guestPort
          : (() => { throw new AuthorityError("INVALID_ARGUMENT", "guestPort must be exactly 9090"); })(),
      };
    });

    // Expiry is an authority transition in its own transaction. A later
    // preparation refusal must never roll that cleanup-required state back.
    this.#write(() => this.#reconcileExpiredAuthority(this.#now()));

    return this.#write(() => {
      const now = this.#now();
      // Product registration, status, and published configuration are read under
      // the same writer transaction that may allocate a route from an IDLE scope.
      // A route request carries placement only; it never chooses its authority.
      const routes = routeRequests.map((route) => {
        const product = this.#requireActiveProductSession(route);
        const configuration = this.#configurationIdentity(product);
        const currentConfigRevision = configuration.configRevision;
        const requestedConfigRevision = `v${route.expectedConfigVersion}:${route.expectedConfigDigest}`;
        if (currentConfigRevision !== requestedConfigRevision) {
          throw new AuthorityError(
            "ROUTE_CONFIG_STALE",
            "completed Agent configuration binding is not the current published configuration",
          );
        }
        return {
          orgId: route.orgId,
          agentId: route.agentId,
          sessionId: route.sessionId,
          rigSlotId: route.rigSlotId,
          batchMemberOrdinal: route.batchMemberOrdinal,
          configRevision: currentConfigRevision,
          configVersion: configuration.configVersion,
          configDigest: configuration.configDigest,
          resolvedBundleDigest: configuration.resolvedBundleDigest,
          baseImageDigest: route.baseImageDigest,
          bootstrapBaseRoot: route.bootstrapBaseRoot,
          skillsMountSource: route.skillsMountSource,
          workspaceBaseRoot: route.workspaceBaseRoot,
          hostIp: route.hostIp,
          hostPort: route.hostPort,
          guestPort: route.guestPort,
        };
      });
      this.#db
        .prepare(`INSERT INTO route_scopes(scope_id, epoch, state, current_batch_id, updated_at_ms)
                  VALUES (?, 0, 'IDLE', NULL, ?) ON CONFLICT(scope_id) DO NOTHING`)
        .run(scopeId, now);
      const scope = this.getScope(scopeId);
      if (scope.epoch !== expected) {
        // Expiry reconciliation above shares this transaction. Throwing here rolls
        // that reconciliation back, so the observed epoch is an advisory retry hint;
        // a subsequent writer must reconcile and commit it again.
        throw new AuthorityError("SCOPE_EPOCH_MISMATCH", `scope ${scopeId} is at epoch ${scope.epoch}, expected ${expected}`);
      }
      if (scope.state !== "IDLE" || scope.currentBatchId !== null) {
        throw new AuthorityError(
          "SESSION_BUSY",
          "route preparation requires the prior scope to reach IDLE",
        );
      }

      for (const route of routes) {
        const owner = this.#db
          .prepare(`SELECT scope_id FROM route_generations
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND state IN ('PREPARED', 'ACTIVE', 'DRAINING') AND scope_id <> ? LIMIT 1`)
          .get(route.orgId, route.agentId, route.sessionId, scopeId) as SqlRow | undefined;
        if (owner) {
          throw new AuthorityError(
            "SESSION_OWNED_BY_OTHER_SCOPE",
            `Session is already live in scope ${text(owner, "scope_id")}`,
          );
        }
        const running = this.#db
          .prepare(`SELECT turn_id FROM mutations
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND status = 'RUNNING'
                    LIMIT 1`)
          .get(route.orgId, route.agentId, route.sessionId) as SqlRow | undefined;
        if (running) {
          throw new AuthorityError(
            "SESSION_BUSY",
            `Session already has running mutation ${text(running, "turn_id")}`,
          );
        }
        const occupiedPort = this.#db
          .prepare(`SELECT startup.route_id
                    FROM prepared_route_startups startup
                    JOIN route_generations live ON live.route_id = startup.route_id
                    WHERE startup.host_ip = ? AND startup.host_port = ?
                      AND live.state IN ('PREPARED', 'ACTIVE', 'DRAINING')
                    LIMIT 1`)
          .get(route.hostIp, route.hostPort) as SqlRow | undefined;
        if (occupiedPort) {
          throw new AuthorityError(
            "PREPARED_STARTUP_CONFLICT",
            `loopback port ${route.hostPort} is already owned by route ${text(occupiedPort, "route_id")}`,
          );
        }
      }

      const scopeEpoch = expected + 1;
      const batchId = opaqueId("batch");
      const batchSecret = secret();
      const prepareExpiresAtMs = now + preparationTtlMs;
      this.#db
        .prepare(`INSERT INTO route_batches
          (batch_id, scope_id, scope_epoch, batch_secret_hash, state, prepare_expires_at_ms,
           route_ttl_ms, created_at_ms)
          VALUES (?, ?, ?, ?, 'PREPARED', ?, ?, ?)`)
        .run(
          batchId,
          scopeId,
          scopeEpoch,
          secretHash("batch", batchSecret),
          prepareExpiresAtMs,
          routeTtlMs,
          now,
        );

      const prepared: RouteCredential[] = [];
      const deploymentEpoch = this.#deploymentEpoch();
      for (const route of routes) {
        const workspace = this.#ensureWorkspaceSessionState(route);
        const generationRow = this.#db
          .prepare(`UPDATE platform_session_execution SET next_generation = next_generation + 1
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    RETURNING next_generation - 1 AS generation`)
          .get(route.orgId, route.agentId, route.sessionId) as SqlRow;
        const generation = number(generationRow, "generation");
        const routeId = opaqueId("route");
        const sandboxInstanceId = opaqueId("sandbox");
        const transport = `tcp://${route.hostIp}:${route.hostPort}`;
        const activationToken = secret();
        const routeSecret = secret();
        const containerName = generationOwnedContainerName(routeId, generation, sandboxInstanceId);
        const bootstrapRef = generationOwnedPath(
          route.bootstrapBaseRoot,
          routeId,
          generation,
          sandboxInstanceId,
        );
        const workspaceMountSource = generationOwnedPath(
          route.workspaceBaseRoot,
          routeId,
          generation,
          sandboxInstanceId,
        );
        const platformLabels = intendedPlatformLabels({
          fleetOwner: scopeId,
          rigSlotId: route.rigSlotId,
          routeId,
          generation,
          sandboxInstanceId,
          configRevision: route.configRevision,
          configVersion: route.configVersion,
          configDigest: route.configDigest,
          resolvedBundleDigest: route.resolvedBundleDigest,
          baseImageDigest: route.baseImageDigest,
        });
        const mounts = intendedBindMounts({
          bootstrapRef,
          skillsMountSource: route.skillsMountSource,
          workspaceMountSource,
        });
        const mountSetDigest = canonicalMountSetDigest(mounts);
        this.#db
          .prepare(`INSERT INTO route_generations
            (route_id, org_id, agent_id, session_id, deployment_epoch, generation, scope_id, scope_epoch, batch_id,
             batch_member_ordinal, rig_slot_id, config_revision, sandbox_instance_id, transport, activation_token,
             activation_token_hash, route_secret, route_secret_hash, state, route_ttl_ms,
             expires_at_ms, created_at_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PREPARED', ?, NULL, ?)`)
          .run(
            routeId,
            route.orgId,
            route.agentId,
            route.sessionId,
            deploymentEpoch,
            generation,
            scopeId,
            scopeEpoch,
            batchId,
            route.batchMemberOrdinal,
            route.rigSlotId,
            route.configRevision,
            sandboxInstanceId,
            transport,
            activationToken,
            secretHash("activation", activationToken),
            routeSecret,
            secretHash("route", routeSecret),
            routeTtlMs,
            now,
          );
        this.#db
          .prepare(`INSERT INTO prepared_route_startups
            (route_id, org_id, agent_id, session_id, scope_id, scope_epoch, batch_id,
             batch_member_ordinal, deployment_epoch, generation, sandbox_instance_id, config_revision, state,
             bootstrap_ref, expected_workspace_manifest_id, expected_workspace_revision,
             container_name, container_id, base_image_digest, label_set_digest, label_set_json,
             skills_mount_source, workspace_mount_source, mount_set_digest, transport,
             host_ip, host_port, guest_port, health_authenticated, health_observation_json,
             health_observation_digest, allocated_at_ms, allocation_running, allocation_paused,
             allocation_binding_digest, healthy_at_ms, health_running, health_paused, health_binding_digest,
             health_ttl_ms, health_deadline_at_ms,
             cleanup_reason, created_at_ms, updated_at_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'INTENDED', ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
                    NULL, NULL, ?, ?)`)
          .run(
            routeId,
            route.orgId,
            route.agentId,
            route.sessionId,
            scopeId,
            scopeEpoch,
            batchId,
            route.batchMemberOrdinal,
            deploymentEpoch,
            generation,
            sandboxInstanceId,
            route.configRevision,
            bootstrapRef,
            nullableText(workspace, "workspace_manifest_id"),
            number(workspace, "revision"),
            containerName,
            route.baseImageDigest,
            platformLabels.digest,
            platformLabels.encoded,
            route.skillsMountSource,
            workspaceMountSource,
            mountSetDigest,
            transport,
            route.hostIp,
            route.hostPort,
            route.guestPort,
            now,
            now,
          );
        const marked = this.#db
          .prepare(`UPDATE platform_session_execution
                    SET prepared_route_id = ?, prepared_route_expires_at_ms = ?, updated_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND prepared_route_id IS NULL AND current_route_id IS NULL
                      AND running_mutation_id IS NULL`)
          .run(routeId, prepareExpiresAtMs, now, route.orgId, route.agentId, route.sessionId);
        if (marked.changes !== 1) {
          throw new AuthorityError("SESSION_BUSY", "Session did not accept the prepared route marker");
        }
        prepared.push({
          ...route,
          scopeId,
          scopeEpoch,
          batchId,
          batchMemberOrdinal: route.batchMemberOrdinal,
          deploymentEpoch,
          routeId,
          generation,
          containerName,
          bootstrapRef,
          expectedWorkspaceManifestId: nullableText(workspace, "workspace_manifest_id"),
          expectedWorkspaceRevision: number(workspace, "revision"),
          baseImageDigest: route.baseImageDigest,
          labelSetDigest: platformLabels.digest,
          labelSet: platformLabels.labels,
          skillsMountSource: route.skillsMountSource,
          workspaceMountSource,
          hostIp: route.hostIp,
          hostPort: route.hostPort,
          guestPort: route.guestPort,
          sandboxInstanceId,
          transport,
          activationToken,
          routeSecret,
          expiresAtMs: null,
        } as unknown as RouteCredential);
      }
      this.#db
        .prepare("UPDATE route_scopes SET epoch = ?, state = 'PREPARING', current_batch_id = ?, updated_at_ms = ? WHERE scope_id = ?")
        .run(scopeEpoch, batchId, now, scopeId);
      return {
        scopeId,
        scopeEpoch,
        batchId,
        batchSecret,
        prepareExpiresAtMs,
        routes: prepared,
      } as unknown as PreparedRouteBatch;
    });
  }

  recordPreparedRouteAllocated(
    batch: PreparedRouteBatch,
    route: RouteCredential,
    input: PreparedRoutePhysicalAttestation & { readonly healthTtlMs: number },
  ): PreparedRouteAllocationReceipt {
    const containerName = dockerContainerName(input.containerName);
    const containerId = required(input.containerId, "containerId", 64);
    if (!/^[a-f0-9]{64}$/.test(containerId)) {
      throw new AuthorityError("INVALID_ARGUMENT", "containerId must be an immutable lowercase Docker id");
    }
    const baseImageDigest = sha256Digest(input.baseImageDigest, "baseImageDigest");
    const healthTtlMs = boundedPositiveInteger(input.healthTtlMs, "healthTtlMs", MAX_PREPARED_HEALTH_TTL_MS);
    if (input.observedRunning !== false || input.observedPaused !== false) {
      throw new AuthorityError(
        "PREPARED_STARTUP_STATE",
        "ALLOCATED requires exact stopped, unpaused compute before docker start",
      );
    }
    const outcome = this.#write((): PreparedRouteAllocationReceipt | null => {
      const now = this.#now();
      const batchRow = this.#db.prepare("SELECT * FROM route_batches WHERE batch_id = ?").get(batch.batchId) as
        | SqlRow
        | undefined;
      if (!batchRow || !sameSecret(batchRow.batch_secret_hash, "batch", batch.batchSecret)) {
        throw new AuthorityError("INVALID_LEASE", "invalid route batch credential");
      }
      const startup = this.#db.prepare("SELECT * FROM prepared_route_startups WHERE route_id = ?").get(route.routeId) as
        | SqlRow
        | undefined;
      if (!startup || !this.#preparedStartupIdentityMatches(startup, batch, route)) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "ALLOCATED route identity is not current");
      }
      this.#assertPreparedRoutePhysicalAttestation(startup, {
        ...input,
        containerName,
        containerId,
        baseImageDigest,
      });
      const phase = text(startup, "state") as PreparedRouteStartupState;
      if (phase === "CLEANUP_REQUIRED" || phase === "FAILED") {
        throw new AuthorityError(
          "PREPARED_STARTUP_STATE",
          `terminal ${phase} startup cannot authorize docker start`,
        );
      }
      if (phase !== "INTENDED") {
        const allocatedAtMs = nullableNumber(startup, "allocated_at_ms");
        const allocationBindingDigest = this.#observedContainerBindingDigest(startup, containerId, false);
        if (
          nullableText(startup, "container_id") !== containerId || allocatedAtMs === null ||
          nullableNumber(startup, "health_ttl_ms") !== healthTtlMs ||
          nullableNumber(startup, "allocation_running") !== 0 ||
          nullableNumber(startup, "allocation_paused") !== 0 ||
          nullableText(startup, "allocation_binding_digest") !== allocationBindingDigest ||
          !(phase === "ALLOCATED" || phase === "HEALTHY" || phase === "ACTIVE")
        ) {
          throw new AuthorityError(
            "PREPARED_STARTUP_CONFLICT",
            "prepared route is already bound to a different immutable allocation or Health deadline",
          );
        }
        return this.#preparedRouteAllocationReceipt(startup);
      }
      if (this.#requirePreparedRouteForStartup(batch, route, batchRow, now) === null) return null;
      const duplicateContainer = this.#db
        .prepare("SELECT route_id FROM prepared_route_startups WHERE container_id = ? AND route_id <> ?")
        .get(containerId, route.routeId) as SqlRow | undefined;
      if (duplicateContainer) {
        throw new AuthorityError(
          "PREPARED_STARTUP_CONFLICT",
          `immutable container id is already bound to route ${text(duplicateContainer, "route_id")}`,
        );
      }
      const orphanBoundContainer = this.#db
        .prepare("SELECT orphan_recovery_operation_id FROM startup_orphan_recovery WHERE observed_container_id = ?")
        .get(containerId) as SqlRow | undefined;
      if (orphanBoundContainer) {
        throw new AuthorityError(
          "PREPARED_STARTUP_CONFLICT",
          `immutable container id is retained by orphan recovery ${text(orphanBoundContainer, "orphan_recovery_operation_id")}`,
        );
      }
      const healthDeadlineAtMs = Math.min(number(batchRow, "prepare_expires_at_ms"), now + healthTtlMs);
      if (healthDeadlineAtMs <= now) {
        throw new AuthorityError("BATCH_EXPIRED", "allocation has no positive authenticated Health window");
      }
      const allocationBindingDigest = this.#observedContainerBindingDigest(startup, containerId, false);
      const allocated = this.#db
        .prepare(`UPDATE prepared_route_startups
                  SET state = 'ALLOCATED', container_id = ?, allocated_at_ms = ?,
                      allocation_running = 0, allocation_paused = 0, allocation_binding_digest = ?,
                      health_ttl_ms = ?, health_deadline_at_ms = ?, updated_at_ms = ?
                  WHERE route_id = ? AND state = 'INTENDED'`)
        .run(containerId, now, allocationBindingDigest, healthTtlMs, healthDeadlineAtMs, now, route.routeId);
      if (allocated.changes !== 1) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "INTENDED startup changed before ALLOCATED commit");
      }
      return this.#preparedRouteAllocationReceipt(
        this.#db.prepare("SELECT * FROM prepared_route_startups WHERE route_id = ?").get(route.routeId) as SqlRow,
      );
    });
    if (outcome === null) {
      throw new AuthorityError("BATCH_EXPIRED", "route batch preparation lease expired after cleanup claim committed");
    }
    return outcome;
  }

  recordPreparedRouteHealthy(
    batch: PreparedRouteBatch,
    route: RouteCredential,
    input: PreparedRoutePhysicalAttestation & {
      readonly authenticated: true;
      readonly observation: PreparedRouteHealthObservation;
    },
  ): PreparedRouteHealthyReceipt {
    if (input.authenticated !== true) {
      throw new AuthorityError("INVALID_ARGUMENT", "prepared route Health observation must be authenticated");
    }
    if (input.observedRunning !== true || input.observedPaused !== false) {
      throw new AuthorityError(
        "PREPARED_STARTUP_STATE",
        "HEALTHY requires exact running, unpaused compute after authenticated Health",
      );
    }
    const health = preparedRouteHealthObservation(input.observation);
    const outcome = this.#write((): PreparedRouteHealthyReceipt | null => {
      const now = this.#now();
      const batchRow = this.#db.prepare("SELECT * FROM route_batches WHERE batch_id = ?").get(batch.batchId) as
        | SqlRow
        | undefined;
      if (!batchRow || !sameSecret(batchRow.batch_secret_hash, "batch", batch.batchSecret)) {
        throw new AuthorityError("INVALID_LEASE", "invalid route batch credential");
      }
      const startup = this.#db.prepare("SELECT * FROM prepared_route_startups WHERE route_id = ?").get(route.routeId) as
        | SqlRow
        | undefined;
      if (!startup) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "Health route identity is not retained");
      }
      if (!this.#preparedStartupIdentityMatches(startup, batch, route)) {
        throw new AuthorityError(
          "STARTUP_ROUTE_NOT_CURRENT",
          "Health receipt does not name the exact retained startup identity",
        );
      }
      this.#assertPreparedRoutePhysicalAttestation(startup, input);
      const phase = text(startup, "state") as PreparedRouteStartupState;
      if (phase === "CLEANUP_REQUIRED" || phase === "FAILED") {
        throw new AuthorityError(
          "PREPARED_STARTUP_STATE",
          `terminal ${phase} startup cannot authorize Health replay`,
        );
      }
      if (nullableNumber(startup, "healthy_at_ms") !== null) {
        const healthBindingDigest = this.#observedContainerBindingDigest(
          startup,
          text(startup, "container_id"),
          true,
        );
        if (
          number(startup, "health_authenticated") !== 1 ||
          text(startup, "health_observation_json") !== health.encoded ||
          text(startup, "health_observation_digest") !== health.digest ||
          nullableNumber(startup, "health_running") !== 1 ||
          nullableNumber(startup, "health_paused") !== 0 ||
          nullableText(startup, "health_binding_digest") !== healthBindingDigest ||
          !(phase === "HEALTHY" || phase === "ACTIVE")
        ) {
          throw new AuthorityError(
            "PREPARED_STARTUP_CONFLICT",
            "prepared route is already bound to a different authenticated Health observation",
          );
        }
        return this.#preparedRouteHealthyReceipt(startup);
      }
      if (phase !== "ALLOCATED") {
        throw new AuthorityError("PREPARED_STARTUP_STATE", "prepared route startup is not ALLOCATED");
      }
      if (this.#requirePreparedRouteForStartup(batch, route, batchRow, now) === null) return null;
      if (number(startup, "health_deadline_at_ms") <= now) {
        this.#enterPreparedStartupCleanupRequired(batch.scopeId, "DATABASE_TIME_EXPIRY", now);
        return null;
      }
      const healthBindingDigest = this.#observedContainerBindingDigest(startup, text(startup, "container_id"), true);
      const markedHealthy = this.#db
        .prepare(`UPDATE prepared_route_startups
                  SET state = 'HEALTHY', health_authenticated = 1,
                      health_observation_json = ?, health_observation_digest = ?,
                      health_running = 1, health_paused = 0, health_binding_digest = ?,
                      healthy_at_ms = ?, updated_at_ms = ?
                  WHERE route_id = ? AND state = 'ALLOCATED'`)
        .run(health.encoded, health.digest, healthBindingDigest, now, now, route.routeId);
      if (markedHealthy.changes !== 1) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "ALLOCATED startup changed before HEALTHY commit");
      }
      return this.#preparedRouteHealthyReceipt(
        this.#db.prepare("SELECT * FROM prepared_route_startups WHERE route_id = ?").get(route.routeId) as SqlRow,
      );
    });
    if (outcome === null) {
      throw new AuthorityError("BATCH_EXPIRED", "prepared route Health deadline expired after cleanup claim committed");
    }
    return outcome;
  }

  /**
   * Persists the complete attributed cleanup operation and ordered route set
   * before the caller may inspect/remove Docker or filesystem residue. Exact
   * replay must re-present the same service principal and trace; an operation id
   * is an idempotency key, never bearer authority. Cleanup never captures data.
   */
  failPreparedBatch(
    batch: PreparedRouteBatch,
    input: PreparedRouteStartupCleanupRequest,
  ): PreparedRouteStartupCleanupSnapshot {
    return this.#beginPreparedRouteStartupCleanup("OWNER_FAILURE", input, batch);
  }

  abandonPreparedBatch(input: PreparedRouteStartupCleanupRequest): PreparedRouteStartupCleanupSnapshot {
    return this.#beginPreparedRouteStartupCleanup("TRUSTED_ABANDONMENT", input, null);
  }

  claimExpiredPreparedBatch(input: PreparedRouteStartupCleanupRequest): PreparedRouteStartupCleanupSnapshot {
    return this.#beginPreparedRouteStartupCleanup("DATABASE_TIME_EXPIRY", input, null);
  }

  #beginPreparedRouteStartupCleanup(
    cause: PreparedRouteStartupCleanupCause,
    input: PreparedRouteStartupCleanupRequest,
    ownerBatch: PreparedRouteBatch | null,
  ): PreparedRouteStartupCleanupSnapshot {
    const recoveryOperationId = required(input.recoveryOperationId, "recoveryOperationId", 256);
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId", 256);
    const traceId = required(input.traceId, "traceId", 4_096);
    const reason = required(input.reason, "reason", 256);
    const scopeId = required(input.scopeId, "scopeId");
    const scopeEpoch = boundedNonnegativeInteger(input.scopeEpoch, "scopeEpoch", Number.MAX_SAFE_INTEGER);
    const batchId = required(input.batchId, "batchId");
    if (!Array.isArray(input.routes) || input.routes.length === 0) {
      throw new AuthorityError("INVALID_ARGUMENT", "startup cleanup routes must not be empty");
    }
    const identities = input.routes.map((route) => this.#preparedRouteStartupCleanupIdentity(route))
      .sort((a, b) => a.batchMemberOrdinal - b.batchMemberOrdinal);
    if (
      new Set(identities.map((route) => route.routeId)).size !== identities.length ||
      new Set(identities.map((route) => route.batchMemberOrdinal)).size !== identities.length
    ) {
      throw new AuthorityError("INVALID_ARGUMENT", "startup cleanup routes contain duplicates");
    }
    return this.#write(() => {
      const existing = this.#db
        .prepare("SELECT * FROM prepared_route_startup_cleanup_operations WHERE recovery_operation_id = ?")
        .get(recoveryOperationId) as SqlRow | undefined;
      if (existing) {
        const children = this.#db
          .prepare(`SELECT * FROM prepared_route_startup_cleanup_routes
                    WHERE recovery_operation_id = ? ORDER BY ordinal`)
          .all(recoveryOperationId) as SqlRow[];
        if (
          text(existing, "service_principal_id") !== servicePrincipalId || text(existing, "trace_id") !== traceId ||
          text(existing, "cause") !== cause || text(existing, "reason") !== reason || text(existing, "scope_id") !== scopeId ||
          number(existing, "scope_epoch") !== scopeEpoch || text(existing, "batch_id") !== batchId ||
          children.length !== identities.length ||
          children.some((row, index) => !this.#preparedRouteIdentityMatches(row, identities[index]!))
        ) {
          throw new AuthorityError(
            "RECOVERY_OPERATION_CONFLICT",
            "prepared cleanup recovery operation id is bound to different immutable input or attribution",
          );
        }
        if (cause === "OWNER_FAILURE") {
          const owner = this.#db.prepare("SELECT batch_secret_hash FROM route_batches WHERE batch_id = ?")
            .get(batchId) as SqlRow | undefined;
          if (
            ownerBatch === null || ownerBatch.batchId !== batchId || ownerBatch.scopeId !== scopeId ||
            ownerBatch.scopeEpoch !== scopeEpoch || !owner ||
            !sameSecret(owner.batch_secret_hash, "batch", ownerBatch.batchSecret)
          ) {
            throw new AuthorityError("INVALID_LEASE", "owner cleanup replay requires the exact preparation credential");
          }
        }
        return this.#preparedRouteStartupCleanupSnapshot(existing, children);
      }

      const scope = this.getScope(scopeId);
      const batch = this.#db.prepare("SELECT * FROM route_batches WHERE batch_id = ?")
        .get(batchId) as SqlRow | undefined;
      const now = this.#now();
      if (cause === "OWNER_FAILURE") {
        if (
          ownerBatch === null || ownerBatch.batchId !== batchId || ownerBatch.scopeId !== scopeId ||
          ownerBatch.scopeEpoch !== scopeEpoch || !batch ||
          !sameSecret(batch.batch_secret_hash, "batch", ownerBatch.batchSecret)
        ) {
          throw new AuthorityError("INVALID_LEASE", "owner failure requires the exact preparation credential");
        }
      }
      if (
        scope.state !== "PREPARING" || scope.epoch !== scopeEpoch || scope.currentBatchId !== batchId ||
        !batch || text(batch, "scope_id") !== scopeId || number(batch, "scope_epoch") !== scopeEpoch ||
        !(["PREPARED", "CLEANING"] as const).includes(text(batch, "state") as "PREPARED")
      ) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared cleanup batch is no longer current");
      }
      if (
        cause === "DATABASE_TIME_EXPIRY" && text(batch, "state") === "PREPARED" &&
        number(batch, "prepare_expires_at_ms") > now
      ) {
        throw new AuthorityError(
          "STARTUP_IN_PROGRESS",
          "prepared batch has not reached its database-time expiry",
          Object.freeze({
            scopeId,
            batchId,
            prepareExpiresAtMs: number(batch, "prepare_expires_at_ms"),
            databaseNowMs: now,
          }),
        );
      }
      const restoreRecoveryCauses = this.#db
        .prepare(`SELECT DISTINCT cleanup_cause
                  FROM prepared_restore_crash_recoveries
                  WHERE batch_id = ?`)
        .all(batchId) as SqlRow[];
      if (restoreRecoveryCauses.some((row) => text(row, "cleanup_cause") !== cause)) {
        throw new AuthorityError(
          "RECOVERY_OPERATION_CONFLICT",
          "prepared cleanup cause differs from its attributed restore recovery",
        );
      }
      const incompleteRestoreRecovery = this.#db
        .prepare(`SELECT restore_recovery_operation_id
                  FROM prepared_restore_crash_recoveries
                  WHERE batch_id = ? AND state <> 'COMPLETED' LIMIT 1`)
        .get(batchId) as SqlRow | undefined;
      if (incompleteRestoreRecovery) {
        throw new AuthorityError(
          "SESSION_BUSY",
          `prepared restore recovery ${text(incompleteRestoreRecovery, "restore_recovery_operation_id")} is not terminal`,
          Object.freeze({
            scopeId,
            batchId,
            prepareExpiresAtMs: number(batch, "prepare_expires_at_ms"),
            databaseNowMs: now,
          }),
        );
      }
      const prior = this.#db
        .prepare("SELECT recovery_operation_id FROM prepared_route_startup_cleanup_operations WHERE batch_id = ?")
        .get(batchId) as SqlRow | undefined;
      if (prior) {
        throw new AuthorityError(
          "STARTUP_ROUTE_NOT_CURRENT",
          `prepared batch is already owned by recovery ${text(prior, "recovery_operation_id")}`,
        );
      }
      const rows = this.#db
        .prepare(`SELECT route.*, route.state AS route_state, startup.*,
                         startup.state AS startup_state
                  FROM route_generations route
                  JOIN prepared_route_startups startup ON startup.route_id = route.route_id
                  WHERE route.batch_id = ? ORDER BY route.batch_member_ordinal`)
        .all(batchId) as SqlRow[];
      if (
        rows.length !== identities.length ||
        rows.some((row, index) =>
          text(row, "route_state") !== "PREPARED" ||
          !this.#preparedRouteIdentityMatches(row, identities[index]!))
      ) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared cleanup route set is no longer exact");
      }
      const running = this.#db
        .prepare(`SELECT mutation.turn_id
                  FROM mutations mutation
                  WHERE mutation.status = 'RUNNING' AND (
                    mutation.route_id IN (SELECT route_id FROM route_generations WHERE batch_id = ?)
                    OR mutation.target_route_id IN (SELECT route_id FROM route_generations WHERE batch_id = ?)
                  ) LIMIT 1`)
        .get(batchId, batchId) as SqlRow | undefined;
      if (running) {
        throw new AuthorityError(
          "SESSION_BUSY",
          `prepared cleanup requires exact restore ${text(running, "turn_id")} to be terminal first`,
          Object.freeze({
            scopeId,
            batchId,
            prepareExpiresAtMs: number(batch, "prepare_expires_at_ms"),
            databaseNowMs: now,
          }),
        );
      }
      for (const row of rows) {
        const execution = this.#db
          .prepare(`SELECT prepared_route_id, current_route_id, running_mutation_id
                    FROM platform_session_execution
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
          .get(text(row, "org_id"), text(row, "agent_id"), text(row, "session_id")) as SqlRow | undefined;
        if (
          !execution || nullableText(execution, "prepared_route_id") !== text(row, "route_id") ||
          nullableText(execution, "current_route_id") !== null || nullableText(execution, "running_mutation_id") !== null
        ) {
          throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared cleanup Session pointer is no longer exact");
        }
      }
      if (text(batch, "state") === "PREPARED") {
        this.#enterPreparedStartupCleanupRequired(scopeId, cause, now);
      } else if (rows.some((row) => text(row, "startup_state") !== "CLEANUP_REQUIRED" || text(row, "cleanup_reason") !== cause)) {
        throw new AuthorityError(
          "STARTUP_ROUTE_NOT_CURRENT",
          "prepared cleanup reason does not match current cleanup-required authority",
        );
      }
      const digestInput = {
        servicePrincipalId,
        traceId,
        cause,
        reason,
        scopeId,
        scopeEpoch,
        batchId,
        routes: rows.map((row) => this.#preparedCleanupDigestRoute(row, number(row, "batch_member_ordinal"))),
      };
      const immutableInputDigest = crypto.createHash("sha256")
        .update(json(digestInput, "prepared cleanup immutable input"))
        .digest("hex");
      const insertedOperation = this.#db
        .prepare(`INSERT INTO prepared_route_startup_cleanup_operations
          (recovery_operation_id, service_principal_id, trace_id, cause, reason, scope_id, scope_epoch,
           batch_id, immutable_input_digest, state, created_at_ms, updated_at_ms, completed_at_ms,
           terminal_scope_epoch, terminal_result_digest)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'RUNNING', ?, ?, NULL, NULL, NULL)`)
        .run(
          recoveryOperationId,
          servicePrincipalId,
          traceId,
          cause,
          reason,
          scopeId,
          scopeEpoch,
          batchId,
          immutableInputDigest,
          now,
          now,
        );
      if (insertedOperation.changes !== 1) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "cleanup operation was not durably claimed");
      }
      for (const [ordinal, row] of rows.entries()) {
        const insertedRoute = this.#db
          .prepare(`INSERT INTO prepared_route_startup_cleanup_routes
            (recovery_operation_id, route_id, ordinal, org_id, agent_id, session_id, scope_id,
             scope_epoch, batch_id, batch_member_ordinal, deployment_epoch, generation, sandbox_instance_id,
             config_revision, state, bootstrap_ref, expected_workspace_manifest_id,
             expected_workspace_revision, container_name, container_id,
             observed_running, observed_paused, observed_container_binding_digest,
             base_image_digest, label_set_digest, label_set_json, skills_mount_source,
             workspace_mount_source, mount_set_digest, transport, host_ip, host_port,
             guest_port, created_at_ms, updated_at_ms, compute_removed_at_ms,
             residue_removed_at_ms, completed_at_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
                    NULL, NULL, NULL)`)
          .run(
            recoveryOperationId,
            text(row, "route_id"),
            ordinal,
            text(row, "org_id"),
            text(row, "agent_id"),
            text(row, "session_id"),
            scopeId,
            scopeEpoch,
            batchId,
            number(row, "batch_member_ordinal"),
            number(row, "deployment_epoch"),
            number(row, "generation"),
            text(row, "sandbox_instance_id"),
            text(row, "config_revision"),
            "CLAIMED",
            text(row, "bootstrap_ref"),
            nullableText(row, "expected_workspace_manifest_id"),
            number(row, "expected_workspace_revision"),
            text(row, "container_name"),
            null,
            null,
            null,
            null,
            text(row, "base_image_digest"),
            text(row, "label_set_digest"),
            text(row, "label_set_json"),
            text(row, "skills_mount_source"),
            text(row, "workspace_mount_source"),
            text(row, "mount_set_digest"),
            text(row, "transport"),
            text(row, "host_ip"),
            number(row, "host_port"),
            number(row, "guest_port"),
            now,
            now,
          );
        if (insertedRoute.changes !== 1) {
          throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "cleanup child was not durably claimed");
        }
      }
      return this.getPreparedRouteStartupCleanup(recoveryOperationId)!;
    });
  }

  bindPreparedRouteStartupCleanupCompute(
    cleanup: PreparedRouteStartupCleanupSnapshot,
    routeIdValue: string,
    input: PreparedRoutePhysicalAttestation,
  ): PreparedRouteStartupCleanupSnapshot {
    const routeId = required(routeIdValue, "routeId");
    if (typeof input.observedRunning !== "boolean" || input.observedPaused !== false) {
      throw new AuthorityError(
        "PREPARED_STARTUP_STATE",
        "cleanup binding requires definite running state and observedPaused=false",
      );
    }
    return this.#write(() => {
      const operation = this.#requirePreparedRouteStartupCleanup(cleanup);
      const route = this.#requirePreparedStartupCleanupRoute(operation, routeId);
      this.#assertPreparedRoutePhysicalAttestation(route, input);
      const containerId = required(input.containerId, "containerId", 64);
      if (!/^[a-f0-9]{64}$/.test(containerId)) {
        throw new AuthorityError("INVALID_ARGUMENT", "containerId must be an immutable lowercase Docker id");
      }
      const observedBindingDigest = this.#observedContainerBindingDigest(route, containerId, input.observedRunning);
      const state = text(route, "state") as PreparedRouteStartupCleanupState;
      if (state === "CLAIMED") {
        const bound = this.#db
          .prepare(`UPDATE prepared_route_startup_cleanup_routes
                    SET state = 'BOUND', container_id = ?, observed_running = ?, observed_paused = 0,
                        observed_container_binding_digest = ?, updated_at_ms = ?
                    WHERE recovery_operation_id = ? AND route_id = ? AND state = 'CLAIMED'`)
          .run(
            containerId,
            input.observedRunning ? 1 : 0,
            observedBindingDigest,
            this.#now(),
            cleanup.recoveryOperationId,
            routeId,
          );
        if (bound.changes !== 1) {
          throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "cleanup child changed before compute binding");
        }
      } else if (
        nullableText(route, "container_id") !== containerId ||
        nullableNumber(route, "observed_running") !== (input.observedRunning ? 1 : 0) ||
        nullableNumber(route, "observed_paused") !== 0 ||
        nullableText(route, "observed_container_binding_digest") !== observedBindingDigest
      ) {
        throw new AuthorityError("PREPARED_STARTUP_CONFLICT", "cleanup route is bound to a different container id");
      }
      return this.getPreparedRouteStartupCleanup(cleanup.recoveryOperationId)!;
    });
  }

  markPreparedRouteStartupComputeRemoved(
    cleanup: PreparedRouteStartupCleanupSnapshot,
    routeIdValue: string,
    removedContainerId: string | null,
  ): PreparedRouteStartupCleanupSnapshot {
    const routeId = required(routeIdValue, "routeId");
    if (removedContainerId !== null && !/^[a-f0-9]{64}$/.test(removedContainerId)) {
      throw new AuthorityError("INVALID_ARGUMENT", "removedContainerId must be a lowercase immutable id or null");
    }
    return this.#write(() => {
      const operation = this.#requirePreparedRouteStartupCleanup(cleanup);
      const route = this.#requirePreparedStartupCleanupRoute(operation, routeId);
      const knownContainerId = nullableText(route, "container_id");
      if (knownContainerId !== removedContainerId) {
        throw new AuthorityError("PREPARED_STARTUP_CONFLICT", "removed compute does not match exact cleanup binding");
      }
      const state = text(route, "state") as PreparedRouteStartupCleanupState;
      if (state === "CLAIMED" || state === "BOUND") {
        const now = this.#now();
        if (text(operation, "state") !== "RUNNING") {
          throw new AuthorityError("PREPARED_STARTUP_STATE", "completed cleanup cannot accept new compute removal");
        }
        const removed = this.#db
          .prepare(`UPDATE prepared_route_startup_cleanup_routes
                    SET state = 'COMPUTE_REMOVED', compute_removed_at_ms = ?, updated_at_ms = ?
                    WHERE recovery_operation_id = ? AND route_id = ? AND state IN ('CLAIMED', 'BOUND')`)
          .run(now, now, cleanup.recoveryOperationId, routeId);
        if (removed.changes !== 1) {
          throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "cleanup child changed before compute removal");
        }
      } else if (!(["COMPUTE_REMOVED", "RESIDUE_REMOVED", "COMPLETED"] as const).includes(state as "COMPUTE_REMOVED")) {
        throw new AuthorityError("PREPARED_STARTUP_STATE", `cannot mark ${state} startup compute removed`);
      }
      return this.getPreparedRouteStartupCleanup(cleanup.recoveryOperationId)!;
    });
  }

  markPreparedRouteStartupResidueRemoved(
    cleanup: PreparedRouteStartupCleanupSnapshot,
    routeIdValue: string,
  ): PreparedRouteStartupCleanupSnapshot {
    const routeId = required(routeIdValue, "routeId");
    return this.#write(() => {
      const operation = this.#requirePreparedRouteStartupCleanup(cleanup);
      const route = this.#requirePreparedStartupCleanupRoute(operation, routeId);
      const running = this.#db
        .prepare(`SELECT turn_id FROM mutations
                  WHERE status = 'RUNNING' AND (route_id = ? OR target_route_id = ?) LIMIT 1`)
        .get(routeId, routeId) as SqlRow | undefined;
      if (running) {
        throw new AuthorityError(
          "SESSION_BUSY",
          `restore ${text(running, "turn_id")} must be terminal before removing startup residue`,
        );
      }
      const state = text(route, "state") as PreparedRouteStartupCleanupState;
      if (state === "COMPUTE_REMOVED") {
        const now = this.#now();
        const removed = this.#db
          .prepare(`UPDATE prepared_route_startup_cleanup_routes
                    SET state = 'RESIDUE_REMOVED', residue_removed_at_ms = ?, updated_at_ms = ?
                    WHERE recovery_operation_id = ? AND route_id = ? AND state = 'COMPUTE_REMOVED'`)
          .run(now, now, cleanup.recoveryOperationId, routeId);
        if (removed.changes !== 1) {
          throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "cleanup child changed before residue removal");
        }
      } else if (state !== "RESIDUE_REMOVED" && state !== "COMPLETED") {
        throw new AuthorityError("PREPARED_STARTUP_STATE", `cannot remove residue while cleanup route is ${state}`);
      }
      return this.getPreparedRouteStartupCleanup(cleanup.recoveryOperationId)!;
    });
  }

  finishPreparedRouteStartupCleanup(cleanup: PreparedRouteStartupCleanupSnapshot): number {
    return this.#write(() => {
      const operation = this.#requirePreparedRouteStartupCleanup(cleanup);
      if (text(operation, "state") === "COMPLETED") return number(operation, "terminal_scope_epoch");
      const incomplete = this.#db
        .prepare(`SELECT route_id FROM prepared_route_startup_cleanup_routes
                  WHERE recovery_operation_id = ? AND state <> 'RESIDUE_REMOVED' LIMIT 1`)
        .get(cleanup.recoveryOperationId) as SqlRow | undefined;
      if (incomplete) {
        throw new AuthorityError(
          "PREPARED_STARTUP_CLEANUP_REQUIRED",
          `startup cleanup route ${text(incomplete, "route_id")} is not residue-clean`,
        );
      }
      const now = this.#now();
      const routes = this.#db
        .prepare(`SELECT * FROM prepared_route_startup_cleanup_routes
                  WHERE recovery_operation_id = ? ORDER BY ordinal`)
        .all(cleanup.recoveryOperationId) as SqlRow[];
      for (const route of routes) {
        const cleared = this.#db
          .prepare(`UPDATE platform_session_execution
                    SET prepared_route_id = NULL, prepared_route_expires_at_ms = NULL,
                        running_mutation_id = NULL, running_mutation_expires_at_ms = NULL,
                        updated_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND prepared_route_id = ? AND current_route_id IS NULL
                      AND running_mutation_id IS NULL`)
          .run(
            now,
            text(route, "org_id"),
            text(route, "agent_id"),
            text(route, "session_id"),
            text(route, "route_id"),
          );
        if (cleared.changes !== 1) {
          throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "startup cleanup Session pointer changed");
        }
      }
      const completedRoutes = this.#db
        .prepare(`UPDATE prepared_route_startup_cleanup_routes
                  SET state = 'COMPLETED', completed_at_ms = ?, updated_at_ms = ?
                  WHERE recovery_operation_id = ? AND state = 'RESIDUE_REMOVED'`)
        .run(now, now, cleanup.recoveryOperationId);
      if (completedRoutes.changes !== routes.length) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "startup cleanup child set changed before completion");
      }
      const failedStartups = this.#db
        .prepare(`UPDATE prepared_route_startups
                  SET state = 'FAILED', updated_at_ms = ?
                  WHERE batch_id = ? AND state = 'CLEANUP_REQUIRED'`)
        .run(now, text(operation, "batch_id"));
      if (failedStartups.changes !== routes.length) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "startup receipt set changed before cleanup completion");
      }
      const failedRoutes = this.#db
        .prepare(`UPDATE route_generations SET state = 'FAILED', retired_at_ms = ?
                  WHERE batch_id = ? AND state = 'PREPARED'`)
        .run(now, text(operation, "batch_id"));
      if (failedRoutes.changes !== routes.length) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared generation set changed before cleanup completion");
      }
      const abortedBatch = this.#db
        .prepare("UPDATE route_batches SET state = 'ABORTED' WHERE batch_id = ? AND state = 'CLEANING'")
        .run(text(operation, "batch_id"));
      if (abortedBatch.changes !== 1) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared batch changed before cleanup completion");
      }
      const nextEpoch = number(operation, "scope_epoch") + 1;
      const released = this.#db
        .prepare(`UPDATE route_scopes
                  SET epoch = ?, state = 'IDLE', current_batch_id = NULL, updated_at_ms = ?
                  WHERE scope_id = ? AND epoch = ? AND state = 'PREPARING' AND current_batch_id = ?`)
        .run(
          nextEpoch,
          now,
          text(operation, "scope_id"),
          number(operation, "scope_epoch"),
          text(operation, "batch_id"),
        );
      if (released.changes !== 1) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "startup cleanup scope changed before completion");
      }
      const terminalResultDigest = crypto.createHash("sha256")
        .update(json({
          recoveryOperationId: cleanup.recoveryOperationId,
          batchId: text(operation, "batch_id"),
          state: "COMPLETED",
          terminalScopeEpoch: nextEpoch,
        }, "prepared cleanup terminal result"))
        .digest("hex");
      const completedOperation = this.#db
        .prepare(`UPDATE prepared_route_startup_cleanup_operations
                  SET state = 'COMPLETED', completed_at_ms = ?, updated_at_ms = ?,
                      terminal_scope_epoch = ?, terminal_result_digest = ?
                  WHERE recovery_operation_id = ? AND state = 'RUNNING'`)
        .run(now, now, nextEpoch, terminalResultDigest, cleanup.recoveryOperationId);
      if (completedOperation.changes !== 1) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "startup cleanup operation changed before completion");
      }
      return nextEpoch;
    });
  }

  getPreparedRouteStartupCleanup(recoveryOperationIdValue: string): PreparedRouteStartupCleanupSnapshot | null {
    const recoveryOperationId = required(recoveryOperationIdValue, "recoveryOperationId", 256);
    return this.#read(() => {
      const operation = this.#db
        .prepare("SELECT * FROM prepared_route_startup_cleanup_operations WHERE recovery_operation_id = ?")
        .get(recoveryOperationId) as SqlRow | undefined;
      if (!operation) return null;
      const routes = this.#db
        .prepare(`SELECT * FROM prepared_route_startup_cleanup_routes
                  WHERE recovery_operation_id = ? ORDER BY ordinal`)
        .all(recoveryOperationId) as SqlRow[];
      return this.#preparedRouteStartupCleanupSnapshot(operation, routes);
    });
  }

  bindStartupOrphan(input: StartupOrphanRecoveryRequest): StartupOrphanRecoverySnapshot {
    const orphanRecoveryOperationId = required(
      input.orphanRecoveryOperationId,
      "orphanRecoveryOperationId",
      256,
    );
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId", 256);
    const traceId = required(input.traceId, "traceId", 4_096);
    const reason = required(input.reason, "reason", 256);
    const route = this.#preparedRouteStartupCleanupIdentity(input.route);
    const observed = input.observed;
    const containerName = dockerContainerName(observed.containerName);
    const containerId = required(observed.containerId, "containerId", 64);
    if (!/^[a-f0-9]{64}$/.test(containerId)) {
      throw new AuthorityError("INVALID_ARGUMENT", "orphan containerId must be an immutable lowercase Docker id");
    }
    const baseImageDigest = sha256Digest(observed.baseImageDigest, "baseImageDigest");
    if (typeof observed.observedRunning !== "boolean" || observed.observedPaused !== false) {
      throw new AuthorityError(
        "PREPARED_STARTUP_STATE",
        "orphan binding requires definite running state and observedPaused=false",
      );
    }
    const platformLabels = Object.freeze(Object.fromEntries(
      Object.entries(observed.platformLabels)
        .filter(([key]) => key.startsWith("com.agent-platform."))
        .map(([key, value]) => {
          if (typeof value !== "string") {
            throw new AuthorityError("INVALID_ARGUMENT", `platformLabels.${key} must be a string`);
          }
          return [required(key, "platform label key", 256), required(value, `platformLabels.${key}`, 4_096)] as const;
        })
        .sort(([left], [right]) => left.localeCompare(right)),
    ));
    const bindMounts = Object.freeze(observed.bindMounts.map((mount, index) => Object.freeze({
      source: canonicalAbsolutePath(mount.source, `bindMounts[${index}].source`),
      destination: required(mount.destination, `bindMounts[${index}].destination`, 128),
      mode: required(mount.mode, `bindMounts[${index}].mode`, 2),
    })).sort((left, right) => left.destination.localeCompare(right.destination)));
    const publishedPorts = Object.freeze(observed.publishedPorts.map((port, index) => Object.freeze({
      hostIp: required(port.hostIp, `publishedPorts[${index}].hostIp`, 128),
      hostPort: loopbackPort(port.hostPort, "hostPort"),
      guestPort: loopbackPort(port.guestPort, "guestPort"),
      protocol: required(port.protocol, `publishedPorts[${index}].protocol`, 16),
    })));
    const immutableInputDigest = crypto.createHash("sha256")
      .update(json({
        orphanRecoveryOperationId,
        servicePrincipalId,
        traceId,
        reason,
        route,
        observed: {
          containerName,
          containerId,
          baseImageDigest,
          platformLabels,
          bindMounts,
          publishedPorts,
          observedRunning: observed.observedRunning,
          observedPaused: false,
        },
      }, "startup orphan immutable input"))
      .digest("hex");

    return this.#write(() => {
      const existing = this.#db
        .prepare("SELECT * FROM startup_orphan_recovery WHERE orphan_recovery_operation_id = ?")
        .get(orphanRecoveryOperationId) as SqlRow | undefined;
      if (existing) {
        if (text(existing, "immutable_input_digest") !== immutableInputDigest) {
          throw new AuthorityError(
            "RECOVERY_OPERATION_CONFLICT",
            "startup orphan operation id is bound to different immutable input or attribution",
          );
        }
        return this.#startupOrphanRecoverySnapshot(existing);
      }

      const owner = this.#db
        .prepare(`SELECT startup.*, startup.state AS startup_state,
                         generation_row.state AS route_state, batch.state AS batch_state
                  FROM prepared_route_startups startup
                  JOIN route_generations generation_row ON generation_row.route_id = startup.route_id
                  JOIN route_batches batch ON batch.batch_id = startup.batch_id
                  WHERE startup.route_id = ?`)
        .get(route.routeId) as SqlRow | undefined;
      if (
        !owner || !this.#preparedRouteIdentityMatches(owner, route) ||
        text(owner, "startup_state") !== "FAILED" || text(owner, "route_state") !== "FAILED" ||
        text(owner, "batch_state") !== "ABORTED"
      ) {
        throw new AuthorityError(
          "ORPHAN_ROUTE_NOT_TERMINAL",
          "startup orphan binding requires the exact FAILED route/startup and ABORTED batch tombstone",
        );
      }

      const currentCompute = this.#db
        .prepare(`SELECT current.route_id
                  FROM prepared_route_startups current_startup
                  JOIN route_generations current ON current.route_id = current_startup.route_id
                  WHERE current.route_id <> ? AND current.state IN ('PREPARED', 'ACTIVE', 'DRAINING')
                    AND (current_startup.container_id = ?
                      OR current_startup.container_name = ?
                      OR (current_startup.host_ip = ? AND current_startup.host_port = ?
                        AND current_startup.guest_port = ?))
                  LIMIT 1`)
        .get(
          route.routeId,
          containerId,
          containerName,
          text(owner, "host_ip"),
          number(owner, "host_port"),
          number(owner, "guest_port"),
        ) as SqlRow | undefined;
      if (currentCompute) {
        throw new AuthorityError(
          "ORPHAN_COMPUTE_CURRENT",
          `observed orphan binding is owned by current route ${text(currentCompute, "route_id")}`,
        );
      }
      this.#assertPreparedRoutePhysicalAttestation(owner, {
        ...observed,
        containerName,
        containerId,
        baseImageDigest,
        platformLabels,
        bindMounts: bindMounts as readonly PreparedRouteBindMount[],
        publishedPorts: publishedPorts as readonly PreparedRoutePublishedPort[],
        observedPaused: false,
      });
      const prior = this.#db
        .prepare(`SELECT orphan_recovery_operation_id FROM startup_orphan_recovery
                  WHERE route_id = ? AND observed_container_id = ?`)
        .get(route.routeId, containerId) as SqlRow | undefined;
      if (prior) {
        throw new AuthorityError(
          "ORPHAN_ALREADY_BOUND",
          `orphan is already bound by operation ${text(prior, "orphan_recovery_operation_id")}`,
        );
      }
      const expectedStartupBindingDigest = this.#startupBindingDigest(owner);
      const observedContainerBindingDigest = this.#observedContainerBindingDigest(
        owner,
        containerId,
        observed.observedRunning,
      );
      const now = this.#now();
      const inserted = this.#db
        .prepare(`INSERT INTO startup_orphan_recovery
          (orphan_recovery_operation_id, service_principal_id, trace_id, reason,
           org_id, agent_id, session_id, route_id, generation, sandbox_instance_id,
           deployment_epoch, batch_id, batch_member_ordinal, scope_id, scope_epoch, config_revision,
           expected_startup_binding_digest, observed_container_id, observed_container_binding_digest,
           observed_running, observed_paused, immutable_input_digest, state, bound_at_ms, finished_at_ms)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'BOUND', ?, NULL)`)
        .run(
          orphanRecoveryOperationId,
          servicePrincipalId,
          traceId,
          reason,
          route.orgId,
          route.agentId,
          route.sessionId,
          route.routeId,
          route.generation,
          route.sandboxInstanceId,
          route.deploymentEpoch,
          route.batchId,
          route.batchMemberOrdinal,
          route.scopeId,
          route.scopeEpoch,
          route.configRevision,
          expectedStartupBindingDigest,
          containerId,
          observedContainerBindingDigest,
          observed.observedRunning ? 1 : 0,
          immutableInputDigest,
          now,
        );
      if (inserted.changes !== 1) {
        throw new AuthorityError("ORPHAN_ROUTE_NOT_TERMINAL", "startup orphan binding did not commit exactly once");
      }
      return this.getStartupOrphanRecovery(orphanRecoveryOperationId)!;
    });
  }

  finishStartupOrphanRecovery(
    recovery: StartupOrphanRecoverySnapshot,
    result: { readonly state: "REMOVED" | "ABSENT"; readonly observedContainerId: string },
  ): StartupOrphanRecoverySnapshot {
    const resultState = result.state;
    if (resultState !== "REMOVED" && resultState !== "ABSENT") {
      throw new AuthorityError("INVALID_ARGUMENT", "orphan terminal state must be REMOVED or ABSENT");
    }
    const observedContainerId = required(result.observedContainerId, "observedContainerId", 64);
    return this.#write(() => {
      const row = this.#db
        .prepare("SELECT * FROM startup_orphan_recovery WHERE orphan_recovery_operation_id = ?")
        .get(recovery.orphanRecoveryOperationId) as SqlRow | undefined;
      if (!row) {
        throw new AuthorityError("ORPHAN_ROUTE_NOT_TERMINAL", "startup orphan recovery operation is unknown");
      }
      if (
        text(row, "immutable_input_digest") !== recovery.immutableInputDigest ||
        text(row, "service_principal_id") !== recovery.servicePrincipalId ||
        text(row, "trace_id") !== recovery.traceId || text(row, "reason") !== recovery.reason ||
        text(row, "observed_container_id") !== observedContainerId
      ) {
        throw new AuthorityError("RECOVERY_OPERATION_CONFLICT", "startup orphan recovery handle changed");
      }
      const state = text(row, "state") as StartupOrphanRecoveryState;
      if (state !== "BOUND") {
        if (state !== resultState) {
          throw new AuthorityError("RECOVERY_OPERATION_CONFLICT", "startup orphan has a different terminal result");
        }
        return this.#startupOrphanRecoverySnapshot(row);
      }
      const finished = this.#db
        .prepare(`UPDATE startup_orphan_recovery SET state = ?, finished_at_ms = ?
                  WHERE orphan_recovery_operation_id = ? AND state = 'BOUND'
                    AND observed_container_id = ?`)
        .run(resultState, this.#now(), recovery.orphanRecoveryOperationId, observedContainerId);
      if (finished.changes !== 1) {
        throw new AuthorityError("RECOVERY_OPERATION_CONFLICT", "startup orphan terminal transition lost ownership");
      }
      return this.getStartupOrphanRecovery(recovery.orphanRecoveryOperationId)!;
    });
  }

  getStartupOrphanRecovery(orphanRecoveryOperationIdValue: string): StartupOrphanRecoverySnapshot | null {
    const orphanRecoveryOperationId = required(
      orphanRecoveryOperationIdValue,
      "orphanRecoveryOperationId",
      256,
    );
    return this.#read(() => {
      const row = this.#db
        .prepare("SELECT * FROM startup_orphan_recovery WHERE orphan_recovery_operation_id = ?")
        .get(orphanRecoveryOperationId) as SqlRow | undefined;
      return row ? this.#startupOrphanRecoverySnapshot(row) : null;
    });
  }

  listStartupOrphanRecoveries(routeIdValue: string): readonly StartupOrphanRecoverySnapshot[] {
    const routeId = required(routeIdValue, "routeId", 256);
    return this.#read(() => {
      const rows = this.#db
        .prepare(`SELECT * FROM startup_orphan_recovery
                  WHERE route_id = ? ORDER BY bound_at_ms, orphan_recovery_operation_id`)
        .all(routeId) as SqlRow[];
      return Object.freeze(rows.map((row) => this.#startupOrphanRecoverySnapshot(row)));
    });
  }

  #startupOrphanRecoverySnapshot(row: SqlRow): StartupOrphanRecoverySnapshot {
    return Object.freeze({
      orphanRecoveryOperationId: text(row, "orphan_recovery_operation_id"),
      servicePrincipalId: text(row, "service_principal_id"),
      traceId: text(row, "trace_id"),
      reason: text(row, "reason"),
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      deploymentEpoch: number(row, "deployment_epoch"),
      batchId: text(row, "batch_id"),
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      configRevision: text(row, "config_revision"),
      expectedStartupBindingDigest: text(row, "expected_startup_binding_digest"),
      observedContainerId: text(row, "observed_container_id"),
      observedContainerBindingDigest: text(row, "observed_container_binding_digest"),
      immutableInputDigest: text(row, "immutable_input_digest"),
      state: text(row, "state") as StartupOrphanRecoveryState,
      observedRunning: number(row, "observed_running") === 1,
      observedPaused: false,
      boundAtMs: number(row, "bound_at_ms"),
      finishedAtMs: nullableNumber(row, "finished_at_ms"),
    });
  }

  #requirePreparedRouteForStartup(
    batch: PreparedRouteBatch,
    route: RouteCredential,
    batchRow: SqlRow,
    now: number,
  ): SqlRow | null {
    const routeRow = this.#db.prepare("SELECT * FROM route_generations WHERE route_id = ?").get(route.routeId) as
      | SqlRow
      | undefined;
    const scope = this.getScope(batch.scopeId);
    if (
      text(batchRow, "scope_id") !== batch.scopeId || number(batchRow, "scope_epoch") !== batch.scopeEpoch ||
      text(batchRow, "state") !== "PREPARED" || scope.state !== "PREPARING" ||
      scope.epoch !== batch.scopeEpoch || scope.currentBatchId !== batch.batchId ||
      !routeRow || text(routeRow, "state") !== "PREPARED" ||
      !this.#preparedRouteIdentityMatches(routeRow, route) ||
      route.scopeId !== batch.scopeId || route.scopeEpoch !== batch.scopeEpoch || route.batchId !== batch.batchId ||
      !sameSecret(routeRow.activation_token_hash, "activation", route.activationToken) ||
      !sameSecret(routeRow.route_secret_hash, "route", route.routeSecret)
    ) {
      throw new AuthorityError(
        "PREPARED_STARTUP_STATE",
        "startup receipt requires the exact current PREPARED route authority",
      );
    }
    if (number(batchRow, "prepare_expires_at_ms") <= now) {
      this.#expireScope(batch.scopeId, now);
      return null;
    }
    const restore = this.#db
      .prepare(`SELECT attestation.manifest_id, attestation.workspace_revision,
                       execution.prepared_route_id, execution.current_route_id,
                       execution.workspace_manifest_id, execution.running_mutation_id,
                       workspace.revision, startup.expected_workspace_manifest_id,
                       startup.expected_workspace_revision
                FROM prepared_workspace_restores attestation
                JOIN platform_session_execution execution
                  ON execution.org_id = attestation.org_id
                 AND execution.agent_id = attestation.agent_id
                 AND execution.session_id = attestation.session_id
                JOIN workspace_session_state workspace
                  ON workspace.org_id = attestation.org_id
                 AND workspace.agent_id = attestation.agent_id
                 AND workspace.session_id = attestation.session_id
                JOIN prepared_route_startups startup ON startup.route_id = attestation.route_id
                WHERE attestation.route_id = ?`)
      .get(route.routeId) as SqlRow | undefined;
    const expectedInstalledWorkspaceRevision = restore === undefined
      ? null
      : number(restore, "expected_workspace_revision") +
        (nullableText(restore, "expected_workspace_manifest_id") === null ? 0 : 1);
    if (
      !restore || nullableText(restore, "prepared_route_id") !== route.routeId ||
      nullableText(restore, "current_route_id") !== null || nullableText(restore, "running_mutation_id") !== null ||
      nullableText(restore, "manifest_id") !== nullableText(restore, "workspace_manifest_id") ||
      number(restore, "workspace_revision") !== number(restore, "revision") ||
      nullableText(restore, "manifest_id") !== nullableText(restore, "expected_workspace_manifest_id") ||
      number(restore, "workspace_revision") !== expectedInstalledWorkspaceRevision
    ) {
      throw new AuthorityError(
        "PREPARED_RESTORE_REQUIRED",
        "startup receipt requires an exact current prepared-route Workspace restore attestation",
      );
    }
    return routeRow;
  }

  #preparedRouteIdentityMatches(
    row: SqlRow,
    identity: PreparedRouteStartupCleanupIdentity | RouteCredential,
  ): boolean {
    return text(row, "route_id") === identity.routeId &&
      text(row, "org_id") === identity.orgId && text(row, "agent_id") === identity.agentId &&
      text(row, "session_id") === identity.sessionId && text(row, "scope_id") === identity.scopeId &&
      number(row, "scope_epoch") === identity.scopeEpoch && text(row, "batch_id") === identity.batchId &&
      number(row, "batch_member_ordinal") === identity.batchMemberOrdinal &&
      number(row, "deployment_epoch") === identity.deploymentEpoch && number(row, "generation") === identity.generation &&
      text(row, "sandbox_instance_id") === identity.sandboxInstanceId &&
      text(row, "config_revision") === identity.configRevision;
  }

  #preparedStartupIdentityMatches(
    row: SqlRow,
    batch: PreparedRouteBatch,
    route: RouteCredential,
  ): boolean {
    return route.scopeId === batch.scopeId && route.scopeEpoch === batch.scopeEpoch && route.batchId === batch.batchId &&
      text(row, "route_id") === route.routeId && text(row, "org_id") === route.orgId &&
      text(row, "agent_id") === route.agentId && text(row, "session_id") === route.sessionId &&
      text(row, "scope_id") === route.scopeId && number(row, "scope_epoch") === route.scopeEpoch &&
      text(row, "batch_id") === route.batchId &&
      number(row, "batch_member_ordinal") === route.batchMemberOrdinal &&
      number(row, "deployment_epoch") === route.deploymentEpoch &&
      number(row, "generation") === route.generation && text(row, "sandbox_instance_id") === route.sandboxInstanceId &&
      text(row, "config_revision") === route.configRevision && text(row, "container_name") === route.containerName &&
      text(row, "bootstrap_ref") === route.bootstrapRef &&
      nullableText(row, "expected_workspace_manifest_id") === route.expectedWorkspaceManifestId &&
      number(row, "expected_workspace_revision") === route.expectedWorkspaceRevision &&
      text(row, "base_image_digest") === route.baseImageDigest &&
      text(row, "label_set_digest") === route.labelSetDigest &&
      text(row, "skills_mount_source") === route.skillsMountSource &&
      text(row, "workspace_mount_source") === route.workspaceMountSource &&
      text(row, "transport") === route.transport && text(row, "host_ip") === route.hostIp &&
      number(row, "host_port") === route.hostPort && number(row, "guest_port") === route.guestPort;
  }

  #preparedRouteAllocationReceipt(row: SqlRow): PreparedRouteAllocationReceipt {
    const hostIp = text(row, "host_ip");
    if (hostIp !== "127.0.0.1" || number(row, "guest_port") !== 9090) {
      throw new Error("corrupt startup receipt: published-port intent is invalid");
    }
    const containerId = text(row, "container_id");
    if (!/^[a-f0-9]{64}$/.test(containerId)) throw new Error("corrupt startup receipt: container id is invalid");
    const bindMounts = intendedBindMounts({
      bootstrapRef: text(row, "bootstrap_ref"),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
    });
    if (canonicalMountSetDigest(bindMounts) !== text(row, "mount_set_digest")) {
      throw new Error("corrupt startup receipt: mount-set binding is invalid");
    }
    const allocationBindingDigest = this.#observedContainerBindingDigest(row, containerId, false);
    if (
      number(row, "allocation_running") !== 0 || number(row, "allocation_paused") !== 0 ||
      text(row, "allocation_binding_digest") !== allocationBindingDigest
    ) {
      throw new Error("corrupt startup receipt: stopped allocation proof is invalid");
    }
    return Object.freeze({
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      batchId: text(row, "batch_id"),
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      configRevision: text(row, "config_revision"),
      deploymentEpoch: number(row, "deployment_epoch"),
      containerName: text(row, "container_name"),
      bootstrapRef: text(row, "bootstrap_ref"),
      expectedWorkspaceManifestId: nullableText(row, "expected_workspace_manifest_id"),
      expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
      containerId,
      baseImageDigest: text(row, "base_image_digest"),
      labelSetDigest: text(row, "label_set_digest"),
      labelSet: this.#platformLabels(row),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
      bindMounts,
      mountSetDigest: text(row, "mount_set_digest"),
      transport: text(row, "transport"),
      hostIp,
      hostPort: number(row, "host_port"),
      guestPort: number(row, "guest_port"),
      publishedPorts: Object.freeze([Object.freeze({
        hostIp,
        hostPort: number(row, "host_port"),
        guestPort: 9090 as const,
        protocol: "tcp" as const,
      })]),
      allocatedAtMs: number(row, "allocated_at_ms"),
      healthTtlMs: number(row, "health_ttl_ms"),
      healthDeadlineAtMs: number(row, "health_deadline_at_ms"),
      allocationObservedRunning: false,
      allocationObservedPaused: false,
      allocationBindingDigest,
    });
  }

  #preparedRouteHealthyReceipt(row: SqlRow): PreparedRouteHealthyReceipt {
    if (nullableNumber(row, "healthy_at_ms") === null || number(row, "health_authenticated") !== 1) {
      throw new Error("corrupt HEALTHY startup receipt state");
    }
    let parsed: PreparedRouteHealthObservation;
    try {
      parsed = JSON.parse(text(row, "health_observation_json")) as PreparedRouteHealthObservation;
    } catch {
      throw new Error("corrupt HEALTHY startup observation JSON");
    }
    const health = preparedRouteHealthObservation(parsed);
    if (
      health.encoded !== text(row, "health_observation_json") ||
      health.digest !== text(row, "health_observation_digest")
    ) {
      throw new Error("corrupt HEALTHY startup observation binding");
    }
    const healthBindingDigest = this.#observedContainerBindingDigest(row, text(row, "container_id"), true);
    if (
      number(row, "health_running") !== 1 || number(row, "health_paused") !== 0 ||
      text(row, "health_binding_digest") !== healthBindingDigest
    ) {
      throw new Error("corrupt HEALTHY startup physical binding");
    }
    return Object.freeze({
      ...this.#preparedRouteAllocationReceipt(row),
      authenticated: true,
      observation: health.observation,
      observationDigest: health.digest,
      observedAtMs: number(row, "healthy_at_ms"),
      healthObservedRunning: true,
      healthObservedPaused: false,
      healthBindingDigest,
    });
  }

  #preparedHealthyRouteReceiptMatches(
    candidate: PreparedRouteHealthyReceipt,
    expected: PreparedRouteHealthyReceipt,
  ): boolean {
    try {
      return JSON.stringify(candidate) === JSON.stringify(expected);
    } catch {
      return false;
    }
  }

  #preparedRouteStartupCleanupIdentity(
    input: PreparedRouteStartupCleanupIdentity,
  ): PreparedRouteStartupCleanupIdentity {
    const key = keyParams(input);
    return Object.freeze({
      ...key,
      scopeId: required(input.scopeId, "scopeId"),
      scopeEpoch: boundedNonnegativeInteger(input.scopeEpoch, "scopeEpoch", Number.MAX_SAFE_INTEGER),
      batchId: required(input.batchId, "batchId"),
      batchMemberOrdinal: boundedNonnegativeInteger(
        input.batchMemberOrdinal,
        "batchMemberOrdinal",
        Number.MAX_SAFE_INTEGER,
      ),
      deploymentEpoch: boundedPositiveInteger(input.deploymentEpoch, "deploymentEpoch", Number.MAX_SAFE_INTEGER),
      routeId: required(input.routeId, "routeId"),
      generation: boundedPositiveInteger(input.generation, "generation", Number.MAX_SAFE_INTEGER),
      sandboxInstanceId: required(input.sandboxInstanceId, "sandboxInstanceId"),
      configRevision: required(input.configRevision, "configRevision"),
    });
  }

  #platformLabels(row: SqlRow): Readonly<Record<string, string>> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text(row, "label_set_json"));
    } catch {
      throw new Error("corrupt startup label set JSON");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("corrupt startup label set");
    }
    const entries = Object.entries(parsed as Record<string, unknown>);
    if (entries.some(([, value]) => typeof value !== "string")) {
      throw new Error("corrupt startup label set value");
    }
    entries.sort(([a], [b]) => a.localeCompare(b));
    const canonical = JSON.stringify(Object.fromEntries(entries));
    const digest = crypto.createHash("sha256").update(canonical).digest("hex");
    if (canonical !== text(row, "label_set_json") || digest !== text(row, "label_set_digest")) {
      throw new Error("corrupt startup label set binding");
    }
    return Object.freeze(Object.fromEntries(entries) as Record<string, string>);
  }

  #assertPreparedRoutePhysicalAttestation(row: SqlRow, input: PreparedRoutePhysicalAttestation): void {
    const containerName = dockerContainerName(input.containerName);
    const containerId = required(input.containerId, "containerId", 64);
    if (!/^[a-f0-9]{64}$/.test(containerId)) {
      throw new AuthorityError("INVALID_ARGUMENT", "containerId must be an immutable lowercase Docker id");
    }
    const baseImageDigest = sha256Digest(input.baseImageDigest, "baseImageDigest");
    if (
      text(row, "container_name") !== containerName || text(row, "base_image_digest") !== baseImageDigest ||
      (nullableText(row, "container_id") !== null && nullableText(row, "container_id") !== containerId)
    ) {
      throw new AuthorityError(
        "PREPARED_STARTUP_CONFLICT",
        "physical attestation does not match intended name, image, or immutable container id",
      );
    }
    assertExactPlatformLabels(input.platformLabels, text(row, "label_set_json"));
    const mounts = intendedBindMounts({
      bootstrapRef: text(row, "bootstrap_ref"),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
    });
    if (canonicalMountSetDigest(mounts) !== text(row, "mount_set_digest")) {
      throw new Error("corrupt startup mount-set binding");
    }
    assertExactBindMountSet(input.bindMounts, mounts);
    const hostIp = text(row, "host_ip");
    if (hostIp !== "127.0.0.1" || number(row, "guest_port") !== 9090) {
      throw new Error("corrupt startup published-port intent");
    }
    assertExactPublishedPortSet(input.publishedPorts, {
      hostIp,
      hostPort: number(row, "host_port"),
      guestPort: 9090,
      protocol: "tcp",
    });
  }

  #startupBindingDigest(row: SqlRow): string {
    const hostIp = text(row, "host_ip");
    if (hostIp !== "127.0.0.1" || number(row, "guest_port") !== 9090) {
      throw new Error("corrupt startup binding: management port intent is invalid");
    }
    return startupBindingDigest({
      containerName: text(row, "container_name"),
      baseImageDigest: text(row, "base_image_digest"),
      labelSet: this.#platformLabels(row),
      bindMounts: intendedBindMounts({
        bootstrapRef: text(row, "bootstrap_ref"),
        skillsMountSource: text(row, "skills_mount_source"),
        workspaceMountSource: text(row, "workspace_mount_source"),
      }),
      publishedPorts: Object.freeze([Object.freeze({
        hostIp,
        hostPort: number(row, "host_port"),
        guestPort: 9090 as const,
        protocol: "tcp" as const,
      })]),
    });
  }

  #observedContainerBindingDigest(
    row: SqlRow,
    containerId: string,
    observedRunning: boolean,
  ): string {
    const hostIp = text(row, "host_ip");
    if (hostIp !== "127.0.0.1" || number(row, "guest_port") !== 9090) {
      throw new Error("corrupt startup binding: management port intent is invalid");
    }
    return observedContainerBindingDigest({
      containerName: text(row, "container_name"),
      containerId,
      baseImageDigest: text(row, "base_image_digest"),
      labelSet: this.#platformLabels(row),
      bindMounts: intendedBindMounts({
        bootstrapRef: text(row, "bootstrap_ref"),
        skillsMountSource: text(row, "skills_mount_source"),
        workspaceMountSource: text(row, "workspace_mount_source"),
      }),
      publishedPorts: Object.freeze([Object.freeze({
        hostIp,
        hostPort: number(row, "host_port"),
        guestPort: 9090 as const,
        protocol: "tcp" as const,
      })]),
      observedRunning,
      observedPaused: false,
    });
  }

  #enterPreparedStartupCleanupRequired(
    scopeId: string,
    cause: PreparedRouteStartupCleanupCause,
    now: number,
  ): void {
    const scope = this.getScope(scopeId);
    if (scope.state !== "PREPARING" || scope.currentBatchId === null) {
      throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "scope is not current PREPARING authority");
    }
    const batch = this.#db.prepare("SELECT state FROM route_batches WHERE batch_id = ? AND scope_id = ?")
      .get(scope.currentBatchId, scopeId) as SqlRow | undefined;
    if (!batch) throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared batch is missing");
    const batchState = text(batch, "state");
    if (batchState === "PREPARED") {
      this.#db
        .prepare(`UPDATE prepared_route_startups
                  SET state = 'CLEANUP_REQUIRED', cleanup_reason = ?, updated_at_ms = ?
                  WHERE batch_id = ? AND state IN ('INTENDED', 'ALLOCATED', 'HEALTHY')`)
        .run(cause, now, scope.currentBatchId);
      const expectedMembers = this.#db
        .prepare("SELECT COUNT(*) AS count FROM route_generations WHERE batch_id = ? AND state = 'PREPARED'")
        .get(scope.currentBatchId) as SqlRow;
      const startupCount = this.#db
        .prepare("SELECT COUNT(*) AS count FROM prepared_route_startups WHERE batch_id = ? AND state = 'CLEANUP_REQUIRED'")
        .get(scope.currentBatchId) as SqlRow;
      if (number(startupCount, "count") !== number(expectedMembers, "count") || number(startupCount, "count") === 0) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "cleanup claim did not transition the complete prepared batch");
      }
      const cleaned = this.#db.prepare("UPDATE route_batches SET state = 'CLEANING' WHERE batch_id = ? AND state = 'PREPARED'")
        .run(scope.currentBatchId);
      if (cleaned.changes !== 1) {
        throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared batch changed before cleanup claim");
      }
    } else if (batchState !== "CLEANING") {
      throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", `batch state ${batchState} cannot require startup cleanup`);
    }
  }

  #preparedCleanupDigestRoute(row: SqlRow, ordinal: number): object {
    return {
      ordinal,
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      routeId: text(row, "route_id"),
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      configRevision: text(row, "config_revision"),
      deploymentEpoch: number(row, "deployment_epoch"),
      bootstrapRef: text(row, "bootstrap_ref"),
      expectedWorkspaceManifestId: nullableText(row, "expected_workspace_manifest_id"),
      expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
      containerName: text(row, "container_name"),
      startupContainerId: nullableText(row, "container_id"),
      startupAllocationBindingDigest: nullableText(row, "allocation_binding_digest"),
      startupHealthBindingDigest: nullableText(row, "health_binding_digest"),
      baseImageDigest: text(row, "base_image_digest"),
      labelSetDigest: text(row, "label_set_digest"),
      labelSet: this.#platformLabels(row),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
      mountSetDigest: text(row, "mount_set_digest"),
      transport: text(row, "transport"),
      hostIp: text(row, "host_ip"),
      hostPort: number(row, "host_port"),
      guestPort: number(row, "guest_port"),
    };
  }

  #requirePreparedRouteStartupCleanup(cleanup: PreparedRouteStartupCleanupSnapshot): SqlRow {
    const recoveryOperationId = required(cleanup.recoveryOperationId, "recoveryOperationId", 256);
    const servicePrincipalId = required(cleanup.servicePrincipalId, "servicePrincipalId", 256);
    const traceId = required(cleanup.traceId, "traceId", 4_096);
    const row = this.#db
      .prepare("SELECT * FROM prepared_route_startup_cleanup_operations WHERE recovery_operation_id = ?")
      .get(recoveryOperationId) as SqlRow | undefined;
    if (!row) {
      throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "prepared cleanup operation is unknown");
    }
    if (
      text(row, "service_principal_id") !== servicePrincipalId || text(row, "trace_id") !== traceId ||
      text(row, "cause") !== cleanup.cause || text(row, "reason") !== cleanup.reason ||
      text(row, "scope_id") !== cleanup.scopeId ||
      number(row, "scope_epoch") !== cleanup.scopeEpoch || text(row, "batch_id") !== cleanup.batchId ||
      text(row, "immutable_input_digest") !== cleanup.immutableInputDigest
    ) {
      throw new AuthorityError(
        "RECOVERY_OPERATION_CONFLICT",
        "prepared cleanup handle does not match exact operation attribution and immutable input",
      );
    }
    return row;
  }

  #requirePreparedStartupCleanupRoute(operation: SqlRow, routeId: string): SqlRow {
    const route = this.#db
      .prepare(`SELECT * FROM prepared_route_startup_cleanup_routes
                WHERE recovery_operation_id = ? AND route_id = ?`)
      .get(text(operation, "recovery_operation_id"), routeId) as SqlRow | undefined;
    if (!route) {
      throw new AuthorityError("STARTUP_ROUTE_NOT_CURRENT", "route is not a child of this prepared cleanup operation");
    }
    return route;
  }

  #preparedRouteStartupCleanupSnapshot(
    operation: SqlRow,
    routeRows: readonly SqlRow[],
  ): PreparedRouteStartupCleanupSnapshot {
    return Object.freeze({
      recoveryOperationId: text(operation, "recovery_operation_id"),
      servicePrincipalId: text(operation, "service_principal_id"),
      traceId: text(operation, "trace_id"),
      cause: text(operation, "cause") as PreparedRouteStartupCleanupCause,
      reason: text(operation, "reason"),
      scopeId: text(operation, "scope_id"),
      scopeEpoch: number(operation, "scope_epoch"),
      batchId: text(operation, "batch_id"),
      immutableInputDigest: text(operation, "immutable_input_digest"),
      state: text(operation, "state") as PreparedRouteStartupCleanupOperationState,
      createdAtMs: number(operation, "created_at_ms"),
      updatedAtMs: number(operation, "updated_at_ms"),
      completedAtMs: nullableNumber(operation, "completed_at_ms"),
      terminalScopeEpoch: nullableNumber(operation, "terminal_scope_epoch"),
      terminalResultDigest: nullableText(operation, "terminal_result_digest"),
      routes: Object.freeze(routeRows.map((route) => this.#preparedRouteStartupCleanupRouteSnapshot(route))),
    });
  }

  #preparedRouteStartupCleanupRouteSnapshot(row: SqlRow): PreparedRouteStartupCleanupRouteSnapshot {
    const hostIp = text(row, "host_ip");
    if (hostIp !== "127.0.0.1" || number(row, "guest_port") !== 9090) {
      throw new Error("corrupt startup cleanup published-port intent");
    }
    const bindMounts = intendedBindMounts({
      bootstrapRef: text(row, "bootstrap_ref"),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
    });
    if (canonicalMountSetDigest(bindMounts) !== text(row, "mount_set_digest")) {
      throw new Error("corrupt startup cleanup mount-set binding");
    }
    const containerId = nullableText(row, "container_id");
    const observedRunningValue = nullableNumber(row, "observed_running");
    const observedPausedValue = nullableNumber(row, "observed_paused");
    const observedContainerBindingDigest = nullableText(row, "observed_container_binding_digest");
    if (containerId === null) {
      if (
        observedRunningValue !== null || observedPausedValue !== null ||
        observedContainerBindingDigest !== null
      ) {
        throw new Error("corrupt startup cleanup absence observation");
      }
    } else {
      if (
        (observedRunningValue !== 0 && observedRunningValue !== 1) || observedPausedValue !== 0 ||
        observedContainerBindingDigest !== this.#observedContainerBindingDigest(
          row,
          containerId,
          observedRunningValue === 1,
        )
      ) {
        throw new Error("corrupt startup cleanup physical observation binding");
      }
    }
    return Object.freeze({
      recoveryOperationId: text(row, "recovery_operation_id"),
      ordinal: number(row, "ordinal"),
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      batchId: text(row, "batch_id"),
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      deploymentEpoch: number(row, "deployment_epoch"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      configRevision: text(row, "config_revision"),
      state: text(row, "state") as PreparedRouteStartupCleanupState,
      bootstrapRef: text(row, "bootstrap_ref"),
      expectedWorkspaceManifestId: nullableText(row, "expected_workspace_manifest_id"),
      expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
      containerName: text(row, "container_name"),
      containerId,
      observedRunning: observedRunningValue === null ? null : observedRunningValue === 1,
      observedPaused: observedPausedValue === null ? null : false,
      observedContainerBindingDigest,
      baseImageDigest: text(row, "base_image_digest"),
      labelSetDigest: text(row, "label_set_digest"),
      labelSet: this.#platformLabels(row),
      skillsMountSource: text(row, "skills_mount_source"),
      workspaceMountSource: text(row, "workspace_mount_source"),
      bindMounts,
      mountSetDigest: text(row, "mount_set_digest"),
      transport: text(row, "transport"),
      hostIp,
      hostPort: number(row, "host_port"),
      guestPort: number(row, "guest_port"),
      publishedPorts: Object.freeze([Object.freeze({
        hostIp,
        hostPort: number(row, "host_port"),
        guestPort: 9090 as const,
        protocol: "tcp" as const,
      })]),
      createdAtMs: number(row, "created_at_ms"),
      updatedAtMs: number(row, "updated_at_ms"),
      computeRemovedAtMs: nullableNumber(row, "compute_removed_at_ms"),
      residueRemovedAtMs: nullableNumber(row, "residue_removed_at_ms"),
      completedAtMs: nullableNumber(row, "completed_at_ms"),
    });
  }

  activatePreparedRouteBatch(
    batch: PreparedRouteBatch,
    healthyRoutes: readonly PreparedRouteHealthyReceipt[],
  ): readonly RouteCredential[] {
    if (!Array.isArray(healthyRoutes)) {
      throw new AuthorityError("INVALID_ARGUMENT", "healthyRoutes must be the complete ordered batch receipt set");
    }
    const outcome = this.#write((): readonly RouteCredential[] | null => {
      const now = this.#now();
      const row = this.#db.prepare("SELECT * FROM route_batches WHERE batch_id = ?").get(batch.batchId) as SqlRow | undefined;
      if (!row || !sameSecret(row.batch_secret_hash, "batch", batch.batchSecret)) {
        throw new AuthorityError("INVALID_LEASE", "invalid route batch credential");
      }
      const scope = this.getScope(batch.scopeId);
      if (
        scope.epoch !== batch.scopeEpoch ||
        scope.state !== "PREPARING" ||
        scope.currentBatchId !== batch.batchId ||
        text(row, "state") !== "PREPARED"
      ) {
        throw new AuthorityError("BATCH_NOT_CURRENT", "route batch is not the current prepared batch");
      }
      if (number(row, "prepare_expires_at_ms") <= now) {
        this.#expireScope(batch.scopeId, now);
        return null;
      }
      const routeTtlMs = number(row, "route_ttl_ms");
      const expiresAtMs = now + routeTtlMs;
      const routeRows = this.#db
        .prepare(`SELECT * FROM route_generations
                  WHERE batch_id = ?
                  ORDER BY batch_member_ordinal`)
        .all(batch.batchId) as SqlRow[];
      if (routeRows.length === 0) throw new AuthorityError("BATCH_NOT_CURRENT", "route batch has no prepared routes");
      if (routeRows.some((route) => text(route, "state") !== "PREPARED")) {
        throw new AuthorityError("BATCH_NOT_CURRENT", "complete batch no longer consists entirely of PREPARED routes");
      }
      if (healthyRoutes.length !== routeRows.length) {
        throw new AuthorityError(
          "PREPARED_STARTUP_STATE",
          "activation requires one ordered HEALTHY receipt for every prepared batch member",
        );
      }
      for (const [batchMemberOrdinal, route] of routeRows.entries()) {
        if (number(route, "deployment_epoch") !== this.#deploymentEpoch()) {
          throw new AuthorityError("BATCH_NOT_CURRENT", "route batch belongs to a previous deployment epoch");
        }
        const product = this.#requireActiveProductSession({
          orgId: text(route, "org_id"),
          agentId: text(route, "agent_id"),
          sessionId: text(route, "session_id"),
        });
        if (this.#configurationRevision(product) !== text(route, "config_revision")) {
          throw new AuthorityError(
            "ROUTE_CONFIG_STALE",
            "published Agent configuration changed after route preparation",
          );
        }
        const startup = this.#db
          .prepare(`SELECT startup.*, attestation.manifest_id, attestation.workspace_revision,
                           execution.workspace_manifest_id, workspace.revision
                    FROM prepared_route_startups startup
                    JOIN prepared_workspace_restores attestation ON attestation.route_id = startup.route_id
                    JOIN platform_session_execution execution
                      ON execution.org_id = attestation.org_id
                     AND execution.agent_id = attestation.agent_id
                     AND execution.session_id = attestation.session_id
                    JOIN workspace_session_state workspace
                      ON workspace.org_id = attestation.org_id
                     AND workspace.agent_id = attestation.agent_id
                     AND workspace.session_id = attestation.session_id
                    WHERE startup.route_id = ?`)
          .get(text(route, "route_id")) as SqlRow | undefined;
        const expectedInstalledWorkspaceRevision = startup === undefined
          ? null
          : number(startup, "expected_workspace_revision") +
            (nullableText(startup, "expected_workspace_manifest_id") === null ? 0 : 1);
        const healthyRoute = healthyRoutes[batchMemberOrdinal];
        if (
          !startup || text(startup, "state") !== "HEALTHY" ||
          number(route, "batch_member_ordinal") !== batchMemberOrdinal ||
          !healthyRoute ||
          !this.#preparedHealthyRouteReceiptMatches(healthyRoute, this.#preparedRouteHealthyReceipt(startup)) ||
          nullableText(startup, "manifest_id") !== nullableText(startup, "workspace_manifest_id") ||
          number(startup, "workspace_revision") !== number(startup, "revision") ||
          nullableText(startup, "manifest_id") !== nullableText(startup, "expected_workspace_manifest_id") ||
          number(startup, "workspace_revision") !== expectedInstalledWorkspaceRevision ||
          text(startup, "org_id") !== text(route, "org_id") ||
          text(startup, "agent_id") !== text(route, "agent_id") ||
          text(startup, "session_id") !== text(route, "session_id") ||
          number(startup, "generation") !== number(route, "generation") ||
          text(startup, "sandbox_instance_id") !== text(route, "sandbox_instance_id") ||
          text(startup, "config_revision") !== text(route, "config_revision") ||
          number(startup, "deployment_epoch") !== number(route, "deployment_epoch")
        ) {
          throw new AuthorityError(
            "PREPARED_STARTUP_STATE",
            "activation requires exact HEALTHY startup and unchanged intended Workspace head",
          );
        }
      }
      const activatedRoutes = this.#db
        .prepare("UPDATE route_generations SET state = 'ACTIVE', expires_at_ms = ?, activated_at_ms = ? WHERE batch_id = ? AND state = 'PREPARED'")
        .run(expiresAtMs, now, batch.batchId);
      if (activatedRoutes.changes !== routeRows.length) {
        throw new AuthorityError("BATCH_NOT_CURRENT", "complete batch did not retain every PREPARED generation");
      }
      const startupActivation = this.#db
        .prepare(`UPDATE prepared_route_startups SET state = 'ACTIVE', updated_at_ms = ?
                  WHERE batch_id = ? AND state = 'HEALTHY'`)
        .run(now, batch.batchId);
      if (startupActivation.changes !== routeRows.length) {
        throw new AuthorityError("PREPARED_STARTUP_STATE", "complete batch did not retain every HEALTHY startup receipt");
      }
      for (const route of routeRows) {
        const activation = this.#db
          .prepare(`UPDATE platform_session_execution
                    SET prepared_route_id = NULL, prepared_route_expires_at_ms = NULL,
                        current_route_id = ?, current_generation = ?, current_route_expires_at_ms = ?,
                        updated_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND prepared_route_id = ? AND current_route_id IS NULL
                      AND current_generation IS NULL AND running_mutation_id IS NULL`)
          .run(
            text(route, "route_id"),
            number(route, "generation"),
            expiresAtMs,
            now,
            text(route, "org_id"),
            text(route, "agent_id"),
            text(route, "session_id"),
            text(route, "route_id"),
          );
        if (activation.changes !== 1) {
          throw new AuthorityError(
            "BATCH_NOT_CURRENT",
            `Session ${text(route, "org_id")}/${text(route, "agent_id")}/${text(route, "session_id")} ` +
              "did not accept the prepared route",
          );
        }
      }
      const activatedBatch = this.#db
        .prepare("UPDATE route_batches SET state = 'ACTIVE', activated_at_ms = ? WHERE batch_id = ? AND state = 'PREPARED'")
        .run(now, batch.batchId);
      if (activatedBatch.changes !== 1) {
        throw new AuthorityError("BATCH_NOT_CURRENT", "prepared batch changed before activation");
      }
      const activatedScope = this.#db
        .prepare(`UPDATE route_scopes SET state = 'ACTIVE', updated_at_ms = ?
                  WHERE scope_id = ? AND state = 'PREPARING' AND current_batch_id = ?`)
        .run(now, batch.scopeId, batch.batchId);
      if (activatedScope.changes !== 1) {
        throw new AuthorityError("BATCH_NOT_CURRENT", "prepared scope changed before activation");
      }
      return this.#loadActiveRoutes(batch.scopeId, now);
    });
    if (outcome === null) {
      throw new AuthorityError("BATCH_EXPIRED", "route batch expiry cleanup committed before activation refusal");
    }
    return outcome;
  }

  retireScope(scopeIdValue: string, expectedScopeEpoch: number): number {
    const scopeId = required(scopeIdValue, "scopeId");
    const expected = epoch(expectedScopeEpoch);
    return this.#write(() => {
      const scope = this.getScope(scopeId);
      if (scope.epoch !== expected) {
        throw new AuthorityError("SCOPE_EPOCH_MISMATCH", `scope ${scopeId} is at epoch ${scope.epoch}, expected ${expected}`);
      }
      if (scope.state === "IDLE" && scope.currentBatchId === null) return scope.epoch;
      if (scope.state === "ACTIVE" || scope.state === "DRAINING") {
        throw new AuthorityError(
          "ROUTE_RETIREMENT_STATE",
          "ACTIVE or DRAINING scope retirement requires completed capture-before-remove cleanup",
        );
      }
      if (scope.state === "PREPARING") {
        throw new AuthorityError(
          "PREPARED_STARTUP_CLEANUP_REQUIRED",
          "PREPARING scope must complete attributed startup cleanup before it can become IDLE",
        );
      }
      throw new AuthorityError("ROUTE_RETIREMENT_STATE", `scope state ${scope.state} cannot retire directly`);
    });
  }

  loadActiveRoutes(scopeIdValue: string): readonly RouteCredential[] {
    const scopeId = required(scopeIdValue, "scopeId");
    return this.#write(() => {
      const now = this.#now();
      this.#reconcileExpiredAuthority(now);
      return this.#loadActiveRoutes(scopeId, now);
    });
  }

  #loadActiveRoutes(scopeId: string, now: number): readonly RouteCredential[] {
    const rows = this.#db
      .prepare(`SELECT * FROM route_generations
                WHERE scope_id = ? AND state = 'ACTIVE' AND expires_at_ms > ?
                  AND deployment_epoch = (SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1)
                ORDER BY batch_member_ordinal`)
      .all(scopeId, now) as SqlRow[];
    return rows.map((row) => this.#route(row));
  }

  #route(row: SqlRow): RouteCredential {
    const startup = this.#db.prepare("SELECT * FROM prepared_route_startups WHERE route_id = ?")
      .get(text(row, "route_id")) as SqlRow | undefined;
    if (!startup) throw new Error("corrupt route: durable startup receipt is missing");
    const hostIp = text(startup, "host_ip");
    if (hostIp !== "127.0.0.1" || number(startup, "guest_port") !== 9090) {
      throw new Error("corrupt route: Docker transport intent is invalid");
    }
    const labelSet = this.#platformLabels(startup);
    const configRevision = text(row, "config_revision");
    const configVersion = Number(labelSet["com.agent-platform.config-version"]);
    const configDigest = labelSet["com.agent-platform.config-digest"];
    const resolvedBundleDigest = labelSet["com.agent-platform.resolved-bundle-digest"];
    if (!Number.isSafeInteger(configVersion) || configVersion <= 0) {
      throw new Error("corrupt route: config version label is invalid");
    }
    if (!configDigest || !/^[a-f0-9]{64}$/.test(configDigest)) {
      throw new Error("corrupt route: config digest label is invalid");
    }
    if (!resolvedBundleDigest || !/^[a-f0-9]{64}$/.test(resolvedBundleDigest)) {
      throw new Error("corrupt route: resolved bundle digest label is invalid");
    }
    const rigSlotId = text(row, "rig_slot_id");
    const intendedLabels = intendedPlatformLabels({
      fleetOwner: text(row, "scope_id"),
      rigSlotId,
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      configRevision,
      configVersion,
      configDigest,
      resolvedBundleDigest,
      baseImageDigest: text(startup, "base_image_digest"),
    });
    if (JSON.stringify(labelSet) !== intendedLabels.encoded) {
      throw new Error("corrupt route: platform labels do not match route identity");
    }
    return {
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      rigSlotId,
      batchMemberOrdinal: number(row, "batch_member_ordinal"),
      configRevision,
      configVersion,
      configDigest,
      resolvedBundleDigest,
      sandboxInstanceId: text(row, "sandbox_instance_id"),
      transport: text(row, "transport"),
      scopeId: text(row, "scope_id"),
      scopeEpoch: number(row, "scope_epoch"),
      batchId: text(row, "batch_id"),
      deploymentEpoch: number(row, "deployment_epoch"),
      routeId: text(row, "route_id"),
      generation: number(row, "generation"),
      containerName: text(startup, "container_name"),
      bootstrapRef: text(startup, "bootstrap_ref"),
      expectedWorkspaceManifestId: nullableText(startup, "expected_workspace_manifest_id"),
      expectedWorkspaceRevision: number(startup, "expected_workspace_revision"),
      baseImageDigest: text(startup, "base_image_digest"),
      labelSetDigest: text(startup, "label_set_digest"),
      labelSet,
      skillsMountSource: text(startup, "skills_mount_source"),
      workspaceMountSource: text(startup, "workspace_mount_source"),
      hostIp,
      hostPort: number(startup, "host_port"),
      guestPort: 9090,
      activationToken: text(row, "activation_token"),
      routeSecret: text(row, "route_secret"),
      expiresAtMs: row.expires_at_ms === null ? null : number(row, "expires_at_ms"),
    } as unknown as RouteCredential;
  }

  renewRoute(route: RouteCredential, leaseTtlMs: number): RouteCredential {
    const leaseTtl = ttl(leaseTtlMs, "leaseTtlMs");
    return this.#write(() => {
      const now = this.#now();
      const row = this.#requireRoute(route, now);
      const expiresAtMs = now + leaseTtl;
      this.#db.prepare("UPDATE route_generations SET expires_at_ms = ? WHERE route_id = ?").run(expiresAtMs, route.routeId);
      const marked = this.#db
        .prepare(`UPDATE platform_session_execution
                  SET current_route_expires_at_ms = ?, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND current_route_id = ? AND current_generation = ?`)
        .run(
          expiresAtMs,
          now,
          route.orgId,
          route.agentId,
          route.sessionId,
          route.routeId,
          route.generation,
        );
      if (marked.changes !== 1) {
        throw new AuthorityError("ROUTE_NOT_CURRENT", "Session route marker changed before renewal");
      }
      return { ...this.#route(row), expiresAtMs } as RouteCredential;
    });
  }

  /** Transactional route assertion for provider/tool admission and diagnostics. */
  assertCurrentRoute(route: RouteCredential): void {
    this.#write(() => {
      this.#requireRoute(route, this.#now());
    });
  }

  verifyActivationToken(
    route: Pick<RouteCredential, keyof SessionKey | "routeId" | "generation" | "deploymentEpoch">,
    candidate: string,
  ): boolean {
    required(candidate, "candidate activation token", 4_096);
    const key = keyParams(route);
    return this.#read(() => {
      const row = this.#db
        .prepare(`SELECT r.activation_token_hash, r.expires_at_ms, r.state, r.deployment_epoch,
                         s.current_route_id, s.current_generation, ${SQLITE_NOW_MS} AS now_ms
                  FROM route_generations r JOIN platform_session_execution s USING(org_id, agent_id, session_id)
                  WHERE r.org_id = ? AND r.agent_id = ? AND r.session_id = ?
                    AND r.route_id = ? AND r.generation = ?`)
        .get(key.orgId, key.agentId, key.sessionId, route.routeId, route.generation) as SqlRow | undefined;
      return Boolean(
        row &&
          text(row, "state") === "ACTIVE" &&
          number(row, "deployment_epoch") === route.deploymentEpoch &&
          route.deploymentEpoch === this.#deploymentEpoch() &&
          nullableText(row, "current_route_id") === route.routeId &&
          number(row, "current_generation") === route.generation &&
          number(row, "expires_at_ms") > number(row, "now_ms") &&
          sameSecret(row.activation_token_hash, "activation", candidate),
      );
    });
  }

  #requireRoute(route: RouteCredential, now: number): SqlRow {
    const key = keyParams(route);
    this.#requireActiveProductSession(key);
    const row = this.#db
      .prepare(`SELECT r.*, s.current_route_id, s.current_generation FROM route_generations r
                JOIN platform_session_execution s USING(org_id, agent_id, session_id)
                WHERE r.org_id = ? AND r.agent_id = ? AND r.session_id = ?
                  AND r.route_id = ? AND r.generation = ?`)
      .get(key.orgId, key.agentId, key.sessionId, route.routeId, route.generation) as SqlRow | undefined;
    if (!row || !sameSecret(row.route_secret_hash, "route", route.routeSecret)) {
      throw new AuthorityError("INVALID_LEASE", "invalid route lease");
    }
    const startup = this.#db.prepare("SELECT * FROM prepared_route_startups WHERE route_id = ?")
      .get(route.routeId) as SqlRow | undefined;
    if (
      !startup || text(startup, "state") !== "ACTIVE" ||
      route.deploymentEpoch !== this.#deploymentEpoch() ||
      number(row, "deployment_epoch") !== route.deploymentEpoch ||
      text(row, "state") !== "ACTIVE" ||
      nullableText(row, "current_route_id") !== route.routeId ||
      row.current_generation !== route.generation || text(row, "transport") !== route.transport ||
      number(row, "batch_member_ordinal") !== route.batchMemberOrdinal ||
      text(startup, "container_name") !== route.containerName || text(startup, "bootstrap_ref") !== route.bootstrapRef ||
      nullableText(startup, "expected_workspace_manifest_id") !== route.expectedWorkspaceManifestId ||
      number(startup, "expected_workspace_revision") !== route.expectedWorkspaceRevision ||
      text(startup, "base_image_digest") !== route.baseImageDigest ||
      text(startup, "label_set_digest") !== route.labelSetDigest ||
      text(startup, "skills_mount_source") !== route.skillsMountSource ||
      text(startup, "workspace_mount_source") !== route.workspaceMountSource ||
      text(startup, "host_ip") !== route.hostIp || number(startup, "host_port") !== route.hostPort ||
      number(startup, "guest_port") !== route.guestPort
    ) {
      throw new AuthorityError("ROUTE_NOT_CURRENT", "route generation is not current");
    }
    if (number(row, "expires_at_ms") <= now) {
      this.#expireScope(text(row, "scope_id"), now);
      throw new AuthorityError("ROUTE_EXPIRED", "route lease expired");
    }
    return row;
  }

  #requireActiveProductSession(keyValue: SessionKey): SqlRow {
    const key = keyParams(keyValue);
    const row = this.#db
      .prepare(
        `SELECT session.org_id AS product_org_id,
                session.agent_id AS product_agent_id,
                session.status AS session_status,
                session.created_config_version,
                agent.status AS agent_status,
                agent.current_config_version,
                config.configuration_digest,
                execution.session_id AS execution_session_id
         FROM platform_sessions session
         JOIN platform_agents agent
           ON agent.org_id = session.org_id AND agent.agent_id = session.agent_id
         LEFT JOIN platform_agent_config_versions config
           ON config.org_id = agent.org_id AND config.agent_id = agent.agent_id
          AND config.config_version = agent.current_config_version
         LEFT JOIN platform_session_execution execution
           ON execution.org_id = session.org_id AND execution.agent_id = session.agent_id
          AND execution.session_id = session.session_id
         WHERE session.org_id = ? AND session.agent_id = ? AND session.session_id = ?`,
      )
      .get(key.orgId, key.agentId, key.sessionId) as SqlRow | undefined;
    if (!row) {
      throw new AuthorityError(
        "SESSION_NOT_REGISTERED",
        "Session is not registered under the requested product Agent",
      );
    }
    if (text(row, "session_status") !== "ACTIVE" || text(row, "agent_status") !== "ACTIVE") {
      throw new AuthorityError("SESSION_INACTIVE", "product Agent and Session must both be ACTIVE");
    }
    if (row.current_config_version === null || row.configuration_digest === null) {
      throw new AuthorityError("CONFIG_NOT_PUBLISHED", "product Agent has no current immutable configuration");
    }
    if (row.execution_session_id === null) {
      throw new Error("corrupt product Session: one-to-one execution state is missing");
    }
    return row;
  }

  #configurationRevision(product: SqlRow): string {
    return `v${number(product, "current_config_version")}:${text(product, "configuration_digest")}`;
  }

  #configurationIdentity(product: SqlRow): {
    readonly configVersion: number;
    readonly configDigest: string;
    readonly configRevision: string;
    readonly resolvedBundleDigest: string;
  } {
    const configVersion = number(product, "current_config_version");
    const configDigest = text(product, "configuration_digest");
    const rows = this.#db
      .prepare(`SELECT asset_kind, asset_ordinal, asset_version_id, asset_digest
                FROM platform_agent_config_asset_refs
                WHERE org_id = ? AND agent_id = ? AND config_version = ?
                ORDER BY asset_kind, asset_ordinal`)
      .all(
        text(product, "product_org_id"),
        text(product, "product_agent_id"),
        configVersion,
      ) as SqlRow[];
    const refs = (kind: "TOOL_MANIFEST" | "SKILL"): readonly (readonly [string, string])[] => {
      const matching = rows.filter((row) => text(row, "asset_kind") === kind);
      for (const [ordinal, row] of matching.entries()) {
        if (number(row, "asset_ordinal") !== ordinal) {
          throw new Error("corrupt product configuration: asset ordinals are not contiguous");
        }
      }
      return matching.map((row) => Object.freeze([
        text(row, "asset_version_id"),
        text(row, "asset_digest"),
      ] as const));
    };
    const resolvedBundleDigest = crypto.createHash("sha256")
      .update("agent-platform/resolved-agent-configuration/v1\0")
      .update(JSON.stringify({
        configDigest,
        configVersion,
        skills: refs("SKILL"),
        toolManifests: refs("TOOL_MANIFEST"),
      }))
      .digest("hex");
    return Object.freeze({
      configVersion,
      configDigest,
      configRevision: `v${configVersion}:${configDigest}`,
      resolvedBundleDigest,
    });
  }

  beginTurn(
    route: RouteCredential,
    input: {
      readonly turnId: string;
      readonly purpose: string;
      readonly ingress: unknown;
      readonly actorAssertionId: string;
      readonly modelProfileId: string;
      readonly modelProfileDigest: string;
      readonly leaseTtlMs: number;
    },
  ): MutationLease {
    return this.#beginMutation(route, {
      ...input,
      kind: "TURN",
      actorId: null,
      traceId: null,
    });
  }

  /** Trusted operator surface; it cannot be reached by copying a TURN assertion. */
  beginAdminMutation(
    route: RouteCredential,
    input: {
      readonly mutationId: string;
      readonly purpose: string;
      readonly actorId: string;
      readonly traceId: string;
      readonly leaseTtlMs: number;
    },
  ): MutationLease {
    return this.#beginMutation(route, {
      turnId: input.mutationId,
      kind: "ADMIN",
      purpose: input.purpose,
      actorId: required(input.actorId, "actorId"),
      actorAssertionId: null,
      traceId: required(input.traceId, "traceId"),
      leaseTtlMs: input.leaseTtlMs,
    });
  }

  beginSessionAdminMutation(
    keyValue: SessionKey,
    input: {
      readonly mutationId: string;
      readonly purpose: "WORKSPACE_UPLOAD" | "WORKSPACE_RESTORE";
      readonly actorAssertionId: string;
      readonly expectedWorkspaceRevision: number;
      readonly expectedManifestId: string | null;
      readonly leaseTtlMs: number;
    },
  ): MutationLease {
    const action = input.purpose === "WORKSPACE_UPLOAD" ? "SESSION_UPLOAD" : "SESSION_RESTORE";
    return this.#beginSessionMutation(keyValue, {
      ...input,
      action,
      servicePrincipalId: null,
      traceId: null,
      preparedBatch: null,
      targetRoute: null,
      retirementLease: null,
    });
  }

  /** Trusted lifecycle-controller surface; it cannot impersonate a Web actor. */
  beginServiceSessionAdminMutation(
    keyValue: SessionKey,
    input: {
      readonly mutationId: string;
      readonly purpose: "WORKSPACE_RESTORE" | "WORKSPACE_EXPIRE";
      readonly servicePrincipalId: string;
      readonly traceId: string;
      readonly expectedWorkspaceRevision: number;
      readonly expectedManifestId: string | null;
      readonly leaseTtlMs: number;
    },
  ): MutationLease {
    return this.#beginSessionMutation(keyValue, {
      ...input,
      actorAssertionId: null,
      action: null,
      servicePrincipalId: required(input.servicePrincipalId, "servicePrincipalId"),
      traceId: required(input.traceId, "traceId"),
      preparedBatch: null,
      targetRoute: null,
      retirementLease: null,
    });
  }

  beginServicePreparedRouteRestore(
    batch: PreparedRouteBatch,
    route: RouteCredential,
    input: {
      readonly mutationId: string;
      readonly servicePrincipalId: string;
      readonly traceId: string;
      readonly leaseTtlMs: number;
    },
  ): MutationLease {
    return this.#beginSessionMutation(route, {
      ...input,
      expectedWorkspaceRevision: route.expectedWorkspaceRevision,
      expectedManifestId: route.expectedWorkspaceManifestId,
      purpose: "WORKSPACE_RESTORE",
      actorAssertionId: null,
      action: null,
      servicePrincipalId: required(input.servicePrincipalId, "servicePrincipalId"),
      traceId: required(input.traceId, "traceId"),
      preparedBatch: batch,
      targetRoute: route,
      retirementLease: null,
    });
  }

  beginServiceEvictionCapture(
    retirementLease: RouteRetirementLease,
    input: { readonly mutationId: string; readonly leaseTtlMs: number },
  ): MutationLease {
    return this.#beginSessionMutation(retirementLease, {
      mutationId: input.mutationId,
      purpose: "WORKSPACE_EVICT_CAPTURE",
      actorAssertionId: null,
      action: null,
      servicePrincipalId: retirementLease.servicePrincipalId,
      traceId: retirementLease.traceId,
      expectedWorkspaceRevision: retirementLease.expectedWorkspaceRevision,
      expectedManifestId: retirementLease.expectedManifestId,
      leaseTtlMs: input.leaseTtlMs,
      preparedBatch: null,
      targetRoute: null,
      retirementLease,
    });
  }

  #beginSessionMutation(
    keyValue: SessionKey,
    input: {
      readonly mutationId: string;
      readonly purpose: SessionAdminPurpose;
      readonly actorAssertionId: string | null;
      readonly action: "SESSION_UPLOAD" | "SESSION_RESTORE" | null;
      readonly servicePrincipalId: string | null;
      readonly traceId: string | null;
      readonly expectedWorkspaceRevision: number;
      readonly expectedManifestId: string | null;
      readonly leaseTtlMs: number;
      readonly preparedBatch: PreparedRouteBatch | null;
      readonly targetRoute: RouteCredential | null;
      readonly retirementLease: RouteRetirementLease | null;
    },
  ): MutationLease {
    const key = keyParams(keyValue);
    const turnId = required(input.mutationId, "mutationId");
    const purpose = input.purpose;
    if (!["WORKSPACE_UPLOAD", "WORKSPACE_RESTORE", "WORKSPACE_EXPIRE", "WORKSPACE_EVICT_CAPTURE"].includes(purpose)) {
      throw new AuthorityError("INVALID_ARGUMENT", "invalid Session Admin purpose");
    }
    const expectedRevision = boundedNonnegativeInteger(
      input.expectedWorkspaceRevision,
      "expectedWorkspaceRevision",
      Number.MAX_SAFE_INTEGER,
    );
    const expectedManifestId = input.expectedManifestId === null
      ? null
      : required(input.expectedManifestId, "expectedManifestId", 128);
    const leaseTtl = ttl(input.leaseTtlMs, "leaseTtlMs");
    // Commit any database-time lifecycle expiry before admission. The admission
    // transaction may then fail without undoing cleanup/expiry authority.
    this.#write(() => this.#reconcileExpiredAuthority(this.#now()));
    return this.#write(() => {
      const now = this.#now();
      const product = this.#requireActiveProductSession(key);
      const currentConfiguration = this.#configurationRevision(product);
      const workspace = this.#ensureWorkspaceSessionState(key);
      if (
        number(workspace, "revision") !== expectedRevision ||
        nullableText(workspace, "workspace_manifest_id") !== expectedManifestId
      ) {
        throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "Workspace revision or manifest pointer changed");
      }
      const execution = this.#db
        .prepare(`SELECT prepared_route_id, current_route_id, current_generation
                  FROM platform_session_execution
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow;
      let targetRouteId: string | null = null;
      let retirementId: string | null = null;
      if (input.preparedBatch !== null && input.targetRoute !== null) {
        const batch = this.#db.prepare("SELECT * FROM route_batches WHERE batch_id = ?").get(input.preparedBatch.batchId) as
          | SqlRow
          | undefined;
        const route = this.#db.prepare("SELECT * FROM route_generations WHERE route_id = ?").get(input.targetRoute.routeId) as
          | SqlRow
          | undefined;
        const startup = this.#db.prepare("SELECT * FROM prepared_route_startups WHERE route_id = ?")
          .get(input.targetRoute.routeId) as SqlRow | undefined;
        if (
          !batch || !sameSecret(batch.batch_secret_hash, "batch", input.preparedBatch.batchSecret) ||
          text(batch, "state") !== "PREPARED" || text(batch, "scope_id") !== input.preparedBatch.scopeId ||
          number(batch, "scope_epoch") !== input.preparedBatch.scopeEpoch ||
          number(batch, "prepare_expires_at_ms") <= now ||
          !route || text(route, "state") !== "PREPARED" || text(route, "batch_id") !== input.preparedBatch.batchId ||
          !this.#preparedRouteIdentityMatches(route, input.targetRoute) ||
          !startup || !this.#preparedStartupIdentityMatches(startup, input.preparedBatch, input.targetRoute) ||
          text(startup, "state") !== "INTENDED" ||
          text(route, "org_id") !== key.orgId || text(route, "agent_id") !== key.agentId ||
          text(route, "session_id") !== key.sessionId ||
          text(route, "sandbox_instance_id") !== input.targetRoute.sandboxInstanceId ||
          number(route, "generation") !== input.targetRoute.generation ||
          nullableText(execution, "prepared_route_id") !== input.targetRoute.routeId ||
          nullableText(execution, "current_route_id") !== null
        ) {
          throw new AuthorityError("PREPARED_RESTORE_REQUIRED", "restore target is not the exact current PREPARED route");
        }
        targetRouteId = input.targetRoute.routeId;
      } else if (input.retirementLease !== null) {
        const retirement = this.#requireRouteRetirement(input.retirementLease, now);
        if (
          text(retirement, "state") !== "FROZEN" ||
          text(retirement, "service_principal_id") !== input.servicePrincipalId ||
          text(retirement, "trace_id") !== input.traceId ||
          nullableText(execution, "current_route_id") !== input.retirementLease.routeId ||
          nullableNumber(execution, "current_generation") !== input.retirementLease.generation
        ) {
          throw new AuthorityError("ROUTE_RETIREMENT_STATE", "eviction capture requires the exact FROZEN current route");
        }
        targetRouteId = input.retirementLease.routeId;
        retirementId = input.retirementLease.retirementId;
      } else if (
        nullableText(execution, "prepared_route_id") !== null || nullableText(execution, "current_route_id") !== null
      ) {
        if (purpose === "WORKSPACE_RESTORE") {
          throw new AuthorityError("PREPARED_RESTORE_REQUIRED", "live or prepared restore requires exact prepared-route authority");
        }
        throw new AuthorityError("SESSION_BUSY", "ordinary Workspace upload or expiry is forbidden while execution is live");
      }

      this.#db
        .prepare(`UPDATE pending_transcript_entries
                  SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'LEASE_EXPIRED'
                  WHERE visibility = 'PENDING' AND turn_id IN
                    (SELECT turn_id FROM mutations WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND status = 'RUNNING' AND lease_expires_at_ms <= ?)`)
        .run(now, key.orgId, key.agentId, key.sessionId, now);
      this.#db
        .prepare(`UPDATE mutations SET status = 'EXPIRED', finished_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND status = 'RUNNING' AND lease_expires_at_ms <= ?`)
        .run(now, key.orgId, key.agentId, key.sessionId, now);
      this.#db
        .prepare(`UPDATE platform_session_execution
                  SET running_mutation_id = NULL, running_mutation_expires_at_ms = NULL, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND running_mutation_id IN (
                      SELECT turn_id FROM mutations
                      WHERE org_id = ? AND agent_id = ? AND session_id = ? AND status = 'EXPIRED'
                    )`)
        .run(now, key.orgId, key.agentId, key.sessionId, key.orgId, key.agentId, key.sessionId);
      const running = this.#db
        .prepare(`SELECT turn_id FROM mutations
                  WHERE org_id = ? AND agent_id = ? AND session_id = ? AND status = 'RUNNING'`)
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow | undefined;
      if (running) throw new AuthorityError("SESSION_BUSY", `Session already has running mutation ${text(running, "turn_id")}`);

      let actorId: string;
      let actorAssertionId: string | null;
      let traceId: string;
      let principalKind: "ACTOR" | "SERVICE";
      let servicePrincipalId: string | null;
      if (input.action !== null) {
        actorAssertionId = required(input.actorAssertionId ?? "", "actorAssertionId");
        const assertion = this.#requireActorAssertion(actorAssertionId, key, now, input.action);
        const replay = this.#db
          .prepare("SELECT turn_id FROM mutations WHERE actor_assertion_id = ?")
          .get(actorAssertionId) as SqlRow | undefined;
        if (replay) {
          throw new AuthorityError("ACTOR_ASSERTION_REPLAY", `actor assertion is already consumed by mutation ${text(replay, "turn_id")}`);
        }
        actorId = text(assertion, "actor_id");
        traceId = text(assertion, "trace_id");
        principalKind = "ACTOR";
        servicePrincipalId = null;
      } else {
        actorAssertionId = null;
        servicePrincipalId = required(input.servicePrincipalId ?? "", "servicePrincipalId");
        actorId = servicePrincipalId;
        traceId = required(input.traceId ?? "", "traceId");
        principalKind = "SERVICE";
      }

      const leaf = this.#db
        .prepare(`SELECT committed_leaf_id FROM platform_session_execution
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow;
      const deploymentEpoch = this.#deploymentEpoch();
      const leaseSecret = secret();
      const expiresAtMs = now + leaseTtl;
      this.#db
        .prepare(`INSERT INTO mutations
          (turn_id, org_id, agent_id, session_id, authority_scope, deployment_epoch,
           route_id, generation, config_revision, model_profile_id, model_profile_digest,
           kind, purpose, ingress_json, actor_id, principal_kind, service_principal_id,
           trace_id, actor_assertion_id, lease_secret_hash, status, lease_expires_at_ms,
           pending_leaf_id, workspace_base_manifest_id, workspace_base_revision,
           target_route_id, retirement_id, started_at_ms)
          VALUES (?, ?, ?, ?, 'SESSION', ?, NULL, NULL, ?, NULL, NULL,
                  'ADMIN', ?, NULL, ?, ?, ?, ?, ?, ?, 'RUNNING', ?, ?, ?, ?, ?, ?, ?)`)
        .run(
          turnId,
          key.orgId,
          key.agentId,
          key.sessionId,
          deploymentEpoch,
          currentConfiguration,
          purpose,
          actorId,
          principalKind,
          servicePrincipalId,
          traceId,
          actorAssertionId,
          secretHash("mutation", leaseSecret),
          expiresAtMs,
          nullableText(leaf, "committed_leaf_id"),
          expectedManifestId,
          expectedRevision,
          targetRouteId,
          retirementId,
          now,
        );
      const marked = this.#db
        .prepare(`UPDATE platform_session_execution
                  SET running_mutation_id = ?, running_mutation_expires_at_ms = ?, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND running_mutation_id IS NULL
                    AND workspace_manifest_id IS ?`)
        .run(turnId, expiresAtMs, now, key.orgId, key.agentId, key.sessionId, expectedManifestId);
      if (marked.changes !== 1) {
        throw new AuthorityError("SESSION_BUSY", "Session did not accept the route-less Admin marker");
      }
      const operationKind: WorkspaceOperationKind = purpose === "WORKSPACE_UPLOAD"
        ? "UPLOAD"
        : purpose === "WORKSPACE_RESTORE"
          ? "RESTORE"
          : purpose === "WORKSPACE_EVICT_CAPTURE"
            ? "CAPTURE"
            : "EXPIRE";
      const restoreDestinationRoot = operationKind === "RESTORE" && input.targetRoute !== null
        ? input.targetRoute.workspaceMountSource
        : null;
      const restoreStagingRoot = restoreDestinationRoot === null
        ? null
        : preparedRouteRestoreStagingRoot(restoreDestinationRoot);
      this.#db
        .prepare(`INSERT INTO workspace_operations
          (operation_id, mutation_id, org_id, agent_id, session_id, kind, state,
           candidate_generation, expected_manifest_id, expected_workspace_revision,
           principal_kind, principal_id, trace_id, target_route_id, retirement_id,
           restore_destination_root, restore_staging_root, started_at_ms)
          VALUES (?, ?, ?, ?, ?, ?, 'RUNNING', NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(
          opaqueId("wop"),
          turnId,
          key.orgId,
          key.agentId,
          key.sessionId,
          operationKind,
          expectedManifestId,
          expectedRevision,
          principalKind,
          actorId,
          traceId,
          targetRouteId,
          retirementId,
          restoreDestinationRoot,
          restoreStagingRoot,
          now,
        );
      return {
        ...key,
        turnId,
        kind: "ADMIN",
        purpose,
        authorityScope: "SESSION",
        routeId: null,
        generation: null,
        deploymentEpoch,
        configRevision: currentConfiguration,
        modelProfileId: null,
        modelProfileDigest: null,
        actorId,
        actorAssertionId,
        traceId,
        leaseSecret,
        expiresAtMs,
        expectedWorkspaceRevision: expectedRevision,
        expectedWorkspaceManifestId: expectedManifestId,
        targetRouteId,
        retirementId,
      } as MutationLease;
    });
  }

  #beginMutation(
    route: RouteCredential,
    input: {
      readonly turnId: string;
      readonly kind: MutationKind;
      readonly purpose: string;
      /** Accepted ingress is durably recorded before the caller returns success. */
      readonly ingress?: unknown;
      readonly actorId: string | null;
      readonly actorAssertionId?: string | null;
      readonly modelProfileId?: string | null;
      readonly modelProfileDigest?: string | null;
      readonly traceId: string | null;
      readonly leaseTtlMs: number;
    },
  ): MutationLease {
    const turnId = required(input.turnId, "turnId");
    const purpose = required(input.purpose, "purpose", 256);
    if (input.kind !== "TURN" && input.kind !== "ADMIN") throw new AuthorityError("INVALID_ARGUMENT", "invalid mutation kind");
    if (input.kind === "TURN" && !Object.hasOwn(input, "ingress")) {
      throw new AuthorityError("INVALID_ARGUMENT", "TURN mutations require an ingress audit record");
    }
    const ingressJson = Object.hasOwn(input, "ingress") ? json(input.ingress, "ingress") : null;
    const leaseTtl = ttl(input.leaseTtlMs, "leaseTtlMs");
    return this.#write(() => {
      const now = this.#now();
      this.#reconcileExpiredAuthority(now);
      const routeRow = this.#requireRoute(route, now);
      const key = keyParams(route);
      const currentConfiguration = this.#configurationRevision(this.#requireActiveProductSession(key));
      if (input.kind === "TURN" && text(routeRow, "config_revision") !== currentConfiguration) {
        throw new AuthorityError(
          "ROUTE_CONFIG_STALE",
          "route was provisioned for an older Agent configuration and must be rebuilt before a new Turn",
        );
      }
      let actorId: string;
      let traceId: string;
      let actorAssertionId: string | null;
      let modelProfileId: string | null;
      let modelProfileDigest: string | null;
      if (input.kind === "TURN") {
        actorAssertionId = required(input.actorAssertionId ?? "", "actorAssertionId");
        const assertion = this.#requireActorAssertion(actorAssertionId, key, now, "SESSION_MESSAGE");
        actorId = text(assertion, "actor_id");
        traceId = text(assertion, "trace_id");
        modelProfileId = required(input.modelProfileId ?? "", "modelProfileId", 128);
        modelProfileDigest = required(input.modelProfileDigest ?? "", "modelProfileDigest", 64);
        if (!/^[a-f0-9]{64}$/.test(modelProfileDigest)) {
          throw new AuthorityError("INVALID_ARGUMENT", "modelProfileDigest must be a lowercase SHA-256 digest");
        }
        const replay = this.#db
          .prepare("SELECT turn_id FROM mutations WHERE actor_assertion_id = ?")
          .get(actorAssertionId) as SqlRow | undefined;
        if (replay) {
          throw new AuthorityError(
            "ACTOR_ASSERTION_REPLAY",
            `actor assertion is already consumed by mutation ${text(replay, "turn_id")}`,
          );
        }
      } else {
        actorAssertionId = null;
        modelProfileId = null;
        modelProfileDigest = null;
        actorId = required(input.actorId ?? "", "actorId");
        traceId = required(input.traceId ?? "", "traceId");
      }
      this.#db
        .prepare(`UPDATE pending_transcript_entries
                  SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'LEASE_EXPIRED'
                  WHERE visibility = 'PENDING' AND turn_id IN
                    (SELECT turn_id FROM mutations WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND status = 'RUNNING' AND lease_expires_at_ms <= ?)`)
        .run(now, key.orgId, key.agentId, key.sessionId, now);
      this.#db
        .prepare(`UPDATE mutations SET status = 'EXPIRED', finished_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND status = 'RUNNING' AND lease_expires_at_ms <= ?`)
        .run(now, key.orgId, key.agentId, key.sessionId, now);
      this.#db
        .prepare(`UPDATE platform_session_execution
                  SET running_mutation_id = NULL, running_mutation_expires_at_ms = NULL, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND running_mutation_id IN (
                      SELECT turn_id FROM mutations
                      WHERE org_id = ? AND agent_id = ? AND session_id = ?
                        AND status = 'EXPIRED'
                    )`)
        .run(now, key.orgId, key.agentId, key.sessionId, key.orgId, key.agentId, key.sessionId);
      const running = this.#db
        .prepare("SELECT turn_id FROM mutations WHERE org_id = ? AND agent_id = ? AND session_id = ? AND status = 'RUNNING'")
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow | undefined;
      if (running) throw new AuthorityError("SESSION_BUSY", `Session already has running mutation ${text(running, "turn_id")}`);
      const leaf = this.#db
        .prepare(`SELECT committed_leaf_id, workspace_manifest_id FROM platform_session_execution
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow;
      const workspace = this.#ensureWorkspaceSessionState(key);
      const leaseSecret = secret();
      const expiresAtMs = now + leaseTtl;
      this.#db
        .prepare(`INSERT INTO mutations
          (turn_id, org_id, agent_id, session_id, authority_scope, deployment_epoch,
           route_id, generation, config_revision,
           model_profile_id, model_profile_digest, kind,
           purpose, ingress_json, actor_id, principal_kind, service_principal_id,
           trace_id, actor_assertion_id,
           lease_secret_hash, status, lease_expires_at_ms,
           pending_leaf_id, workspace_base_manifest_id, workspace_base_revision, started_at_ms)
          VALUES (?, ?, ?, ?, 'ROUTE', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
                  ?, 'RUNNING', ?, ?, ?, ?, ?)`)
        .run(
          turnId,
          key.orgId,
          key.agentId,
          key.sessionId,
          route.deploymentEpoch,
          route.routeId,
          route.generation,
          currentConfiguration,
          modelProfileId,
          modelProfileDigest,
          input.kind,
          purpose,
          ingressJson,
          actorId,
          input.kind === "TURN" ? "ACTOR" : "SERVICE",
          input.kind === "TURN" ? null : actorId,
          traceId,
          actorAssertionId,
          secretHash("mutation", leaseSecret),
          expiresAtMs,
          nullableText(leaf, "committed_leaf_id"),
          nullableText(leaf, "workspace_manifest_id"),
          number(workspace, "revision"),
          now,
        );
      const marked = this.#db
        .prepare(`UPDATE platform_session_execution
                  SET running_mutation_id = ?, running_mutation_expires_at_ms = ?, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND current_route_id = ? AND current_generation = ?
                    AND running_mutation_id IS NULL`)
        .run(
          turnId,
          expiresAtMs,
          now,
          key.orgId,
          key.agentId,
          key.sessionId,
          route.routeId,
          route.generation,
        );
      if (marked.changes !== 1) {
        throw new AuthorityError("SESSION_BUSY", "Session did not accept the running mutation marker");
      }
      return {
        ...key,
        turnId,
        kind: input.kind,
        purpose,
        authorityScope: "ROUTE",
        routeId: route.routeId,
        generation: route.generation,
        deploymentEpoch: route.deploymentEpoch,
        configRevision: currentConfiguration,
        modelProfileId,
        modelProfileDigest,
        actorId,
        actorAssertionId,
        traceId,
        leaseSecret,
        expiresAtMs,
        expectedWorkspaceRevision: number(workspace, "revision"),
        expectedWorkspaceManifestId: nullableText(leaf, "workspace_manifest_id"),
        targetRouteId: null,
        retirementId: null,
      } as MutationLease;
    });
  }

  #requireActorAssertion(
    actorAssertionId: string,
    key: SessionKey,
    now: number,
    expectedAction: "SESSION_MESSAGE" | "SESSION_UPLOAD" | "SESSION_RESTORE",
  ): SqlRow {
    const row = this.#db
      .prepare(
        `SELECT assertion.actor_id, assertion.trace_id, assertion.action,
                assertion.org_id, assertion.agent_id, assertion.session_id,
                assertion.identity_expires_at_ms,
                identity.status AS actor_status,
                auth.expires_at_ms AS auth_expires_at_ms,
                auth.revoked_at_ms,
                assertion.matched_subject_kind, assertion.matched_subject_issuer,
                assertion.matched_subject_id,
                conversation.status AS conversation_status,
                conversation.row_version AS current_conversation_row_version,
                allowlist.status AS allowlist_status,
                allowlist.row_version AS current_allowlist_row_version,
                action_grant.status AS grant_status,
                action_grant.row_version AS current_grant_row_version,
                assertion.conversation_row_version, assertion.allowlist_row_version,
                assertion.grant_row_version,
                subject.subject_id AS current_subject_id
         FROM platform_actor_assertions assertion
         JOIN platform_actor_identities identity
           ON identity.org_id = assertion.org_id AND identity.actor_id = assertion.actor_id
         JOIN web_auth_sessions auth
           ON auth.org_id = assertion.org_id AND auth.auth_session_id = assertion.auth_session_id
          AND auth.actor_id = assertion.actor_id
         JOIN web_conversations conversation
           ON conversation.org_id = assertion.org_id
          AND conversation.application_id = assertion.application_id
          AND conversation.conversation_id = assertion.conversation_id
         JOIN web_conversation_agents allowlist
           ON allowlist.org_id = assertion.org_id
          AND allowlist.application_id = assertion.application_id
          AND allowlist.conversation_id = assertion.conversation_id
          AND allowlist.agent_id = assertion.agent_id
         JOIN web_interaction_action_grants action_grant
           ON action_grant.org_id = assertion.org_id
          AND action_grant.application_id = assertion.application_id
          AND action_grant.conversation_id = assertion.conversation_id
          AND action_grant.agent_id = assertion.agent_id
          AND action_grant.action = assertion.action
          AND action_grant.subject_kind = assertion.matched_subject_kind
          AND action_grant.subject_issuer = assertion.matched_subject_issuer
          AND action_grant.subject_id = assertion.matched_subject_id
         LEFT JOIN web_auth_session_subjects subject
           ON subject.org_id = assertion.org_id
          AND subject.auth_session_id = assertion.auth_session_id
          AND subject.subject_kind = assertion.matched_subject_kind
          AND subject.issuer = assertion.matched_subject_issuer
          AND subject.subject_id = assertion.matched_subject_id
         WHERE assertion.assertion_id = ?`,
      )
      .get(actorAssertionId) as SqlRow | undefined;
    if (
      !row ||
      text(row, "action") !== expectedAction ||
      text(row, "org_id") !== key.orgId ||
      text(row, "agent_id") !== key.agentId ||
      nullableText(row, "session_id") !== key.sessionId ||
      text(row, "actor_status") !== "ACTIVE" ||
      row.revoked_at_ms !== null ||
      number(row, "identity_expires_at_ms") <= now ||
      number(row, "auth_expires_at_ms") <= now ||
      text(row, "conversation_status") !== "ACTIVE" ||
      number(row, "current_conversation_row_version") !== number(row, "conversation_row_version") ||
      text(row, "allowlist_status") !== "ACTIVE" ||
      number(row, "current_allowlist_row_version") !== number(row, "allowlist_row_version") ||
      text(row, "grant_status") !== "ACTIVE" ||
      number(row, "current_grant_row_version") !== number(row, "grant_row_version") ||
      (
        text(row, "matched_subject_kind") === "ACTOR"
          ? text(row, "matched_subject_id") !== text(row, "actor_id")
          : nullableText(row, "current_subject_id") !== text(row, "matched_subject_id")
      )
    ) {
      throw new AuthorityError(
        "ACTOR_ASSERTION_INVALID",
        `${expectedAction} requires a current actor assertion for the exact product Session`,
      );
    }
    return row;
  }

  renewMutation(lease: MutationLease, leaseTtlMs: number): MutationLease {
    const leaseTtl = ttl(leaseTtlMs, "leaseTtlMs");
    return this.#write(() => {
      const now = this.#now();
      this.#requireMutation(lease, now);
      const expiresAtMs = now + leaseTtl;
      this.#db.prepare("UPDATE mutations SET lease_expires_at_ms = ? WHERE turn_id = ?").run(expiresAtMs, lease.turnId);
      const marked = this.#db
        .prepare(`UPDATE platform_session_execution
                  SET running_mutation_expires_at_ms = ?, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND running_mutation_id = ?`)
        .run(expiresAtMs, now, lease.orgId, lease.agentId, lease.sessionId, lease.turnId);
      if (marked.changes !== 1) {
        throw new AuthorityError("MUTATION_NOT_RUNNING", "Session mutation marker changed before renewal");
      }
      return { ...lease, expiresAtMs } as MutationLease;
    });
  }

  /** Validate lease status, database time, and the current route generation together. */
  assertMutation(lease: MutationLease): void {
    this.#write(() => {
      this.#requireMutation(lease, this.#now());
    });
  }

  /**
   * Start the auditable capture before quiescence or filesystem traversal. A capture
   * that fails on a FIFO, a limit, Docker pause, or the first byte read must still
   * have a durable operation to classify; candidate allocation is necessarily later
   * because its immutable key contains the completed bundle digest.
   */
  beginWorkspaceCaptureOperation(lease: MutationLease): void {
    this.#write(() => {
      const now = this.#now();
      const mutation = this.#requireMutation(lease, now);
      const routeTurn = text(mutation, "kind") === "TURN" && text(mutation, "authority_scope") === "ROUTE";
      const evictionCapture = text(mutation, "authority_scope") === "SESSION" &&
        text(mutation, "principal_kind") === "SERVICE" &&
        text(mutation, "purpose") === "WORKSPACE_EVICT_CAPTURE";
      if (!routeTurn && !evictionCapture) {
        throw new AuthorityError("INVALID_ARGUMENT", "Workspace capture requires a route Turn or service eviction lease");
      }
      this.#requireNoWorkspaceMaintenance(now);
      const key = keyParams(lease);
      const workspace = this.#ensureWorkspaceSessionState(key);
      if (
        number(workspace, "revision") !== number(mutation, "workspace_base_revision") ||
        nullableText(workspace, "workspace_manifest_id") !== nullableText(mutation, "workspace_base_manifest_id")
      ) {
        throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "Workspace changed before capture began");
      }
      const existing = this.#db
        .prepare("SELECT kind, state FROM workspace_operations WHERE mutation_id = ?")
        .get(lease.turnId) as SqlRow | undefined;
      if (existing) {
        if (text(existing, "kind") !== "CAPTURE" || text(existing, "state") !== "RUNNING") {
          throw new AuthorityError("DUPLICATE_ENTRY", "mutation already owns a different Workspace operation");
        }
        return;
      }
      this.#db
        .prepare(`INSERT INTO workspace_operations
          (operation_id, mutation_id, org_id, agent_id, session_id, kind, state,
           candidate_generation, expected_manifest_id, expected_workspace_revision,
           principal_kind, principal_id, trace_id, started_at_ms)
          VALUES (?, ?, ?, ?, ?, 'CAPTURE', 'RUNNING', NULL, ?, ?, ?, ?, ?, ?)`)
        .run(
          opaqueId("wop"),
          lease.turnId,
          key.orgId,
          key.agentId,
          key.sessionId,
          nullableText(mutation, "workspace_base_manifest_id"),
          number(mutation, "workspace_base_revision"),
          text(mutation, "principal_kind"),
          text(mutation, "actor_id"),
          text(mutation, "trace_id"),
          now,
        );
    });
  }

  allocateWorkspaceCandidate(
    lease: MutationLease,
    input: {
      readonly bundleDigest: string;
      readonly bundleByteSize: number;
      readonly fileCount: number;
      readonly directoryCount: number;
      readonly baseImageDigest: string;
      readonly claimTtlMs: number;
    },
  ): WorkspaceCandidateClaim {
    const bundleDigest = sha256Digest(input.bundleDigest, "bundleDigest");
    const bundleByteSize = boundedNonnegativeInteger(
      input.bundleByteSize,
      "bundleByteSize",
      MAX_WORKSPACE_BUNDLE_BYTES,
    );
    const fileCount = boundedNonnegativeInteger(input.fileCount, "fileCount", MAX_WORKSPACE_ENTRIES);
    const directoryCount = boundedNonnegativeInteger(
      input.directoryCount,
      "directoryCount",
      MAX_WORKSPACE_ENTRIES,
    );
    if (fileCount + directoryCount > MAX_WORKSPACE_ENTRIES) {
      throw new AuthorityError("INVALID_ARGUMENT", "Workspace entry counts exceed the bounded candidate contract");
    }
    const baseImageDigest = sha256Digest(input.baseImageDigest, "baseImageDigest");
    const claimTtl = ttl(input.claimTtlMs, "claimTtlMs");
    return this.#write(() => {
      const now = this.#now();
      const mutation = this.#requireMutation(lease, now);
      if (
        !(
          text(mutation, "kind") === "TURN" ||
          (text(mutation, "authority_scope") === "SESSION" &&
            ["WORKSPACE_UPLOAD", "WORKSPACE_EVICT_CAPTURE"].includes(text(mutation, "purpose")))
        )
      ) {
        throw new AuthorityError(
          "INVALID_ARGUMENT",
          "Workspace candidates may be allocated only by a Turn, upload, or service eviction capture",
        );
      }
      this.#requireNoWorkspaceMaintenance(now);
      const key = keyParams(lease);
      const workspace = this.#ensureWorkspaceSessionState(key);
      if (
        number(workspace, "revision") !== number(mutation, "workspace_base_revision") ||
        nullableText(workspace, "workspace_manifest_id") !== nullableText(mutation, "workspace_base_manifest_id")
      ) {
        throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "Workspace changed before candidate allocation");
      }
      const generation = number(workspace, "next_manifest_generation");
      const manifestId = opaqueId("wsm");
      const claimSecret = secret();
      const claimExpiresAtMs = Math.min(now + claimTtl, number(mutation, "lease_expires_at_ms"));
      if (claimExpiresAtMs <= now) throw new AuthorityError("LEASE_EXPIRED", "mutation lease expired");
      const objectKey = [
        "org",
        objectKeyComponent(key.orgId, "orgId"),
        "agent",
        objectKeyComponent(key.agentId, "agentId"),
        "session",
        objectKeyComponent(key.sessionId, "sessionId"),
        "manifest-generation",
        String(generation),
        bundleDigest,
      ].join("/");
      this.#db
        .prepare(`INSERT INTO workspace_manifest_candidates
          (org_id, agent_id, session_id, manifest_generation, manifest_id, mutation_id,
           deployment_epoch, route_id, route_generation, config_revision,
           expected_prior_manifest_id, object_key, bundle_digest, bundle_byte_size,
           file_count, directory_count, base_image_digest, state,
           claim_secret_hash, claim_expires_at_ms, created_at_ms)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'BUILDING', ?, ?, ?)`)
        .run(
          key.orgId,
          key.agentId,
          key.sessionId,
          generation,
          manifestId,
          lease.turnId,
          lease.deploymentEpoch,
          lease.routeId,
          lease.generation,
          lease.configRevision,
          nullableText(mutation, "workspace_base_manifest_id"),
          objectKey,
          bundleDigest,
          bundleByteSize,
          fileCount,
          directoryCount,
          baseImageDigest,
          secretHash("workspace-candidate", claimSecret),
          claimExpiresAtMs,
          now,
        );
      const allocated = this.#db
        .prepare(`UPDATE workspace_session_state SET next_manifest_generation = next_manifest_generation + 1
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND next_manifest_generation = ? AND revision = ?`)
        .run(
          key.orgId,
          key.agentId,
          key.sessionId,
          generation,
          number(mutation, "workspace_base_revision"),
        );
      if (allocated.changes !== 1) {
        throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "Workspace generation allocation lost its precondition");
      }
      const existingOperation = this.#db
        .prepare("SELECT operation_id, kind FROM workspace_operations WHERE mutation_id = ?")
        .get(lease.turnId) as SqlRow | undefined;
      if (existingOperation) {
        const expectedKind = text(mutation, "kind") === "TURN" ||
            text(mutation, "purpose") === "WORKSPACE_EVICT_CAPTURE"
          ? "CAPTURE"
          : "UPLOAD";
        if (text(existingOperation, "kind") !== expectedKind) {
          throw new AuthorityError("DUPLICATE_ENTRY", "mutation already owns a Workspace operation");
        }
        this.#db
          .prepare("UPDATE workspace_operations SET candidate_generation = ? WHERE mutation_id = ? AND state = 'RUNNING'")
          .run(generation, lease.turnId);
      } else {
        this.#db
          .prepare(`INSERT INTO workspace_operations
            (operation_id, mutation_id, org_id, agent_id, session_id, kind, state,
             candidate_generation, expected_manifest_id, expected_workspace_revision,
             principal_kind, principal_id, trace_id, started_at_ms)
            VALUES (?, ?, ?, ?, ?, 'CAPTURE', 'RUNNING', ?, ?, ?, ?, ?, ?, ?)`)
          .run(
            opaqueId("wop"),
            lease.turnId,
            key.orgId,
            key.agentId,
            key.sessionId,
            generation,
            nullableText(mutation, "workspace_base_manifest_id"),
            number(mutation, "workspace_base_revision"),
            text(mutation, "principal_kind"),
            text(mutation, "actor_id"),
            text(mutation, "trace_id"),
            now,
          );
      }
      return {
        ...key,
        manifestId,
        manifestGeneration: generation,
        mutationId: lease.turnId,
        routeId: lease.routeId,
        routeGeneration: lease.generation,
        expectedPriorManifestId: nullableText(mutation, "workspace_base_manifest_id"),
        objectKey,
        bundleDigest,
        bundleByteSize,
        fileCount,
        directoryCount,
        baseImageDigest,
        claimSecret,
        claimExpiresAtMs,
      } as WorkspaceCandidateClaim;
    });
  }

  /**
   * The trusted controller promotes an already-fsynced staging object inside this
   * authority writer transaction. A filesystem success followed by a DB rollback
   * leaves only an unreferenced BUILDING object; it can never become the current
   * Workspace pointer.
   */
  commitWorkspaceCandidate(
    lease: MutationLease,
    claim: WorkspaceCandidateClaim,
    finalizeObject: () => { readonly digest: string; readonly byteSize: number },
  ): WorkspaceCandidateSnapshot {
    if (typeof finalizeObject !== "function") {
      throw new AuthorityError("INVALID_ARGUMENT", "finalizeObject must be a synchronous trusted callback");
    }
    return this.#write(() => {
      const now = this.#now();
      this.#requireMutation(lease, now);
      this.#requireNoWorkspaceMaintenance(now);
      const candidate = this.#requireWorkspaceCandidateClaim(lease, claim, now, "BUILDING");
      const proof = finalizeObject();
      if (
        !proof ||
        typeof proof !== "object" ||
        typeof (proof as { readonly then?: unknown }).then === "function" ||
        sha256Digest(proof.digest, "finalized digest") !== text(candidate, "bundle_digest") ||
        boundedNonnegativeInteger(proof.byteSize, "finalized byteSize", MAX_WORKSPACE_BUNDLE_BYTES) !==
          number(candidate, "bundle_byte_size")
      ) {
        throw new AuthorityError("INVALID_ARGUMENT", "finalized Workspace object does not match candidate metadata");
      }
      const ready = this.#db
        .prepare(`UPDATE workspace_manifest_candidates
                  SET state = 'READY', claim_secret_hash = NULL, claim_expires_at_ms = NULL,
                      ready_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND manifest_generation = ? AND state = 'BUILDING'`)
        .run(
          now,
          lease.orgId,
          lease.agentId,
          lease.sessionId,
          claim.manifestGeneration,
        );
      if (ready.changes !== 1) {
        throw new AuthorityError("WORKSPACE_CANDIDATE_STATE", "Workspace candidate was not BUILDING at commit");
      }
      const row = this.#db
        .prepare(`SELECT * FROM workspace_manifest_candidates
                  WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?`)
        .get(lease.orgId, lease.agentId, lease.sessionId, claim.manifestGeneration) as SqlRow;
      return this.#workspaceCandidateSnapshot(row);
    });
  }

  #requireNoWorkspaceMaintenance(now: number): void {
    const maintenance = this.#db
      .prepare("SELECT backup_id FROM workspace_maintenance_lease WHERE expires_at_ms > ?")
      .get(now) as SqlRow | undefined;
    if (maintenance) {
      throw new AuthorityError(
        "MAINTENANCE_ACTIVE",
        `Workspace maintenance ${text(maintenance, "backup_id")} is active`,
      );
    }
  }

  #requireWorkspaceCandidateClaim(
    lease: MutationLease,
    claim: WorkspaceCandidateClaim,
    now: number,
    expectedState: "BUILDING",
  ): SqlRow {
    const key = keyParams(claim);
    if (
      key.orgId !== lease.orgId || key.agentId !== lease.agentId || key.sessionId !== lease.sessionId ||
      claim.mutationId !== lease.turnId
    ) {
      throw new AuthorityError("INVALID_LEASE", "Workspace candidate does not belong to this mutation");
    }
    const generation = manifestGeneration(claim.manifestGeneration);
    const row = this.#db
      .prepare(`SELECT * FROM workspace_manifest_candidates
                WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?`)
      .get(key.orgId, key.agentId, key.sessionId, generation) as SqlRow | undefined;
    if (
      !row ||
      text(row, "manifest_id") !== claim.manifestId ||
      text(row, "mutation_id") !== lease.turnId ||
      number(row, "deployment_epoch") !== lease.deploymentEpoch ||
      nullableText(row, "route_id") !== claim.routeId ||
      nullableNumber(row, "route_generation") !== claim.routeGeneration ||
      nullableText(row, "expected_prior_manifest_id") !== claim.expectedPriorManifestId ||
      text(row, "object_key") !== claim.objectKey ||
      text(row, "bundle_digest") !== claim.bundleDigest ||
      number(row, "bundle_byte_size") !== claim.bundleByteSize ||
      number(row, "file_count") !== claim.fileCount ||
      number(row, "directory_count") !== claim.directoryCount ||
      text(row, "base_image_digest") !== claim.baseImageDigest ||
      text(row, "state") !== expectedState ||
      !sameSecret(row.claim_secret_hash, "workspace-candidate", claim.claimSecret)
    ) {
      throw new AuthorityError("INVALID_LEASE", "invalid Workspace candidate claim");
    }
    if (number(row, "claim_expires_at_ms") <= now || claim.claimExpiresAtMs <= now) {
      throw new AuthorityError("WORKSPACE_CLAIM_EXPIRED", "Workspace candidate claim expired");
    }
    return row;
  }

  #workspaceCandidateSnapshot(row: SqlRow): WorkspaceCandidateSnapshot {
    return {
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      manifestId: text(row, "manifest_id"),
      manifestGeneration: number(row, "manifest_generation"),
      mutationId: text(row, "mutation_id"),
      routeId: nullableText(row, "route_id"),
      routeGeneration: nullableNumber(row, "route_generation"),
      configRevision: text(row, "config_revision"),
      expectedPriorManifestId: nullableText(row, "expected_prior_manifest_id"),
      objectKey: text(row, "object_key"),
      bundleDigest: text(row, "bundle_digest"),
      bundleByteSize: number(row, "bundle_byte_size"),
      fileCount: number(row, "file_count"),
      directoryCount: number(row, "directory_count"),
      baseImageDigest: text(row, "base_image_digest"),
      state: text(row, "state") as WorkspaceCandidateState,
      createdAtMs: number(row, "created_at_ms"),
      readyAtMs: nullableNumber(row, "ready_at_ms"),
      orphanedAtMs: nullableNumber(row, "orphaned_at_ms"),
      deletingAtMs: nullableNumber(row, "deleting_at_ms"),
      deletedAtMs: nullableNumber(row, "deleted_at_ms"),
    };
  }

  #workspaceBackupRunSnapshot(row: SqlRow): WorkspaceBackupRunSnapshot {
    return {
      backupId: text(row, "backup_id"),
      deploymentEpoch: number(row, "deployment_epoch"),
      state: text(row, "state") as WorkspaceBackupState,
      servicePrincipalId: text(row, "service_principal_id"),
      traceId: text(row, "trace_id"),
      authoritySchemaVersion: number(row, "authority_schema_version"),
      databaseDigest: nullableText(row, "database_digest"),
      databaseByteSize: nullableNumber(row, "database_byte_size"),
      objectInventoryDigest: nullableText(row, "object_inventory_digest"),
      objectCount: nullableNumber(row, "object_count"),
      totalObjectBytes: nullableNumber(row, "total_object_bytes"),
      markerDigest: nullableText(row, "marker_digest"),
      markerByteSize: nullableNumber(row, "marker_byte_size"),
      committingAtMs: nullableNumber(row, "committing_at_ms"),
      errorCode: nullableText(row, "error_code"),
      errorDetail: nullableText(row, "error_detail"),
      startedAtMs: number(row, "started_at_ms"),
      finishedAtMs: nullableNumber(row, "finished_at_ms"),
    };
  }

  #expireWorkspaceMaintenance(now: number): void {
    this.#db
      .prepare(`UPDATE workspace_backup_runs
                SET state = 'EXPIRED', error_code = 'MAINTENANCE_LEASE_EXPIRED',
                    error_detail = 'Workspace backup did not commit before its maintenance lease expired',
                    finished_at_ms = ?
                WHERE state = 'RUNNING' AND backup_id IN (
                  SELECT backup_id FROM workspace_maintenance_lease WHERE expires_at_ms <= ?
                )`)
      .run(now, now);
    this.#db.prepare("DELETE FROM workspace_maintenance_lease WHERE expires_at_ms <= ?").run(now);
  }

  acquireWorkspaceMaintenanceLease(input: {
    readonly backupId: string;
    readonly servicePrincipalId: string;
    readonly traceId: string;
    readonly leaseTtlMs: number;
  }): WorkspaceMaintenanceLease {
    const backupId = required(input.backupId, "backupId", 256);
    const servicePrincipalId = required(input.servicePrincipalId, "servicePrincipalId", 256);
    const traceId = required(input.traceId, "traceId", 4_096);
    const leaseTtl = ttl(input.leaseTtlMs, "leaseTtlMs");
    return this.#write(() => {
      const now = this.#now();
      this.#expireWorkspaceMaintenance(now);
      const existing = this.#db
        .prepare("SELECT backup_id FROM workspace_maintenance_lease WHERE singleton = 1")
        .get() as SqlRow | undefined;
      if (existing) {
        throw new AuthorityError("MAINTENANCE_ACTIVE", `Workspace maintenance ${text(existing, "backup_id")} is active`);
      }
      const priorRun = this.#db
        .prepare("SELECT state FROM workspace_backup_runs WHERE backup_id = ?")
        .get(backupId) as SqlRow | undefined;
      if (priorRun) {
        throw new AuthorityError(
          "DUPLICATE_ENTRY",
          `Workspace backup ${backupId} is retained as ${text(priorRun, "state")}`,
        );
      }
      const deletion = this.#db
        .prepare("SELECT manifest_id FROM workspace_manifest_candidates WHERE state = 'DELETING' LIMIT 1")
        .get() as SqlRow | undefined;
      if (deletion) {
        throw new AuthorityError(
          "MAINTENANCE_ACTIVE",
          `Workspace deletion ${text(deletion, "manifest_id")} must finish before backup`,
        );
      }
      const leaseSecret = secret();
      const expiresAtMs = now + leaseTtl;
      const leaseSecretHash = secretHash("workspace-maintenance", leaseSecret);
      this.#db
        .prepare(`INSERT INTO workspace_backup_runs
          (backup_id, deployment_epoch, state, service_principal_id, trace_id,
           authority_schema_version, lease_secret_hash, started_at_ms)
          VALUES (?, ?, 'RUNNING', ?, ?, ?, ?, ?)`)
        .run(
          backupId,
          this.#deploymentEpoch(),
          servicePrincipalId,
          traceId,
          AUTHORITY_SCHEMA_VERSION,
          leaseSecretHash,
          now,
        );
      this.#db
        .prepare(`INSERT INTO workspace_maintenance_lease
          (singleton, backup_id, deployment_epoch, lease_secret_hash, expires_at_ms, acquired_at_ms)
          VALUES (1, ?, ?, ?, ?, ?)`)
        .run(
          backupId,
          this.#deploymentEpoch(),
          leaseSecretHash,
          expiresAtMs,
          now,
        );
      return { backupId, leaseSecret, expiresAtMs } as WorkspaceMaintenanceLease;
    });
  }

  renewWorkspaceMaintenanceLease(
    lease: WorkspaceMaintenanceLease,
    leaseTtlMs: number,
  ): WorkspaceMaintenanceLease {
    const leaseTtl = ttl(leaseTtlMs, "leaseTtlMs");
    return this.#write(() => {
      const now = this.#now();
      const row = this.#requireWorkspaceMaintenanceLease(lease, now);
      const expiresAtMs = now + leaseTtl;
      this.#db
        .prepare("UPDATE workspace_maintenance_lease SET expires_at_ms = ? WHERE singleton = 1")
        .run(expiresAtMs);
      return { backupId: text(row, "backup_id"), leaseSecret: lease.leaseSecret, expiresAtMs } as WorkspaceMaintenanceLease;
    });
  }

  prepareWorkspaceBackupCommit(
    lease: WorkspaceMaintenanceLease,
    bindingValue: WorkspaceBackupCommitBinding,
  ): WorkspaceBackupRunSnapshot {
    const binding = workspaceBackupCommitBinding(bindingValue);
    const leaseBackupId = required(lease.backupId, "backupId", 256);
    const leaseSecret = required(lease.leaseSecret, "maintenance lease secret", 256);
    if (leaseBackupId !== binding.backupId) {
      throw new AuthorityError("INVALID_ARGUMENT", "Workspace backup commit binding names another backup");
    }
    return this.#write(() => {
      const now = this.#now();
      const prior = this.#db
        .prepare("SELECT * FROM workspace_backup_runs WHERE backup_id = ?")
        .get(binding.backupId) as SqlRow | undefined;
      if (!prior || !sameSecret(prior.lease_secret_hash, "workspace-maintenance", leaseSecret)) {
        throw new AuthorityError("MAINTENANCE_NOT_HELD", "invalid Workspace backup commit lease");
      }
      const priorState = text(prior, "state") as WorkspaceBackupState;
      if (priorState === "COMMITTING" || priorState === "SUCCEEDED") {
        if (!workspaceBackupCommitBindingMatchesRow(binding, prior)) {
          throw new AuthorityError("DUPLICATE_ENTRY", "Workspace backup commit binding does not match the retained run");
        }
        return this.#workspaceBackupRunSnapshot(prior);
      }
      if (priorState !== "RUNNING") {
        throw new AuthorityError("DUPLICATE_ENTRY", `Workspace backup run is ${priorState}`);
      }
      const maintenance = this.#requireWorkspaceMaintenanceLease(lease, now);
      if (
        number(prior, "deployment_epoch") !== binding.deploymentEpoch ||
        number(maintenance, "deployment_epoch") !== binding.deploymentEpoch ||
        text(prior, "service_principal_id") !== binding.servicePrincipalId ||
        text(prior, "trace_id") !== binding.traceId ||
        number(prior, "authority_schema_version") !== binding.authoritySchemaVersion
      ) {
        throw new AuthorityError("INVALID_ARGUMENT", "Workspace backup commit identity does not match the running audit row");
      }
      const updated = this.#db
        .prepare(`UPDATE workspace_backup_runs
                  SET state = 'COMMITTING', database_digest = ?, database_byte_size = ?,
                      object_inventory_digest = ?, object_count = ?, total_object_bytes = ?,
                      marker_digest = ?, marker_byte_size = ?, committing_at_ms = ?
                  WHERE backup_id = ? AND state = 'RUNNING' AND deployment_epoch = ?`)
        .run(
          binding.databaseDigest,
          binding.databaseByteSize,
          binding.objectInventoryDigest,
          binding.objectCount,
          binding.totalObjectBytes,
          binding.markerDigest,
          binding.markerByteSize,
          now,
          binding.backupId,
          binding.deploymentEpoch,
        );
      if (updated.changes !== 1) {
        throw new AuthorityError("DUPLICATE_ENTRY", "Workspace backup run is not RUNNING");
      }
      const released = this.#db
        .prepare("DELETE FROM workspace_maintenance_lease WHERE singleton = 1 AND backup_id = ? AND deployment_epoch = ?")
        .run(binding.backupId, binding.deploymentEpoch);
      if (released.changes !== 1) {
        throw new Error("Workspace backup commit failed to release its exact maintenance lease");
      }
      return this.#workspaceBackupRunSnapshot(
        this.#db.prepare("SELECT * FROM workspace_backup_runs WHERE backup_id = ?").get(binding.backupId) as SqlRow,
      );
    });
  }

  finalizeWorkspaceBackupCommit(
    bindingValue: WorkspaceBackupCommitBinding,
  ): WorkspaceBackupRunSnapshot {
    const binding = workspaceBackupCommitBinding(bindingValue);
    return this.#write(() => {
      const row = this.#db
        .prepare("SELECT * FROM workspace_backup_runs WHERE backup_id = ?")
        .get(binding.backupId) as SqlRow | undefined;
      if (!row) {
        throw new AuthorityError("DUPLICATE_ENTRY", "Workspace backup run does not exist");
      }
      if (!workspaceBackupCommitBindingMatchesRow(binding, row)) {
        throw new AuthorityError("DUPLICATE_ENTRY", "Workspace backup commit binding does not match the retained run");
      }
      const state = text(row, "state") as WorkspaceBackupState;
      if (state === "SUCCEEDED") return this.#workspaceBackupRunSnapshot(row);
      if (state !== "COMMITTING") {
        throw new AuthorityError("DUPLICATE_ENTRY", `Workspace backup run is ${state}, not COMMITTING`);
      }
      const now = this.#now();
      const updated = this.#db
        .prepare(`UPDATE workspace_backup_runs
                  SET state = 'SUCCEEDED', finished_at_ms = ?
                  WHERE backup_id = ? AND state = 'COMMITTING'
                    AND deployment_epoch = ? AND service_principal_id = ? AND trace_id = ?
                    AND authority_schema_version = ? AND database_digest = ? AND database_byte_size = ?
                    AND object_inventory_digest = ? AND object_count = ? AND total_object_bytes = ?
                    AND marker_digest = ? AND marker_byte_size = ?`)
        .run(
          now,
          binding.backupId,
          binding.deploymentEpoch,
          binding.servicePrincipalId,
          binding.traceId,
          binding.authoritySchemaVersion,
          binding.databaseDigest,
          binding.databaseByteSize,
          binding.objectInventoryDigest,
          binding.objectCount,
          binding.totalObjectBytes,
          binding.markerDigest,
          binding.markerByteSize,
        );
      if (updated.changes !== 1) {
        throw new AuthorityError("DUPLICATE_ENTRY", "Workspace backup commit changed before finalization");
      }
      return this.#workspaceBackupRunSnapshot(
        this.#db.prepare("SELECT * FROM workspace_backup_runs WHERE backup_id = ?").get(binding.backupId) as SqlRow,
      );
    });
  }

  failWorkspaceBackup(
    lease: WorkspaceMaintenanceLease,
    errorCodeValue: string,
    errorDetailValue: string,
  ): WorkspaceBackupRunSnapshot {
    const errorCode = required(errorCodeValue, "backup errorCode", 128);
    const errorDetail = required(errorDetailValue, "backup errorDetail", 4_096);
    return this.#write(() => {
      const now = this.#now();
      this.#requireWorkspaceMaintenanceLease(lease, now);
      const updated = this.#db
        .prepare(`UPDATE workspace_backup_runs
                  SET state = 'FAILED', error_code = ?, error_detail = ?, finished_at_ms = ?
                  WHERE backup_id = ? AND state = 'RUNNING'`)
        .run(errorCode, errorDetail, now, lease.backupId);
      if (updated.changes !== 1) {
        throw new AuthorityError("DUPLICATE_ENTRY", "Workspace backup run is not RUNNING");
      }
      this.#db.prepare("DELETE FROM workspace_maintenance_lease WHERE singleton = 1").run();
      return this.#workspaceBackupRunSnapshot(
        this.#db.prepare("SELECT * FROM workspace_backup_runs WHERE backup_id = ?").get(lease.backupId) as SqlRow,
      );
    });
  }

  releaseWorkspaceMaintenanceLease(lease: WorkspaceMaintenanceLease): void {
    this.#write(() => {
      const now = this.#now();
      this.#requireWorkspaceMaintenanceLease(lease, now);
      const updated = this.#db
        .prepare(`UPDATE workspace_backup_runs
                  SET state = 'ABORTED', error_code = 'OPERATOR_ABORT',
                      error_detail = 'Workspace backup maintenance was released before commit',
                      finished_at_ms = ?
                  WHERE backup_id = ? AND state = 'RUNNING'`)
        .run(now, lease.backupId);
      if (updated.changes !== 1) {
        throw new AuthorityError("DUPLICATE_ENTRY", "Workspace backup run is not RUNNING");
      }
      this.#db.prepare("DELETE FROM workspace_maintenance_lease WHERE singleton = 1").run();
    });
  }

  getWorkspaceBackupRun(backupIdValue: string): WorkspaceBackupRunSnapshot | null {
    const backupId = required(backupIdValue, "backupId", 256);
    return this.#read(() => {
      const row = this.#db
        .prepare("SELECT * FROM workspace_backup_runs WHERE backup_id = ?")
        .get(backupId) as SqlRow | undefined;
      return row ? this.#workspaceBackupRunSnapshot(row) : null;
    });
  }

  assertWorkspaceMaintenanceLease(lease: WorkspaceMaintenanceLease): void {
    this.#write(() => {
      this.#requireWorkspaceMaintenanceLease(lease, this.#now());
    });
  }

  getWorkspaceBackupInventory(lease: WorkspaceMaintenanceLease): WorkspaceBackupInventory {
    return this.#write(() => {
      const now = this.#now();
      this.#requireWorkspaceMaintenanceLease(lease, now);
      const invalidCurrent = this.#db
        .prepare(`SELECT workspace.session_id
                  FROM workspace_session_state workspace
                  JOIN platform_session_execution execution USING(org_id, agent_id, session_id)
                  LEFT JOIN workspace_manifest_candidates candidate
                    ON candidate.org_id = workspace.org_id
                   AND candidate.agent_id = workspace.agent_id
                   AND candidate.session_id = workspace.session_id
                   AND candidate.manifest_generation = workspace.current_manifest_generation
                  WHERE workspace.state = 'PRESENT'
                    AND (candidate.state IS NOT 'READY'
                      OR candidate.manifest_id IS NOT execution.workspace_manifest_id)
                  LIMIT 1`)
        .get() as SqlRow | undefined;
      if (invalidCurrent) {
        throw new AuthorityError("WORKSPACE_CANDIDATE_STATE", "a current Workspace pointer is not backup-safe");
      }
      const rows = this.#db
        .prepare(`SELECT * FROM workspace_manifest_candidates
                  WHERE state = 'READY' ORDER BY object_key`)
        .all() as SqlRow[];
      return Object.freeze({
        authoritySchemaVersion: AUTHORITY_SCHEMA_VERSION,
        deploymentEpoch: this.#deploymentEpoch(),
        candidates: Object.freeze(rows.map((row) => Object.freeze(this.#workspaceCandidateSnapshot(row)))),
      });
    });
  }

  #requireWorkspaceMaintenanceLease(lease: WorkspaceMaintenanceLease, now: number): SqlRow {
    const backupId = required(lease.backupId, "backupId", 256);
    const leaseSecret = required(lease.leaseSecret, "maintenance lease secret", 256);
    const row = this.#db
      .prepare("SELECT * FROM workspace_maintenance_lease WHERE singleton = 1")
      .get() as SqlRow | undefined;
    if (
      !row || text(row, "backup_id") !== backupId ||
      number(row, "deployment_epoch") !== this.#deploymentEpoch() ||
      !sameSecret(row.lease_secret_hash, "workspace-maintenance", leaseSecret)
    ) {
      throw new AuthorityError("MAINTENANCE_NOT_HELD", "invalid Workspace maintenance lease");
    }
    if (number(row, "expires_at_ms") <= now) {
      this.#expireWorkspaceMaintenance(now);
      throw new AuthorityError("MAINTENANCE_NOT_HELD", "Workspace maintenance lease expired");
    }
    return row;
  }

  claimWorkspaceGarbage(input: {
    readonly orphanGraceMs: number;
    readonly claimTtlMs: number;
    readonly limit: number;
  }): readonly WorkspaceDeletionClaim[] {
    const orphanGraceMs = boundedNonnegativeInteger(
      input.orphanGraceMs,
      "orphanGraceMs",
      MAX_WORKSPACE_GRACE_MS,
    );
    const claimTtl = ttl(input.claimTtlMs, "claimTtlMs");
    const limit = boundedPositiveInteger(input.limit, "limit", MAX_WORKSPACE_GC_BATCH);
    return this.#write(() => {
      const now = this.#now();
      this.#expireWorkspaceMaintenance(now);
      this.#requireNoWorkspaceMaintenance(now);
      const rows = this.#db
        .prepare(`SELECT candidate.*
                  FROM workspace_manifest_candidates candidate
                  LEFT JOIN workspace_session_state session
                    ON session.org_id = candidate.org_id
                   AND session.agent_id = candidate.agent_id
                   AND session.session_id = candidate.session_id
                  WHERE (
                      (candidate.state = 'ORPHANED' AND candidate.orphaned_at_ms <= ?)
                      OR (candidate.state = 'DELETING' AND candidate.deletion_claim_expires_at_ms <= ?)
                    )
                    AND session.current_manifest_generation IS NOT candidate.manifest_generation
                  ORDER BY candidate.orphaned_at_ms, candidate.manifest_id
                  LIMIT ?`)
        .all(now - orphanGraceMs, now, limit) as SqlRow[];
      const claims: WorkspaceDeletionClaim[] = [];
      for (const row of rows) {
        const deletionSecret = secret();
        const claimExpiresAtMs = now + claimTtl;
        const claimed = this.#db
          .prepare(`UPDATE workspace_manifest_candidates
                    SET state = 'DELETING', deletion_secret_hash = ?,
                        deletion_claim_expires_at_ms = ?, deleting_at_ms = COALESCE(deleting_at_ms, ?)
                    WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?
                      AND state IN ('ORPHANED', 'DELETING')
                      AND NOT EXISTS (
                        SELECT 1 FROM workspace_session_state session
                        WHERE session.org_id = workspace_manifest_candidates.org_id
                          AND session.agent_id = workspace_manifest_candidates.agent_id
                          AND session.session_id = workspace_manifest_candidates.session_id
                          AND session.current_manifest_generation = workspace_manifest_candidates.manifest_generation
                      )`)
          .run(
            secretHash("workspace-deletion", deletionSecret),
            claimExpiresAtMs,
            now,
            text(row, "org_id"),
            text(row, "agent_id"),
            text(row, "session_id"),
            number(row, "manifest_generation"),
          );
        if (claimed.changes !== 1) continue;
        claims.push({
          orgId: text(row, "org_id"),
          agentId: text(row, "agent_id"),
          sessionId: text(row, "session_id"),
          manifestId: text(row, "manifest_id"),
          objectKey: text(row, "object_key"),
          bundleDigest: text(row, "bundle_digest"),
          bundleByteSize: number(row, "bundle_byte_size"),
          deletionSecret,
          claimExpiresAtMs,
        } as WorkspaceDeletionClaim);
      }
      return claims;
    });
  }

  completeWorkspaceDeletion(
    claim: WorkspaceDeletionClaim,
    confirmObjectAbsent: () => boolean,
  ): WorkspaceCandidateSnapshot {
    if (typeof confirmObjectAbsent !== "function") {
      throw new AuthorityError("INVALID_ARGUMENT", "confirmObjectAbsent must be a synchronous trusted callback");
    }
    return this.#write(() => {
      const now = this.#now();
      this.#requireNoWorkspaceMaintenance(now);
      const key = keyParams(claim);
      const row = this.#db
        .prepare(`SELECT candidate.*, session.current_manifest_generation
                  FROM workspace_manifest_candidates candidate
                  JOIN workspace_session_state session USING(org_id, agent_id, session_id)
                  WHERE candidate.org_id = ? AND candidate.agent_id = ? AND candidate.session_id = ?
                    AND candidate.manifest_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId, required(claim.manifestId, "manifestId")) as SqlRow | undefined;
      if (
        !row || text(row, "state") !== "DELETING" ||
        text(row, "object_key") !== claim.objectKey ||
        text(row, "bundle_digest") !== claim.bundleDigest ||
        number(row, "bundle_byte_size") !== claim.bundleByteSize ||
        nullableNumber(row, "current_manifest_generation") === number(row, "manifest_generation") ||
        !sameSecret(row.deletion_secret_hash, "workspace-deletion", claim.deletionSecret)
      ) {
        throw new AuthorityError("WORKSPACE_DELETE_NOT_ALLOWED", "invalid or current Workspace deletion claim");
      }
      if (number(row, "deletion_claim_expires_at_ms") <= now || claim.claimExpiresAtMs <= now) {
        throw new AuthorityError("WORKSPACE_CLAIM_EXPIRED", "Workspace deletion claim expired");
      }
      if (confirmObjectAbsent() !== true) {
        throw new AuthorityError("WORKSPACE_DELETE_NOT_ALLOWED", "Workspace object is not confirmed absent");
      }
      const deleted = this.#db
        .prepare(`UPDATE workspace_manifest_candidates
                  SET state = 'DELETED', deletion_secret_hash = NULL,
                      deletion_claim_expires_at_ms = NULL, deleted_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND manifest_generation = ? AND state = 'DELETING'`)
        .run(
          now,
          key.orgId,
          key.agentId,
          key.sessionId,
          number(row, "manifest_generation"),
        );
      if (deleted.changes !== 1) {
        throw new AuthorityError("WORKSPACE_DELETE_NOT_ALLOWED", "Workspace deletion claim lost its state");
      }
      const updated = this.#db
        .prepare(`SELECT * FROM workspace_manifest_candidates
                  WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?`)
        .get(key.orgId, key.agentId, key.sessionId, number(row, "manifest_generation")) as SqlRow;
      return this.#workspaceCandidateSnapshot(updated);
    });
  }

  appendPendingTranscript(lease: MutationLease, append: TranscriptAppend): number {
    const entryId = required(append.entryId, "entryId");
    const parentEntryId = append.parentEntryId === null ? null : required(append.parentEntryId, "parentEntryId");
    const expectedLeafId =
      append.expectedLeafId === null ? null : required(append.expectedLeafId, "expectedLeafId");
    const nextLeafId = append.nextLeafId === null ? null : required(append.nextLeafId, "nextLeafId");
    if (parentEntryId !== expectedLeafId) {
      throw new AuthorityError("INVALID_ARGUMENT", "parentEntryId must equal expectedLeafId");
    }
    const entryJson = json(append.entry, "entry");
    return this.#write(() => {
      const now = this.#now();
      const mutation = this.#requireMutation(lease, now);
      if (text(mutation, "authority_scope") !== "ROUTE") {
        throw new AuthorityError("INVALID_ARGUMENT", "route-less Workspace Admin cannot append Transcript entries");
      }
      // A TURN is append-only: its visible head must advance to the entry it is
      // staging. Tree navigation (including a forged `leaf` entry passed directly to
      // SessionStorage.appendEntry) belongs to an explicit ADMIN mutation. Enforce the
      // invariant here rather than trusting the pi adapter or the caller's entry type.
      if (text(mutation, "kind") === "TURN" && nextLeafId !== entryId) {
        throw new AuthorityError(
          "INVALID_ARGUMENT",
          "TURN transcript appends must advance the leaf to the staged entry",
        );
      }
      if (nullableText(mutation, "pending_leaf_id") !== expectedLeafId) {
        throw new AuthorityError("TRANSCRIPT_HEAD_CONFLICT", "pending Transcript leaf changed before append");
      }
      const duplicate = this.#db
        .prepare(`SELECT entry_id FROM transcript_entries WHERE entry_id = ?
                  UNION ALL SELECT entry_id FROM pending_transcript_entries WHERE entry_id = ? LIMIT 1`)
        .get(entryId, entryId);
      if (duplicate) throw new AuthorityError("DUPLICATE_ENTRY", `entry ${entryId} already exists`);
      if (parentEntryId !== null && !this.#entryVisibleToMutation(lease, parentEntryId)) {
        throw new AuthorityError("ENTRY_NOT_VISIBLE", `parent entry ${parentEntryId} is not visible to this mutation`);
      }
      const row = this.#db
        .prepare("SELECT COALESCE(MAX(sequence), 0) + 1 AS next_sequence FROM pending_transcript_entries WHERE turn_id = ?")
        .get(lease.turnId) as SqlRow;
      const sequence = number(row, "next_sequence");
      this.#db
        .prepare(`INSERT INTO pending_transcript_entries
          (turn_id, sequence, entry_id, parent_entry_id, entry_json, created_at_ms)
          VALUES (?, ?, ?, ?, ?, ?)`)
        .run(lease.turnId, sequence, entryId, parentEntryId, entryJson, now);
      if (nextLeafId !== null && nextLeafId !== entryId && !this.#entryVisibleToMutation(lease, nextLeafId)) {
        throw new AuthorityError("ENTRY_NOT_VISIBLE", `next leaf ${nextLeafId} is not visible to this mutation`);
      }
      this.#db.prepare("UPDATE mutations SET pending_leaf_id = ? WHERE turn_id = ?").run(nextLeafId, lease.turnId);
      return sequence;
    });
  }

  setPendingLeaf(lease: MutationLease, entryId: string | null): void {
    const leaf = entryId === null ? null : required(entryId, "entryId");
    this.#write(() => {
      const now = this.#now();
      const mutation = this.#requireMutation(lease, now);
      if (text(mutation, "authority_scope") !== "ROUTE") {
        throw new AuthorityError("INVALID_ARGUMENT", "route-less Workspace Admin cannot navigate Transcript state");
      }
      if (text(mutation, "kind") !== "ADMIN") {
        throw new AuthorityError("INVALID_ARGUMENT", "setPendingLeaf requires an ADMIN tree-navigation mutation");
      }
      if (leaf !== null && !this.#entryVisibleToMutation(lease, leaf)) {
        throw new AuthorityError("ENTRY_NOT_VISIBLE", `leaf entry ${leaf} is not visible to this mutation`);
      }
      this.#db.prepare("UPDATE mutations SET pending_leaf_id = ? WHERE turn_id = ?").run(leaf, lease.turnId);
    });
  }

  #entryVisibleToMutation(lease: MutationLease, entryId: string): boolean {
    const key = keyParams(lease);
    return Boolean(
      this.#db
        .prepare(`SELECT entry_id FROM transcript_entries
                  WHERE entry_id = ? AND org_id = ? AND agent_id = ? AND session_id = ?
                  UNION ALL SELECT entry_id FROM pending_transcript_entries
                  WHERE entry_id = ? AND turn_id = ? LIMIT 1`)
        .get(entryId, key.orgId, key.agentId, key.sessionId, entryId, lease.turnId),
    );
  }

  readCommittedTranscript(key: SessionKey): readonly VisibleTranscriptEntry[] {
    const params = keyParams(key);
    return this.#read(() => {
      const rows = this.#db
        .prepare(`SELECT *, 'COMMITTED' AS visibility FROM transcript_entries
                  WHERE org_id = ? AND agent_id = ? AND session_id = ? ORDER BY session_sequence`)
        .all(params.orgId, params.agentId, params.sessionId) as SqlRow[];
      return rows.map((row) => this.#transcriptRow(row, "COMMITTED"));
    });
  }

  readVisibleTranscript(lease: MutationLease): readonly VisibleTranscriptEntry[] {
    return this.#write(() => {
      const mutation = this.#requireMutation(lease, this.#now());
      if (text(mutation, "authority_scope") !== "ROUTE") {
        throw new AuthorityError("INVALID_ARGUMENT", "route-less Workspace Admin has no pending Transcript view");
      }
      const committed = [...this.readCommittedTranscript(lease)];
      const pending = this.#db
        .prepare(`SELECT p.*, m.org_id, m.agent_id, m.session_id, m.actor_id, m.trace_id,
                         m.generation, m.config_revision
                  FROM pending_transcript_entries p JOIN mutations m USING(turn_id)
                  WHERE p.turn_id = ? AND p.visibility = 'PENDING' ORDER BY p.sequence`)
        .all(lease.turnId) as SqlRow[];
      for (const row of pending) {
        committed.push({
          orgId: text(row, "org_id"),
          agentId: text(row, "agent_id"),
          sessionId: text(row, "session_id"),
          entryId: text(row, "entry_id"),
          parentEntryId: nullableText(row, "parent_entry_id"),
          turnId: text(row, "turn_id"),
          turnSequence: number(row, "sequence"),
          sessionSequence: null,
          actorId: text(row, "actor_id"),
          traceId: text(row, "trace_id"),
          generation: number(row, "generation"),
          configRevision: text(row, "config_revision"),
          state: "PENDING",
          entry: JSON.parse(text(row, "entry_json")) as unknown,
        });
      }
      return committed;
    });
  }

  #transcriptRow(row: SqlRow, state: "COMMITTED"): VisibleTranscriptEntry {
    return {
      orgId: text(row, "org_id"),
      agentId: text(row, "agent_id"),
      sessionId: text(row, "session_id"),
      entryId: text(row, "entry_id"),
      parentEntryId: nullableText(row, "parent_entry_id"),
      turnId: text(row, "turn_id"),
      turnSequence: number(row, "turn_sequence"),
      sessionSequence: number(row, "session_sequence"),
      actorId: text(row, "actor_id"),
      traceId: text(row, "trace_id"),
      generation: number(row, "generation"),
      configRevision: text(row, "config_revision"),
      state,
      entry: JSON.parse(text(row, "entry_json")) as unknown,
    };
  }

  planWorkspaceRestore(lease: MutationLease): WorkspaceRestorePlan {
    return this.#write(() => {
      const now = this.#now();
      const mutation = this.#requireMutation(lease, now);
      if (
        text(mutation, "authority_scope") !== "SESSION" ||
        text(mutation, "kind") !== "ADMIN" ||
        text(mutation, "purpose") !== "WORKSPACE_RESTORE"
      ) {
        throw new AuthorityError("INVALID_ARGUMENT", "Workspace restore planning requires WORKSPACE_RESTORE authority");
      }
      const key = keyParams(lease);
      const operation = this.#db
        .prepare("SELECT * FROM workspace_operations WHERE mutation_id = ? AND state = 'RUNNING'")
        .get(lease.turnId) as SqlRow | undefined;
      if (!operation) throw new AuthorityError("MUTATION_NOT_RUNNING", "Workspace restore operation is not running");
      const restoreDestinationRoot = nullableText(operation, "restore_destination_root");
      const restoreStagingRoot = nullableText(operation, "restore_staging_root");
      if ((restoreDestinationRoot === null) !== (restoreStagingRoot === null)) {
        throw new Error("corrupt Workspace restore operation has a partial physical-root binding");
      }
      if (
        restoreDestinationRoot !== null &&
        restoreStagingRoot !== preparedRouteRestoreStagingRoot(restoreDestinationRoot)
      ) {
        throw new Error("corrupt Workspace restore operation has a non-deterministic staging root");
      }
      const workspace = this.#ensureWorkspaceSessionState(key);
      const workspaceState = text(workspace, "state") as WorkspaceState;
      if (workspaceState !== "PRESENT") {
        return Object.freeze({
          ...key,
          kind: "CLEAN",
          operationId: text(operation, "operation_id"),
          expectedWorkspaceRevision: number(workspace, "revision"),
          workspaceState,
          restoreDestinationRoot,
          restoreStagingRoot,
        }) as WorkspaceRestorePlan;
      }
      const generation = number(workspace, "current_manifest_generation");
      const candidate = this.#db
        .prepare(`SELECT * FROM workspace_manifest_candidates
                  WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?`)
        .get(key.orgId, key.agentId, key.sessionId, generation) as SqlRow | undefined;
      if (!candidate || text(candidate, "state") !== "READY") {
        throw new AuthorityError("WORKSPACE_CANDIDATE_STATE", "current Workspace candidate is not READY");
      }
      return Object.freeze({
        ...key,
        kind: "BUNDLE",
        operationId: text(operation, "operation_id"),
        expectedWorkspaceRevision: number(workspace, "revision"),
        manifestId: text(candidate, "manifest_id"),
        manifestGeneration: number(candidate, "manifest_generation"),
        objectKey: text(candidate, "object_key"),
        bundleDigest: text(candidate, "bundle_digest"),
        bundleByteSize: number(candidate, "bundle_byte_size"),
        fileCount: number(candidate, "file_count"),
        directoryCount: number(candidate, "directory_count"),
        baseImageDigest: text(candidate, "base_image_digest"),
        restoreDestinationRoot,
        restoreStagingRoot,
      }) as WorkspaceRestorePlan;
    });
  }

  finishMutation(
    lease: MutationLease,
    publication: {
      /** Only a READY candidate owned by this mutation can become current. */
      readonly workspaceCandidate?: WorkspaceCandidateClaim;
      /** A restore plan is pinned before bytes are read and hydrated into staging. */
      readonly workspaceRestore?: WorkspaceRestorePlan;
      /** Only route-less WORKSPACE_EXPIRE authority may clear a durable pointer. */
      readonly expireWorkspace?: true;
      readonly effectIntents?: readonly EffectIntent[];
    } = {},
  ): { readonly committedAtMs: number; readonly transcriptEntries: number; readonly effectIntents: number } {
    const workspaceActions = Number(publication.workspaceCandidate !== undefined) +
      Number(publication.workspaceRestore !== undefined) + Number(publication.expireWorkspace === true);
    if (workspaceActions > 1) {
      throw new AuthorityError("INVALID_ARGUMENT", "a mutation may perform only one Workspace completion action");
    }
    const effects = (publication.effectIntents ?? []).map((effect, index) => ({
      effectId: required(effect.effectId, "effectId"),
      idempotencyKey: required(effect.idempotencyKey, "idempotencyKey", 4_096),
      kind: required(effect.kind, "effect kind"),
      payloadJson: json(effect.payload, `effectIntents[${index}].payload`),
      sequence: index + 1,
    }));
    return this.#write(() => {
      const now = this.#now();
      const mutation = this.#requireMutation(lease, now);
      const key = keyParams(lease);
      const pending = this.#db
        .prepare("SELECT * FROM pending_transcript_entries WHERE turn_id = ? AND visibility = 'PENDING' ORDER BY sequence")
        .all(lease.turnId) as SqlRow[];
      const routeGeneration = nullableNumber(mutation, "generation");
      if (text(mutation, "authority_scope") === "SESSION" && (pending.length > 0 || effects.length > 0)) {
        throw new AuthorityError(
          "INVALID_ARGUMENT",
          "route-less Workspace Admin authority cannot publish Transcript entries or external effects",
        );
      }
      if ((pending.length > 0 || effects.length > 0) && routeGeneration === null) {
        throw new Error("corrupt authority: route publication has no generation");
      }
      const max = this.#db
        .prepare(`SELECT COALESCE(MAX(session_sequence), 0) AS max_sequence FROM transcript_entries
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow;
      let sessionSequence = number(max, "max_sequence");
      for (const entry of pending) {
        sessionSequence += 1;
        this.#db
          .prepare(`INSERT INTO transcript_entries
            (entry_id, org_id, agent_id, session_id, turn_id, turn_sequence,
             session_sequence, parent_entry_id, actor_id, trace_id, generation,
             config_revision, entry_json, committed_at_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
          .run(
            text(entry, "entry_id"),
            key.orgId,
            key.agentId,
            key.sessionId,
            lease.turnId,
            number(entry, "sequence"),
            sessionSequence,
            nullableText(entry, "parent_entry_id"),
            text(mutation, "actor_id"),
            text(mutation, "trace_id"),
            routeGeneration!,
            text(mutation, "config_revision"),
            text(entry, "entry_json"),
            now,
          );
      }

      const workspace = this.#ensureWorkspaceSessionState(key);
      const previousManifestId = nullableText(workspace, "workspace_manifest_id");
      const previousManifestGeneration = nullableNumber(workspace, "current_manifest_generation");
      const workspaceBaseMatches =
        previousManifestId === nullableText(mutation, "workspace_base_manifest_id") &&
        number(workspace, "revision") === number(mutation, "workspace_base_revision");
      let nextWorkspaceManifestId: string | null | undefined;

      if (publication.workspaceCandidate !== undefined) {
        if (!workspaceBaseMatches) {
          throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "Workspace changed since candidate mutation admission");
        }
        if (
          !(
            text(mutation, "kind") === "TURN" ||
            (text(mutation, "authority_scope") === "SESSION" &&
              ["WORKSPACE_UPLOAD", "WORKSPACE_EVICT_CAPTURE"].includes(text(mutation, "purpose")))
          )
        ) {
          throw new AuthorityError("INVALID_ARGUMENT", "this mutation cannot publish a Workspace candidate");
        }
        this.#requireNoWorkspaceMaintenance(now);
        const claim = publication.workspaceCandidate;
        const claimKey = keyParams(claim);
        const candidate = this.#db
          .prepare(`SELECT * FROM workspace_manifest_candidates
                    WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?`)
          .get(key.orgId, key.agentId, key.sessionId, manifestGeneration(claim.manifestGeneration)) as SqlRow | undefined;
        if (
          claimKey.orgId !== key.orgId || claimKey.agentId !== key.agentId || claimKey.sessionId !== key.sessionId ||
          !candidate ||
          text(candidate, "state") !== "READY" ||
          text(candidate, "mutation_id") !== lease.turnId ||
          number(candidate, "deployment_epoch") !== lease.deploymentEpoch ||
          text(candidate, "manifest_id") !== claim.manifestId ||
          nullableText(candidate, "route_id") !== claim.routeId ||
          nullableNumber(candidate, "route_generation") !== claim.routeGeneration ||
          nullableText(candidate, "expected_prior_manifest_id") !== previousManifestId ||
          claim.expectedPriorManifestId !== previousManifestId ||
          text(candidate, "object_key") !== claim.objectKey ||
          text(candidate, "bundle_digest") !== claim.bundleDigest ||
          number(candidate, "bundle_byte_size") !== claim.bundleByteSize ||
          number(candidate, "file_count") !== claim.fileCount ||
          number(candidate, "directory_count") !== claim.directoryCount ||
          text(candidate, "base_image_digest") !== claim.baseImageDigest
        ) {
          throw new AuthorityError(
            "WORKSPACE_CANDIDATE_STATE",
            "Workspace publication requires the exact READY candidate owned by this mutation",
          );
        }
        if (previousManifestId !== null) {
          const orphaned = this.#db
            .prepare(`UPDATE workspace_manifest_candidates
                      SET state = 'ORPHANED', orphaned_at_ms = ?
                      WHERE org_id = ? AND agent_id = ? AND session_id = ?
                        AND manifest_id = ? AND state = 'READY'`)
            .run(now, key.orgId, key.agentId, key.sessionId, previousManifestId);
          if (orphaned.changes !== 1) {
            throw new AuthorityError("WORKSPACE_CANDIDATE_STATE", "previous current candidate is not READY");
          }
        }
        const published = this.#db
          .prepare(`UPDATE workspace_session_state
                    SET state = 'PRESENT', current_manifest_generation = ?, revision = revision + 1,
                        last_published_at_ms = ?, last_used_at_ms = ?, expires_at_ms = ?, expired_at_ms = NULL
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND revision = ? AND current_manifest_generation IS ?`)
          .run(
            claim.manifestGeneration,
            now,
            now,
            now + WORKSPACE_RETENTION_MS,
            key.orgId,
            key.agentId,
            key.sessionId,
            number(mutation, "workspace_base_revision"),
            previousManifestGeneration,
          );
        if (published.changes !== 1) {
          throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "Workspace pointer changed during publication");
        }
        if (text(mutation, "purpose") === "WORKSPACE_EVICT_CAPTURE") {
          const retirementId = nullableText(mutation, "retirement_id");
          const targetRouteId = nullableText(mutation, "target_route_id");
          const retirement = retirementId === null
            ? undefined
            : this.#db.prepare("SELECT * FROM route_retirements WHERE retirement_id = ?").get(retirementId) as
              | SqlRow
              | undefined;
          if (
            !retirement || text(retirement, "state") !== "FROZEN" ||
            text(retirement, "route_id") !== targetRouteId ||
            text(retirement, "org_id") !== key.orgId || text(retirement, "agent_id") !== key.agentId ||
            text(retirement, "session_id") !== key.sessionId ||
            number(retirement, "expected_workspace_revision") !== number(mutation, "workspace_base_revision") ||
            nullableText(retirement, "expected_manifest_id") !== previousManifestId ||
            nullableText(retirement, "base_image_digest") !== claim.baseImageDigest
          ) {
            throw new AuthorityError(
              "ROUTE_RETIREMENT_STATE",
              "eviction publication requires the exact FROZEN retirement binding",
            );
          }
          const captured = this.#db
            .prepare(`UPDATE route_retirements
                      SET state = 'CAPTURED', captured_manifest_id = ?, captured_workspace_revision = ?,
                          outcome = 'CAPTURED', updated_at_ms = ?
                      WHERE retirement_id = ? AND state = 'FROZEN'`)
            .run(claim.manifestId, number(mutation, "workspace_base_revision") + 1, now, retirementId);
          if (captured.changes !== 1) {
            throw new AuthorityError("ROUTE_RETIREMENT_STATE", "retirement lost FROZEN state during publication");
          }
        }
        nextWorkspaceManifestId = claim.manifestId;
      } else if (publication.workspaceRestore !== undefined) {
        if (
          text(mutation, "authority_scope") !== "SESSION" ||
          text(mutation, "purpose") !== "WORKSPACE_RESTORE" ||
          !workspaceBaseMatches
        ) {
          throw new AuthorityError("WORKSPACE_RESTORE_STALE", "Workspace restore mutation is stale");
        }
        const plan = publication.workspaceRestore;
        const planKey = keyParams(plan);
        const operation = this.#db
          .prepare(`SELECT * FROM workspace_operations
                    WHERE mutation_id = ? AND kind = 'RESTORE' AND state = 'RUNNING'`)
          .get(lease.turnId) as SqlRow | undefined;
        if (
          planKey.orgId !== key.orgId || planKey.agentId !== key.agentId || planKey.sessionId !== key.sessionId ||
          !operation || text(operation, "operation_id") !== plan.operationId ||
          nullableText(operation, "restore_destination_root") !== plan.restoreDestinationRoot ||
          nullableText(operation, "restore_staging_root") !== plan.restoreStagingRoot ||
          plan.expectedWorkspaceRevision !== number(workspace, "revision")
        ) {
          throw new AuthorityError("WORKSPACE_RESTORE_STALE", "Workspace restore plan no longer matches authority");
        }
        if (plan.kind === "CLEAN") {
          if (text(workspace, "state") !== plan.workspaceState || text(workspace, "state") === "PRESENT") {
            throw new AuthorityError("WORKSPACE_RESTORE_STALE", "clean restore plan no longer matches Workspace state");
          }
        } else {
          const candidate = this.#db
            .prepare(`SELECT * FROM workspace_manifest_candidates
                      WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_generation = ?`)
            .get(key.orgId, key.agentId, key.sessionId, manifestGeneration(plan.manifestGeneration)) as SqlRow | undefined;
          if (
            text(workspace, "state") !== "PRESENT" ||
            previousManifestGeneration !== plan.manifestGeneration ||
            previousManifestId !== plan.manifestId ||
            !candidate || text(candidate, "state") !== "READY" ||
            text(candidate, "manifest_id") !== plan.manifestId ||
            text(candidate, "object_key") !== plan.objectKey ||
            text(candidate, "bundle_digest") !== plan.bundleDigest ||
            number(candidate, "bundle_byte_size") !== plan.bundleByteSize ||
            number(candidate, "file_count") !== plan.fileCount ||
            number(candidate, "directory_count") !== plan.directoryCount ||
            text(candidate, "base_image_digest") !== plan.baseImageDigest
          ) {
            throw new AuthorityError("WORKSPACE_RESTORE_STALE", "restore plan does not name the current READY candidate");
          }
          const touched = this.#db
            .prepare(`UPDATE workspace_session_state
                      SET revision = revision + 1, last_used_at_ms = ?, expires_at_ms = ?
                      WHERE org_id = ? AND agent_id = ? AND session_id = ?
                        AND state = 'PRESENT' AND revision = ? AND current_manifest_generation = ?`)
            .run(
              now,
              now + WORKSPACE_RETENTION_MS,
              key.orgId,
              key.agentId,
              key.sessionId,
              plan.expectedWorkspaceRevision,
              plan.manifestGeneration,
            );
          if (touched.changes !== 1) {
            throw new AuthorityError("WORKSPACE_RESTORE_STALE", "Workspace changed at restore completion");
          }
        }
        const preparedRouteId = nullableText(mutation, "target_route_id");
        if (preparedRouteId !== null) {
          const target = this.#db
            .prepare(`SELECT route.state AS route_state, execution.prepared_route_id
                      FROM route_generations route
                      JOIN platform_session_execution execution USING(org_id, agent_id, session_id)
                      WHERE route.route_id = ?`)
            .get(preparedRouteId) as SqlRow | undefined;
          const installedWorkspace = this.#ensureWorkspaceSessionState(key);
          if (
            !target || text(target, "route_state") !== "PREPARED" ||
            nullableText(target, "prepared_route_id") !== preparedRouteId ||
            nullableText(installedWorkspace, "workspace_manifest_id") !== previousManifestId
          ) {
            throw new AuthorityError("PREPARED_RESTORE_REQUIRED", "prepared route changed before restore attestation");
          }
          this.#db
            .prepare(`INSERT INTO prepared_workspace_restores
              (route_id, operation_id, org_id, agent_id, session_id, manifest_id,
               workspace_revision, installed_at_ms)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
            .run(
              preparedRouteId,
              text(operation, "operation_id"),
              key.orgId,
              key.agentId,
              key.sessionId,
              previousManifestId,
              number(installedWorkspace, "revision"),
              now,
            );
        }
      } else if (publication.expireWorkspace === true) {
        if (
          text(mutation, "authority_scope") !== "SESSION" ||
          text(mutation, "purpose") !== "WORKSPACE_EXPIRE" ||
          text(mutation, "principal_kind") !== "SERVICE" ||
          !workspaceBaseMatches
        ) {
          throw new AuthorityError("INVALID_ARGUMENT", "Workspace expiry requires current service Admin authority");
        }
        this.#requireNoWorkspaceMaintenance(now);
        if (text(workspace, "state") !== "PRESENT" || previousManifestId === null) {
          throw new AuthorityError("WORKSPACE_NOT_PRESENT", "only a PRESENT Workspace can expire");
        }
        if (number(workspace, "expires_at_ms") > now) {
          throw new AuthorityError("WORKSPACE_NOT_EXPIRED", "Workspace retention deadline has not elapsed");
        }
        const orphaned = this.#db
          .prepare(`UPDATE workspace_manifest_candidates
                    SET state = 'ORPHANED', orphaned_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND manifest_id = ? AND state = 'READY'`)
          .run(now, key.orgId, key.agentId, key.sessionId, previousManifestId);
        if (orphaned.changes !== 1) {
          throw new AuthorityError("WORKSPACE_CANDIDATE_STATE", "expiring candidate is not READY");
        }
        const expired = this.#db
          .prepare(`UPDATE workspace_session_state
                    SET state = 'EXPIRED', current_manifest_generation = NULL,
                        revision = revision + 1, expires_at_ms = NULL, expired_at_ms = ?
                    WHERE org_id = ? AND agent_id = ? AND session_id = ?
                      AND state = 'PRESENT' AND revision = ? AND current_manifest_generation = ?`)
          .run(
            now,
            key.orgId,
            key.agentId,
            key.sessionId,
            number(mutation, "workspace_base_revision"),
            previousManifestGeneration,
          );
        if (expired.changes !== 1) {
          throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "Workspace changed during expiry");
        }
        nextWorkspaceManifestId = null;
      }
      if (nextWorkspaceManifestId !== undefined) {
        this.#db
          .prepare(`INSERT INTO workspace_publications
            (turn_id, org_id, agent_id, session_id, previous_manifest_id, manifest_id, published_at_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?)`)
          .run(
            lease.turnId,
            key.orgId,
            key.agentId,
            key.sessionId,
            previousManifestId,
            nextWorkspaceManifestId,
            now,
          );
      }
      for (const effect of effects) {
        this.#db
          .prepare(`INSERT INTO effect_outbox
            (effect_id, org_id, agent_id, session_id, turn_id, sequence, actor_id,
             trace_id, generation, config_revision, idempotency_key, kind, payload_json,
             status, published_at_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DISPATCHABLE', ?)`)
          .run(
            effect.effectId,
            key.orgId,
            key.agentId,
            key.sessionId,
            lease.turnId,
            effect.sequence,
            text(mutation, "actor_id"),
            text(mutation, "trace_id"),
            routeGeneration!,
            text(mutation, "config_revision"),
            effect.idempotencyKey,
            effect.kind,
            effect.payloadJson,
            now,
          );
      }
      const advanced = this.#db
        .prepare(`UPDATE platform_session_execution SET committed_leaf_id = ?,
                    workspace_manifest_id = CASE WHEN ? = 1 THEN ? ELSE workspace_manifest_id END,
                    revision = revision + 1, running_mutation_id = NULL,
                    running_mutation_expires_at_ms = NULL, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                    AND running_mutation_id = ?`)
        .run(
          nullableText(mutation, "pending_leaf_id"),
          nextWorkspaceManifestId !== undefined ? 1 : 0,
          nextWorkspaceManifestId ?? null,
          now,
          key.orgId,
          key.agentId,
          key.sessionId,
          lease.turnId,
        );
      if (advanced.changes !== 1) {
        throw new AuthorityError("MUTATION_NOT_RUNNING", "Session running marker no longer names this mutation");
      }
      this.#db
        .prepare("UPDATE mutations SET status = 'COMMITTED', finished_at_ms = ? WHERE turn_id = ?")
        .run(now, lease.turnId);
      this.#db
        .prepare(`UPDATE pending_transcript_entries SET visibility = 'COMMITTED', finalized_at_ms = ?
                  WHERE turn_id = ? AND visibility = 'PENDING'`)
        .run(now, lease.turnId);
      return { committedAtMs: now, transcriptEntries: pending.length, effectIntents: effects.length };
    });
  }

  abortMutation(lease: MutationLease, reason: string): boolean {
    const abortReason = required(reason, "abort reason", 4_096);
    return this.#write(() => {
      const row = this.#db.prepare("SELECT * FROM mutations WHERE turn_id = ?").get(lease.turnId) as SqlRow | undefined;
      if (!row || !sameSecret(row.lease_secret_hash, "mutation", lease.leaseSecret)) {
        throw new AuthorityError("INVALID_LEASE", "invalid mutation lease");
      }
      const status = text(row, "status") as MutationStatus;
      if (status !== "RUNNING") return false;
      const now = this.#now();
      try {
        this.#requireMutation(lease, now);
      } catch (error) {
        if (!(error instanceof AuthorityError)) throw error;
        const terminal =
          error.code === "STALE_GENERATION" || error.code === "ROUTE_NOT_CURRENT"
            ? { status: "STALE", reason: "STALE_GENERATION" }
            : error.code === "LEASE_EXPIRED" || error.code === "ROUTE_EXPIRED"
              ? { status: "EXPIRED", reason: error.code }
              : undefined;
        if (!terminal) throw error;
        this.#db
          .prepare("UPDATE mutations SET status = ?, abort_reason = ?, finished_at_ms = ? WHERE turn_id = ?")
          .run(terminal.status, terminal.reason, now, lease.turnId);
        this.#clearRunningMutation(lease, now);
        this.#db
          .prepare(`UPDATE pending_transcript_entries SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = ?
                    WHERE turn_id = ? AND visibility = 'PENDING'`)
          .run(now, terminal.reason, lease.turnId);
        return false;
      }
      this.#db
        .prepare("UPDATE mutations SET status = 'ABORTED', abort_reason = ?, finished_at_ms = ? WHERE turn_id = ?")
        .run(abortReason, now, lease.turnId);
      this.#clearRunningMutation(lease, now);
      this.#db
        .prepare(`UPDATE pending_transcript_entries SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = ?
                  WHERE turn_id = ? AND visibility = 'PENDING'`)
        .run(now, abortReason, lease.turnId);
      this.#retireTaintedTurnRoute(row, now);
      return true;
    });
  }

  failWorkspaceOperation(lease: MutationLease, errorCodeValue: string, detail: string): void {
    const errorCode = required(errorCodeValue, "Workspace errorCode", 128);
    if (!/^[A-Z][A-Z0-9_]*$/.test(errorCode)) {
      throw new AuthorityError("INVALID_ARGUMENT", "Workspace errorCode must be an uppercase stable identifier");
    }
    const errorDetail = required(detail, "Workspace error detail", 4_096);
    this.#write(() => {
      const now = this.#now();
      this.#requireMutation(lease, now);
      const failed = this.#db
        .prepare(`UPDATE workspace_operations
                  SET state = 'FAILED', error_code = ?, error_detail = ?, finished_at_ms = ?
                  WHERE mutation_id = ? AND state = 'RUNNING'`)
        .run(errorCode, errorDetail, now, lease.turnId);
      if (failed.changes !== 1) {
        throw new AuthorityError("INVALID_ARGUMENT", "mutation has no running Workspace operation");
      }
      this.#db
        .prepare(`UPDATE pending_transcript_entries
                  SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = ?
                  WHERE turn_id = ? AND visibility = 'PENDING'`)
        .run(now, errorCode, lease.turnId);
      this.#db
        .prepare(`UPDATE mutations
                  SET status = 'ABORTED', abort_reason = ?, finished_at_ms = ?
                  WHERE turn_id = ? AND status = 'RUNNING'`)
        .run(errorCode, now, lease.turnId);
      this.#retireTaintedTurnRoute(this.#db.prepare("SELECT * FROM mutations WHERE turn_id = ?").get(lease.turnId) as SqlRow, now);
      this.#clearRunningMutation(lease, now);
    });
  }

  #requireMutation(lease: MutationLease, now: number): SqlRow {
    const key = keyParams(lease);
    const row = this.#db.prepare("SELECT * FROM mutations WHERE turn_id = ?").get(lease.turnId) as SqlRow | undefined;
    if (
      !row ||
      text(row, "org_id") !== key.orgId ||
      text(row, "agent_id") !== key.agentId ||
      text(row, "session_id") !== key.sessionId ||
      text(row, "kind") !== lease.kind ||
      text(row, "purpose") !== lease.purpose ||
      text(row, "authority_scope") !== lease.authorityScope ||
      number(row, "deployment_epoch") !== lease.deploymentEpoch ||
      lease.deploymentEpoch !== this.#deploymentEpoch() ||
      nullableText(row, "route_id") !== lease.routeId ||
      nullableNumber(row, "generation") !== lease.generation ||
      text(row, "config_revision") !== lease.configRevision ||
      nullableText(row, "model_profile_id") !== lease.modelProfileId ||
      nullableText(row, "model_profile_digest") !== lease.modelProfileDigest ||
      text(row, "actor_id") !== lease.actorId ||
      nullableText(row, "actor_assertion_id") !== lease.actorAssertionId ||
      text(row, "trace_id") !== lease.traceId ||
      number(row, "workspace_base_revision") !== lease.expectedWorkspaceRevision ||
      nullableText(row, "workspace_base_manifest_id") !== lease.expectedWorkspaceManifestId ||
      nullableText(row, "target_route_id") !== lease.targetRouteId ||
      nullableText(row, "retirement_id") !== lease.retirementId ||
      !sameSecret(row.lease_secret_hash, "mutation", lease.leaseSecret)
    ) {
      throw new AuthorityError("INVALID_LEASE", "invalid mutation lease");
    }
    const status = text(row, "status") as MutationStatus;
    if (status === "STALE") throw new AuthorityError("STALE_GENERATION", "mutation generation was superseded");
    if (status === "EXPIRED") {
      throw new AuthorityError("LEASE_EXPIRED", "mutation lease expired");
    }
    if (number(row, "lease_expires_at_ms") <= now) {
      this.#db
        .prepare(`UPDATE pending_transcript_entries SET visibility = 'ABORTED', finalized_at_ms = ?,
                    abort_reason = 'LEASE_EXPIRED'
                  WHERE turn_id = ? AND visibility = 'PENDING'`)
        .run(now, lease.turnId);
      this.#db
        .prepare(`UPDATE mutations SET status = 'EXPIRED', abort_reason = 'LEASE_EXPIRED', finished_at_ms = ?
                  WHERE turn_id = ? AND status = 'RUNNING'`)
        .run(now, lease.turnId);
      this.#retireTaintedTurnRoute(row, now);
      this.#clearRunningMutation(lease, now);
      throw new AuthorityError("LEASE_EXPIRED", "mutation lease expired");
    }
    if (status !== "RUNNING") throw new AuthorityError("MUTATION_NOT_RUNNING", `mutation is ${status}`);
    this.#requireActiveProductSession(key);
    if (text(row, "principal_kind") === "ACTOR") {
      try {
        const expectedAction = text(row, "kind") === "TURN"
          ? "SESSION_MESSAGE"
          : text(row, "purpose") === "WORKSPACE_UPLOAD"
            ? "SESSION_UPLOAD"
            : "SESSION_RESTORE";
        this.#requireActorAssertion(text(row, "actor_assertion_id"), key, now, expectedAction);
      } catch (error) {
        if (!(error instanceof AuthorityError) || error.code !== "ACTOR_ASSERTION_INVALID") throw error;
        this.#db
          .prepare(`UPDATE pending_transcript_entries
                    SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'ACTOR_ASSERTION_INVALID'
                    WHERE turn_id = ? AND visibility = 'PENDING'`)
          .run(now, lease.turnId);
        this.#db
          .prepare(`UPDATE mutations
                    SET status = 'ABORTED', abort_reason = 'ACTOR_ASSERTION_INVALID', finished_at_ms = ?
                    WHERE turn_id = ? AND status = 'RUNNING'`)
          .run(now, lease.turnId);
        this.#retireTaintedTurnRoute(row, now);
        this.#clearRunningMutation(lease, now);
        throw error;
      }
    }
    if (text(row, "authority_scope") === "ROUTE") {
      const current = this.#db
        .prepare(`SELECT s.current_route_id, s.current_generation, r.state, r.expires_at_ms, r.deployment_epoch
                  FROM platform_session_execution s
                  LEFT JOIN route_generations r ON r.route_id = s.current_route_id
                  WHERE s.org_id = ? AND s.agent_id = ? AND s.session_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId) as SqlRow | undefined;
      if (
        !current ||
        nullableText(current, "current_route_id") !== nullableText(row, "route_id") ||
        current.current_generation !== row.generation ||
        text(current, "state") !== "ACTIVE" ||
        number(current, "deployment_epoch") !== lease.deploymentEpoch
      ) {
        throw new AuthorityError("STALE_GENERATION", "mutation route generation is no longer current");
      }
      if (number(current, "expires_at_ms") <= now) throw new AuthorityError("ROUTE_EXPIRED", "route lease expired");
    } else {
      const workspace = this.#ensureWorkspaceSessionState(key);
      if (
        number(workspace, "revision") !== lease.expectedWorkspaceRevision ||
        nullableText(workspace, "workspace_manifest_id") !== lease.expectedWorkspaceManifestId
      ) {
        throw new AuthorityError("WORKSPACE_HEAD_CONFLICT", "route-less Admin Workspace precondition changed");
      }
    }
    return row;
  }

  #clearRunningMutation(keyValue: SessionKey & { readonly turnId: string }, now: number): void {
    const key = keyParams(keyValue);
    const turnId = required(keyValue.turnId, "turnId");
    this.#db
      .prepare(`UPDATE platform_session_execution
                SET running_mutation_id = NULL, running_mutation_expires_at_ms = NULL, updated_at_ms = ?
                WHERE org_id = ? AND agent_id = ? AND session_id = ?
                  AND running_mutation_id = ?`)
      .run(now, key.orgId, key.agentId, key.sessionId, turnId);
  }

  /**
   * A route Turn can mutate its live filesystem before it reaches a commit barrier.
   * Any terminal non-commit therefore retires that exact route in the same authority
   * transaction. Reusing it could publish bytes produced by an ABORTED Turn.
   */
  #retireTaintedTurnRoute(mutation: SqlRow, now: number): void {
    if (text(mutation, "authority_scope") !== "ROUTE" || text(mutation, "kind") !== "TURN") return;
    const routeId = nullableText(mutation, "route_id");
    if (routeId === null) throw new Error("corrupt route Turn has no route identity");
    const route = this.#db
      .prepare(`SELECT scope_id, scope_epoch, batch_id FROM route_generations WHERE route_id = ?`)
      .get(routeId) as SqlRow | undefined;
    if (!route) throw new Error("corrupt route Turn names no retained route");
    this.#db
      .prepare(`UPDATE route_generations SET state = 'RETIRED', retired_at_ms = ?
                WHERE route_id = ? AND state = 'ACTIVE'`)
      .run(now, routeId);
    this.#db
      .prepare(`UPDATE platform_session_execution
                SET current_route_id = NULL, current_generation = NULL,
                    current_route_expires_at_ms = NULL,
                    running_mutation_id = NULL, running_mutation_expires_at_ms = NULL,
                    updated_at_ms = ?
                WHERE org_id = ? AND agent_id = ? AND session_id = ?
                  AND current_route_id = ? AND current_generation = ?`)
      .run(
        now,
        text(mutation, "org_id"),
        text(mutation, "agent_id"),
        text(mutation, "session_id"),
        routeId,
        number(mutation, "generation"),
      );
    this.#finishActiveBatchAfterLastRoute({
      scopeId: text(route, "scope_id"),
      scopeEpoch: number(route, "scope_epoch"),
      batchId: text(route, "batch_id"),
    }, now);
  }

  #finishActiveBatchAfterLastRoute(
    route: { readonly scopeId: string; readonly scopeEpoch: number; readonly batchId: string },
    now: number,
  ): void {
    const remaining = this.#db
      .prepare("SELECT route_id FROM route_generations WHERE batch_id = ? AND state = 'ACTIVE' LIMIT 1")
      .get(route.batchId) as SqlRow | undefined;
    if (remaining) return;
    this.#db.prepare("UPDATE route_batches SET state = 'RETIRED' WHERE batch_id = ? AND state = 'ACTIVE'")
      .run(route.batchId);
    this.#db
      .prepare(`UPDATE route_scopes
                SET epoch = epoch + 1, state = 'IDLE', current_batch_id = NULL, updated_at_ms = ?
                WHERE scope_id = ? AND epoch = ? AND state = 'ACTIVE' AND current_batch_id = ?`)
      .run(now, route.scopeId, route.scopeEpoch, route.batchId);
  }

  getWorkspaceSession(keyValue: SessionKey): WorkspaceSessionSnapshot | null {
    const key = keyParams(keyValue);
    return this.#write(() => {
      const product = this.#db
        .prepare(`SELECT 1 FROM platform_session_execution
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(key.orgId, key.agentId, key.sessionId);
      if (!product) return null;
      const row = this.#ensureWorkspaceSessionState(key);
      return {
        ...key,
        state: text(row, "state") as WorkspaceState,
        nextManifestGeneration: number(row, "next_manifest_generation"),
        currentManifestGeneration: nullableNumber(row, "current_manifest_generation"),
        currentManifestId: nullableText(row, "workspace_manifest_id"),
        lastPublishedAtMs: nullableNumber(row, "last_published_at_ms"),
        expiredAtMs: nullableNumber(row, "expired_at_ms"),
        revision: number(row, "revision"),
        lastUsedAtMs: nullableNumber(row, "last_used_at_ms"),
        expiresAtMs: nullableNumber(row, "expires_at_ms"),
      };
    });
  }

  listDueWorkspaceExpirations(limitValue: number): readonly WorkspaceSessionSnapshot[] {
    const limit = boundedPositiveInteger(limitValue, "limit", MAX_WORKSPACE_RECONCILIATION_BATCH);
    return this.#read(() => {
      const now = this.#now();
      const rows = this.#db
        .prepare(`SELECT workspace.*, execution.workspace_manifest_id
                  FROM workspace_session_state workspace
                  JOIN platform_session_execution execution USING(org_id, agent_id, session_id)
                  WHERE workspace.state = 'PRESENT' AND workspace.expires_at_ms <= ?
                  ORDER BY workspace.expires_at_ms, workspace.org_id, workspace.agent_id, workspace.session_id
                  LIMIT ?`)
        .all(now, limit) as SqlRow[];
      return rows.map((row) => ({
        orgId: text(row, "org_id"),
        agentId: text(row, "agent_id"),
        sessionId: text(row, "session_id"),
        state: "PRESENT",
        nextManifestGeneration: number(row, "next_manifest_generation"),
        currentManifestGeneration: number(row, "current_manifest_generation"),
        currentManifestId: text(row, "workspace_manifest_id"),
        lastPublishedAtMs: number(row, "last_published_at_ms"),
        expiredAtMs: null,
        revision: number(row, "revision"),
        lastUsedAtMs: number(row, "last_used_at_ms"),
        expiresAtMs: number(row, "expires_at_ms"),
      }));
    });
  }

  listWorkspaceCandidates(keyValue: SessionKey): readonly WorkspaceCandidateSnapshot[] {
    const key = keyParams(keyValue);
    return this.#read(() => {
      const rows = this.#db
        .prepare(`SELECT * FROM workspace_manifest_candidates
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                  ORDER BY manifest_generation`)
        .all(key.orgId, key.agentId, key.sessionId) as SqlRow[];
      return rows.map((row) => this.#workspaceCandidateSnapshot(row));
    });
  }

  listWorkspaceOperations(keyValue: SessionKey): readonly WorkspaceOperationSnapshot[] {
    const key = keyParams(keyValue);
    return this.#read(() => {
      const rows = this.#db
        .prepare(`SELECT * FROM workspace_operations
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?
                  ORDER BY started_at_ms, operation_id`)
        .all(key.orgId, key.agentId, key.sessionId) as SqlRow[];
      return rows.map((row) => ({
        ...key,
        operationId: text(row, "operation_id"),
        mutationId: text(row, "mutation_id"),
        kind: text(row, "kind") as WorkspaceOperationKind,
        state: text(row, "state") as WorkspaceOperationState,
        candidateGeneration: nullableNumber(row, "candidate_generation"),
        expectedManifestId: nullableText(row, "expected_manifest_id"),
        expectedWorkspaceRevision: number(row, "expected_workspace_revision"),
        principalKind: text(row, "principal_kind") as "ACTOR" | "SERVICE",
        principalId: text(row, "principal_id"),
        traceId: text(row, "trace_id"),
        targetRouteId: nullableText(row, "target_route_id"),
        retirementId: nullableText(row, "retirement_id"),
        restoreDestinationRoot: nullableText(row, "restore_destination_root"),
        restoreStagingRoot: nullableText(row, "restore_staging_root"),
        errorCode: nullableText(row, "error_code"),
        errorDetail: nullableText(row, "error_detail"),
        startedAtMs: number(row, "started_at_ms"),
        finishedAtMs: nullableNumber(row, "finished_at_ms"),
      }));
    });
  }

  getDeploymentEpoch(): number {
    return this.#read(() => this.#deploymentEpoch());
  }

  getProductSession(key: SessionKey): ProductSessionSnapshot | null {
    const params = keyParams(key);
    return this.#read(() => {
      const row = this.#db
        .prepare(`SELECT status, created_config_version FROM platform_sessions
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(params.orgId, params.agentId, params.sessionId) as SqlRow | undefined;
      if (!row) return null;
      const status = text(row, "status");
      if (status !== "ACTIVE" && status !== "ARCHIVED") {
        throw new Error("corrupt product Session status");
      }
      return {
        ...params,
        status,
        createdConfigVersion: number(row, "created_config_version"),
      };
    });
  }

  getSessionExecution(key: SessionKey): SessionExecutionSnapshot | null {
    const params = keyParams(key);
    return this.#read(() => {
      const row = this.#db
        .prepare(`SELECT s.*, s.running_mutation_id AS running_turn_id
                  FROM platform_session_execution s
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(params.orgId, params.agentId, params.sessionId) as SqlRow | undefined;
      if (!row) return null;
      return {
        ...params,
        preparedRouteId: nullableText(row, "prepared_route_id"),
        currentRouteId: nullableText(row, "current_route_id"),
        currentGeneration: row.current_generation === null ? null : number(row, "current_generation"),
        nextGeneration: number(row, "next_generation"),
        committedLeafId: nullableText(row, "committed_leaf_id"),
        workspaceManifestId: nullableText(row, "workspace_manifest_id"),
        revision: number(row, "revision"),
        runningTurnId: nullableText(row, "running_turn_id"),
      };
    });
  }

  listStagedTranscriptAudit(key: SessionKey): readonly StagedTranscriptAudit[] {
    const params = keyParams(key);
    return this.#read(() => {
      const rows = this.#db
        .prepare(`SELECT p.turn_id, p.entry_id, p.sequence, p.visibility, p.abort_reason
                  FROM pending_transcript_entries p JOIN mutations m USING(turn_id)
                  WHERE m.org_id = ? AND m.agent_id = ? AND m.session_id = ?
                  ORDER BY m.started_at_ms, p.sequence`)
        .all(params.orgId, params.agentId, params.sessionId) as SqlRow[];
      return rows.map((row) => ({
        ...params,
        turnId: text(row, "turn_id"),
        entryId: text(row, "entry_id"),
        sequence: number(row, "sequence"),
        visibility: text(row, "visibility") as StagedTranscriptAudit["visibility"],
        abortReason: nullableText(row, "abort_reason"),
      }));
    });
  }

  listEffectIntents(key: SessionKey): readonly StoredEffectIntent[] {
    const params = keyParams(key);
    return this.#read(() => {
      const rows = this.#db
        .prepare(`SELECT * FROM effect_outbox WHERE org_id = ? AND agent_id = ? AND session_id = ?
                  ORDER BY published_at_ms, sequence`)
        .all(params.orgId, params.agentId, params.sessionId) as SqlRow[];
      return rows.map((row) => ({
        ...params,
        effectId: text(row, "effect_id"),
        turnId: text(row, "turn_id"),
        sequence: number(row, "sequence"),
        actorId: text(row, "actor_id"),
        traceId: text(row, "trace_id"),
        generation: number(row, "generation"),
        configRevision: text(row, "config_revision"),
        idempotencyKey: text(row, "idempotency_key"),
        kind: text(row, "kind"),
        payload: JSON.parse(text(row, "payload_json")) as unknown,
        status: "DISPATCHABLE",
      }));
    });
  }
}

/**
 * Offline restore fence. Call this after installing a verified backup into a clean
 * target and before any authority/Web/Runtime process is started. The transaction
 * invalidates every credential and in-flight claim captured in the SQLite image;
 * durable Session, Transcript, and current READY Workspace pointers survive.
 */
export function fenceRestoredControlPlane(databasePath: string): {
  readonly previousDeploymentEpoch: number;
  readonly deploymentEpoch: number;
} {
  const database = openControlPlaneWriterDatabase(databasePath);
  try {
    database.exec("BEGIN EXCLUSIVE");
    const migration = database
      .prepare(`SELECT COALESCE(MAX(version), 0) AS version
                FROM platform_schema_migrations WHERE component = 'route-turn-authority'`)
      .get() as SqlRow;
    if (number(migration, "version") !== AUTHORITY_SCHEMA_VERSION) {
      throw new Error(`restored authority schema ${number(migration, "version")} is unsupported`);
    }
    const now = sqliteNow(database);
    const epochRow = database
      .prepare("SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1")
      .get() as SqlRow | undefined;
    if (!epochRow) throw new Error("restored authority deployment epoch is missing");
    const previousDeploymentEpoch = number(epochRow, "deployment_epoch");
    const deploymentEpoch = previousDeploymentEpoch + 1;
    if (!Number.isSafeInteger(deploymentEpoch)) throw new Error("restored deployment epoch overflow");

    database
      .prepare(`UPDATE pending_transcript_entries
                SET visibility = 'ABORTED', finalized_at_ms = ?, abort_reason = 'DEPLOYMENT_RESTORED'
                WHERE visibility = 'PENDING' AND turn_id IN (
                  SELECT turn_id FROM mutations WHERE status = 'RUNNING'
                )`)
      .run(now);
    database
      .prepare(`UPDATE workspace_operations
                SET state = 'ABORTED', error_code = 'DEPLOYMENT_RESTORED',
                    error_detail = 'offline backup restore invalidated the captured operation',
                    finished_at_ms = ?
                WHERE state = 'RUNNING'`)
      .run(now);
    database
      .prepare(`UPDATE mutations
                SET status = 'ABORTED', abort_reason = 'DEPLOYMENT_RESTORED', finished_at_ms = ?
                WHERE status = 'RUNNING'`)
      .run(now);
    database
      .prepare(`UPDATE platform_session_execution
                SET prepared_route_id = NULL, prepared_route_expires_at_ms = NULL,
                    current_route_id = NULL, current_generation = NULL,
                    current_route_expires_at_ms = NULL,
                    running_mutation_id = NULL, running_mutation_expires_at_ms = NULL,
                    updated_at_ms = ?
                WHERE prepared_route_id IS NOT NULL OR current_route_id IS NOT NULL
                   OR running_mutation_id IS NOT NULL`)
      .run(now);
    database
      .prepare(`UPDATE route_generations SET state = 'EXPIRED', retired_at_ms = ?
                WHERE state IN ('PREPARED', 'ACTIVE', 'DRAINING')`)
      .run(now);
    database
      .prepare(`UPDATE route_batches SET state = 'ABORTED'
                WHERE state IN ('PREPARED', 'ACTIVE', 'DRAINING')`)
      .run();
    database
      .prepare(`UPDATE scope_drains SET state = 'RETIRED', finished_at_ms = ?
                WHERE state = 'DRAINING'`)
      .run(now);
    database
      .prepare(`UPDATE route_scopes
                SET epoch = epoch + 1, state = 'IDLE', current_batch_id = NULL, updated_at_ms = ?`)
      .run(now);
    database
      .prepare(`UPDATE workspace_manifest_candidates
                SET state = 'ORPHANED', claim_secret_hash = NULL, claim_expires_at_ms = NULL,
                    orphaned_at_ms = COALESCE(orphaned_at_ms, ?)
                WHERE state = 'BUILDING'
                   OR (state = 'READY' AND NOT EXISTS (
                     SELECT 1 FROM platform_session_execution session
                     WHERE session.org_id = workspace_manifest_candidates.org_id
                       AND session.agent_id = workspace_manifest_candidates.agent_id
                       AND session.session_id = workspace_manifest_candidates.session_id
                       AND session.workspace_manifest_id = workspace_manifest_candidates.manifest_id
                   ))`)
      .run(now);
    database
      .prepare(`UPDATE workspace_backup_runs
                SET state = 'ABORTED', error_code = 'DEPLOYMENT_RESTORED',
                    error_detail = 'offline restore invalidated the captured backup run',
                    finished_at_ms = ?
                WHERE state IN ('RUNNING', 'COMMITTING')`)
      .run(now);
    database.prepare("DELETE FROM workspace_maintenance_lease").run();
    database
      .prepare(`UPDATE platform_authority_state
                SET deployment_epoch = ?, updated_at_ms = ? WHERE singleton = 1`)
      .run(deploymentEpoch, now);
    database.exec("COMMIT");
    database.exec("PRAGMA wal_checkpoint(TRUNCATE)");
    return { previousDeploymentEpoch, deploymentEpoch };
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  } finally {
    database.close();
  }
}
