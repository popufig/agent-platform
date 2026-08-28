import type { WorkspaceBundleLimits } from "./workspace-bundle.ts";

/** Explicit single-node functional-preview limits; production values remain admission configuration. */
export const PREVIEW_WORKSPACE_LIMITS: WorkspaceBundleLimits = Object.freeze({
  maxFiles: 10_000,
  maxDirectories: 2_000,
  maxTotalFileBytes: 64 << 20,
  maxFileBytes: 32 << 20,
  maxBundleBytes: 96 << 20,
  maxPathBytes: 4_096,
  maxPathComponents: 128,
});

export const WORKSPACE_CANDIDATE_CLAIM_TTL_MS = 5 * 60_000;
export const WORKSPACE_LIFECYCLE_LEASE_TTL_MS = 5 * 60_000;
export const DOCKER_COMMAND_TIMEOUT_MS = 15_000;
export const WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL = "service:rig-workspace-lifecycle";
