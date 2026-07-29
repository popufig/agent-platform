# agent-platform

A self-hosted multi-tenant agent platform: ~2000 agent instances (personal + team), one agent runtime
pool outside the sandboxes, one ephemeral sandbox per session backed by durable per-session files.

Rename the folder when the product has a name.

## Read in this order

| | |
|---|---|
| **[docs/decisions.md](docs/decisions.md)** | What is settled and **why**. Start here. |
| **[docs/falsified.md](docs/falsified.md)** | What was tried and **proven not to work**. Read before proposing any isolation mechanism. |
| **[docs/architecture.md](docs/architecture.md)** | The full design (v7), with evidence markers. |
| **[docs/skeleton-plan.md](docs/skeleton-plan.md)** | The first engineering action and its acceptance gates. |
| [docs/specs/](docs/specs/) | Buildable specs: [sandbox engine](docs/specs/sandbox-engine.md) · [lifecycle](docs/specs/lifecycle.md) · [durable store](docs/specs/durable-store.md) · [RPC wire](docs/specs/rpc-executionenv.md) · [resume/taint/attribution](docs/specs/resume-taint-attribution.md) |
| [docs/research/](docs/research/) | The evidence base: three earlier analyses of pi, hermes-agent and fastclaw. Superseded as *design*, still valid as *evidence*. |

## The shape in one diagram

```
┌─ Control plane (outside; never executes agent-authored code) ─────────────┐
│  identity · agent registry · config · secrets · egress policy · audit     │
│  transcripts (Postgres)   ← the sandbox can neither address nor reach it  │
└───────┬────────────────────┬──────────────────────┬──────────────────────┘
        │ renders config     │ brokers model calls  │ brokers egress
        ▼                    ▼                      ▼
┌─ Agent runtime — OUTSIDE the sandbox, shared pool, multiplexed ───────────┐
│  pi @earendil-works/pi-agent-core                                         │
│  45 modules · zero node builtins · zero module state                      │
│  node --permission (no --allow-child-process)                             │
│  0.98 MB marginal per session → ~5.9 MB at 50 sessions/process            │
└───────┬───────────────────────────────────────────────────────────────────┘
        │ gRPC over AF_VSOCK — inbound only, batched
        ▼
┌─ Sandbox INSTANCE — Firecracker microVM per session, never the truth ─────┐
│  NOT a k8s pod — a long-lived sandbox-host DaemonSet drives the FC API    │
│  guest daemon (Go, static) as PID 1; tenant code unprivileged in-guest    │
│  per-session mount ns + pivot_root = the boundary                         │
│  openat2(RESOLVE_IN_ROOT | RESOLVE_NO_MAGICLINKS) = defence in depth      │
│  virtio-blk only, never virtio-fs                                         │
└───────┬───────────────────────────────────────────────────────────────────┘
        ▼
┌─ Sandbox FILES — per session, durable, content-addressed, 30-day retention ┐
└───────────────────────────────────────────────────────────────────────────┘
```

## The four rules that generate most of the design

1. **Config, credentials and allowlists are control-plane state.** The sandbox receives a rendered
   read-only projection. *Nothing outside the sandbox ever reads authority from inside it.* Every
   mechanism in [falsified.md](docs/falsified.md) failed this rule.
2. **`Shell.exec` bypasses any path check made in the RPC layer.** So path-string validation is
   anti-fat-finger, not a boundary. The only real "not addressable" is "not in the mount namespace."
3. **Isolation is the platform's job and its boundary is the agent. Who may see and continue a session
   is the interaction application's job.** Do not import one into the other.
4. **Multiplexing is not an optimization — it is the justification.** Without it, running the runtime
   outside the sandbox is strictly worse than running it inside.

## Status

Design settled; nothing built. Next action is [the walking skeleton](docs/skeleton-plan.md), gated on
five measurements whose acceptance criteria are written down in advance.

## Relationship to the sibling repos

`../pi` — the runtime base. We use `packages/agent` only; `packages/coding-agent` is explicitly not
used (decision #2). Some interface extensions are upstream-shaped PRs.

`../hermes-agent`, `../fastclaw` — reference implementations. Both were audited in depth; neither is a
base. Their contribution is mostly negative evidence, recorded in
[falsified.md](docs/falsified.md), plus FastClaw's schema and read-path design.
