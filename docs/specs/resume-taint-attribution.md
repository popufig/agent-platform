# Spec: resume, taint gating, attribution, offboarding

Implements decisions #4, #5, #10. **Closes open question O2 empirically** — the taint mechanism was
verified by running it, not by reading it.

---

## 1. Resume policy

**Any member the interaction application shows the session to may resume it.** This follows directly
from decision #5: the platform enforces `agent_id`; the application decides visibility.

That policy is only safe because of four invariants. **They are the security argument — the policy on
its own is not one.**

| | Invariant | Enforced by |
|---|---|---|
| **I1** | **A sandbox never persists credentials.** | Two paths, both must hold. **Capture:** [lifecycle.md](lifecycle.md) §2's allowlist capture + the never-captured tmpfs scratch mount. Structural, not policy. **Transcript:** `[R]` added by decision #23 — under `-root /` the guest's `/proc` is RPC-addressable, so guest process environment can reach durable storage through the transcript (persisted per #11, searchable agent-wide per #10), a path allowlist capture does not cover. Enforced by never placing anything sensitive in the **guest daemon's** environment in the first place; `[V]` runtime scrubbing is not available, since `/proc/<pid>/environ` is the `execve` snapshot. `[R]` "The guest's environment" was too broad: #23 deliberately projects control-plane material into the **tenant** environment (`tenantEnv`), which is the mechanism by which a session gets its rendered config at all. The distinction that makes both true is in [lifecycle.md](lifecycle.md) §2 — the projection is never captured and is re-rendered per session, so it does not reach durable storage; the daemon's own environment is what must stay empty of secrets, because RPC-as-root can read it into a transcript. |
| **I2** | **Authority is delegated per actor and never reused across actors.** Resuming Alice's session as Bob runs with *Bob's* authority. | control plane issues per-turn, per-actor tokens |
| **I3** | **Resume is a first-class audited transcript event**, carrying who and when. | `SessionStorage.appendEntry` (§3) |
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

**Stamp at `SessionStorage.appendEntry`.** `[V]` This is the true single chokepoint: `session.ts:198-201`
`appendTypedEntry` is the **only** call site of `this.storage.appendEntry` in the file. One place to
stamp, one place to audit.

Record `(agent_instance_id, session_id, turn_id, round_seq, actor_id, contributing_actors[])`.

`[V]` **`round_seq` is load-bearing** — decision #4's steering means one turn can carry more than one
actor, so a turn-level `actor_id` alone is ambiguous exactly when attribution matters most.

**`author_actor_id NOT NULL`, indexed.** For attribution and deletion — *not* for scoping (decision #10:
scoping is `org_id AND agent_id`, from token claims only).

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
| 0 | **Pseudonymize the identity**, keeping `author_actor_id NOT NULL`. Referential integrity survives; the PII does not. |
| ≤30 | **Process files expire on the ordinary clock** (decision #11). No special path — a special deletion path is a second, less-tested code path doing what the normal one already does. |

The design intent: *revocation is instant, erasure is of identity, and content follows the retention
policy it was always under.*
