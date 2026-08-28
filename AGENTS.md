# Repository Instructions

These instructions apply to every task in this repository: answering questions, analysis, design, planning,
implementation, review, debugging, testing, operations, and documentation.

## Mandatory foundation for every task

Before doing any repository work, read [docs/core-principles.md](docs/core-principles.md) in full and comply
with it. The principles apply to every task, not only architecture proposals. Do not bypass, reinterpret, or
weaken them for convenience.

Before proposing or changing a mechanism, also read:

1. [docs/decisions.md](docs/decisions.md) — the current accepted decisions and their reasoning.
2. [docs/falsified.md](docs/falsified.md) — plausible mechanisms already disproved by source inspection or
   adversarial tests.
3. The relevant buildable spec under [docs/specs/](docs/specs/).

If a request, implementation, spec, or accepted decision appears to conflict with a core principle, stop and
surface the conflict to Boss before proceeding. Do not resolve it silently. A confirmed principle change must
update both `docs/core-principles.md` and `docs/decisions.md` in the same change.

Any future nested `AGENTS.md` may add local constraints but must not weaken or override the core principles.

## Required problem-solving method

For every problem:

1. Return to the product invariant before choosing a mechanism. Identify whether the affected state belongs
   to an Agent, Session, sandbox instance, workspace, configuration, Transcript, or control-plane authority.
2. Name the trust boundary and the component that owns the decision. Do not move platform authority into the
   sandbox or interaction-application visibility into the platform.
3. Distinguish verified current behaviour, accepted target design, assumptions, and open gates. Never present
   a planned component as built.
4. Prefer the smallest mechanism that preserves the principles. Do not cargo-cult an industry pattern.
5. If a code or architecture choice is genuinely uncertain and would materially change the result, ask Boss
   before choosing it.
6. Do not add backward-compatibility code unless Boss explicitly requests it.
7. Before delivery, perform an adversarial review: attack the result for logical gaps, incorrect facts, a
   simpler design, boundary bypasses, and failure/recovery behaviour. Fix the likely failure points and report
   the verification performed.

## Codebase facts worth not re-deriving

- Use `pi/packages/agent` (`@earendil-works/pi-agent-core`). Never use `pi/packages/coding-agent`: its tools
  reach the host directly and its extension loader executes arbitrary TypeScript.
- `packages/agent` is host-free: exactly one file (`harness/env/nodejs.ts`) touches the host, and it is the
  `NodeExecutionEnv` implementation. That property does not automatically extend to tools added here.
- `AgentHarnessOptions.env` and `.session` are independent fields (`types.ts:825-826`). `SessionStorage`
  (`types.ts:451-465`) is a pure abstract interface; this is how Transcripts remain outside the sandbox.
- `ExecutionEnv extends FileSystem` (`types.ts:340`), so passing the sandbox environment as Session storage
  can compile silently. Enforce the separation with a branded type or lint rule.
- Operation methods must never throw (`types.ts:256-258`). Map RPC failures to `FileError` or
  `ExecutionError` codes.

## Documentation and communication conventions

- Address Boss as “Boss” at the beginning of every response. Conversation with Boss is in Chinese.
- Code, comments, tests, and repository documents are in English unless Boss explicitly requests otherwise.
- Design documents use evidence markers: `[V]` verified at file:line or measured; `[R]` refuted by adversarial
  review with the corrected form shown; `[A]` assumption requiring confirmation; `[U]` unverified and gating a
  decision. Normative requirements in `core-principles.md` use MUST/NEVER semantics; empirical support still
  uses evidence markers. A factual claim without a marker reads as unverified.
- Decisions belong in `docs/decisions.md` with reasoning, not only an outcome. Preserve reversals instead of
  deleting history.
- Use the latest explicit `ACCEPTED` decision for current mechanisms. If it conflicts with the principles or
  another live spec, flag and repair the drift rather than choosing whichever text is convenient.
