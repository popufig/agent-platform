# Spec: durable per-session file store (CAS)

The tier that makes decision #3's "sandbox files" real. Consumed by
[lifecycle.md](lifecycle.md) §1.

---

## 1. Shape

**Model on git's merkle tree, with restic's packing.** Both are the correct precedent and both are
already validated at scale; neither is adopted wholesale.

```
session_manifest  →  tree node  →  tree node  →  blob digest ──→ pack file in object store
   (Postgres)         (Postgres)                   (Postgres)      (S3/MinIO, immutable)
```

**Graph in Postgres, bytes in the object store.** The graph is small, needs transactions and
referential integrity, and is what GC walks. The bytes are large, immutable, and want cheap storage.
Splitting them this way is what makes the epoch GC in §4 possible at all.

### The rule that decides everything else

**`mtime` lives in a sidecar, never in the tree node.**

`[V]` If `mtime` is part of the hashed node, two identical trees written a second apart produce
different digests, and **subtree dedup — the entire reason to use a merkle tree — collapses to zero.**
git gets this right (it stores mode + name + digest, no timestamps); most naive implementations get it
wrong. Store `mtime` and `mode` in the manifest row alongside the path.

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

**Packing.** Small blobs are aggregated into restic-style pack files before upload. This is what turns
[lifecycle.md](lifecycle.md)'s COLD→HOT into *one* GET instead of 1,897.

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

---

## 5. What this store is not

- Not a filesystem. There is no rename, no partial write, no in-place mutation. A session's state is a
  manifest; a new state is a new manifest.
- Not the transcript store. Transcripts are Postgres rows under decision #6 and have a different
  retention (audit, years) from process files (30 days, decision #11).
- Not a cache. `[V]` [lifecycle.md](lifecycle.md) §0 disqualifies VM snapshots as the durable tier on
  correctness grounds — **the snapshot is the cache; this store is the truth.**
