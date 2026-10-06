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

- pi is `@earendil-works/pi-ai` + `@earendil-works/pi-durable`, **pinned exactly** (1.0.4; decision #87).
  pi 1.0 removed the harness, sessions, compaction and skills from `pi-agent-core`, which is no longer
  used. pi-durable is marked experimental and has shipped breaking changes in patch releases: every bump
  runs `make test e2e` (which includes pi-durable's own ExecutionEnv conformance suite) before it lands.
- **Never** `pi/packages/coding-agent`, and **never** pi-durable's `NodeExecutionEnv`
  (`@earendil-works/pi-durable/env/node`): both reach the host. The only `ExecutionEnv` here is
  `VsockExecutionEnv`. pi-durable's tools (`/tools`: read, write, edit, bash) are fine -- they touch
  files only through the env the harness hands each call.
- Storage and env are independent: `Harness.open(storage, { env })`. Storage is a JSONL directory on the
  HOST (`openNodeJsonlStorage`, `<state>/transcripts/<id>/`); `env` builds the sandbox's env on demand.
  The portable JSONL core accepts any `FileSystem`, so handing it a sandbox env would **compile
  silently** -- the host path is the only correct argument.
- Operation methods must **never throw** -- every RPC failure maps to a `FileError`/`ExecutionError`.
- The daemon is **stateless** by design: a `BinaryReader` is ranged reads pinned to the opened inode,
  not a server-side handle; `watch` is `not_supported`. Both are named deviations in the conformance run.

## Conventions

- Code, comments, tests, and documents in English. Conversation with Boss in Chinese.
- Design docs mark evidence: `[V]` verified at file:line or measured · `[R]` refuted by adversarial
  review, corrected form shown · `[A]` assumption · `[U]` unverified and gating a decision.
  **Keep using these markers.** A claim without a marker reads as unverified.
- Decisions go in `docs/decisions.md` with the reasoning, not just the outcome. Reversals are kept,
  not deleted.
