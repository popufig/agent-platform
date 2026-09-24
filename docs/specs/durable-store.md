# Spec: durable per-session file store (CAS)

## Decision #67 physical integration complete — 2026-09-16

`[V]` Boss accepted dedicated Session-local lifecycle and recovery parents, full
ordinary functionality, Fleet isolation and no Stage-8/9 behavior pull-forward. The
previous no-new-table scope gate is closed. Decision #67 is the scope authority;
`../research/stage-04-session-local-parent-contract-20260915.md` tracks the exact
integration work and evidence. Earlier closed-owner matrices in this document are
predecessor contracts to be explicitly extended by that cut, not a reason to impersonate
a Fleet claim or omit ordinary restore/retirement.

`[V]` Stage4's complete physical parent/lease/recovery/transaction generation is
frozen and implemented at annex SHA-256
`eb105305f987f7a5ea2f52e73ec8ea343ec110e9ea3cb036412306787681f643`.
Exact receipt: `../reviews/internal-alpha/execution-stage-04-completion-20260916.md`.
It records formal RED/GREEN, full dual-driver/aggregate/audit evidence and limits.
Stage8/9 external operations remain unimplemented by this cut; SQL observations
are synthetic. The earlier reviewed version is preserved in the exact context
snapshot `../research/stage-04-reviewed-context-before-completion-20260916.json`.

The tier that makes decision #3's "sandbox files" real. Consumed by
[lifecycle.md](lifecycle.md) §1.

**Stage boundary.** Decision [#32](../decisions.md) selects one immutable, generation-owned restore bundle
per Session manifest generation for the single-node Alpha. Its digest proves integrity but does not name a
shared object. The global Merkle/blob/pack design below remains the production research target and is still
blocked by the restore-shape and physical-pack-GC gates. Do not implement mixed restic-style packs for Alpha
while describing whole-bundle recovery as evidence for the production store.

---

## 1. Shape

**Model on git's merkle tree, with restic's packing.** Both are the correct precedent and both are
already validated at scale; neither is adopted wholesale.

```
session_manifest  →  tree node  →  tree node  →  blob digest ──→ pack file in object store
   (Postgres)         (Postgres)                   (Postgres)      (S3/MinIO, immutable)
```

**Graph in Postgres, bytes in the object store.** The graph needs transactions and referential integrity,
and is what GC walks. The bytes are large, immutable, and want cheap storage. Splitting them this way is
what makes the epoch GC in §4 possible at all.

`[U]` The graph has not been shown to be small at decision #28's 100,000-Session population. Applying the
single-Session lifecycle sample of 1,897 files to every retained Session would produce about 189.7 million
path/sidecar entries. That is an illustrative stress case, not a forecast: file counts, byte counts, dedup,
capture frequency, and the fraction of Sessions inside the 30-day Workspace window remain unmeasured.

### The rule that decides everything else

**`mtime` lives in a sidecar, never in the tree node.**

`[V]` If `mtime` is part of the hashed node, two identical trees written a second apart produce
different digests, and **subtree dedup — the entire reason to use a merkle tree — collapses to zero.**
git gets this right (it stores mode + name + digest, no timestamps); most naive implementations get it
wrong. In the production Merkle design, store `mtime` and `mode` in a sidecar row alongside each path rather
than in the hashed tree node. The Alpha does not implement those path rows: its deterministic restore bundle
contains a record for every entry with path, type, mode, mtime, and content reference or bytes, while the
database manifest candidate stores only bundle-level ownership and aggregate metadata.

`[V]` **`mode` must be stored.** Neither FastClaw's `ObjectInfo` (`internal/workspace/workspace.go:69-74`)
nor pi's `FileInfo` (`harness/types.ts:238-248`) carries permission bits, so under either interface
every `chmod +x` is silently lost across a hibernate. This is a real interface gap, not a detail.

---

## 2. Chunking

| File size | Strategy | Why |
|---|---|---|
| **< 1 MiB** | whole-file blob, no chunking | `[V]` chunking overhead exceeds the dedup win below this size; a source tree is overwhelmingly small files |
| **≥ 1 MiB** | **FastCDC**, min 256 KiB / avg 1 MiB / max 4 MiB | content-defined boundaries survive insertions; fixed-size blocks do not |

**Hash: SHA-256.** Not because it is the fastest — BLAKE3 is faster — but because **OCI image layers and
the REAPI/bazel remote-cache ecosystem are SHA-256**, and the dep-layer sharing in
[lifecycle.md](lifecycle.md) §2 wants to interoperate with both. `[V]` Measured throughput on this
machine is **~2.0 GB/s**, which puts hashing far below the network and metadata costs — so the speed
argument for BLAKE3 buys nothing here.

**Production packing target `[U]`.** Small blobs may be aggregated into restic-style pack files before
upload, but this does not make one Session occupy one pack. Production must choose and measure indexed
parallel pack reads or another explicit restore shape; it may not infer *one GET* from blob packing.

**Alpha shape — ACCEPTED by #32; implemented for the single-node functional preview.** One deterministic
restore bundle contains the allowed `/workspace` capture and required metadata for one Session manifest
generation. A generation-unique key names the immutable object; its SHA-256 digest is integrity metadata.
Identical bytes in two generations remain two independently owned objects. This forgoes cross-Session and
cross-generation deduplication so Alpha recovery and reclamation have one atomic object rather than an
unresolved mixed-pack protocol.

`[V]` The checked-in preview implementation is `workspace-bundle.ts`, `workspace-bundle-store.ts`,
`workspace-durability-service.ts`, and the Workspace-candidate portion of `control-plane-authority.ts`.
It provides bounded deterministic capture, all-or-nothing hydrate, an owner-only local immutable byte store,
never-reused manifest generations, and fenced publication. The local filesystem store is an
object-store-shaped adapter for the functional preview; it is not S3/MinIO, production CAS, mixed-pack GC,
or 100,000-Session evidence. Stage 03 passes 49 local and 7 Docker durability gates; the final exact
Fable 5/high review found no unresolved P0/P1/P2, as recorded in
[the Stage 03 review record](../reviews/internal-alpha/stage-03-durable-state.md).

---

## 3. Interface

Replaces FastClaw's per-file `Put`, which is the source of its 64 s hydrate.

```
put_blob(digest, bytes)                                  → idempotent, content-addressed
put_manifest(session_id, [(path, digest, mode, mtime)])  → one call, whole session
get_pack(pack_id)                                        → one GET, many blobs
```

`put_manifest` taking the **whole file list in one call** is the load-bearing part. A manifest is the
atomic unit of a session's state; there is no valid intermediate state where half a manifest is
committed.

For the Alpha adapter, the corresponding semantic surface is deliberately smaller:

```text
put_restore_bundle(object_key, digest, bytes)             → idempotent only for one candidate-owned key
put_bundle_candidate(session_id, manifest_generation, metadata)
                                                          → allocates unique key; BUILDING then READY
get_restore_bundle(object_key, expected_digest)           → one immutable verified object
```

The authority transaction, not this byte-store API, publishes the current Session manifest pointer.

---

## 4. Garbage collection — epoch mark-and-sweep, never refcount

**This is the single highest-risk component in the store, and refcounting is the wrong answer.**

With content-addressed dedup, one blob is referenced by an unknown number of sessions across an
unknown number of tenants. A refcount is a distributed counter under concurrent mutation: **one lost
decrement leaks forever (tolerable); one lost increment deletes live data (not tolerable).** Epoch
mark-and-sweep has no such asymmetry — a missed mark leaks until the next epoch and self-heals.

```
epoch N:  mark   — walk all live manifests, stamp reachable blobs with epoch N
          sweep  — delete blobs whose last_seen_epoch < N - 1
```

### The two races that must be closed by construction

**(a) Ingest vs. sweep.** A session uploads a blob that already exists but is mid-sweep. The classic
bug is the dedup probe:

> **The "do I need to upload this?" check must be a row-locking `UPDATE ... RETURNING`, never a `SELECT`.**

A `SELECT` says "the blob exists, skip the upload" and then the sweeper deletes it — the manifest now
references bytes that are gone. An `UPDATE ... RETURNING` that stamps `last_seen_epoch = current` in the
same statement takes the row lock and makes the two operations mutually exclusive at the database
level, with no application-level coordination.

**Corollary: Postgres is the sole existence authority.** Never probe the object store to decide whether
a blob exists — the object store is eventually consistent and has no locks. The DB row is the fact; the
bytes are a consequence.

**(b) Sweeper vs. epoch advance.** The sweeper must be **hard-interlocked to the epoch it was started
for**: it carries epoch N as a parameter and aborts if the current epoch has moved. A sweeper that
reads the epoch as it goes will, on a slow run, delete against a boundary that has shifted underneath
it. Write the interlock as an assertion, not as a convention.

### Ordering, restated as an invariant

**Blobs are uploaded and committed before the manifest that references them.** A manifest is only ever
written when all of its blobs are already durable. This makes a crash at any point leak garbage (safe,
reclaimed next epoch) and never dangle (unsafe, unrecoverable).

### 4.1 Capacity gate for decision #28

`[U]` Before production, build a scale dataset containing 100,000 live manifests using measured
file-count, byte-count, dedup, retention-age, and capture-frequency distributions. Against that dataset:

- run a complete epoch mark and sweep while ingest continues at the measured peak capture rate;
- prove that no live blob is deleted, no committed manifest dangles, an interrupted marker/sweeper safely
  resumes or restarts, and the epoch interlock still fails closed; and
- measure Postgres rows, lock contention, WAL, object-store requests, mark/sweep duration, and resource
  headroom under the production hardware shape.

The mark/sweep time budget and ingest rate remain `[U]` until the GC epoch cadence and lifecycle workload
rates are supplied. The 5,000-active-Sandbox peak alone does not determine either value.

`[U]` **Blocking physical-GC gap:** epoch marking currently operates on blob rows, while blobs live inside
immutable packs that may mix live and dead data. Deleting a dead blob row frees no object-store bytes, and
deleting its pack may destroy live blobs. Before implementation, specify live-byte accounting,
repack/compaction, an atomic pack-index switch, an old-pack grace period, and crash recovery under concurrent
ingest. The 100,000-manifest scale gate must include mixed-live/dead packs and interrupted repacks.

Decision #32 avoids this gap only for Alpha: its collector removes a complete unreferenced restore bundle
after a grace period. It never claims row-level reclamation inside a mixed pack. Production physical GC
remains `[U]`.

### 4.2 Alpha bundle ingest versus GC

`[V]` Corrected execution Decision #60 moves only the complete candidate/allocator physical-schema
dependency into Stage 4, including exact BUILDING birth/one-increment coupling and the reject-only
current-proof READY reverse guard. Its confirmed supplemental scope is SHA-256
`61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd` (573 LF / 51,870 bytes).
`[V]` Decision #67 additionally accepts Stage-4 physical authority for the named ordinary
WORKSPACE_EXPIRE arm, explicitly attributed retention, atomic proof/PSE/candidate/mutation settlement,
and the dedicated Session-local lifecycle/recovery parents. Stage 9 still owns the operational
allocation/capture/PUT verification/publication/expiry/GC APIs and workflows below; Stage 8 retains its
lifecycle behavior. Neither is implemented by schema drafting or private structural SQL tests.
`[U]` The complete Stage-4 literal source/test annex, applicable single-model independent review,
intended-reason RED and smallest fresh-only GREEN remain mandatory before formal application.
`[V]` Decision #62 delegates routine whole-SHA acceptance; no repeated digest reply is required within
accepted scope. Exact hashes, retained review findings, final gates and completion receipts remain
required. No historical candidate or selector table becomes a second authority.

#### 4.2.1 Corrected-v12 retention authority (accepted target, not implementation credit)

`[V]` Decision #67 selects the scope packet's explicit Workspace-use events together
with the sole scope review's F-8 paired-clock correction. PSE owns the retained pair
`workspace_last_used_at_ms` / `workspace_last_use_mutation_id`, in that appended order.
Genesis is null/null; later values are both non-null, with a nonnegative INTEGER time
and exact same-Session mutation ancestry. The pair cannot be erased. A selected PRESENT
proof requires the pair. General PSE update time is not a substitute or another selector.

`[V]` The selected event rules are control-plane acceptance events, not observations of
the guest's last filesystem read. Each qualifying event changes the pair in its existing
PSE CAS; exact current authority and successful graph closure remain independently required:

| Qualifying event | Exact attribution and boundary |
|---|---|
| Already-route-attached Turn admission | The newly admitted same-Session Turn, with its exact current route and deferred PSE-before-M admission closure. Model-only admission without a route is not use. |
| Lazy Turn route attachment | The exact current Turn receiving the successfully restored/activated route; no second timestamp-only write. |
| Current route-attached Turn terminal settlement | That current, unexpired Turn, including a valid failure outcome. A stale or expired writer cannot refresh the pair while being cleaned up. |
| Successful durable Workspace publication | The exact current publisher selecting its next PRESENT proof and READY candidate, with COMMITTED publication closure. An unselected proof or failed capture does not count. |
| Successful restore/activation | The exact successful per-Session restore owner and complete activation graph. Fleet activation uses that member's own successful RESTORE M under the current exact claim/batch authority, never a global claim, arbitrary historical M or another member. |

`[V]` For a qualifying event, sample the existing authority SQL database-clock expression
in that statement. If no prior pair exists, or database-now is at least the retained time,
store `(database-now, exact event M)`. If database-now is earlier, preserve **both** prior
fields. Equal-millisecond events may replace attribution because their actual event time
equals the retained time. Never combine a later old timestamp with an unrelated new M and
describe it as that M's actual event time. A qualifying event must not be omitted merely
because another PSE payload field changed; a row-version increment alone is not a use event.

`[V]` Lease renewal, model-only work without a route, failed startup/capture, configuration
or Transcript-only maintenance, unknown-COMMIT inspection, archive, expiry, GC, cleanup,
elapsed time and compute loss preserve the pair. A-local restore preserves its historical
attribution while the current A epoch fences subsequent mutations. The pair is a current
retention watermark, not a reconstructed per-event audit ledger.

`[V]` WORKSPACE_EXPIRE is the eighth ordinary SERVICE/null-claim purpose. Admission and
settlement require ACTIVE product identity/current C/A, COLD/DRAINING ownership, no route,
an exact PRESENT proof/READY candidate, no competing RUNNING Fleet claim, and the exact
ordinary-parent retention snapshot. Only expiry stores the two non-null expected-retention
fields; all other ordinary purposes keep those fields null even after actual Workspace use.
Due means integer `now >= last_used` and `now - last_used >= 2592000000`; exact equality
is eligible. The final transaction publishes the next EXPIRED proof, selects it without
its old manifest, orphans the exact formerly current READY candidate, and settles/clears
the current expiry owner atomically. No external object deletion occurs in this transaction.
Abort preserves the old current proof/candidate. Retained expiry history must permit later
legal restore/publication and candidate GC; it must not permanently pin mutable states.
An honest RESTORING-to-EXPIRED recovery return retains its original proof and does not
impersonate a new expiry publisher. Existing whole-Fleet completion constraints are unchanged.

`[U]` Complete literal SQL/key inventory, real-parent event/omission/race/rollback tests,
expiry after actual use, and later EXPIRED restore/GC are implementation gates. Private
test-process time control may exercise exact boundaries without changing the production
SQL clock, connection policy or host clock; it is not a production time guarantee or a
license to fabricate retained parents. No Stage-8/9 operational behavior is supplied here.

Each manifest candidate owns one generation-unique object key of the form
`org/<org>/agent/<agent>/session/<session>/manifest-generation/<manifest_generation>/<sha256>`.
`manifest_generation` is a monotonically allocated, never-reused per-Session candidate identity, not the O12
route generation. One route generation may create multiple manifest generations. The fresh-v12
`platform_workspace_generation_allocators` row contains only the positive `next_manifest_generation`
identity counter; it is neither the current Workspace selector nor part of the Session execution row.
Candidate allocation and increment of that allocator happen in one transaction. A committed value is never
reused, the allocator is never reconstructed with `MAX(manifest_generation)`, and changing it does not bump
the Session row version. The database
enforces both `PRIMARY KEY (org_id, agent_id, session_id, manifest_generation)` and `UNIQUE(object_key)` and
retains `DELETED` tombstones, so no two rows can ever alias one key.

The candidate birth guard requires `BUILDING` at the exact current counter under the current capture owner;
that INSERT advances the counter by exactly one. Allocator identity/monotonic/retention guards reject a
standalone update, decrement, skip, delete/reinsert, REPLACE, or UPSERT. The consumed candidate/tombstone is
retained, so recovery never has to infer allocation history.

1. After producing and hashing the local bundle, capture transactionally allocates the next manifest
   generation and creates exactly one bounded `BUILDING` candidate with its final object key before the first
   object-store PUT. It records the current route generation and expected prior manifest pointer separately.
2. Capture completes the PUT to that key and verifies digest and byte length before transitioning the same
   candidate to `READY`. An existence probe alone is not durability evidence.
3. A retry may idempotently replace or verify only while it still owns the same row's `BUILDING` claim. Once
   that row is `ORPHANED`, a new capture must allocate the next manifest generation and a new key. It cannot
   reopen the old row or adopt an object from another generation, Session, Agent, or organization.
4. A PUT is permitted only while the capture holds the current bounded claim on a `BUILDING` candidate. A
   failed or claim-expired `BUILDING` candidate transitions to `ORPHANED`. A `READY` candidate that loses the
   fenced publication race, is superseded by a later generation, or is explicitly abandoned also
   transitions to `ORPHANED`.
5. The fenced Turn/Admin publication transaction must atomically require that the candidate is `READY`, its
   captured O12 route generation remains current, its expected prior manifest still equals the Session's
   current pointer, and it is owned by the exact Session. `ORPHANED`, `DELETING`, and `DELETED` candidates can
   never become the current manifest under any interleaving.
6. GC may claim only a non-current `ORPHANED` candidate whose grace period, measured from `orphaned_at_ms`, has
   elapsed. It transitions that row to `DELETING`, commits, and immediately before object deletion
   transactionally rechecks the exact candidate row, the current-manifest pointer, and that no other
   non-`DELETED` candidate row references the object key. The schema uniqueness constraint makes the last
   predicate structural; retaining it in the delete gate prevents an unsafe schema/adapter from passing.
7. Deletion is idempotent. After absence of the object is confirmed, GC marks the candidate `DELETED` and
   retains its tombstone. Reconciliation resumes any row left in `DELETING` after a controller crash. A late
   capture retry cannot PUT because it no longer holds a `BUILDING` claim.

Workspace expiry is an exact fenced Admin mutation: it atomically clears the Session's current manifest
pointer, marks Workspace state `EXPIRED`, and moves the formerly current `READY` candidate to `ORPHANED` with
`orphaned_at_ms`. The Session and Transcript remain durable. Only after the same grace and delete protocol may
GC reclaim that generation.

The gates must force an unsafe existence-check implementation to publish a missing object, then prove the
PUT-and-verify protocol cannot do so under the same crash schedule. They must also:

- race publication and retry against GC on one candidate;
- reject a second candidate row or object-key alias for the same manifest generation;
- orphan a failed candidate, allocate the next manifest generation for identical bytes, publish it, and
  prove GC of the first candidate cannot affect the second;
- crash after the `DELETING` commit and prove deterministic reconciliation; and
- expire a current Workspace, prove the pointer detach and `READY → ORPHANED` transition are atomic, then
  collect it after grace without deleting the retained Session or Transcript.

`[V]` The functional-preview implementation now exercises this authority with real generation-owned local
objects rather than the earlier synthetic Workspace pointer. Local gates cover candidate allocation,
physical immutable commit, atomic publication, stale/orphaned retries, expiry, deletion tombstones,
corruption refusal, and restore. Docker gates additionally freeze the exact container while a detached
tenant writer is active and keep retirement frozen through capture and immutable-ID removal. These gates
must still be repeated through Firecracker and a production object-store adapter before either can inherit
the claim.

### 4.3 Single-node functional-preview backup

The preview backup is a coordinated SQLite-plus-immutable-byte-store backup, not a production distributed
backup service:

`[U]` The frozen schema-v12 restore API is
`restoreLocalWorkspaceBackup({ backupRoot, targetRoot, limits, restoreOperationId, servicePrincipalId, traceId,
reason, canonicalFleetSpecPath })`. The id is a canonical lowercase UUID and attribution is validated before
filesystem effects. The staged DB retains that exact operation physically as
`local_workspace_restore_operations` before binding-file repair or root publication; same id/input is
idempotent and changed input conflicts. Its `AFTER INSERT` exact CAS is the only schema-valid
`platform_authority_state.deployment_epoch + 1`; reverse/retention triggers reject decrement, jump,
standalone bump, row reuse, and singleton deletion/reinsertion. A clean database initializes epoch one, and an
ordinary process startup/restart never changes it. That restore operation—not the backup or
binding creator—owns byte-exact binding-cache repair, while the binding's immutable first-creator fields remain
unchanged. The current three-input implementation must be replaced, without a compatibility overload.

The backup source and staged-restore database are authority connections, so they inherit the schema-v12
connection contract before inventory read, schema inspection, fencing, or repair: set `foreign_keys = ON` and
`recursive_triggers = ON`, read both back as `1`, then set/read `query_only = 1` for the online-backup source
or require `query_only = 0` for the staged restore writer. No connection may enter its role first and repair
these pragmas later. This is what makes every retained DELETE trigger apply to the implicit DELETE performed
by `REPLACE INTO` / `INSERT OR REPLACE`, and to conflicting-row deletion performed by `UPDATE OR REPLACE`;
an empty `foreign_key_check` alone cannot detect the default-off bypass. `ON CONFLICT ... DO UPDATE` remains
covered by immutable UPDATE triggers.

1. a database-time maintenance lease excludes Workspace publication, expiry, and GC;
2. SQLite is copied first with one bounded online-backup step into the versioned backup directory;
3. the snapshot inventory is validated and every current manifest plus every `READY` candidate object is
   copied and verified by key, digest, and length;
4. an authority-bound pending marker is prepared, the final marker is installed last, and reconciliation
   converges an interrupted physical commit; and
5. offline restore installs into a clean state root and increments the deployment epoch, invalidating every
   captured capability/handle for routes, ordinary mutations, candidate claims, and maintenance leases while
   retaining durable Sessions, Transcripts, current `READY` Workspace pointers, and operation authority.
   `[U]` **Schema-v12 target only; this is not implemented by the current Stage 03 backup/restore.** A future
   schema-v12 restore also retains every immutable `fleet_deployment_bindings` audit row, its immutable
   publication epoch, plus the all-null/all-non-null active id/digest/publication-epoch pointer triple and
   monotonic next-epoch singleton, together with exact canonical payload/envelope bytes. Before making the root
   usable it validates the
   active closed v3 payload/envelope schemas and monotonic publication chain,
   recomputes `h = lowercase_hex(SHA-256(payload_bytes))`, and requires the singleton pointer, row, and named
   path to use exact `binding_id = bdg_<h>` plus `binding_digest = sha256:<h>`. It revalidates the canonical
   absolute spec-path-derived fleet owner/scope, full image identity, product-set digest, and every named
   immutable product/config/asset row, then no-follow rebuilds a missing/mismatched owner-only named binding
   file byte-for-byte from the retained DB envelope and fsyncs file plus directory. A restore at a different
   canonical absolute spec path fails owner validation and requires explicit reprovision; it cannot rewrite
   or adopt the old owner. This is an explicit offline repair path; request loading never repairs and any
   verification failure leaves the restored root unusable. The backup/restore operation's already persisted
   service-principal, trace, and reason attribution owns this file repair; it never rewrites or impersonates
   the retained binding row's immutable first-creator attribution.
   A convenience active alias may be regenerated only after this check and is never authority. V2 binding
   documents and schema-v11 databases are rejected rather than migrated.
   Ordinary captured operations follow their own fenced terminal/recovery protocols. A captured RUNNING
   non-rotate UP/DOWN scope claim retains its checked claim shape, accepted scope snapshot, and any immutable
   centralized lifecycle-child ref plus exact startup-batch/drain linkage; the global epoch bump fences its old
   owner without releasing it. Only the attributed trusted scope-command reconciler may install a
   current-deployment owner or release one of the two exact no-child/no-claim-owned-lifecycle-effect modes
   defined in the route-authority spec. Finishing a pre-claim Turn or ordinary Admin mutation does not count as
   such an effect. A captured RUNNING
   `fleet rotate` is the explicit exception to any blanket “invalidate the operation” wording: its immutable
   request, children, tombstones, scope claim, and RUNNING state are retained, captured executor/recovery
   handles are fenced, and the same authority transaction marks it `DEPLOYMENT_RESTORED` recovery-eligible at
   database time. Immutable operation/claim/child creator epochs and the captured rotate-executor/claim-owner
   epochs are not rewritten, so restore grants eligibility but no new executable handle. Restore neither
   fabricates failure nor releases the claim or rewrites a terminal result; trusted recovery atomically
   transfers the rotate executor and retained claim owner epochs/leases to the new global deployment, then
   reconciles exact retained ownership as specified in
   [route-turn-authority.md](route-turn-authority.md#224-fleet_rotate_operation). Every schema-v12 requirement
   in this paragraph remains `[U]` until its restore gates pass; the `[V]` evidence below applies only to the
   Stage 03 schema-v11 backup/restore behavior.

`[V]` `workspace-backup.ts` and the 49/49 local durability suite exercise a read-transaction-pinned SQLite
snapshot while a separate WAL writer grows the source, bounded-step refusal, both early-authority and late-marker
reconciliation races, marker crash windows, tamper and identity failures, maintenance release, clean-root restore, and
post-restore credential fencing. The 7/7 Docker suite also passes; the final exact Fable 5/high review found
no unresolved P0/P1/P2, as recorded in the Stage 03 review record. This evidence does not establish an external trust anchor, off-host disaster recovery,
Postgres backup, distributed object storage, or HA.

---

## 5. What this store is not

- Not a filesystem. There is no rename, no partial write, no in-place mutation. A session's state is a
  manifest; a new state is a new manifest.
- Not the transcript store. Transcripts are Postgres rows under decision #6 and have a different
  retention (audit, years) from process files (30 days, decision #11).
- Not a cache. `[V]` [lifecycle.md](lifecycle.md) §0 disqualifies VM snapshots as the durable tier on
  correctness grounds — **the snapshot is the cache; this store is the truth.**
