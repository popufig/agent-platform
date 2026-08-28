# Internal Alpha review record: stage 02 identity, configuration, and assets

**Stage:** 02 — local identity, policy, immutable Agent configuration/assets, and exact Runtime binding  
**Review status:** PASS — corrective Registry closure re-reviewed with no unresolved P0/P1/P2/P3  
**Reviewed on:** 2026-08-06  
**Repository mutation by reviewers:** none

This record is evidence for the review protocol in
[the Internal Alpha milestone](../../milestones/internal-alpha.md). It closes only the local Stage 02
mechanisms named below. It does not claim that a real Web identity provider, user-facing administration,
durable Workspace storage, Firecracker, or either release checkpoint is complete.

## 1. Reviewed boundary

The slice implements and documents:

- stable organization, Agent, Session, Actor, assertion, action, and audit scope in the local SQLite
  product registry;
- provider-claim and Web-interaction verification boundaries, independent conversation allowlisting and
  exact actor/group/role entitlement, immediate local revocation, and distinct Agent-administrator grants;
- append-only, canonical Agent configuration revisions with compare-and-swap publication and rollback of
  only the current pointer;
- immutable Tool and Skill assets, exact schema and size limits, idempotent publication by Agent/kind/digest,
  and a content-addressed resolved bundle;
- source capture only during explicit provisioning, an owner-only verified read-only Skill projection, and
  fresh Tool bindings for every Session `ExecutionEnv`;
- binding document version 2, which pins fleet owner, Slot/Agent/Session keys and IDs, configuration
  version/digest, and resolved-bundle digest;
- same-transaction stale-configuration rejection before route supersession, plus activation- and
  Turn-admission rechecks;
- one mandatory, trusted, non-secret deployment model profile whose identifier/digest is recorded on every
  Turn; and
- product-Web fail-closed behavior when a trusted authorization composition is absent, with `/reload`
  disabled outside an explicit trusted test/operator seam.

The reviewed implementation and evidence are primarily in:

- `skeleton/runtime/src/platform/`;
- `skeleton/runtime/src/deployment-model-profile.ts`;
- `skeleton/runtime/src/resolved-agent-assets.ts`;
- `skeleton/runtime/src/rig-product-bootstrap.ts`;
- `skeleton/runtime/src/fleet.ts`, `manifest-tools.ts`, `control-plane-authority.ts`, `fleet-server.ts`, and
  `web.ts`;
- the corresponding `*.test.ts` files and daemon-backed HTTP/RPC gates; and
- `docs/core-principles.md`, decisions #30-#34, the Internal Alpha milestone, the O12 authority spec, both
  READMEs, the Makefile, demo fleet input, and `docs/system-overview.html`.

## 2. Direct Claude Code review evidence

Claude Code 2.1.212 ran directly from the host-authenticated context with read/search tools only:

```text
/opt/homebrew/bin/claude -p \
  --model claude-fable-5 \
  --effort high \
  --permission-mode dontAsk \
  --tools Read,Grep,Glob \
  --no-session-persistence \
  --output-format json \
  <Stage 02 adversarial review prompt>
```

The command completed successfully after 50 reviewer turns, with no permission denial, and returned:

```text
terminal_reason       = completed
permission_denials    = []
primary model         = claude-fable-5
primary effort        = high
verdict               = PASS
unresolved P0/P1/P2   = none
```

The result metadata also reported internal `claude-opus-4-8` usage in addition to the selected Fable model.
Because the requested review contract is specifically Fable 5/high, this first PASS is treated as
preliminary rather than used to close the slice. A safe-mode, no-delegation, same-model final re-review is
required and will be recorded in section 5.

The reviewer independently traced the stale-config ordering, per-Session Tool construction, shared
read-only Skill projection, source-independence and tamper gates, actor assertion scope/replay/revocation,
model-profile audit binding, product-Web fail-closed composition, route/binding integrity, crash recovery,
and the reported test counts. It found no P0, P1, or P2.

## 3. Findings and disposition

| ID | Severity | Finding | Disposition |
|---|---:|---|---|
| F1 | P3 | `#write` commits four classified authority errors by code. A future caller that performs an unrelated write before one of those classifications could accidentally commit it. | Strengthened the existing interaction-revocation gate to prove that the rejected Transcript entry is absent even though the mutation-abort classification commits. The main code still documents the validation-before-write invariant. A future new mutation path must extend this negative gate before relying on a classified exceptional commit. |
| F2 | P3 | The rig-local parent below the shared temporary directory has no independent owner assertion. An attacker with another uid can at most pre-create it and force provisioning to fail because the code cannot `chmod` it; the binding root and files themselves are owner/mode checked. | Recorded as a production sandbox-host hardening item for Slice 06. The current rig path remains fail-closed and is explicitly not a production orchestration boundary. |
| F3 | P3 | `make web` was still worded like an interactive demo even though the checked-in product entry intentionally supplies no trusted Web identity/`authorizeTurn` composition and therefore rejects every prompt with HTTP 503. | Fixed in `skeleton/Makefile` and `skeleton/README.md`: the target is a browser shell/status surface, prompt admission is disabled, the synthetic callback is test-only, and no real identity-provider integration is claimed. A targeted Fable re-review verified the wording against `web.ts` and `fleet-server.ts`. |

Before the direct review, adversarial local inspection also strengthened source-directory before/after
identity checks, deterministic route-expiry testing, and fail-closed guest Skill-root verification. The last
change exposed a test-double contract error: the local `ExecutionEnv` provided the immutable marker but did
not report `/skills` as a directory. The test double now implements both guest facts; production behavior was
not weakened. The Web gates were then rerun.

## 4. Executable gates after the findings

All commands ran from `skeleton/runtime` unless noted otherwise:

```text
npm run typecheck                 PASS
npm run platform-registry        PASS  54/54
npm run turn-authority           PASS  35/35
npm run web-authority-local      PASS   6/6
npm run web-authority-daemon     PASS   4/4
```

The ten Web gates include six loopback/local authority and lifecycle tests plus four real
daemon/process HTTP, SSE, tool, supersession, SIGTERM, and SIGKILL tests. They do not constitute a real Web
provider integration or a production sandbox proof.

## 5. Final strict Fable re-review

The final full review repeated the direct command in safe mode, disabled skills and subagents, and set both
the primary and fallback model to `claude-fable-5`. Its result metadata was:

```text
terminal_reason              = completed
permission_denials           = []
modelUsage keys              = [claude-fable-5]
claude-fable-5 input         = 66
claude-fable-5 output        = 21,027
claude-fable-5 cache read    = 3,599,025
claude-fable-5 cache create  = 166,895
reviewer turns               = 44
total cost                   = USD 7.988935
```

It independently rechecked every attack surface in section 1, verified the F1 negative assertion and the
local `ExecutionEnv` contract fix, found no P0/P1/P2, and returned `VERDICT: PASS`. It raised F3 as one
non-blocking documentation issue.

After F3 was corrected, a targeted review used the same strict Fable-only shape with `Read,Grep` and
reported:

```text
terminal_reason              = completed
permission_denials           = []
modelUsage keys              = [claude-fable-5]
claude-fable-5 input         = 14
claude-fable-5 output        = 3,271
claude-fable-5 cache read    = 95,202
claude-fable-5 cache create  = 22,613
reviewer turns               = 10
total cost                   = USD 0.711152
```

It verified the comments against the actual fail-closed branch and returned `VERDICT: PASS` with no
remaining actionable finding.

## 6. Verdict

**VERDICT: PASS.** The final and targeted direct `claude-fable-5` / `high` read-only reviews found no
unresolved P0/P1/P2. This closes only Stage 02. Real Web-provider composition, user-facing Agent/Session
administration, durable Workspace state, production lifecycle, Firecracker, and either release checkpoint
remain incomplete.

## 7. 2026-08-06 Registry schema-closure corrective review

The exact Stage 04 structural review later found one live Stage 02 defect: the schema-v11 Registry
fingerprint enumerated persistent triggers with a case-sensitive target-table check. SQLite object names are
case-insensitive, so an unknown trigger attached to a case-varied Registry table name could escape the exact
owned-object closure assertion. The correction also adversarially reviewed the exported assertion itself,
not only the normal fresh-connection startup path.

The owner retained three real red-to-green controls:

| Control | Before correction | After correction |
|---|---|---|
| Unknown persistent trigger targeting uppercase `PLATFORM_AGENTS` | Missing expected exception; focused suite 10/11 | Rejected; focused suite green |
| Uppercase TEMP shadow and TEMP trigger attached to `main.PLATFORM_AGENTS` through the exported assertion | Missing expected exception; focused suite 11/12 | Rejected before authority reads |
| Native SQLite failure while verifying a damaged Registry schema | Raw SQLite error escaped; focused suite 12/13 | Mapped fail-closed to Registry `UNAVAILABLE` |

The final implementation enumerates owned persistent trigger targets with SQLite `COLLATE NOCASE`, applies
the shared TEMP authority-object guard to every Registry-owned table before any authority read, and wraps
the complete assertion path in the Registry error taxonomy. Explicit Registry errors are preserved;
control-plane schema errors retain their classified code; native SQLite verification failures become
`UNAVAILABLE`; and genuine structural mismatches remain `UNSUPPORTED_SCHEMA`.

Owner evidence on the final bytes was:

```text
platform-registry                          57/57 PASS
turn-authority                             62/62 PASS
workspace-durability-local (host)          62/62 PASS
typecheck                                      PASS
git diff --check                               PASS
```

The final exact implementation hashes were:

```text
platform/registry.ts                  a8f4265b164b3bb15f42ae7480105bf3070308a3151f157898694af2320be98e
platform/agent-assets.test.ts         eece18506bf2f0eaadffaa88efd15b37a4b205f9a9796f74576ed4aa1618191a
sqlite-schema-sql.ts                  e8793c4a7aa0eb2f01794a3b4a7ec09cefe9ff6799fb3d87b7198abbf337c8aa
```

The first direct corrective `claude-fable-5` / `high` read-only review returned `NOT PASS` with
`P0=0 P1=0 P2=0 P3=1`: native SQLite errors were not consistently classified across the whole exported
assertion. It completed in 26 turns, used 444226 ms API time (446006 ms total), cost USD 5.799414, and had
no permission denials. After the error-boundary correction and red control, the final exact re-review
returned:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 201921 ms (201075 ms API)
reviewer turns         = 18
total cost             = USD 2.832089
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

An independent closure audit of the final executable Registry path also returned
`P0=0 P1=0 P2=0 P3=0` and found no other owned-auxiliary closure defect in that boundary. This restores
Stage 02's current PASS. It does not close Stage 04 or claim that the unpublished schema-v12 authority,
rotation controller, real Web identity composition, or production multi-tenant deployment is complete.
