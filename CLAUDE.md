# agent-platform — project context

Self-hosted multi-tenant agent platform. ~2000 agent instances. Runtime outside the sandbox, one
ephemeral sandbox instance per session, durable per-session files.

## Before proposing anything

Read [docs/decisions.md](docs/decisions.md) and [docs/falsified.md](docs/falsified.md) first.
A large number of plausible mechanisms in this space were **tested and proven not to work** — several
by executing the attack. Re-proposing one costs more than reading the file.

## Non-negotiables

1. **Nothing outside the sandbox reads authority from inside it.** Config, credentials and allowlists
   are control-plane state; the sandbox gets a rendered read-only projection.
2. **`Shell.exec` bypasses RPC-layer path checks.** A control is only a boundary if it is "those bytes
   are not in this namespace" or "the kernel guarantees resolution cannot escape". If the justification
   is "a path rule will block it", it is wrong.
3. **Isolation boundary = the agent** (platform's job). **Session visibility = the interaction
   application's job.** Never implement one in the other.
4. **Attribution before persistence.** `actor_id` and trace context must exist before the first
   production row. It cannot be backfilled — see hermes's permanently-NULL `sessions.user_id`.
5. **Multiplexing is the justification for runtime-outside**, not an optimization. If the marginal
   per-session cost is not small, the architecture is wrong.

## Codebase facts worth not re-deriving

- Use `pi/packages/agent` (`@earendil-works/pi-agent-core`). **Never** `pi/packages/coding-agent` —
  its tools go straight to the host and its extension loader jiti-executes arbitrary TypeScript.
- `packages/agent` is **host-free**: exactly one file (`harness/env/nodejs.ts`) touches the host, and it
  *is* the `NodeExecutionEnv` implementation. That property does **not** extend to tools we write.
- `AgentHarnessOptions.env` and `.session` are independent fields (`types.ts:825-826`). `SessionStorage`
  (`types.ts:451-465`) is a pure abstract interface — this is how transcripts stay out of the sandbox.
- `ExecutionEnv extends FileSystem` (`types.ts:340`), so passing the sandbox env as session storage
  **compiles silently**. Needs a branded type or a lint rule.
- Operation methods must **never throw** (`types.ts:256-258`) — every RPC failure maps to a
  `FileError`/`ExecutionError` code.

## Conventions

- Code, comments, tests, and documents in English. Conversation with Boss in Chinese.
- Design docs mark evidence: `[V]` verified at file:line or measured · `[R]` refuted by adversarial
  review, corrected form shown · `[A]` assumption · `[U]` unverified and gating a decision.
  **Keep using these markers.** A claim without a marker reads as unverified.
- Decisions go in `docs/decisions.md` with the reasoning, not just the outcome. Reversals are kept,
  not deleted.
