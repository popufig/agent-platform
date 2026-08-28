# Internal Alpha review record: stage 03 durable state

**Stage:** 03 — generation-owned Workspace bundles, lifecycle publication, expiry, GC, backup, and restore  
**Implementation status:** COMPLETE at the single-node functional-preview boundary  
**Review status:** PASS — final exact Fable 5/high review found no unresolved P0/P1/P2  
**Reviewed on:** 2026-08-05  
**Repository mutation by reviewers:** none

This record closes the Stage 03 implementation slice only at the Docker/SQLite functional-preview boundary
defined by [the Internal Alpha milestone](../../milestones/internal-alpha.md). It does **not** pass either
release checkpoint by itself. The overall milestone remains `IN_PROGRESS`; the Docker functional preview
still needs the other applicable slices and final journey, and Internal Alpha still requires the real
Firecracker+jailer, Linux/KVM, and O10 evidence.

## 1. Implemented boundary

The checked-in slice now provides:

- a deterministic Workspace bundle format that records canonical paths, entry type, mode, mtime, symlinks,
  and regular-file bytes under explicit file, directory, path, and byte limits;
- all-or-nothing hydrate into a fresh controller-owned destination, with traversal, duplicate-entry,
  noncanonical UTF-8, special-file, mutable-source, insecure-parent, and corruption refusal;
- an owner-only local immutable byte store using generation-owned object keys, verified digest/length,
  no-follow reads, durable file/directory synchronization, and exact-key deletion;
- durable SQLite Workspace operations and candidates with never-reused manifest generations and
  `BUILDING -> READY -> ORPHANED -> DELETING -> DELETED` authority;
- one fenced publication transaction for committed Transcript state and the exact `READY` Workspace
  candidate, including previous-generation orphaning and deployment-epoch fencing;
- route-less upload, clean-or-bundle restore, 30-day expiry that preserves Session and Transcript, and
  generation-owned whole-object GC with retained tombstones;
- a Docker functional-preview quiescence adapter that pauses the exact immutable container ID while bytes
  are captured and keeps retirement frozen through capture and exact-container removal;
- Fleet HTTP/SSE integration that reports committed only after quiesced Workspace and Transcript
  publication, and reports post-commit sandbox-release failure without rolling back durable state; and
- a single-node backup protocol with a maintenance lease, bounded SQLite online snapshot, immutable
  Workspace-byte copy, digest/identity verification, commit marker written last, crash reconciliation,
  offline restore into a clean root, and deployment-epoch fencing of captured credentials and operations.

The implementation evidence is primarily in:

- `skeleton/runtime/src/workspace-bundle.ts` and `workspace-bundle-store.ts`;
- `skeleton/runtime/src/workspace-durability-service.ts` and `workspace-backup.ts`;
- `skeleton/runtime/src/docker-workspace-controller.ts`;
- the Workspace authority and backup additions in `control-plane-authority.ts`;
- `fleet-server.ts`, `fleet.ts`, and the Stage 03 test files; and
- decision #32, the milestone, and the durable-store, lifecycle, and O12 specs.

## 2. Final owner-run gates

The final owner-run verification completed with:

```text
npm run typecheck                      PASS
npm run turn-authority                 PASS  38/38
npm run workspace-durability-local     PASS  49/49
npm run workspace-durability-docker    PASS   7/7
```

The local 49-test suite covers deterministic capture/hydrate, immutable local objects, Workspace authority,
expiry/GC, backup/restore and HTTP publication. The seven Docker tests add real container pause/freeze,
detached-writer quiescence, lease-expiry and retirement schedules, real Fleet tool-Turn publication, compute
replacement, and Workspace plus Transcript restore. These are functional-preview gates, not Firecracker,
Postgres, production object-store, distributed recovery, or scale evidence.

## 3. Lifecycle-focused Fable review

The first focused review ran directly and read-only with the exact requested model:

```text
model                  = claude-fable-5
effort                 = high
tools                  = read/search only
duration               = 362885 ms
reviewer turns         = 25
total cost             = USD 7.851457
unresolved P0/P1       = none
initial P2 findings    = 2
```

| ID | Severity | Finding | Disposition |
|---|---:|---|---|
| L1 | P2 | A route-less upload whose bundle construction failed before candidate allocation could strand its already-created mutation in `RUNNING` until lease expiry. | Corrected so every upload failure attempts the same terminal Workspace-operation write even before candidate allocation; the 49/49 local regression suite and final Fable review pass. |
| L2 | P2 | The publisher had only simulated quiescence for expiry/crash authority loss; no real Docker schedule proved that an old publication remains frozen and fails closed. | Added a real Docker expiry/crash schedule. Work exposed and corrected tainted-route final batch/scope retirement, cleanup of an `IDLE` drain, and inline-TTL `abort_reason` attribution. The 38/38 authority and 7/7 Docker suites plus final Fable review pass. |

The review left the following non-blocking P3 items for later slices:

- `web.ts` does not independently cross-check the completed binding against the actual `STARTED` container
  ID; the current trusted Fleet construction path supplies that binding.
- A `FROZEN` retirement whose exact container vanished has no explicit operator recovery path.
- A crash after a GC candidate reaches `DELETING` can block backup until GC reconciliation runs again.
- The `#write` classified-throw/transaction-abort contract is documented in code rather than encoded in a
  stronger API type.
- The preview policy permits `orphanGraceMs = 0`; production operations must select and enforce a grace
  greater than measured backup duration.

## 4. Backup-focused Fable review

The second focused review also ran directly and read-only with the exact requested model:

```text
model                  = claude-fable-5
effort                 = high
tools                  = read/search only
duration               = 536123 ms
reviewer turns         = 30
total cost             = USD 5.334577
unresolved P0/P1       = none
initial P2 findings    = 2
```

| ID | Severity | Finding | Disposition |
|---|---:|---|---|
| B1 | P2 | A stale or concurrent backup reconciler could race marker movement and surface a raw `ENOENT` rather than converge on the authority/marker winner. | Reconciliation now rereads boundedly across both earlier `RUNNING -> COMMITTING` authority movement and later link/finalize/pending-unlink races. Two independent deterministic schedules converge on the same `SUCCEEDED` marker; the 49/49 local suite and final Fable review pass. |
| B2 | P2 | `node:sqlite` backup with a fixed rate of 100 pages could restart indefinitely while another connection kept writing. | The source is now pinned by an explicit read transaction before page preflight. The one-step budget is computed against that fixed snapshot; a separate WAL connection grows the source after `START`, while the backup excludes those new pages and the source retains them. Growth, oversize and step-bound regressions plus the final Fable review pass. |

The backup review left these P3 hardening/follow-up items:

- several crash/tamper schedules use an empty object inventory; add non-empty current and orphaned objects
  when strengthening backup coverage;
- add explicit negative schedules for a `READY` candidate created immediately before maintenance and an
  attempted publication during maintenance;
- the backup verdict digests the restored main SQLite image rather than separately binding transient
  `-wal`/`-shm` files; restore intentionally consumes the completed main image, but the evidence format can
  be hardened;
- loss of the physical backup directory after authority reaches `COMMITTING` leaves a retained audit row
  that needs an operator reconciliation/failure path;
- a trusted in-process caller can reconstruct a commit binding and call finalization without a distinct
  unforgeable physical-proof capability;
- `completedAtMs` uses host `Date.now()` rather than database time; and
- an offline backup has no external trust anchor. That is an accepted limitation of this single-node local
  design, not production disaster-recovery evidence.

## 5. Final strict Fable re-review

The final review ran directly through the host-authenticated Claude Code CLI in safe, read-only mode with
skills and subagents disabled. It used the exact requested model and no fallback:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 471084 ms (469027 ms API)
reviewer turns         = 39
total cost             = USD 9.683152
unresolved P0/P1/P2    = none
verdict                = PASS at the stated single-node functional-preview boundary
```

The final reviewer rechecked the two lifecycle and two backup P2 fixes, crash windows, marker identity,
SQLite snapshot semantics, mutation and lease expiry, Docker quiescence/capture-before-remove, route taint,
restore fencing, test false positives, and documentation scope. It added four non-blocking P3 items:

- a crash while the pending marker is still mode `0600` or partially written is safely non-promotable but
  is reported as `BACKUP_CORRUPT` rather than the more useful `BACKUP_INCOMPLETE`;
- an `onCommitted` observer exception can make an already committed publication appear failed to its caller;
- a deployment-epoch fence racing backup finalization can expose a native `AuthorityError` instead of a
  typed `WorkspaceBackupError`; and
- milestone section 6.3's unsafe object-existence-check negative control and capture-retry-versus-GC
  single-candidate race remain required before the Docker functional-preview checkpoint itself can pass.

These findings do not permit a bad backup to verify, stale Workspace state to publish, or old compute to
become current. They remain tracked hardening/checkpoint work rather than Stage 03 P0-P2 blockers.

## 6. Evidence boundary and remaining work

Stage 03 may now be described as a **functional-preview implementation** of durable Workspace state and
single-node backup/recovery. It must not be described as any of the following:

- production CAS/object storage, mixed-pack GC, or 100,000-Session scale;
- Postgres, cross-host authority, HA, or distributed backup;
- Firecracker lifecycle, WARM snapshots, production AF_VSOCK, or O10 containment;
- a passed Docker functional-preview release checkpoint; or
- a passed Internal Alpha checkpoint.

The exact `claude-fable-5` / `high` final read-only review returned `PASS` with no unresolved P0/P1/P2.
This closes Stage 03 only at the declared single-node Docker/SQLite functional-preview implementation
boundary; it does not pass either release checkpoint.

The current `web-authority-local` target is 6/6 after its Stage 03 restore-fixture mutation/revision baseline
was made explicit. That repair removes a false `ECONNRESET` cascade but does not change production behavior:
the operator-abort test still releases its cancellation-ignoring provider before awaiting the HTTP replies.
Stage 04's bounded-abort requirement therefore remains open and neither release checkpoint passes.
