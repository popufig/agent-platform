# Personal model-only milestone

## Accepted result, not implemented status

[V] Decision #73 accepts one node, one operator, model-only conversation and
restart-safe history ahead of the remaining platform stages. The implementation
baseline is `edf6e7b0d109e68f00a625c7788f8dc7a077a428`, plus the pending startup
diagnosis/README correction. Existing dirty documentation is preserved.

[U] This milestone is not running yet. It must not inherit the old synthetic
preview's historical test results as current product evidence.

## Ownership and bounded implementation worklist

1. [V] Preserve the existing model transport limits and deployment-owned profile;
   inspect/reuse the model runner and pure message-protocol validation without
   importing the excluded Registry assembly. No provider key reaches the browser.
2. [U] Define one fresh self-use control-plane store: durable operator/Agent/
   Conversation/Session ownership, immutable per-Agent configuration, explicit
   conversation allowlisting and actor entitlement, attributed Turns and committed
   Transcript. Existing v12 and disposable preview databases are not imported,
   migrated, attached or silently recognized. No second authority for the same data.
3. [U] Separate explicit fresh initialization from normal existing-only startup.
   Admit one live process per store, reject foreign/malformed stores, and prove
   restart recovery. An interrupted Turn retains its user message and becomes
   terminal without automatic model replay; late old work cannot publish.
4. [U] Compose the sole authenticated Web path with fixed scope checks on every
   read/send/abort/resume. Browser IDs only narrow server-owned authority. Keep
   prepare/deliver one-use binding, bounded concurrency/output and committed-versus-
   provisional separation. Persist attribution before model invocation.
5. [U] Reuse the existing view/transport components where their contracts hold.
   Replace synthetic-preview wording and provide durable scope discovery so an
   operator can recover history without remembering raw IDs or a browser cache.
6. [U] Freeze the complete candidate source/test set and affected-source ledger;
   run one high Opus review, disposition ordinary findings, then apply intended
   RED and smallest fresh-only GREEN. Do not relabel locally repaired bytes as
   externally re-reviewed PASS. No new Git worktree.

## Independent storage research completed

[V] `research/personal-sqlite-ownership-probe-20260929.mjs` passes seven checks
on Node 24.15.0 / SQLite 3.51.3 / macOS: a second process receives SQLITE_BUSY
after the owner's COMMIT and during an open transaction; graceful close and
SIGKILL release ownership; reopening preserves the committed row and excludes
the uncommitted row. Exact [result](../research/personal-sqlite-ownership-probe-20260929.json),
SHA-256 `eba214cf58155af924c2d55a0e62dea67266c25dbb4cd29ae191c90c294f43ea`;
script SHA-256 `22a5fb2762c78fc8ec95d096488e32b32424eb6950643ce477363ae350dc2f93`.

[V] The measured process-lifetime lock behavior is consistent with SQLite's
[EXCLUSIVE locking-mode contract](https://www.sqlite.org/pragma.html#pragma_locking_mode).
[U] This does not establish the application schema, authorization, Linux behavior,
power-loss safety, mixed-driver safety or real application recovery. It is
research evidence only, not the milestone's formal RED/GREEN or implementation.

## Authentication selected — Decision #74

[V] Boss selected the first access boundary: loopback-only server on Omarchy through
an operator-owned SSH tunnel, with a random per-start credential obtained through
SSH. The credential maps to the durable sole operator, never a caller-supplied
actor. Restart preserves data but revokes all previous process credentials.
No public bind, synthetic multi-user identity or OIDC claim. This is explicit
acceptance, not selection by silence; do not ask the same login question again.

[V] OIDC is not in this cut. It cannot be a fallback, and SSH authentication cannot
be represented as completing the later multi-user identity requirements.
[U] Exact implementation and its security/restart gates remain to be completed.

## Required acceptance evidence

- [U] Fresh init succeeds once; repeat init and startup against missing, foreign,
  symlinked or insecure state fail without replacing it.
- [U] A competing process cannot acquire the store; crash releases ownership;
  no recovery operation aborts another live writer's work.
- [U] Correct scope succeeds; wrong token/Host/Origin, cross-Agent and mismatched
  Conversation/Session selectors fail. Two explicit application policy gates
  are exercised with independent negative controls and zero denied side effects.
- [U] Intent expiry/replay, duplicate send, same-Session concurrency, model
  failure/timeout, output bounds, cancel/commit race and shutdown have exact results.
- [U] A real restart preserves committed messages and scope discovery; crash
  during model execution never auto-retries, loses the admitted user message or
  publishes provisional assistant text as committed history.
- [U] Current-byte typecheck includes the actual server entry. Targeted, adjacent,
  transport, deterministic frontend build and diff checks pass.
- [U] Omarchy pinned-runtime HTTP/browser journey and an explicitly configured
  real-model request pass. Report mocked provider tests separately. Model access
  credentials and any environment permission are external inputs, not assumed.

[V] Do not call this complete merely because its database tests or UI build pass.
The original Stage5 blocker and Stages6–16 remain unresolved, not silently waived.
