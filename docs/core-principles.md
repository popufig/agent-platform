# Core Platform Principles

**Status:** normative design contract for this repository.

This document states the properties that must remain true while the implementation evolves. It answers
**what the platform is and what it must protect**. Concrete mechanisms, evidence, reversals, and open
questions belong in [decisions.md](decisions.md), [falsified.md](falsified.md), and the buildable specs.

These principles apply to product design, implementation, review, debugging, testing, operations, and
documentation. If a proposal conflicts with a principle, do not hide the conflict behind an implementation
detail. Surface it to Boss. A confirmed principle change must update this file and
[decisions.md](decisions.md) in the same change.

## 1. The product is a multi-tenant Agent platform, not a generic sandbox service

- An **Agent** is a long-lived logical identity with versioned configuration, capabilities, policy, and a
  security scope. It is not a long-running process or VM.
- A **Session** is a resumable unit of conversation and work owned by an Agent.
- A **sandbox instance** is temporary compute used by one Session while it needs tenant-code or tool
  execution. It may be destroyed and rebuilt without destroying the Agent or Session.
- Users may experience an Agent as continuously available, but durable identity and state create that
  experience—not always-on compute.
- The target population is about 100 registered Agents, with 1,000 Sessions per Agent: roughly 100,000
  resumable Sessions in total.
- The production sandbox target is 50 concurrently sandbox-bearing Sessions per Agent: a fleet-wide peak
  of 5,000 HOT sandboxes, distributed across Runtime processes and sandbox hosts. This does not define the
  separate limit for Sessions doing model-only or control-plane work without a sandbox; that Runtime-only
  concurrency limit remains `[U]`. Durable-state sizing uses the 100,000-Session population; per-Agent and
  fleet sandbox-admission gates use 50 HOT sandboxes per Agent and 5,000 HOT sandboxes respectively.

## 2. State scope and lifetime are explicit

Do not collapse these nouns into a single meaning of “sandbox”:

| State | Scope | Lifetime and source of truth |
|---|---|---|
| Agent identity and configuration | per Agent | long-lived, versioned, control-plane state |
| Session | per Agent + Session | resumable work unit with its own attribution and transcript |
| Sandbox instance | per concurrently sandbox-bearing, HOT Session | ephemeral, created on demand, idle-evicted, never the source of truth; absent for model-only or inactive Sessions |
| Workspace files | per Session | durable in CAS/object storage for the declared retention period (currently 30 days) |
| Transcript | per Session, searchable within the Agent boundary | control-plane database; outlives sandbox compute and may outlive workspace files |

Configuration includes the Agent's tools, skills, prompt, and policy. The control plane publishes it as a
versioned projection; a Session does not author its own authority.

## 3. Sessions isolate mutable execution state

- A Session may be shared by multiple authenticated actors. Turns for one resolved Session are serialized;
  explicitly parallel tool calls within an authorized round do not change Session ownership or attribution.
  Multiple Sessions of the same Agent may run concurrently.
- Each concurrently sandbox-bearing, HOT Session has its own sandbox instance, process space, daemon,
  writable workspace, current directory, environment, and temporary dependencies. A model-only or inactive
  Session may have no sandbox instance at all.
- Sessions of one Agent do **not** share a writable workspace. One Session's `cd`, `git checkout`, package
  install, file write, or process must not alter another Session.
- Sessions may share immutable Agent configuration and Agent-scoped searchable history. That does not make
  their mutable execution state shared.
- Cross-Session file or artifact sharing must be explicit, versioned, authorized, and auditable—for example
  through Git, an artifact store, or a control-plane service. A shared writable directory is not an
  acceptable shortcut.

Session isolation prevents races and contamination. It is not a second confidentiality boundary inside an
Agent: the Agent remains the platform's principal boundary.

## 4. Authority flows from the control plane to the execution plane

- Identity, Agent registry, configuration, platform permissions, tool/capability/egress allowlists,
  credential sources, transcript ownership, and audit state are platform control-plane facts. These do not
  include the interaction application's external-conversation and actor access lists defined in section 6.
- Nothing outside the sandbox may read an authorization decision from sandbox files, environment variables,
  sandbox- or tenant-provided manifests, model output, or tenant-authored code. A tool manifest stored and
  validated by the control plane may be trusted configuration data; it must remain declarative data and must
  never become tenant code executed by the Runtime.
- The sandbox receives only the rendered, least-privilege material needed for the current Session, actor, and
  turn. Possession of sandbox state never grants or widens authority.
- Model access, privileged external actions, and policy-controlled egress are brokered by trusted platform
  components. Tenant code does not receive control-plane master credentials.
- Any capability byte exposed to tenant code must be treated as readable, copyable into `/workspace`, and
  printable into the Transcript. Capture allowlists do not make an exposed credential non-persistable.
  Prefer short-lived, narrowly scoped capabilities and control-plane brokering.

`[U]` The exact credential-projection mechanism is not closed. Until it is, no design may claim that credentials
cannot persist merely because environment variables or scratch paths are excluded from CAS capture.

## 5. Execution placement follows trust

- The shared Node Agent Runtime lives outside sandboxes and may multiplex many independent Session harnesses.
- Runtime-outside is justified only by real multiplexing and low marginal per-Session cost. Without that,
  the placement decision must be reopened; multiplexing is not an optional optimization.
- The Runtime and control plane must never execute tenant-authored modules, extensions, arbitrary TypeScript,
  or stdio MCP servers.
- Tenant-authored tools and arbitrary commands execute only inside the Session sandbox. Host-side tools are
  trusted platform code or narrow RPC adapters into the sandbox.
- Agent-authored workspace access and command execution cross the `ExecutionEnv` boundary. A convenient host
  filesystem or subprocess fallback violates the architecture.

The current accepted target production engine is Firecracker with jailer, driven by a long-lived sandbox
host. That is an implementation decision, not the principle itself. A replacement must preserve the same
isolation, real-workload compatibility, lifecycle, and evidence gates and must be recorded in
[decisions.md](decisions.md).

## 6. Boundary ownership is not delegated accidentally

- The platform's hard confidentiality and authorization boundary is the **Agent** (`org_id + agent_id`).
- Who may see, invoke, join, or continue a particular Session is decided by the interaction application—Web,
  Slack, Teams, or another client—using that application's access model.
- Before routing any message or resume request to an Agent, the interaction application MUST pass two
  independent gates: the Agent is allowlisted for that external conversation (channel, chat, thread, or DM),
  and the authenticated actor is entitled for that Agent in that conversation through an explicit user,
  group, or role rule.
- Conversation and actor identity MUST come from provider-verified event metadata, and entitlement MUST
  come from server-side application policy. Message text, model arguments, and caller-supplied identity
  fields cannot grant access; missing or unverifiable policy data MUST fail closed.
- Installing an Agent in a workspace, adding it to a channel, channel membership, message visibility, or a
  mention MUST NOT by itself authorize invocation. The interaction application MUST re-evaluate current
  conversation and actor entitlement on every message and resume, not only when the Agent or Session is
  created.
- A denied event may be audited by the interaction application, but it MUST NOT create or continue a
  platform Session, enter the Agent Transcript, reach the model, or trigger Agent-driven side effects.
- The platform accepts an authenticated, application-authorized actor assertion, records attribution, and
  guarantees that an operation never crosses the Agent boundary.
- Search scope comes from authenticated server-side claims. Caller-supplied arguments may narrow a result but
  must never widen it.
- An Agent's credential scope must be safe for everyone any interaction application authorizes to reach
  that Agent. If it is not, create separate Agents rather than inventing a hidden Session-level authority
  boundary.

How a user, channel, or thread maps to a Session—and how that application stores its conversation and actor
allowlists—remains an interaction-application choice. Do not hard-code one application's model into the
platform authorization layer.

## 7. Isolation controls are structural

- `Shell.exec` bypasses RPC-layer path validation. Path strings, tool allowlists, prompt-injection detectors,
  and RPC tokens are not containment boundaries.
- Bytes that a Session must not access must not exist in its mount namespace. The production shape uses a
  per-Session mount namespace, `pivot_root`, unprivileged tenant processes, and no host directory sharing.
- `openat2`, path policy, and endpoint authentication provide defence in depth and correctness. They do not
  replace namespace isolation.
- Tenant code must not have guest root, `CAP_SYS_ADMIN`, module loading, raw device access, or authority to
  reconfigure the sandbox boundary.
- Host paths must not be exposed through `virtio-fs`. Durable data crosses a controlled CAS/block-storage
  path instead of asking host code to resolve tenant-controlled paths.
- The selected daemon and connection determine which Session receives an RPC; the wire protocol intentionally
  carries no caller-supplied Session ID. A reusable socket path or token is not durable proof that the mapping
  is still current, so every route must be fenced against stale path, socket, token, and generation reuse.

`[U]` The final production RPC topology remains open: endpoint authentication is defence in depth, and the current
in-guest listener must not be described as a completed containment solution.

## 8. Durable state survives disposable compute

- The Transcript lives in the control plane, never in the sandbox filesystem.
- The per-Session workspace delta in CAS is the durable filesystem source of truth.
- HOT-to-WARM eviction crosses a durability barrier: capture and commit required state before destroying the
  instance.
- A VM snapshot is a disposable, host-local WARM cache. It is never the durable source of truth and may be
  invalidated by upgrades, host changes, corruption, or pressure without data loss.
- Restore creates or resumes compute from authoritative control-plane state, the current allowed
  configuration, and the durable workspace—not from trust in an old VM.
- HOT/WARM/COLD lifecycle and idle eviction are foundational to the cost model. “Agent exists” must never be
  implemented as “one VM runs forever.”

## 9. Attribution precedes persistence and side effects

- `agent_id`, `session_id`, `turn_id`, sequence, actor identity, and trace context must exist before the first
  production row or external side effect.
- Multi-actor steering requires attribution at action granularity, not merely one actor per conversation.
- Session resume is an audited event. It uses the current actor's delegated authority; it never silently
  reuses the authority of the actor who created the Session.
- Ownership fields required for isolation or search must be non-null from day one. They cannot be recovered
  reliably by a later migration.

## 10. Evidence and implementation status are part of correctness

- Keep `[V]` verified or measured, `[R]` refuted and corrected, `[A]` assumption, and `[U]` unverified and
  decision-gating distinct.
- Never describe target architecture as implemented fact. `[V]` The current walking skeleton validates the
  Runtime-to-`ExecutionEnv` seam, multiplexing, per-Session mount/IP-network containment, hardened tenant
  execution, and generation-bound routing across four concurrent Session slots (including two Sessions of
  one Agent). Its single-node SQLite slice also validates stable Agent/Session identity, Web policy APIs,
  immutable configuration and Tool/Skill assets, exact resolved-bundle handoff, and local route/Turn/
  Transcript fencing. The checked-in Stage 03 functional-preview slice adds generation-owned local Workspace
  bundles and immutable bytes, fenced candidate publication, capture/hydrate, expiry, whole-object GC,
  Docker quiescence/retirement, and single-node backup/offline restore. At the Stage 03 close-out, typecheck,
  38/38 authority, 49/49 local durability and 7/7 Docker durability passed; its final exact Fable 5/high review found no unresolved
  P0/P1/P2. None of this is a deployable or production control plane: real
  Web-provider composition, user-facing administration, Firecracker fleet, production object storage/CAS
  lifecycle, brokered egress, production AF_VSOCK topology, cross-host authority, scale, and the complete
  multi-tenant system remain unbuilt.
- Read [falsified.md](falsified.md) before proposing an isolation mechanism. A plausible mechanism already
  broken by an adversarial test does not become valid through repetition.
- Security and isolation tests require positive controls, negative controls, cross-Session probes, and failure
  recovery. A green happy path is not boundary evidence.
- When documents disagree, do not silently select the convenient statement. Preserve the core principle,
  consult the latest explicit `ACCEPTED` decision for the current mechanism, surface the drift, and repair the
  conflicting documentation when it is in scope.

## Current accepted target realization, not eternal principle

The target design currently selects the following mechanisms. They are not all implemented, and they remain
replaceable through an explicit decision:

- Firecracker + jailer on dedicated bare-metal Linux/KVM hosts for production sandbox instances.
- One sandbox instance per concurrently sandbox-bearing, HOT Session; a long-lived sandbox host manages
  instance churn rather than one Kubernetes Pod per Session.
- Postgres-backed Transcript storage and CAS/object-backed per-Session workspace persistence.
- A shared, multiplexed Node Runtime outside sandboxes, connected to the guest daemon over an authenticated,
  Session-fenced RPC channel.

`[U]` Production gates include real microVM density, first-tool latency, vsock behaviour, credential
projection, lifecycle recovery, control-plane route authority, generation-unique UDS allocation,
full-turn lease/drain, generation CAS for persistence and external side effects, and distributed recovery.
The rig's point-admission and channel-generation fencing is `[V]`; it must not be generalized into those
unbuilt production guarantees by wording.
