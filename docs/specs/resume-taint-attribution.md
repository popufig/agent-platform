# Spec: resume, taint gating, attribution, offboarding

Implements decisions #4, #5, #10, and #41. **Closes open question O2 empirically** — the taint mechanism was
verified by running it, not by reading it.

---

## 1. Resume policy

**Only an actor whom the interaction application currently authorizes for this Agent and external
conversation may resume the Session.** Decision #5 requires two independent checks before every resume:
the Agent is allowlisted for the channel, chat, thread, or DM, and the authenticated actor is entitled
through the application's user, group, or role policy. Workspace installation, channel membership,
Session visibility, or an earlier successful interaction is not sufficient. The platform enforces
`agent_id`; the application owns and re-evaluates these access rules. A rejected request may be audited by
the application but never reaches platform routing, the Session harness, the Agent Transcript, or the
model. Conversation and actor identity come from provider-verified event metadata; missing or unverifiable
entitlement fails closed.

That policy is only safe because of four invariants. **They are the security argument — the policy on
its own is not one.**

| | Invariant | Enforced by |
|---|---|---|
| **I1** | **A sandbox never persists credentials.** | Two paths, both must hold. **Capture:** [lifecycle.md](lifecycle.md) §2's allowlist capture + the never-captured tmpfs scratch mount. Structural, not policy. **Transcript:** `[R]` added by decision #23 — under `-root /` the guest's `/proc` is RPC-addressable, so guest process environment can reach durable storage through the transcript (persisted per #11, searchable agent-wide per #10), a path allowlist capture does not cover. Enforced by never placing anything sensitive in the **guest daemon's** environment in the first place; `[V]` runtime scrubbing is not available, since `/proc/<pid>/environ` is the `execve` snapshot. `[R]` "The guest's environment" was too broad: #23 deliberately projects control-plane material into the **tenant** environment (`tenantEnv`), which is the mechanism by which a session gets its rendered config at all. The distinction that makes both true is in [lifecycle.md](lifecycle.md) §2 — the projection is never captured and is re-rendered per session, so it does not reach durable storage; the daemon's own environment is what must stay empty of secrets, because RPC-as-root can read it into a transcript. |
| **I2** | **Authority is delegated per verified Action source and never reused across actors.** Resuming Alice's Session as Bob runs with *Bob's* current application-authorized assertion; steering Actions within one Turn may have different actors from the Turn admission actor. | retained source/assertion evidence plus the ownerless Action and its separate publishing-mutation attempt; the final physical chain remains `[U]` |
| **I3** | **Resume is a first-class audited control-plane event**, carrying who and when. It does not imply a Transcript Action. | the existing resume/Admin audit path; the Decision #41 v1 Action-kind matrix rejects Transcript resume writes until a distinct kind and guard matrix are accepted |
| **I4** | **Tenant code can never reach the harness.** | decision #1 — the runtime is in a different address space, on the other side of the vsock |

**I1 was previously stated with a caveat** ("the tenant accepts residual risk of credentials written
into the workspace"). `[R]` **That caveat is now deleted.** With an allowlist capture plus a writable
non-captured scratch path, I1 is enforceable against tenant code rather than being a request to it.

---

## 2. Taint and exit gating — O2 is closed

Search is agent-wide (decision #10), so **taint gating is load-bearing, not defence in depth**: it is
what stops content read from session A leaving via an egress tool in session B.

### The verified mechanism

**Primary enforcement is `setActiveTools()`, called from `afterToolCall`.**

`[V]` **Verified by execution**, not by reading — a throwaway `tsx` driver was written against
`packages/agent` and run: **7 PASS results, workspace left clean.**

**Why this is the right hook, in one line:** `[V]` `agent-loop.ts:606-613` enforces tool revocation from
the **per-round context snapshot, before any hook runs**. So the revocation decision is made in code
tenant input cannot reach — which is exactly the property O2 was asking about.

```
tool returns
  → afterToolCall fires  → taint raised → setActiveTools(safe_subset)
  → next round begins    → agent-loop reads the snapshot → egress tools are simply not present
```

### `beforeToolCall` is defence in depth only — never the boundary

`[V]` `agent-harness.ts:240-257`: `emitHook` is **last-non-undefined-wins, with no early exit**. Every
registered hook runs; the last one returning a defined value wins. `[R]` Written here as
"last-writer-wins", which is wrong in a way that changes how a hook must be written: a hook that returns
`{}` on its allow path *is* a defined value and clobbers another hook's `block`, while returning
`undefined` does not. A non-blocking hook must return `undefined` and never `{}`
(`runtime/src/path-policy.ts`). Anything load-bearing built on `beforeToolCall` can still be disabled by
registering another hook — use it for good error messages and early rejection, never as the control.

**Never build on `terminate`.** It is not a security primitive and does not run on every path.

### Reproduced gap T2 — parallel siblings are not gated

`[V]` When the model emits a **parallel tool batch**, taint raised by one call in the batch does not
gate its siblings — they were already dispatched from the same snapshot.

**Fix: mark every taint-raising tool `executionMode: 'sequential'`.** This forces a round boundary after
it, which is precisely where `setActiveTools` takes effect. It costs latency only on the tools that
read cross-session content — the ones where a round trip is cheap relative to the risk.

### Trap B2 — the resume seeder must ignore persisted taint state

`[V]` A session that ends while tainted persists `activeToolNames = []`. On resume, a seeder that
replays persisted state faithfully will restore an agent **with no tools at all** — which presents as
"the agent is broken and won't do anything", with no error.

**Rule: the resume seeder ignores persisted `active_tools_change` entries and recomputes the active set
from the current config.** Taint is per-session-run state, not durable state. (This is also the correct
security answer: taint should not survive a boundary the user perceives as fresh.)

### Prompt-injection detectors are telemetry, not a boundary

Keep them, log them, alert on them. Do not let any gating decision depend on them. The boundary is the
tool set; the detector is a signal about how often it is being probed.

---

## 3. Attribution

**Historical observation: `SessionStorage.appendEntry` is a persistence chokepoint, not provenance.** `[V]`
`session.ts:198-201` `appendTypedEntry` is the only call site of `this.storage.appendEntry` in that file.
Decision #41 supersedes the earlier instruction to stamp a mutation-derived attribution tuple there: a raw
append call cannot prove which interaction or pi `message_end` produced it. Fresh v12 instead retains one
ownerless Transcript Action with exact author/origin evidence, contributors and round, then binds each
physical entry attempt to both that Action and its current publishing mutation. Only the private one-shot pi
origin frame or a closed Admin dispatcher may construct that Action; caller fields and mutation ownership
cannot stand in for provenance.

`[V]` The installed pi steering surface demonstrates that one Turn can carry Actions from more than one
actor. That makes Action-level author/source evidence load-bearing; a Turn-level actor cannot identify the
source of each Action. Decision #41 separately makes `round_seq` load-bearing for causal pi-round grouping
and the contributor cutoff. Several steering Actions may share one round, so `round_seq` is not actor
identity.

**Author/origin attribution remains non-null on the retained Action.** For attribution and deletion—not for
scoping (decision #10: scoping is `org_id AND agent_id`, from token claims only). Every entry resolves its
exact Action parent; no nullable or duplicated per-entry author field is permitted. The final physical search
index/join remains part of the unfrozen Action-aware schema rather than an implied legacy column.

**This cannot be added later.** `[V]` hermes proves it: `run_agent.py:619` passes `user_id=None`, and the
COALESCE backfill at `hermes_state.py:1976-1991` restores every column **except** `user_id`. Those rows
are permanently unattributable. That is not a bug they can fix — it is the inevitable result of adding
attribution after launch. See [falsified.md](../falsified.md).

---

## 4. Offboarding

| Day | Action |
|---|---|
| 0 | **Revoke access.** Immediate, complete. |
| 0 | **Retain the messages.** They are other people's conversational context — deleting them corrupts sessions that are still live, and shared sessions (decision #4) mean a departed member's turns are load-bearing for everyone else's history. |
| 0 | **Pseudonymize the identity**, keeping retained Action author attribution non-null. Referential integrity survives; the PII does not. |
| ≤30 | **Process files expire on the ordinary clock** (decision #11). No special path — a special deletion path is a second, less-tested code path doing what the normal one already does. |

The design intent: *revocation is instant, erasure is of identity, and content follows the retention
policy it was always under.*
