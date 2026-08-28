import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import {
  AuthorityError,
  preparedRouteRestoreStagingRoot,
  type EffectIntent,
  type MutationLease,
  type RigControlPlaneAuthority,
  type SessionKey,
  type WorkspaceCandidateClaim,
  type WorkspaceCandidateSnapshot,
} from "./control-plane-authority.ts";
import {
  buildWorkspaceBundle,
  hydrateWorkspaceBundle,
  type WorkspaceBundleLimits,
} from "./workspace-bundle.ts";
import { LocalWorkspaceBundleStore, type StagedWorkspaceBundle } from "./workspace-bundle-store.ts";

/** Remove only the two Workspace roots named by durable prepared-route intent. */
export async function removeAccountedPreparedRestoreRoots(input: {
  readonly workspaceBaseRoot: string;
  readonly restoreDestinationRoot: string;
  readonly restoreStagingRoot: string;
}): Promise<void> {
  const workspaceBaseRoot = nodePath.resolve(input.workspaceBaseRoot);
  if (
    !nodePath.isAbsolute(input.workspaceBaseRoot) || workspaceBaseRoot !== input.workspaceBaseRoot ||
    workspaceBaseRoot === nodePath.parse(workspaceBaseRoot).root ||
    nodePath.dirname(input.restoreDestinationRoot) !== workspaceBaseRoot ||
    input.restoreStagingRoot !== preparedRouteRestoreStagingRoot(input.restoreDestinationRoot)
  ) {
    throw new Error("prepared Workspace restore residue is outside its exact accounted roots");
  }
  await fs.rm(input.restoreDestinationRoot, { recursive: true, force: true });
  await fs.rm(input.restoreStagingRoot, { recursive: true, force: true });
  const handle = await fs.open(workspaceBaseRoot, "r");
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
}

export type WorkspaceReleaseResult =
  | { readonly status: "RELEASED" }
  | { readonly status: "FAILED"; readonly error: Error };

export interface QuiescedWorkspaceCompletion<T> {
  readonly value: T;
  readonly release: WorkspaceReleaseResult;
}

export interface WorkspaceQuiescenceController {
  /** Keep all tenant writers frozen until the callback settles. */
  readonly withQuiescedWorkspace: <T>(
    callback: () => Promise<T>,
  ) => Promise<QuiescedWorkspaceCompletion<T>>;
}

export interface WorkspacePublicationResult {
  readonly candidate: WorkspaceCandidateClaim;
  readonly committedAtMs: number;
  readonly transcriptEntries: number;
  readonly effectIntents: number;
}

export interface WorkspaceCaptureResult extends WorkspacePublicationResult {
  /** Publication is already COMMITTED even when releasing the sandbox failed. */
  readonly sandboxRelease: WorkspaceReleaseResult;
}

export type WorkspaceCommitObserver = (publication: WorkspacePublicationResult) => void;

function errorCode(error: unknown, fallback: string): string {
  if (error instanceof AuthorityError) return error.code;
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string") {
    const normalized = error.code.toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    if (/^[A-Z][A-Z0-9_]{0,127}$/.test(normalized)) return normalized;
  }
  return fallback;
}

function detail(error: unknown): string {
  const value = error instanceof Error ? error.message : String(error);
  return value.length === 0 ? "Workspace operation failed" : value.slice(0, 4_096);
}

function bestEffortFail(
  authority: RigControlPlaneAuthority,
  lease: MutationLease,
  error: unknown,
  fallbackCode: string,
): void {
  try {
    authority.failWorkspaceOperation(lease, errorCode(error, fallbackCode), detail(error));
  } catch {
    // A route replacement, revoked actor, expired lease, or prior terminal write has
    // already made the operation auditable. It must not hide the original failure.
  }
}

export class LocalWorkspaceDurabilityService {
  constructor(
    readonly authority: RigControlPlaneAuthority,
    readonly store: LocalWorkspaceBundleStore,
    readonly bundleLimits: WorkspaceBundleLimits,
    readonly baseImageDigest: string,
  ) {
    if (!/^[a-f0-9]{64}$/.test(baseImageDigest)) {
      throw new TypeError("baseImageDigest must be a lowercase SHA-256 digest");
    }
    if (store.maxObjectBytes !== bundleLimits.maxBundleBytes) {
      throw new TypeError("Workspace store and bundle max-byte contracts must match exactly");
    }
  }

  async captureAndFinishTurn(input: {
    readonly lease: MutationLease;
    readonly workspaceRoot: string;
    readonly quiescence: WorkspaceQuiescenceController;
    readonly effectIntents?: readonly EffectIntent[];
    readonly claimTtlMs: number;
    /** Runs synchronously after authority commit and before sandbox release starts. */
    readonly onCommitted?: WorkspaceCommitObserver;
  }): Promise<WorkspaceCaptureResult> {
    this.authority.beginWorkspaceCaptureOperation(input.lease);
    let staged: StagedWorkspaceBundle | undefined;
    let candidate: WorkspaceCandidateClaim | undefined;
    try {
      const completion = await input.quiescence.withQuiescedWorkspace(async () => {
        const bundle = await buildWorkspaceBundle(input.workspaceRoot, this.bundleLimits);
        candidate = this.authority.allocateWorkspaceCandidate(input.lease, {
          bundleDigest: bundle.digest,
          bundleByteSize: bundle.byteSize,
          fileCount: bundle.fileCount,
          directoryCount: bundle.directoryCount,
          baseImageDigest: this.baseImageDigest,
          claimTtlMs: input.claimTtlMs,
        });
        staged = await this.store.stageImmutable(candidate.objectKey, candidate.bundleDigest, bundle.bytes);
        this.authority.commitWorkspaceCandidate(
          input.lease,
          candidate,
          () => this.store.commitStagedImmutable(staged!),
        );
        staged = undefined;
        const result = this.authority.finishMutation(input.lease, {
          workspaceCandidate: candidate,
          effectIntents: input.effectIntents,
        });
        const publication = { candidate, ...result };
        input.onCommitted?.(publication);
        return publication;
      });
      return { ...completion.value, sandboxRelease: completion.release };
    } catch (error) {
      if (staged !== undefined) await this.store.discardStagedImmutable(staged).catch(() => undefined);
      bestEffortFail(this.authority, input.lease, error, "CAPTURE_FAILED");
      throw error;
    }
  }

  async uploadAndFinish(input: {
    readonly lease: MutationLease;
    readonly uploadedWorkspaceRoot: string;
    readonly claimTtlMs: number;
  }): Promise<WorkspacePublicationResult> {
    let staged: StagedWorkspaceBundle | undefined;
    let candidate: WorkspaceCandidateClaim | undefined;
    try {
      const bundle = await buildWorkspaceBundle(input.uploadedWorkspaceRoot, this.bundleLimits);
      candidate = this.authority.allocateWorkspaceCandidate(input.lease, {
        bundleDigest: bundle.digest,
        bundleByteSize: bundle.byteSize,
        fileCount: bundle.fileCount,
        directoryCount: bundle.directoryCount,
        baseImageDigest: this.baseImageDigest,
        claimTtlMs: input.claimTtlMs,
      });
      staged = await this.store.stageImmutable(candidate.objectKey, candidate.bundleDigest, bundle.bytes);
      this.authority.commitWorkspaceCandidate(
        input.lease,
        candidate,
        () => this.store.commitStagedImmutable(staged!),
      );
      staged = undefined;
      return { candidate, ...this.authority.finishMutation(input.lease, { workspaceCandidate: candidate }) };
    } catch (error) {
      if (staged !== undefined) await this.store.discardStagedImmutable(staged).catch(() => undefined);
      // The route-less UPLOAD operation exists before bundle construction starts.
      // Even pre-allocation failures must terminate it, otherwise the Session stays
      // busy until its caller-selected lease expires.
      bestEffortFail(this.authority, input.lease, error, "UPLOAD_FAILED");
      throw error;
    }
  }

  async restoreAndFinish(input: {
    readonly lease: MutationLease;
    /** A fresh controller-owned staging path, not yet attached to a sandbox. */
    readonly hydratedStagingRoot: string;
  }): Promise<{ readonly kind: "CLEAN" | "BUNDLE"; readonly manifestId: string | null }> {
    const plan = this.authority.planWorkspaceRestore(input.lease);
    try {
      if ((plan.restoreDestinationRoot === null) !== (plan.restoreStagingRoot === null)) {
        throw new Error("Workspace restore authority has a partial physical-root binding");
      }
      if (
        plan.restoreDestinationRoot !== null &&
        (input.hydratedStagingRoot !== plan.restoreDestinationRoot ||
          plan.restoreStagingRoot !== preparedRouteRestoreStagingRoot(plan.restoreDestinationRoot))
      ) {
        throw new AuthorityError(
          "WORKSPACE_RESTORE_STALE",
          "prepared Workspace restore destination differs from its immutable operation intent",
        );
      }
      if (plan.kind === "CLEAN") {
        this.authority.finishMutation(input.lease, { workspaceRestore: plan });
        return { kind: "CLEAN", manifestId: null };
      }
      const stored = await this.store.getVerified(plan.objectKey, plan.bundleDigest, plan.bundleByteSize);
      await hydrateWorkspaceBundle(
        stored.bytes,
        input.hydratedStagingRoot,
        this.bundleLimits,
        plan.restoreStagingRoot === null
          ? undefined
          : { stagingRoot: plan.restoreStagingRoot, preserveStagingOnFailure: true },
      );
      this.authority.finishMutation(input.lease, { workspaceRestore: plan });
      return { kind: "BUNDLE", manifestId: plan.manifestId };
    } catch (error) {
      try {
        this.authority.failWorkspaceOperation(input.lease, "BUNDLE_CORRUPT", detail(error));
      } catch (authorityError) {
        // A physical restore root is evidence until authority has a terminal
        // receipt. Preserve both failures and leave the root for attributed
        // prepared-startup cleanup.
        throw new AggregateError(
          [error, authorityError],
          "Workspace restore failed before authority could terminalize the restore operation",
        );
      }
      // Keep both partial and complete hydrated bytes until the caller has
      // committed its own attributed lifecycle-cleanup intent.
      throw error;
    }
  }
}

export async function collectWorkspaceGarbage(input: {
  readonly authority: RigControlPlaneAuthority;
  readonly store: LocalWorkspaceBundleStore;
  readonly orphanGraceMs: number;
  readonly claimTtlMs: number;
  readonly limit: number;
}): Promise<readonly WorkspaceCandidateSnapshot[]> {
  const claims = input.authority.claimWorkspaceGarbage({
    orphanGraceMs: input.orphanGraceMs,
    claimTtlMs: input.claimTtlMs,
    limit: input.limit,
  });
  const deleted: WorkspaceCandidateSnapshot[] = [];
  for (const claim of claims) {
    await input.store.delete(claim.objectKey);
    await input.store.assertAbsent(claim.objectKey);
    deleted.push(input.authority.completeWorkspaceDeletion(
      claim,
      () => input.store.confirmAbsentSync(claim.objectKey),
    ));
  }
  return deleted;
}

export function expireDueWorkspaces(input: {
  readonly authority: RigControlPlaneAuthority;
  readonly servicePrincipalId: string;
  readonly traceIdPrefix: string;
  readonly leaseTtlMs: number;
  readonly limit: number;
}): { readonly expired: number; readonly skipped: number } {
  const due = input.authority.listDueWorkspaceExpirations(input.limit);
  let expired = 0;
  let skipped = 0;
  for (const workspace of due) {
    try {
      const lease = input.authority.beginServiceSessionAdminMutation(workspace as SessionKey, {
        mutationId: `expire_${crypto.randomUUID()}`,
        purpose: "WORKSPACE_EXPIRE",
        servicePrincipalId: input.servicePrincipalId,
        traceId: `${input.traceIdPrefix}_${crypto.randomUUID()}`,
        expectedWorkspaceRevision: workspace.revision,
        expectedManifestId: workspace.currentManifestId,
        leaseTtlMs: input.leaseTtlMs,
      });
      input.authority.finishMutation(lease, { expireWorkspace: true });
      expired += 1;
    } catch (error) {
      if (
        error instanceof AuthorityError &&
        ["SESSION_BUSY", "WORKSPACE_HEAD_CONFLICT", "WORKSPACE_NOT_EXPIRED"].includes(error.code)
      ) {
        skipped += 1;
        continue;
      }
      throw error;
    }
  }
  return { expired, skipped };
}
