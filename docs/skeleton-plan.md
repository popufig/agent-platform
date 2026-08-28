# Walking skeleton — the first engineering action

**Not Phase 1.** The thinnest thing that punches through the entire boundary, built to retire the four
uncertainties that could invalidate the ~30–40 EM plan. Target 4–6 weeks.

## Why a skeleton before a phase

Two numbers carry the whole plan and neither is solid:

1. **The tool set is ~4–4.5 EM** — the softest estimate in the project, and its own adversarial verifier
   called it optimistic. (Not only `grep` is unseamed: `write` and `edit` both route through an
   unseamed host `realpath`, `read` through an unseamed host `access` up to 3× per call, and every
   path-taking tool routes through unseamed `path-utils`.)
2. **`node --permission` is still experimental** on the pinned Node line, and it is the entire mechanism
   behind P0 #1.

If either is wrong the architecture changes, not the schedule. Buy that information first.

## What gets built

```
pi packages/agent, one process
  · node --permission, with the REAL dependency tree
  · Postgres SessionStorage (replacing JSONL)
  · skills materialized as a shared read-only layer (superseded the "synthesized" plan — decision #9's 5.4 revision)
        │
        │  gRPC over AF_VSOCK, inbound only
        ▼
guest daemon (Go, static)
  · openat2(RESOLVE_IN_ROOT | RESOLVE_NO_MAGICLINKS) path resolution — see decision #5.6 revision
  · built twice: once on gVisor, once on Firecracker
        │
3 tools only: bash / read / write
```

Everything else is deliberately absent: no control plane, no egress proxy, no search, no audit spine,
no lifecycle tiers, no custom tenant code. Those are all *known* engineering; these five numbers are not.

## Two experiments to run BEFORE the skeleton (~1 hour total)

Both are cheap, both can invalidate written specs, and neither needs the skeleton to exist.

| Experiment | Cost | What it decides |
|---|---|---|
| **`openat2` absolute-symlink behaviour** — create `/workspace/node_modules/.bin/tsc` as an absolute symlink, open it under `RESOLVE_BENEATH` and under `RESOLVE_IN_ROOT` | **5 min** | The revision to decision #5.6. Expect `EXDEV` then success. **If `RESOLVE_BENEATH` succeeds, the revision is wrong and the original decision stands.** |
| **Real AF_VSOCK unary RPC latency** | ~1 h | Whether the batching layer is worth writing at all. Current data implies **33–54 ms/RPC**, which is **100–500× worse than realistic** vsock RTT. At ~100 µs the 606-RPC skill load is ~60 ms and several planned optimizations are dead weight; at tens of ms the *transport* is the problem and batching cannot fix it. |

**Do not build the batching layer before the second number exists.**

Both are subsumed by experiments **E1** and **E2** in [specs/sandbox-engine.md](specs/sandbox-engine.md) §7,
which add the adversarial rename race, the small-packet saturation case, and pre-stated pass/fail
criteria. **Run E1–E5 before or alongside the skeleton** — E3 (density at 200 microVMs) is the one that
can force a switch to Cloud Hypervisor, and E1 is the only gate nobody in the research actually executed.

## The five measurements, with acceptance criteria written in advance

| Measure | Retires | Gate |
|---|---|---|
| Real port effort for `bash` / `read` / `write` | **Is 4–4.5 EM optimistic?** ← the important one | ≤ 3 engineer-weeks for all three |
| `--permission` + gRPC + TLS + real dependency tree coexisting | P0 #1's mechanism | works, or a documented fallback exists |
| RSS of 50 multiplexed sessions in one process | **Decision #1 — if this fails, runtime-outside is not worth doing** | marginal < 5 MB/session |
| 100-skill load, batched vs unbatched | RPC chattiness | < 200 ms batched |
| gVisor vs Firecracker: syscall-mix overhead + warm restore latency | Open decision O1 | — (comparative) |

**If any gate fails, change the architecture before building anything else.** Writing the gates down
now is the point — a skeleton whose criteria are decided afterwards always passes.

## Historical reference numbers to compare against

Measured earlier in the research, so the skeleton has something to disagree with:

- Node runtime 244.3 MB fixed, **0.98 MB marginal** per session; cold start 440 ms
- Loaded harness RSS 74.9 MB
- Skills: **186 RPCs for 30 skills**; the original estimate put 606 `FileSystem` calls for 100 skills at
  20–33 s. Decision #19 later refuted that client-side estimate; the current TCP rig projects about 83 ms,
  and decision #12 removes these guest RPCs from skill discovery entirely.
- Firecracker snapshot restore p50 3.2 ms
- The dominant RPC cost is **per-directory ignore-file probing** (93 probes), *not* symlink
  resolution — so a generic `Walk()` does not fix it
- **`shell-output.ts:50-58,83,100-101` sends one `appendFile` RPC per output chunk.** The original
  33–54 ms estimate projected 10 MB / roughly 160 calls at 5–9 s; decision #19 refuted that number.
  Current TCP measurements project about **22 ms of fixed RPC latency**. Actual large-output throughput
  and production AF_VSOCK remain unmeasured, so keep a large-output case in the benchmark set.

## Build the tools against `Shell.exec` first

Reversal of an earlier recommendation, and it matters for the effort estimate: `grep`, `find`, `ls`,
ranged read and walk are all one-liners against `Shell.exec`. Add `FileSystem` methods only where a
shell round-trip is genuinely wrong. Bake `rg` and `fd` into the guest image and delete every
`ensureTool` path.

## Interface extensions the skeleton will need

Forced by the interface, not by preference:

- `exec` gains `stdin` — `grep -c stdin types.ts` = 0, and `nodejs.ts:319-321` already consumes
  `child.stdin` for the command payload
- persistent shell session (`createSession` / `write` / `read` / `interrupt` / `kill`) — otherwise
  `export`, `nvm use`, `source .venv/bin/activate` silently do not persist
- `readTextLines` gains `offset`
- `ExposePort(port) → url` — required before in-sandbox custom tenant code (decision #7)

These are upstream-shaped changes to a live project; worth PRs rather than a fork.

## After the skeleton passes

```
1  Lifecycle hot/warm/cold + idle evict        ← the dominant cost item; before anything else
2  RPC ExecutionEnv completion + the extensions above
3  P0 hardening (CI lint blocking coding-agent; import-graph lint for credential fallback;
   ban interactive OAuth; wrap the fleet-wide cleanups; unhandledRejection handler)
4  Attribution plumbing                        ← BEFORE the first production row is written
5  The rest of the tool set
6  Control plane: identity / registry / config / secrets / egress proxy / audit
7  Search service: predicate, partitioned index, taint exit-gating
8  Sandbox platform: k8s + RuntimeClass + CAS persistence + GC
```

**Step 4 is not negotiable and not reorderable.** `actor_id` on `UserMessage`
(`pi/packages/ai/src/types.ts:384-388`) and trace context on `ShellExecOptions`
(`harness/types.ts:313-327`), before the first production row exists. hermes's `sessions.user_id` is
NULL and unrecoverable — that is not a design defect, it is the inevitable result of adding attribution
after launch. See [falsified.md](falsified.md).
