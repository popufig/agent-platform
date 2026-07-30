# Spec: sandbox lifecycle — hibernate and hydrate

Evidence markers as in [CLAUDE.md](../../CLAUDE.md). Line references checked against pi HEAD
`c8c3cd499f4d`, `@earendil-works/pi-agent-core` 0.80.10.

---

## 0. The finding that settles the capture strategy

**A full VM snapshot is disqualified as the durable tier — on correctness, not cost.**

`[V]` From Firecracker's own documentation (`docs/snapshotting/`, main, fetched 2026-07-29):

> **K1 — version lock.** *"Snapshots must be resumed on a software and hardware configuration which is
> identical to what they were generated on."* You cannot freeze the Firecracker version, host kernel,
> CPU model and MSR config for 30 days across a fleet you are also patching. **The first security patch
> invalidates every snapshot older than it. The 30-day guarantee and the snapshot mechanism are
> mutually exclusive.** This alone ends the debate.

> **K2 — entropy.** *"Without a strong mechanism that enables users to guarantee that unique things stay
> unique across snapshot restores, we consider resuming execution from the same state more than once
> insecure."* VMGenID reseeds the guest CSPRNG but *"leaves a race window between resuming vCPUs and
> Linux CSPRNG getting successfully re-seeded."*

> **K3 — stale world model.** Open FDs survive but may point at inodes a rebuilt base image replaced
> (silent wrong-file reads). TCP: *"It is also not guaranteed that the state of the network connections
> survives"* — the guest believes sockets are ESTABLISHED; peers forgot 30 days ago, so reads block
> forever instead of erroring. DNS: 30-day-stale A records point at someone else's host. Clock: the
> guest wall-clock *"continues from the moment of the snapshot creation"*, so every guest-side timeout,
> cache TTL and JWT `exp` is wrong by the hibernation duration.

**Therefore: the CAS delta is the source of truth. A VM snapshot is only ever a host-local cache that
may be discarded at any moment without loss.**

`[V]` Three corrections to a first-round draft that cherry-picked against Firecracker — stated so we
are not caught out:
1. aarch64 VMGenID mitigation **is** available; it needs an upstream commit backported into the 6.1
   guest kernel, which Firecracker's own CI does. Write it as an ops requirement, not an impossibility.
2. x86_64 host-side clock correction **exists** (kvm-clock + host Linux ≥ 5.16, `LoadSnapshot` with
   `clock_realtime: true`). So the 45-minute WARM window is not load-bearing for clocks — only for
   TCP/DNS staleness and version drift.
3. A documented cross-version restore path exists (single kernel hop, three Intel `.metal` types,
   identical hardware, explicitly "not recommended for production", silent on binary version drift).
   **Falsification condition, restated:** this conclusion flips when that constraint is relaxed to
   cover *Firecracker binary version drift plus cross-hardware restore*, as a guarantee rather than a
   compatibility note.

**What CAS-delta honestly loses:** a running dev server (the command that started it is already a tool
call in the transcript — let the agent re-issue it; cost is one wasted turn); warmed caches
(irrelevant, hundreds of ms); an interactive REPL (**there is none today** — `Shell.exec` is one-shot);
and cwd + agent-set env — **capture those in the Postgres session row, not the filesystem delta** (see
§2 for why capturing agent-set env is not a contradiction of decision #23's "never env").
200 bytes removes ~90% of the felt loss.

---

## 1. State machine

```
NEW --first tool call--> HOT <--3.2ms--> WARM --T_warm|forced--> COLD --30d--> EXPIRED
                          |                                        ^             |
                          +--------- 2s p50 / 18s p99 -------------+             v
                                                            ARCHIVED (transcript only)
```

| Transition | Trigger | Actions, strictly ordered | Latency |
|---|---|---|---|
| NEW→HOT | **first tool call** (lazy — never at session creation) | restore shared base snapshot; overlay-mount the dep layer keyed by lockfile hash | 3.2 ms + layer mount |
| HOT→WARM | `T_hot` idle = 2–3× p90 inter-turn gap (start 90 s), adaptive; any RPC resets it; suppressed mid-turn | (1) pause VM; (2) **compute and upload the CAS delta — this is the durability barrier**; (3) write the Firecracker snapshot to local NVMe (best-effort); (4) destroy VM; (5) release the harness from the pool | walk+hash ~0.21 s **+ upload** |
| WARM→HOT | inbound message | restore from local NVMe; rebuild harness from Postgres | 3.2 ms + ~0 |
| WARM→COLD | `T_warm` = 45 min, **or** host drain, **or** Firecracker / host-kernel / base-image-digest change, **or** disk pressure | delete the local snapshot. **Zero data movement.** | 0 ms |
| COLD→HOT | inbound message | base restore → dep-layer mount → **one** GET of the packed delta → untar into the overlay upper → lazily load the transcript tail | **2 s p50 / 18 s p99** |
| COLD→EXPIRED | 30 d since last use | mark blobs unreachable, drop the manifest | — |
| EXPIRED→HOT | inbound message | **allowed and expected**: clean filesystem + full transcript | 3.2 ms + layer mount |

**Plus a mandatory turn-boundary capture.** Any turn writing more than a threshold captures at the turn
boundary — the harness's natural quiescent point. Without it a host loss swallows the whole turn.
**Set the threshold on byte delta, not file count** — the cost is upload.

`[V]` **Wake-time budget, from measurements on this machine** (pi repo, corrected to 1,897 files /
20.5 MB after excluding 1,318 nested `node_modules` files a first draft had wrongly counted):

| Step | Cost |
|---|---|
| control-plane lookup + authz | 5–20 ms |
| Firecracker restore from shared base (page-cache hot) | 3.2 ms |
| dep-layer overlay mount | 0 ms resident / **1–15 s if fetched** ← p99 dominator |
| one GET of the packed delta (~10 MB) | 100–300 ms in-region |
| untar into the overlay upper | **~0.69 s** at 1,897 files ← p50 dominator |
| transcript tail from Postgres | 100–500 ms, lazily loadable |
| harness instantiation in a warm pool process | ~0 (the 440 ms Node cold start applies only when no pool slot is free) |
| skill synthesis | server-side, off the critical path entirely (D5.4) |

**What dominates is filesystem metadata cost proportional to FILE COUNT, not bytes**, plus dep-layer
fetch on a cache-cold host. `[V]` Hashing is never the bottleneck: measured SHA-256 throughput
**~2.0 GB/s**; walk+hash of 1,897 files takes **0.21 s**.

**The budget holds only if** (a) the delta ships as **one packed object** and (b) dependency trees are
excluded. `[V]` FastClaw's current per-file path would put a 3,215-file session at ~64 s.

`[V]` **HOT→WARM is not "~200 ms".** `capture = walk+hash (0.21 s, file-count-bound) + pack + UPLOAD
(byte-bound)`. 20.5 MB is ~170 ms at 1 Gbit/s but **1.7 s at 100 Mbit/s** — and this is synchronous on
the critical path. This is why the turn-capture threshold must be in bytes.

---

## 2. Capture manifest — allowlist (adjudicated)

**`[R]` This changes a previously-implicit decision.** A first draft specified deny-by-default
enumeration of the overlay upper layer. Adopted instead: **allowlist, plus two writable mounts.**

- **`/workspace` is the only captured writable mount.** This turns "what gets captured" from a policy
  question into a structural one — the only form that survives `Shell.exec` (D5.1).
- **A tmpfs scratch mount (`/run/agent-scratch`) is writable and never captured**, dying with the VM.
  This is the documented non-persistent path for tenants.

**Consequence — delete the old caveat.** With an allowlist plus a non-captured writable path, *"no
credentials in durable storage"* becomes **enforceable against tenant code**, not a residual risk the
tenant is asked to accept. A tenant tool writing a token to scratch can never reach the durable store.

Capture reads **only the upper layer** — never guest RAM, never env, never the proxy token table. That
is why CAS is more auditable than a VM snapshot, not merely cheaper.

`[R]` **"Never env" is a statement about CAPTURE, and only about capture.** Decision #23: the guest's own
`/proc` is addressable over the RPC path, so guest environment can reach durable storage by a different
route — the transcript. The control there is that nothing sensitive is ever put in the guest's environment,
not that capture skips it.

**IN:** `/workspace/**`; lockfiles; `.git/{HEAD,index,refs/**,logs/**}` + loose objects; and — **in the
Postgres session row, not the delta** — cwd, agent-set env, and **file mode bits**.

`[R]` **"Agent-set env" and decision #23's "nothing sensitive may ever be in the guest's environment" are
about two different environments, and reading them as one contradiction (or as one permission) is the
mistake to avoid.** Three distinct things:

| | what it is | persisted? |
|---|---|---|
| the **daemon's** environment | the guest daemon's own `os.Environ()`, RPC-readable as root | never — and #23's rule is *about this one* |
| the **session projection** | control-plane material rendered per session into `tenantEnv` | not captured; re-rendered on resume from control-plane state (non-negotiable #1) |
| **agent-set env** | `export FOO=bar` the agent itself chose during the session | captured, in the session row |

So the rule is not "no environment is ever persisted". It is: **credentials live only in the projection,
which is never captured and always re-rendered**, and agent-set env is agent-authored working state that
must survive hibernate. `[U]` The residual case is an agent that `export`s a secret it read from its own
workspace — indistinguishable from working state at capture time, and the reason I1's enforcement rests on
the allowlist capture plus the uncaptured scratch mount rather than on inspecting values.

**OUT:** base image + toolchain (recorded as `base_image_digest`); **skills — a shared read-only layer
keyed on `hash(skill_set_version)`, mounted not captured** (revised D5.4: skills are multi-file and may
ship executable scripts, so they must exist in the guest for `Shell.exec`; read-only preserves the
anti-tamper property, and `loadSkills()` still runs against a control-plane env so no *authority* is
ever read from the guest); `/config` (D5.3); `/tmp` and scratch (tmpfs); all dependency trees (`node_modules`,
`.venv`, `target`, `vendor`, `~/.npm`, `~/.cache/uv`, `~/.cargo/registry`, `__pycache__`, `.next`,
`dist`, `build`) → **shared dep layer keyed on `hash(lockfile + base_image_digest)`**;
`.git/objects/pack/**` (`[V]` pi's `.git` is 66 MB / 145 files, almost all packfile) → shared layer
keyed on `(remote, commit)`; secrets (never present).

`[V]` **Dependency exclusion is worth 13×: 92.4% of files (22,983/24,880) and 94.1% of bytes
(325.7/346.2 MB).**

`[V]` **Mode bits must be added to the interface.** FastClaw's `ObjectInfo`
(`internal/workspace/workspace.go:69-74`) and pi's `FileInfo` (`harness/types.ts:238-248`) **both lack
permission bits** — so every `chmod +x` is silently lost on resume.

`[V]` Do not copy FastClaw's blacklist (`internal/workspace/localfs.go:151-161`): entry `:153` is
`".git": true`, which destroys uncommitted work, and it misses `.venv`, `target`, `vendor`,
`__pycache__`, `dist`, `build`.

---

## 3. Drift policy

**Base image: a resumed session always gets the current image.** The decisive reason is not
convenience — **tenant-authored code runs inside the guest** (decision #7), so booting a 29-day-unpatched
guest is unacceptable.

- **R1** — record `base_image_digest` on every wake; on change, write a system event into the
  transcript (*"environment updated from `<digest>` to `<digest>` on `<date>`"*). **The model sees it.**
  One message turns an inexplicable failure into a diagnosable one.
- **R2** — publish base images only under new digests and immutable tags. **Never mutate a tag.**
- **R3** — the delta *is* the overlay upper layer, so on collision the session's file wins. Correct
  priority, but it means a session can pin a shadowed broken binary — which is exactly what R1's event
  lets the model reason about.
- Escape hatch (non-default): per-agent `base_image_pin`, hard-expiring at 30 days to match session
  retention, with the un-patched state stated explicitly.

**Config: a resumed session gets current config, and D5.4 forces this** — skills are synthesized at call
time, so there is no mechanism to deliver a stale skill. For the policy surface that is correct: a
30-day-old un-revokable skill is a vulnerability.

**Mandatory compensation.** This makes the transcript non-replayable. **Write `config_version` (a hash
of the resolved skill set + CLI config) into the transcript at the start of every TURN** — not once per
session. 32 bytes per turn. Under 6-year retention, an audit log that cannot answer *"which skills were
live at turn N"* is not an audit log. Announce mid-session skill removal with an R1-style event;
**do not try to pin.**

---

## 4. Two Firecracker invariants that must be in the spec

**`WARM snapshots are single-use.`** One snapshot serves one session; it is invalidated and deleted
after one restore. K2's entropy-duplication hazard requires the *same snapshot restored more than once*
— writing single-use into the spec collapses K2 to just the reseed race window. Free, and it removes
the whole class.

`[V]` **The vsock CID is rewritten on resume.** Existing guest listen sockets survive but their CID is
updated to the current `guest_cid`. **The daemon must read `guest_cid` at accept time and never cache
it at boot** — for logging, self-identification, or any authorization binding. One rule for a static Go
daemon, but it must be written down.

(Note: `[V]` *"vsock connections open at snapshot time are closed, but existing vsock listen sockets in
the guest still remain active and can accept new connections after resume."* Our inbound-only transport
is the one thing that survives correctly — and it survives **because it is a listener**. That argues
for the inbound-only decision, not for snapshots.)

---

## 5. FastClaw: what to port, what to fix first

**Port:** the lazy-creation proxy (`lifecycle.go:231-233`) → NEW→HOT; the sweeper skeleton
(`lifecycle.go:121-133` + `:139-172`) → HOT→WARM; `E2BExecutor.Hydrate`'s single batched tar over a
**separate bulk channel** (`e2b_executor.go:187+`) — and heed its own comment at `:176-186`: **bulk
bytes must never share the command channel**, because it truncates past ~80 KB of base64 and **fails
silently with exitCode 0**. (Same failure class as the known `nodejs.ts:389` signal bug.)

**Fix before use — 15 defects catalogued. The four that matter most:**

| # | Defect | Location | Severity |
|---|---|---|---|
| **F6** | **Path traversal, reproduced.** `ObjectInfo{Path: "../../etc/passwd"}` writes to `/etc/passwd`. The guard `sanitizeSandboxPath` is defined at `workspace_hydrate.go:65-71` with **zero callers** repo-wide; `:36` uses bare `path.Join` | `workspace_hydrate.go:36` | **critical** |
| **F8** | **The capture direction still uses the abandoned exec channel.** `tar -czf - … \| base64 -w0` via `e.execOnce`, run on every evict. Hydrate was moved off this channel for the 80 KB truncation; **capture — the direction that decides whether work persists — was not.** | `e2b_executor.go:801-819` | **critical** |
| **F4** | **Cross-session capture.** `root := d.sb.workspace` is the *project* root under a project chat, so every eviction grabs sibling sessions' files keyed `<otherSid>/notes.md` and Puts them into this session's scope | `docker_executor.go:148` | high |
| **F1/F2** | staleness compares **size only** (`lifecycle.go:212`); `syncSnapshot` has Stat + Put and **zero Delete**, so deletions resurrect | `lifecycle.go:193-224` | high |

`[V]` **F1, F3 and F5 are coupled and cannot be patched individually** — the size-only check is what
limits F3's nesting to linear growth, and F5's anchor mismatch cancels F3 on the S3 backend.

`[V]` **F3, F11, F12 and F13 are four symptoms of one absence: there is no per-session state machine.**
`LifecyclePool` uses two booleans in two maps as its state. **Build §1's state machine; do not write
four patches.** (F13 — non-idempotent `Start()` — was reproduced as a real uncaught panic on both
branches.)

`[R]` F3's severity was **downgraded** from "doubles per evict, exhausts disk overnight" to linear
`k*(n+1)` growth: 100 files × 10 KB × 48 nightly evictions ≈ 49 MB. The correct statement is *unbounded
path depth + linear storage growth + the workspace no longer equals what the agent wrote*.

`internal/sandbox/workspace_sync.go` is **121 lines of dead code** — `NewWorkspaceSync` has no callers.
Delete it.
