# Remaining plan handoff: final-v12 mainline to Internal Alpha and production

- **Snapshot:** 2026-09-02 current working tree
- **Branch:** `feat/assistant-ui-agent-messaging`
- **Planning-base commit:** `56e3685cd93cc494faa68c5fe3600d5c76c3272a`
- **Current implementation HEAD:** `96c58ca27f76a09da3f522cdd62cf1cf167eb092`
- **Current execution authority:** [implementation-stage-execution-plan.md](implementation-stage-execution-plan.md)
- **Current stage:** `[V] Stage 0 COMPLETE`; `[V] Decision-#57 correction COMPLETE`; `[U] corrected Stage 1
  NEXT / NOT STARTED`
- **Scope:** the remaining work implied by the accepted product contract, the single-node Web Internal Alpha
  milestone, the current decision ledger through #58 (including its historical/superseded entries and latest
  accepted replacements), and the production principles.
- **Verdict:** `[V]` exact Decision-#55 commit `770cc66...5b28` records the markerless Registry-local and
  bounded model-only messaging gates green; `[U]` those three Web gates have not been rerun on local Stage-0
  evidence commit `96c58ca...b092`, while its real-browser/Tailnet journey remains unrecorded because no
  browser instance was connected; `[V]` no release checkpoint has passed; `[U]` the final-v12
  product path, Docker functional preview, Firecracker Internal Alpha, and production promotion remain
  incomplete.

This document is an execution handoff, not a new architecture decision. It deliberately separates current
code evidence from accepted target semantics and from research-only proposals. Its WP inventory remains
authoritative detail, but the old G0–G10, stream numbering and interim Stage 0–15 order are superseded by the
Boss-confirmed Stage 0–16 model.

## 1. Evidence and authority rules

Evidence markers have their repository meanings:

- `[V]` is verified by current source, an executable result, or a cited measured record.
- `[R]` is a tempting but refuted claim or mechanism; the corrected boundary is stated.
- `[A]` is an assumption or material choice that needs Boss confirmation.
- `[U]` is unverified and blocks the associated completion claim.

When sources disagree, use this precedence:

1. [core-principles.md](core-principles.md) is the normative product boundary.
2. The latest explicit `ACCEPTED` entry in [decisions.md](decisions.md) owns the current mechanism.
3. The milestone and buildable specs own delivery gates.
4. Current checked-in source plus reproducible commands own implementation evidence.
5. Review records and older stage counts describe only the bytes they reviewed.
6. Files under `docs/research/` are inputs only. A file marked `RESEARCH-ONLY`, `DO NOT IMPLEMENT`, or
   pending whole-SHA confirmation is not implementation authority, even when it contains a recommendation or
   an accepted research receipt.

`[R]` Do not add migrations, aliases, dual readers/writers, fallback paths, or repair logic for historical
Registry, binding, mutation, or codec shapes. The accepted final-v12 path is fresh-only, and Boss has not
requested backward compatibility.

## 2. Executive state of the plan

The current execution state is defined by dependency-complete outcomes, not by progress-report groupings:

| Execution stage | State | Exact boundary |
|---|---|---|
| Stage 0 — authority/tooling/security baseline | `[V] COMPLETE` | D0 S01–S12 accepted at receipt `962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d`; evidence assembled in `reviews/internal-alpha/execution-stage-00-completion-20260902.md`. |
| Stage-order correction | `[V] COMPLETE` | Boss selected SO01–SO10 at packet `5db50e33...31d12` and receipt `818b2747...1b11c`; Decision #57 owns the corrected order. |
| Stage 1 — R schema + canonical/pure authority API core | `[U] NEXT / NOT STARTED` | Freeze/review/confirm the exact two-file schema/API plus intended-reason RED packet, then implement only that bounded core. |
| Stages 2–16 | `[U] ORDERED, NOT STARTED` | Each starts only after its named predecessor emits a stable executable postimage, completion receipt and handoff. Decision #58 keeps them in one persistent roadmap goal. |

The milestone separately has eight delivery slices. Those slices are outcome views, not the current execution
Stage model. Their honest current state is:

| Milestone slice | Current state | What remains |
|---|---|---|
| 1. Milestone and decisions | `[V] COMPLETE` at its reviewed boundary | Keep decision/status documents synchronized as later choices close. |
| 2. Identity and control plane | `[V] historical checkpoint only / ZERO final-v12 credit`; `[U]` recomposition open | Global publication, real identity/OIDC, product policy, audit closure, complete Session birth, and product routes. |
| 3. Durable state | `[V] historical checkpoint only / ZERO final-v12 credit`; `[U]` recomposition open | Recompose Workspace/Transcript/fleet authority through final-v12 and rerun crash/durability schedules. |
| 4. Single-node authority completion | `[V] IN PROGRESS / NOT PASS` | Exact remaining graph, publisher/reopen, Action/Turn/fleet authority, crash/race gates, and integrated review. |
| 5. Lifecycle and resources | `[V] NOT STARTED` | Lazy activation, eviction, reconcile/drain, admission, and finite limits. |
| 6. Firecracker and O10 | `[V] NOT STARTED` | Linux/KVM sandbox-host, jailer, real vsock boundary, density and failure evidence. |
| 7. Product and operations | `[V] NOT STARTED` | Complete Web journey, health/readiness, audit/metrics, supervisor, backup/restore and runbooks. |
| 8. End-to-end qualification | `[V] NOT STARTED` | Adversarial journey and the measured Alpha load profile. |

Source: [Internal Alpha §5](milestones/internal-alpha.md#5-required-delivery-slices).

There is no meaningful single percentage to report. Local schema and codec tests are real progress, but they
do not compose additively into a publisher, an authenticated product journey, full-Turn authority, a
Firecracker isolation proof, or production scale.

### 2.1 Delivery horizons

| Horizon | Status at this snapshot | Honest allowed use |
|---|---|---|
| Registry-local Web developer harness | `[V] 17/17 RECORDED AT 770cc66`; `[U] NOT RERUN AT 96c58ca`; handoff-base gate was 15/15 | Trusted developer inspection with synthetic identity and disposable/private state, using only the exact-commit evidence claimed. |
| Model-only Web messaging developer preview | `[V] AUTOMATED DECISION-#55-BYTE EVIDENCE GREEN AT 770cc66`; `[U] 96c58ca RERUN AND REAL-BROWSER/TAILNET JOURNEY UNRECORDED` | The bounded HTTP/SSE/frontend/provider mechanism has exact prior evidence for an eligible zero-Tool/zero-Skill Session through the disposable sidecar. Current-head and full #55 qualification remain withheld until their named reruns/journeys pass. It remains non-product. |
| Docker functional preview | `[U] NOT PASS` | Not yet claimable; it needs the engine-neutral identity, product, durability, resource, operations and adversarial gates. |
| Firecracker Internal Alpha | `[U] NOT PASS` | Not yet claimable; it additionally needs a dedicated Linux/KVM host, Firecracker+jailer and the real O10 path. |
| Production platform | `[U] NOT PASS` | Requires Postgres, production object CAS/GC, brokered effects/egress, cross-host recovery and measured scale after Alpha. |

The first delivery target should be the Docker functional preview. The next target is Firecracker Internal
Alpha. Production distribution and scale must not be pulled into the critical path unless they are required
to preserve a product invariant.

## 3. What is implemented now

### 3.1 Current usable evidence

| Surface | Current evidence | Boundary that remains |
|---|---|---|
| Docker validation skeleton | `[V]` the repository records real gRPC `ExecutionEnv`, Linux namespace containment, hardened tenant execution, generation-bound routes and multi-Session controls. | `[R]` Docker/shared-kernel evidence is not a Firecracker or production tenant-isolation claim. |
| Stage-0 Tool execution owner / O8 | `[V]` the exact owner gate passes 6/6, `platform-registry` passes 100/100, typecheck passes, and exact-byte Opus 5/high plus independent Fable 5/high reviews report zero P0/P1/P2/P3 at test SHA `0fe59840...53aa`. O8 remains documentation-only. | `[U]` historical Gate-1 effort stays unrecoverable; full Tool parity is not inferred; the remaining selected Stage-0 slices still do not grant product authority. |
| Stage-0 S0-07 helper/seed owner + step-7 phase 2 | `[V]` the isolated publication-kernel owner file passes 112/112; six independent reachability/audited-preview/direct-owner/raw-use tests remain green. Step 7 rebinds the replacement oracle to `c2ab90...de04`, keeps the kernel at `4b4116...bc0a` and Gate-2 source at `22a904...1eaf`, and adds exact Node/package-root plus host/Linux evidence. Local commit `96c58ca...b092` contains exactly 20 authorized postimages; commit/receipt Opus and independent Fable reviews return P0/P1/P2/P3-zero PASS. | `[R]` the commit is not pushed and grants no product preview authority; changing an evidence path reopens step 7. |
| Stage-0 S0-05 codec-consumer owner | `[V]` the former 18/19 intended RED is 19/19 at `4f7c22...ebc5e`; Operations is the sole production publication consumer, Web receives only the parser, and the real Web bundle inventory is exact. Opus/Fable current-byte reviews report P0/P1/P2 zero. | `[R]` syntactic ownership relies on the separately green S0-07 loader/package closure for arbitrary code-evaluation forms; ordered step 7 subsequently closes #54 package roots, aggregation and runner wiring. |
| Stage-0 step-5 current-byte Fable binding | `[V]` all nineteen #39/#40/#49/#50/#51/#53 paths equal the Stage-0 packet identities; seven named gates are green and fresh Fable reports P0/P1/P2 zero for every slice. | `[R]` #39/#40 local assertions intentionally defer attached/global ownership closure; this adds no global manifest, marker, initializer or product credit. |
| Stage-0 S0-08 R target ownership | `[V]` the isolated old-byte RED failed on both drivers only for the missing exception; the exact `36cc6d...b07f` source and `11ae323...9812` test postimages now pass 11/11, typecheck, R mainline 159/159 and exact-byte Opus/Fable review with no P0/P1. | `[R]` this is local schema-object attachment/target ownership, not trigger-body reference analysis or the 142-object global assertion; S0-09 and later manifest/publication credit remain ordered separately. |
| Stage-0 S0-09 R-local current-contribution closure | `[V]` the persisted-VIEW RED failed only for the missing exception; exact source `a38a4380...c5ffd9` and test `c32242ee...0b64c2` pass R-local 7/7 and all named adjacent gates, with Opus P0/P1/P2-zero and independent Fable P0/P1/P2/P3-zero PASS. | `[R]` this reuses the exact current 142-object Registry contribution owner; it is not the future whole-control-plane manifest and grants no marker, initializer, product reopen, milestone slice 4 or O12 credit. |
| Markerless Registry/Admin mainline | `[V]` `registry-admin-policy-v12-mainline` passes 160/160 at this snapshot. It covers local Agent, grant/policy, asset, configuration, conversation and Session metadata operations plus existing-only local reopen and the bounded S0-09 extra-object rejection. | `[U]` no future complete control-plane manifest, marker, unique initializer, exact-complete product reopen, product identity, final actor-audit graph, Runtime or milestone slice 4 credit. |
| Older Registry aggregate | `[V]` `platform-registry` passes 100/100 on the current branch bytes after the Tool-owner gate was added; its handoff-base result was 93/93. | `[R]` this is a local regression aggregate, not proof of final publication or product composition. |
| Registry Web developer-preview baseline | `[V]` at exact Decision-#55 commit `770cc66...5b28`, `registry-web-preview` passes 17/17 and exercises real HTTP/SQLite Agent create/list, the non-atomic 16-commit sample chain, Session list/open, and the strict message-route surface. `[U]` no rerun is recorded at `96c58ca...b092`. The harness supports exact loopback or an operator-supplied Tailscale CGNAT bind. | `[U]` fixed synthetic identity, boot bearer and non-atomic fixture creation; no OIDC/cookie or product route. It earns zero product, milestone slice 4 or O12 credit. |
| Decision #55 model-only messaging extension | `[V]` at exact Decision-#55 commit `770cc66...5b28`, the bounded automated evidence is: message 55/55, frontend 25/25, integrated Web 17/17, Registry/Admin mainline 159/159, Registry aggregate 94/94 and production-runtime 15/15, plus typecheck, a 704-module byte-identical deterministic build and zero-vulnerability audits, all with zero skip/todo. `[U]` No connected browser was available for the real same-origin/Tailnet visual journey. | Only zero-Tool/zero-Skill Sessions; no Sandbox, Workspace, historical Fleet, compatibility path, product identity, final Turn/Transcript authority, milestone slice 4 or O12 credit. Full #55 qualification remains withheld until the real-browser journey passes. |
| Final-v12 bounded local fragments | `[V]` accepted local gates exist for Session execution/context, proof ledger, ordinary Admin purpose, service namespace/seed, configuration C/v2, Agent assets/codecs, Web provenance and identity schema/crypto. | `[R]` summing their passing counts does not prove the global graph, exact-one publication, operational writers/reopen or a product transaction. |
| historical milestone-slice 2/3/4 mechanisms | `[V]` historical runs proved valuable identity, route/Turn, Workspace, backup, fleet-crash and Docker schedules for their exact older bytes. | `[R]` Decisions #43–#55 replaced or explicitly isolated affected interfaces. Those results and #55's sidecar are mechanism/developer evidence with zero final-target composition credit until the final path is implemented and rerun through final-v12. |

Section 4 step 8 has implemented S0-09 at its exact selected source/test identities; the intended RED, all
named gates and current-byte Opus/Fable reviews are green. Step 9 has applied the live v4-only durable-store
wording repair with explicit V3/V2 rejection. The refreshed umbrella ledger then passed independent
current-byte review. Its D0 successor at
`a16ebb21fc1dc968602e60f964a9e39d99ea7fc9adebe3808bb537308f61fd91` passed Opus/Fable review, and Boss
confirmed S01–S12 in the immutable acceptance receipt
`962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d`. Stage 0 is therefore complete;
Decision #57 subsequently corrected the execution timing without reopening D0. Corrected Stage 1 and every
later literal postimage retain their own independent review and explicit whole-SHA stops.

The developer harness can be started with:

```sh
cd skeleton
export CRS_API_KEY='replace-with-process-only-secret'
export AGENT_MODEL_PROFILE_ID='replace-with-profile-id'
export CRS_BASE_URL='https://replace-with-crs-endpoint.example/v1'
export AGENT_MODEL='replace-with-model-id'
export AGENT_EFFORT='high'
make web

# Private Tailnet inspection; exact-binds the address returned by the local CLI.
WEB_BIND_IP="$(tailscale ip -4)" make web
```

`CRS_API_KEY`, `AGENT_MODEL_PROFILE_ID`, `CRS_BASE_URL`, `AGENT_MODEL`, and `AGENT_EFFORT` are all required at
startup. The latter four are non-secret deployment-profile facts. The provider credential remains process-side; it
is never sent to the browser, persisted in either preview database, or projected into a Sandbox. Profile and model
ids must be trimmed, NUL/control-free scalar text within their 128/256-byte bounds; the profile id also uses only
letters, digits, `.`, `_`, and `-`. Effort is exactly `low`, `medium`, or `high`. The CRS URL must use HTTPS except
for an IP-literal loopback HTTP test endpoint and may contain no credentials, query, or fragment.

Stop the harness with `Ctrl-C` (`SIGINT`) or `SIGTERM`; identity expiry also starts the same bounded shutdown.
On the successful path the listener and message service close together, the message service durably fences active
Turns before provider cancellation, and only then does the Registry preview close. A failed fence or cleanup is
reported with exit code 1 rather than being presented as a clean shutdown; the printed disposable paths remain the
inspection evidence.

`[R]` The server's CGNAT range check does not prove that a supplied address belongs to the current host. The
operator and the Tailscale interface remain part of this developer-only trust boundary.

### 3.2 Current red or non-qualifying evidence

- `[U]` retained records place the most recent evidenced `turn-authority` result at 2/64 on 2026-08-10; 62
  fixtures aborted during setup with `ENOENT` / `INSECURE_STATE_PATH`. They are not fail-closed security
  evidence and grant no current-head credit. The historical 64/64 result is not a current green gate.
- `[U]` no concrete `initializeControlPlaneV12` installs the complete graph, seeds, global manifest and both
  completion markers in one fresh transaction.
- `[U]` no real product authentication, OIDC login/callback, product cookie, identity SQL minting path or
  deployment secret adapter exists.
- `[V]` Decision #55's automated focused/integrated evidence is green at exact commit `770cc66...5b28`.
  `[U]` Those Web gates have no recorded `96c58ca...b092` rerun. Its real same-origin visual journey and
  second-machine Tailnet journey are not recorded because the browser controller had no connected instance,
  so full qualification remains withheld.
- `[U]` no product message/model/Turn/Transcript/Workspace Web route exists. Decision #55 deliberately does
  not close that product path.
- `[U]` no final Action/entry/navigation/private-pi physical chain or final-v12 full-Turn Runtime composition
  exists.
- `[U]` walking-skeleton Gate 1 is permanently `HISTORICAL EFFORT UNRECOVERABLE`: the implementation exists
  but commit timestamps/LOC are not effort evidence. `[V]` Decision #56 records Boss's explicit process/risk
  exception without granting PASS/FAIL credit; its required current Tool execution-surface owner gate now
  passes 6/6 and the required Registry aggregate passes 100/100 with zero skip/todo. `[V]` Gate 2 has bounded
  mechanism passes on Node 22.19.0 and 24.15.0 for the installed pi dependency tree, checked-in protobuf, TLS
  gRPC, the real `bash`/`read`/`write` Harness Tool path and
  Permission Model positive/negative controls on Darwin/arm64 and clean Linux/arm64; `[V]` mandatory
  current-byte review passed at `P0:0 P1:0 P2:0 P3:0`; `[V]` Decision #56 selects exact Node `24.15.0` and
  exact `@types/node` `24.13.3`; `[V]` repository enforcement, both clean installs, the Web build, selected-node
  host/Linux Gate-2 reruns, and current-byte Opus/Fable review now pass in ordered step 7. See the
  [walking-skeleton Gate-1/2 review][walking-gates-review].
- `[V]` walking-skeleton Gate 3 passed at a recorded 244–294 KB marginal RSS range per complete short Session
  against the 5 MB gate. `[R]` The older 0.98 MB figure was a pre-skeleton measurement without transport,
  tools or Session store and must not be reported as Gate 3. Gate 4's original batching premise was reframed
  by Decision #19's measured RPC latency; real AF_VSOCK/large-output evidence remains in WP-09/WP-10. Gate 5's
  gVisor-versus-Firecracker engine choice
  was superseded by accepted Decision #15, while real Firecracker performance/security evidence remains
  WP-09. These are dispositions, not claims that the original Gate 4/5 experiments ran unchanged.
- `[V][R]` Decision #46 now has a current-byte semantic-documentation Fable verdict of
  `P0:0 P1:0 P2:0 P3:0 — PASS`; it remains explicitly not implemented and grants no milestone slice 4/O12 credit.
  Decision #47's physical-direction semantic review also passed at `P0:0 P1:0 P2:0 P3:0`; it likewise grants
  no implementation credit. Decision #48's exact local five-object code review passed at
  `P0:0 P1:0 P2:0 P3:0`. Decision #49's exact local four-object current-byte code review also passed at
  `P0:0 P1:0 P2:0 P3:0` after its sole P3 test-coverage finding was corrected. Decision #50's zero-object
  seed-seam current-byte code review likewise passed at `P0:0 P1:0 P2:0 P3:0` after its sole P3 forged-token
  writer test gap was corrected; the named gate is now 25/25. Decision #51's ten-object code review passed at
  `P0:0 P1:0 P2:0 P3:0` after two P3 scope/test-hygiene findings were corrected; 55/55 remains green.
  Decision #53's exact local schema+pure-codec code review passed directly at
  `P0:0 P1:0 P2:0 P3:0`, with 294/294 and 73/73 green. Decision #52's selected S0-05 owner fix now passes
  19/19 at `4f7c22...ebc5e`, with current-byte Opus/Fable P0/P1/P2-zero PASS. S0-07 phase-1 helper/seed/opener,
  raw-use, reachability and audited-preview gates have exact-byte Opus/Fable predecessor PASS. Ordered step 7
  rebinds the changed replacement oracle and closes Decision #54's former package-root failure: the current
  owner/replacement gate is 25/25 and publication foundation is 205/205. These are dated observations rather
  than stable authority; the exact identities and host/Linux receipts are in the step-7 review. See
  [the #52/#54 plan review](reviews/internal-alpha/decision-52-54-owner-boundary-plan-20260829.md) and
  [the S0-05 implementation review](reviews/internal-alpha/stage-0-s0-05-codec-consumer-owner-20260901.md)
  plus [the S0-07 implementation review](reviews/internal-alpha/stage-0-s0-07-control-plane-owner-20260901.md).
  PSE/context and proof-ledger mandatory reviews now also pass at `P0:0 P1:0 P2:0 P3:0`, after the sole PSE
  P3 test-coverage gap was corrected. Ordered step 7 closes #54 implementation/current-byte review with
  owner/replacement 25/25 and publication-foundation 205/205.
  The nineteen earlier local paths selected for section 4 step 5 are now bound by
  [the exact Fable record](reviews/internal-alpha/stage-0-current-byte-fable-binding-20260901.md).
- `[U]` no Firecracker sandbox-host, production AF_VSOCK topology, production object store, Postgres control
  plane, effect/egress broker, cross-host recovery or target-scale evidence exists.

### 3.3 Source map for the next owner

| Area | Start here | Boundary |
|---|---|---|
| Publication foundation | [`control-plane-publication-bootstrap.ts`](../skeleton/runtime/src/platform/control-plane-publication-bootstrap.ts), [`control-plane-publication-kernel.ts`](../skeleton/runtime/src/platform/control-plane-publication-kernel.ts), [`control-plane-publication-catalog-v12.ts`](../skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts) | Secure bootstrap and markerless fragments; not the final initializer. |
| Registry/Admin local mainline | [`registry-admin-policy-v12.ts`](../skeleton/runtime/src/platform/registry-admin-policy-v12.ts), [`registry-admin-policy-v12-local-kernel.ts`](../skeleton/runtime/src/platform/registry-admin-policy-v12-local-kernel.ts), and adjacent `registry-admin-policy-v12-*` modules | Current 160-test local mainline; global publication and product composition remain open. |
| Asset/configuration operations | [`registry-agent-assets-v12-operations.ts`](../skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts), [`registry-agent-configuration-v12-operations.ts`](../skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts) | Markerless writers and local reopen evidence only. |
| Identity local contract | [`registry-identity-ingress-v12-schema.ts`](../skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts), [`identity-ingress-crypto-v2.ts`](../skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts) | Schema and pure crypto; no OIDC or SQL minting vertical. |
| Developer Web and #55 messaging work | [`registry-admin-policy-v12-dev-preview.ts`](../skeleton/runtime/src/platform/registry-admin-policy-v12-dev-preview.ts), [`registry-model-only-message-preview-v12.ts`](../skeleton/runtime/src/platform/registry-model-only-message-preview-v12.ts), [`registry-web-message-service.ts`](../skeleton/runtime/src/registry-web-message-service.ts), [`registry-web-server.ts`](../skeleton/runtime/src/registry-web-server.ts), and [`registry-web-app/`](../skeleton/runtime/src/registry-web-app/) | Synthetic developer harness plus separate disposable message sidecar; automated evidence is green at exact Decision-#55 commit `770cc66...5b28`, `[U]` its three Web gates have no `96c58ca...b092` rerun, real-browser/Tailnet evidence is open, and this is never the product Web/final Turn path. |
| Historical Runtime/Fleet/Workspace mechanisms | [`fleet-server.ts`](../skeleton/runtime/src/fleet-server.ts), [`fenced-session-storage.ts`](../skeleton/runtime/src/fenced-session-storage.ts), [`workspace-durability-service.ts`](../skeleton/runtime/src/workspace-durability-service.ts) | Reuse only mechanisms that survive final-v12 recomposition; old completion counts do not transfer. |
| Guest and RPC boundary | [`daemon/`](../skeleton/daemon/), [`agentenv.proto`](../skeleton/proto/agentenv.proto), [`Makefile`](../skeleton/Makefile) | Docker validation implementation; Firecracker sandbox-host/O10 remains absent. |

## 4. Known documentation drift and repair ledger

The next implementation owner must repair these status conflicts before using broad search results as a
backlog. This work changes evidence wording, not architecture:

1. `[V] RESOLVED ON THIS BRANCH:` current `platform-registry` is 100/100 after the Tool-owner addition;
   [README.md](../README.md)'s 93/93 is an earlier bounded snapshot, not the current aggregate. The milestone
   slice 4, route-authority and system-overview current-status prose is synchronized while its dated history
   remains.
2. `[V][R]` older sections of [route-turn-authority.md](specs/route-turn-authority.md),
   [falsified.md](falsified.md), and the milestone slice 4 record say every Decision #53
   Tool/Skill/configuration SQL writer and reopen path is unimplemented. The latest accepted decision and
   current source prove markerless local writers plus existing-only local reopen. Keep the unimplemented list
   limited to fixed final readers, actor-audit reverse closure, global publication, initializer, product UI and
   Runtime composition.
3. `[R]` [resume-taint-attribution.md](specs/resume-taint-attribution.md) overstates that capture allowlisting
   means the sandbox can never persist credentials. Any tenant-visible capability can be copied into a
   Workspace or Transcript. Correct the claim to: excluded paths are not captured automatically; Internal
   Alpha must expose no tenant credential, and any later projection needs brokered, short-lived policy.
4. `[V]` older milestone and review counts remain historical records. Do not delete them; label their exact
   byte boundary and zero final-v12 credit.
5. `[V]` post-D0 execution documents translate the older “Stage 04” spelling to “milestone slice 4” to avoid
   collision with execution Stage 4. Normative/historical source documents retain their accepted wording; this
   is a namespace translation, not a retroactive repository-wide rename.
6. `[V]` Decision #57 repairs the interim Stage-1 physical/classifier dependency cycle and shifts the interim
   Stage 10–15 scopes to corrected Stages 11–16. Decision #58 replaces routine per-Stage goal churn with one
   persistent roadmap goal while preserving Stage receipts, handoffs and retained Boss gates.

The latest current-state sources for items 1–2 are the corrected [README §Status](../README.md#status),
[Decision #53][decision-53] and [Decision #54][decision-54].

## 5. Dependency-ordered mainline

The canonical dependency chain is:

```text
Stage 0  authority/tooling/security baseline [COMPLETE]
  -> Stage 1  R schema + canonical/pure authority API core [NEXT]
  -> Stage 2  Operations + Configuration + Assets + cross-guards
  -> Stage 3  P parent + A-local v4 durability
  -> Stage 4  B1/B2/B3 physical parents and position manifest
  -> Stage 5  joint session + configured provider + global classifier seam
  -> Stage 6  core publisher/initializer/reopen + seed/root/shared/post-D closure
  -> Stage 7  identity/OIDC/authorization/admin owner slice
  -> Stage 8  Action + Transcript + Navigation + full Turn/O12 owner slice
  -> Stage 9  Workspace + Fleet + lifecycle/resource owner slice
  -> Stage 10 Web product + exact product composition + fresh root/shared/Docker integration
  -> Stage 11 Firecracker/O10 Internal Alpha
  -> Stage 12 production credential/egress/effect broker
  -> Stage 13 production object CAS + physical GC
  -> Stage 14 production/off-host backup + restore
  -> Stage 15 Postgres O12 + cross-host recovery
  -> Stage 16 measured scale + production promotion
```

The definitions, prerequisites, exit criteria and persistent-goal/handoff protocol are in
[implementation-stage-execution-plan.md](implementation-stage-execution-plan.md). Whole-SHA confirmations,
F01–F18 choices, RED/GREEN cycles and reviews are internal gates of their owning Stage, not extra Stages.

## 6. Work packages and completion definitions

The WP sections below are detailed work inventories. They do not define execution stages. Consume them through
this exact mapping:

| Current Stage | Detailed WP inventory consumed |
|---|---|
| Stage 0 | WP-00 baseline portion; later material choices remain inside the Stage that consumes them. |
| Stage 1 | WP-01 R schema/canonical-pure-API generation only. |
| Stage 2 | WP-01 Operations, Configuration, Assets, cross-guards and full aggregate-reopen cut. |
| Stage 3 | WP-01 P parent + A-local cut. |
| Stage 4 | WP-01 B1/B2/B3 physical parents and exhaustive position manifest. |
| Stage 5 | WP-01 complete F01–F18, concrete R provider/assembly and global-classifier cut. |
| Stage 6 | WP-02 plus first root/shared/post-D closure and OP-01/OP-04 recomputation. |
| Stage 7 | WP-03 and WP-04. |
| Stage 8 | WP-05 and WP-06. |
| Stage 9 | WP-07. |
| Stage 10 | WP-07.5 and WP-08. |
| Stage 11 | WP-09. |
| Stage 12 | WP-10 stream 1: credential/egress/effect broker. |
| Stage 13 | WP-10 stream 2: production object CAS and physical GC. |
| Stage 14 | WP-10 stream 3: production/off-host backup and restore. |
| Stage 15 | WP-10 stream 4: Postgres O12 and cross-host recovery. |
| Stage 16 | WP-10 stream 5: measured scale. |

WP-01 is intentionally partitioned, not duplicated:

| WP-01 cut | Exact boundary |
|---|---|
| Stage 1 | Complete two-file R schema/canonical-pure-API generation under confirmed D0 S01–S12; no concrete provider, classifier or B physical owner. |
| Stage 2 | Complete Operations/Configuration/Assets postimage, owner-specific cross-guards and aggregate-reopen file after foreign reopen ports exist. |
| Stage 3 | Exact P parent plus separately selected/reviewed/confirmed A-local v4 postimage. |
| Stage 4 | Separately reviewed/confirmed Package-B parent-interface annex, real B1/B2/B3 parents/signatures/predicates and exhaustive physical position manifest; no root-bound B2 shared records. |
| Stage 5 | Separately reviewed/confirmed complete F01–F18/D0 choice and concrete R API-extension/publication-contribution/assembly/seven-provider/global-classifier generation. |
| Stage 6 | Root-bound B2 shared records plus the separately confirmed RG/root/shared/post-D and core-publisher closure. |

### WP-00 — Truth maintenance and material decisions

**State:** `[U] OPEN`
**Prerequisites:** none.

Deliverables:

- Repair the remaining status drifts in §4 and preserve the corrected README boundary.
- Preserve Gate 1 as `[U] HISTORICAL EFFORT UNRECOVERABLE`, apply Decision #56's accepted process/risk
  exception, and require its exact Tool execution-surface owner gate before deeper implementation expands the
  current Tool surface. Rerun Gate 2 on the exact selected Node identity; a mechanism failure stops and reopens
  the accepted architecture rather than becoming schedule variance.
- Close the explicit current-byte review debt for Decision #46 and every bounded slice whose milestone record
  still requires a Fable review; do not promote a supplementary review to the mandatory verdict.
- Convert every material final physical choice needed by WP-01 into an explicit accepted decision. Do not
  implement from a research packet.
- Freeze the remaining Action/event/entry/navigation interfaces, mutation typed-purpose graph, two Action
  seal shapes, binding v4, physical lease carrier, and exact global object/conflict-domain inventory. For the
  preview, freeze M2 to zero-DML rather than selecting a production effect parent early.
- Before enabling each later product action, separately accept its complete authorization matrix: scope,
  grant, assertion/fact/audit ownership, successful durable graph, denial graph, codec and retry semantics.
  This stop applies to asset publication, Agent update/archive, configuration rollback, message, upload,
  download, status, resume, abort, restore and navigation. Message delivery additionally needs its exact
  request codec/domain and one-use opaque server delivery handle. Decision #55 closes those choices only for
  its synthetic current-v12 model-only developer sidecar; it supplies no product-message authorization,
  audit, Action/entry, full-Turn, publication, reaper, or recovery contract.
- Keep M2 (the external-effect mutation arm) structurally zero-DML throughout the Docker preview and Internal
  Alpha; do not select or implement its effect parent before WP-10.
- Select the concrete OIDC issuer/client/callback/group mapping and sealed root-secret source before WP-02.
- Before resource/controller work, obtain Boss-confirmed finite counts for durable Sessions, per-Agent and
  fleet HOT sandboxes, active Turns, model calls and Runtime slots, plus the Docker preview profile, Linux/KVM
  host shape and Internal Alpha load cap. These are milestone inputs, not values to infer from the production
  100,000/5,000 targets.
- Close O10 before WP-09 by selecting either daemon boot dial-out with no tenant-addressable listener, or a
  proved tenant denial of `AF_VSOCK` through the real Firecracker path.
- Enforce Decision #56's closed O8 policy: direct host-directory sharing never auto-enables virtio-fs or a
  host-side guest-path resolver. There is no current code branch; any future weakening must explicitly
  supersede Decision #17 with a new threat model and executable adversarial evidence.
- Keep O4 expiry UX, O5 workload distributions and O7 DAX/virtio-pmem explicit as later gates; they do not
  need to block WP-01 unless their physical inputs become necessary.
- Before WP-10 code, separately accept credential-projection, egress DNS/policy and failure topology. Any
  tenant-visible projected byte remains copyable into Workspace or Transcript and cannot be described as
  non-persistable.

Done when:

- Every choice used by production code appears in `decisions.md` as `ACCEPTED` with reasoning.
- Gate 1 remains exactly `[U] HISTORICAL EFFORT UNRECOVERABLE`; the Boss-accepted process/risk exception and
  exact Tool owner gate are recorded without false measurement credit. Gate 2 proves the real Node dependency
  tree, permissions, gRPC and TLS coexist on the selected exact Node identity; there is no Node fallback.
- Every remaining `[A]` or `[U]` that affects the next code slice is either closed or named as a hard stop.
- No source, SQL, package or root is changed from a `DO NOT IMPLEMENT` research artifact alone.

Primary authority: [Decisions §Open](decisions.md#open), Decisions #41–#47, and
[route-turn-authority.md](specs/route-turn-authority.md).

### WP-01 — Exact final-v12 physical authority graph

**State:** `[U] PARTIAL LOCAL FRAGMENTS ONLY`
**Prerequisites:** WP-00 physical choices.

Deliverables:

- Final DDL, exact column order, collation, FK timing, triggers, indexes and canonical codecs for all remaining
  service/config/assertion/event/Action/entry/navigation/binding/mutation/route/recovery objects.
- Unified TURN/ADMIN mutation roots with exact source `C`, optional complete route tuple, deployment epoch,
  model-profile attribution, database-time lease and shared bidirectional sequence allocation.
- Parent-first exactly-one ADMIN purpose authority, typed parents, reverse totality and finalizers.
- Action-scoped first-plan seal and per-(Session, Action, owner mutation) attempt seal; positive contiguous
  plans only, no bare allocator advance, late entry or same-attempt reallocation.
- Exact interaction-event, ownerless Action, physical attempt, entry and navigation Request/Binding/Result
  graph.
- Every primary and UNIQUE conflict domain in the global no-replace, immutable and retained closure.
- One canonical global object/seed/marker manifest suitable for the publisher.

Done when:

- Exact dual-driver DDL, manifest and codec gates pass with zero skip/todo.
- Negative controls cover `REPLACE`, all UPSERT spellings, recursive triggers off, TEMP/attached/schema
  shadowing, wrong Session/owner/actor, partial nullable tuples, late parents, malformed UTF-8 and raw-byte
  noncanonical values.
- All writer, fixed reader and reopen interfaces are specified before publisher composition.
- A current-byte adversarial review has no P0/P1/P2 finding.

### WP-02 — One global publisher, markers, initializer and reopen

**State:** `[U] FOUNDATION EXISTS; COMPLETE PUBLISHER ABSENT`
**Prerequisites:** WP-01 exact global manifest plus the selected sealed root-secret source and deployment
organization/application/group inputs.

Deliverables:

- One `initializeControlPlaneV12` owns path creation/hardening, WAL/FULL configuration, the complete Registry
  and authority graph, all exact seeds, the global manifest, Registry completion marker and final authority
  marker in one fresh transaction.
- Implement the concrete sealed root-secret adapter/private one-use capture and the initializer-only
  installation seed writer/verifier before the transaction consumes either input.
- Its exact seeds include one database-owned installation plus distinct configured admission and
  first-administrator GROUP identities/action bytes, captured before policy consumers and exact-compared on
  completed reopen.
- The initializer captures the service principal and secret-dependent inputs before `BEGIN` through their
  private capabilities.
- Every Web, Runtime, Admin, backup and controller opener is existing-only and exact-schema-only; no ordinary
  opener creates, extends, repairs or remarks authority.
- Exact unknown-`COMMIT` classification permits only exact eligible empty or exact complete. Partial, mixed,
  historical or drifted databases fail closed with zero repair.
- The final-marker capability is one-shot. After its successful use, every newly prepared statement is
  proven read-only and no raw connection, UDF, extension hook, write alias or retained capability can issue
  another write.
- Product disposition for parent-directory ownership, `O_CREAT` to `fchmod` contention,
  `CONTENDED_WAL_PREFLIGHT`, and non-retryable `INSECURE_STATE_PATH`.

Done when:

- Fault injection covers every DDL group, seed, marker, and before/after COMMIT boundary.
- Two-process same-input and different-input initializer races have one exact winner and typed losers.
- SIGKILL covers path creation, WAL handoff, marker and response-loss windows.
- A database published with one supported SQLite driver reopens zero-write through every operational role and
  the other supported driver.
- SQL tracing proves zero write statement after the final authority marker. Reflection/capability attacks and
  prepare-after-marker attempts fail closed.
- Rollback, close, logger and cleanup faults remain subordinate evidence: they never replace the original
  pre-COMMIT failure, a known committed result or an unknown-COMMIT classification.
- Missing, partial, schema-drifted, wrong-seed, wrong-marker, non-WAL, TEMP-shadowed and attached-shadowed
  databases are rejected without mutation.

### WP-03 — Real identity ingress and OIDC

**State:** `[U] LOCAL SCHEMA/CRYPTO ONLY`
**Prerequisites:** WP-02, concrete deployment inputs from WP-00.

Deliverables:

- Actor and product-auth-session operational SQL writers/readers plus identity lookup/revalidation.
- Exactly one deployment-configured organization/application and one random database-owned installation;
  completed reopen exact-compares organization/application and adopts only that retained installation.
- OIDC Authorization Code flow with PKCE S256 and a single-use login transaction.
- Exact validation of state, nonce, issuer, audience, issued/expiry time, provider subject and installation.
- Provider claim lifetime has a non-configurable positive maximum of 900,000 ms, remains anchored to provider
  issue time, and cannot be extended by re-verifying an old claim.
- Two distinct configured OIDC GROUPs own admission and first-administrator bootstrap. The first administrator
  must match both groups; the administrator group is never an admission bypass. The exact retained bootstrap
  action set is `ADMIN_AGENT_LIST | ADMIN_AGENT_READ | AGENT_CREATE | CONVERSATION_MANAGE |
  ORG_ADMIN_GRANT_MANAGE | AGENT_ADMIN_GRANT_MANAGE`; the initializer captures it before policy consumers
  and completed reopen exact-compares every byte. A service principal cannot bootstrap it.
- Fresh strict product session after callback; secure/HTTP-only/same-site cookie policy, exact Origin and
  session-bound CSRF.
- Logout, local session revocation, Actor revocation, provider expiry and current identity snapshot semantics.
- PERSON lookup stores the accepted keyed-HMAC identity rather than a raw provider subject. GROUP/ROLE subject
  spelling remains retained BINARY text under its accepted schema; browser credentials remain opaque/digested.

Done when:

- Real HTTP tests cover fixation, replay, expired state, concurrent callback, wrong issuer/audience/org/
  installation, wrong cookie, Origin/CSRF, local/provider revocation and unknown COMMIT.
- Boundary tests reject a claim over 900,000 ms, old-claim re-verification, same admission/admin group, admin-
  only membership and a byte-drifted bootstrap seed/reopen.
- Wrong composition-private capability fails before selector checks, id/HMAC generation and SQL with zero DML.
- Completed reopen exact-compares deployment identity and adopts only the database-owned installation id.

### WP-04 — Product authorization, audit and complete Agent/Session administration

**State:** `[U] LOCAL ADMIN OPERATIONS EXIST; PRODUCT COMPOSITION ABSENT`
**Prerequisites:** WP-02 and WP-03.

Deliverables:

- Final policy/grant/conversation allowlist DDL, writers, readers and revision CAS.
- Every interaction rechecks both current conversation-to-Agent allowance and current ACTOR/GROUP/ROLE
  entitlement in one database snapshot/transaction.
- Administrator actions remain separately scoped; conversation entitlement never grants configuration or
  policy administration, and there is no generic `ADMIN` action.
- Every authorized write atomically owns its assertion, durable fact and reverse actor-audit row.
- Mutation and steering consume assertions through the accepted deployment-global one-use assertion-
  consumption XOR; this does not claim that the consumer operation or a remote effect is exactly-once.
- Complete the accepted Agent create, grants, configuration publication, conversation policy and binding-last
  Session birth. Asset publication waits for its separately accepted action matrix.
- Product Agent/Session create/list/open routes use database facts rather than the dev fixture. Archive and
  every other later action wait for the WP-00 matrix stop.

Done when:

- Cross-org/installation/conversation/Agent, grant-revoke, revision-CAS, double-consumption, steering-reuse and
  unknown-COMMIT matrices pass.
- A denial creates no Agent/Session/Transcript/model/sandbox/Workspace/effect and reveals no protected state.
- Every action-specific audit relation is exact in both directions.
- A bare Session row cannot be created or treated as a usable Session.

### WP-05 — Transcript Action, entry, navigation and private pi seam

**State:** `[U] SEMANTICS ACCEPTED; FINAL PHYSICAL/PRODUCER PATH ABSENT`
**Prerequisites:** WP-01 through WP-04.

Deliverables:

- A private installed-pi fork/facade with a one-shot exact-message origin frame; no public mutator bypass.
- Four separate authority layers: interaction event, ownerless semantic Action, physical mutation attempt, and
  proof/PSE publication.
- Exact first-plan and per-attempt seals, source ordering, action attribution and sequence allocation.
- Steering and ingress arms that cannot replay or cross actors.
- Navigation persists the Request first, commits authority before changing live Session state or notifying,
  and poisons an unsafe cached Slot on ambiguous failure.
- The navigation clone has no model, tool, execution, network or filesystem capability. One short authority
  transaction commits its entries, proof, Result, PSE and terminal Admin state; only then may live state swap
  and emit an event.
- `202 Accepted` only after the complete Action, entries, seals, allocator and assertion consumption commit.
- M2 remains zero-DML until WP-10 supplies an accepted effect parent and broker.

Done when:

- Negative controls cover source replay, cross-actor steering, late flush, raw append/setter bypass, partial
  plan, sequence gap, digest-only substitution and navigation crash/response loss.
- Navigation fault injection covers every graph write and unknown COMMIT. Unknown outcome first performs exact
  reopen/classification and permits only the proven commit-then-swap result or a poisoned Slot; a live event
  never precedes durable commit.
- Fixed readers and reopen decode retained raw bytes with fatal UTF-8 and canonical-codec checks.
- Startup, periodic and busy-path abort reconciliation leave no unowned pending Action or entry residue.

### WP-06 — Single-node local O12 rig and full-Turn Runtime authority

**State:** `[U] HISTORICAL LOCAL MECHANISMS; FINAL-v12 COMPOSITION ABSENT`
**Prerequisites:** WP-01 through WP-05.

Deliverables:

- Full Turn begin/renew/stage/finish/abort/reconcile with exact source `C`, deployment epoch and complete
  route/generation/sandbox tuple.
- Compose final-v12 binding v4, Fleet route ownership, Session/Workspace parents, proof ledger and exact
  existing-only openers before the Turn path uses them; the atomic candidate/pointer publication below runs
  only on that substrate.
- A rotate command/claim may durably close new admission, but it cannot change an existing RUNNING Turn/Admin.
  Drain/prepare returns `SESSION_BUSY`; the old Turn either finishes and preserves its commit, or durable abort
  wins before old-first replacement proceeds.
- One database-time lease spanning the entire Turn; the Internal Alpha policy is fixed at 60 seconds with
  Runtime renewal attempts every 15 seconds, while the physical carrier must be the accepted one.
- Atomic Transcript head and Workspace candidate/pointer publication under the same fenced winner.
- Stale authority permanently poisons the Slot/Harness; it cannot rebind or reuse a channel.
- Bounded durable abort commits before cancellation reaches a provider or Harness, with timed poison/cleanup
  for an uncooperative provider or daemon.
- Reprove real parallel tool completion, durable source ordering and exact Action attribution through the
  final graph; if this cannot be proved, structurally reject parallel execution in the preview.
- Real Runtime `SessionStorage`; Transcript never uses the sandbox `ExecutionEnv` as storage.
- Exact cwd/env operational actions and fenced checkpoint/restore.

Done when:

- `turn-authority` is green on current final-v12 bytes; the historical 64/64 count is not reused.
- Two processes racing one Session have exactly one winner; two Sessions of one Agent are a positive
  concurrency control.
- Real HTTP/SSE tests cover slow body, mid-model, mid-tool, finish-versus-abort, operator abort, provider that
  never settles, SIGTERM/SIGKILL, restart, endpoint ABA and the unsafe second-route-check TOCTOU negative.
- Two-phase rotate tests cover command/claim persistence, closed admission, `SESSION_BUSY`, finish-preserves-
  commit and abort-before-replacement at every crash boundary.
- Stale authority can never publish a current Transcript, Workspace pointer or route and cannot newly
  authorize an effect. The preview proves M2 remains zero-DML; real `DISPATCHABLE` outbox behavior and its
  route-replacement semantics are deferred to WP-10.
- `[U]` Passing this single-node rig does not close production O12; that decision remains open through WP-10.

### WP-07 — Lifecycle, Fleet, Workspace and engine-neutral resource control

**State:** `[U] HISTORICAL MILESTONE-SLICE-3/4 MECHANISMS; FINAL-v12 RECOMPOSITION OPEN`
**Prerequisites:** WP-06 and Boss-confirmed finite preview/Alpha limits.

Deliverables:

- Model-only Session creation and Turns allocate no sandbox.
- The first sandbox-bound tool creates the exact one-member `SESSION_LAZY` child and atomically attaches its
  activated route to the owning Turn.
- Idle capture-before-evict, Workspace expiry, archive, restore, FAILED reconciliation and operator recovery.
- Exact `RECOVERY_REQUIRED` ownership transfer and expiry/deployment-fenced recovery takeover.
- On the WP-06 binding-v4/route/Workspace substrate, complete durable explicit fleet rotation, UP/DOWN scope
  claims, endpoint generation uniqueness and conditional cleanup.
- Replace the historical restore interface with an attributed restore-operation-first schema-v12 path,
  deployment-epoch fencing, binding-v4 repair, retained claim/rotate takeover and exact reopen. Recompose the
  historical milestone-slice-3 bundle, cwd/env and backup schedules through the final parent/writer/opener graph.
- Advance a controlled authority clock through the accepted 30-day Workspace expiry boundary; keep the full
  Transcript, clear and later reclaim only the eligible Workspace object, and restore an explicit clean
  filesystem rather than presenting an empty healthy Session.
- Enforce finite CPU, memory, PID, Workspace byte/file, output, command and Turn duration limits.
- Independently enforce the accepted per-Agent/fleet HOT Sandbox, active-Turn, model-call and Runtime-slot
  caps, with a typed refusal for the first over-limit request.

Done when:

- Every lazy birth/restore/create/allocation/start/Health boundary has crash and retry evidence.
- Claim-versus-lazy, archive-versus-claim, capture-versus-replace, GC-versus-capture and late-cleanup-versus-new
  endpoint races implement the milestone truth tables.
- A committed Workspace and Transcript survive Runtime and compute hard loss; pending/orphaned state is not
  adopted.
- Explicit rotate/controller/API/CLI and the complete controller SIGKILL/response-loss/ABA matrix pass.
- All engine-neutral resource/admission gates pass through Docker, including typed over-limit controls and
  independent HOT, active-Turn, model-call and Runtime limits.

### WP-07.5 — Integrated milestone slice 4 closure

**State:** `[U] IN PROGRESS / NOT PASS`
**Prerequisites:** WP-01 through WP-07.

Deliverables:

- Rerun every affected owner aggregate on the one integrated final-v12 graph, including current Registry,
  Turn, Web authority, Workspace durability, Fleet crash and controller recovery gates.
- Complete every mandatory current-byte slice review and the final integrated Fable review; supplementary
  Opus/internal reviews do not substitute for the mandated reviewer.
- Update the milestone slice 4 record from historical counts to the exact current commands, commits and outcomes.

Done when:

- All current owner aggregates pass with zero skip/todo and no fixture-only bypass.
- The final integrated Fable verdict is exact `P0:0 P1:0 P2:0 P3:0` and the milestone slice 4 review status is
  `PASS`.
- Production O12, Firecracker and release-checkpoint credit remain explicitly open.

### WP-08 — Complete Web/product operations and Docker functional preview

**State:** `[V] REGISTRY DEV-HARNESS + #55 AUTOMATED EVIDENCE AVAILABLE`; `[U] #55 REAL-BROWSER EVIDENCE
AND PRODUCT JOURNEY ABSENT`
**Prerequisites:** WP-03 through WP-07.5, accepted per-action matrices, accepted O4 expiry UX, and a declared
Docker preview deployment/load profile.

Deliverables:

- Only after each WP-00 action matrix is accepted, add the corresponding Product Web flow for authentication,
  Agent/config management, Session create/open/archive/resume, upload/download, message/model/Turn,
  Transcript/Workspace inspection, abort, restore and recovery/status.
- Treat Decision #55 only as a disposable usability probe: its synthetic bearer, sidecar transcript and
  preview Turn must be replaced by the product identity, event/Action/attempt/entry, full-Turn and publication
  authorities rather than wrapped into this product flow.
- Real model provider and sandbox-bound tool path; model-only positive control proves no sandbox allocation.
- Explicit Workspace-expired, FAILED and recovering UX, including the accepted O4 warning/pinning policy,
  instead of an empty healthy Session.
- Structured audit/status views with actor, Agent, Session, Action/Turn, config `C`, route/generation and
  outcome/refusal reason.
- One private-ingress Docker deployment path with no hand-edited actor, route or database fixture; fail-closed
  health/readiness, supervisor/reap, metrics/logs/audit, graceful drain, upgrade and incident runbooks.
- Coordinated backup takes a maintenance lease that pauses publication and GC, snapshots SQLite first, copies
  immutable bundle bytes into the same versioned set, verifies every current and `READY` referenced digest,
  restores into a clean deployment, and keeps GC grace longer than the maximum measured backup duration.

Done when:

- Every engine-neutral item in Internal Alpha §§6.1–6.6 passes through Docker, including finite resources,
  operations, backup/restore and drain.
- The final adversarial product journey passes, including unauthorized zero-side-effect, peer Session,
  stale-generation, provider-ignores-abort and quota-exhaustion controls.
- UI/status identifies the checkpoint as `FUNCTIONAL_PREVIEW` and the measured engine as Docker; it makes no
  tenant-isolation or production claim.

### WP-09 — Firecracker/O10 physical promotion and Internal Alpha

**State:** `[U] NOT STARTED`
**Prerequisites:** WP-08, accepted O10, an accepted O7 disposition or explicit no-DAX Alpha carve-out, and a
declared Linux/KVM host shape and Alpha load profile.

Deliverables:

- Accept a new Firecracker physical authority schema that records jailer/microVM/vsock authority, feed it
  back through the WP-01/WP-02 manifest/publication closure, and fresh-publish a fully reprovisioned database.
  The `DOCKER_PREVIEW` receipt is never reused, no dormant Firecracker literal is added to the Docker schema,
  and there is no online rotation, migration or fallback.
- Dedicated Linux/KVM sandbox-host using pinned Firecracker+jailer, guest kernel 6.18, production rootfs,
  cgroups, seccomp/device policy, virtio-blk and no virtio-fs.
- Apply the accepted host posture: host kernel patched past 2026-06-19, nested VMX/SVM disabled, PCI transport
  disabled, immediate-use jailer directories with strict permissions and SELinux/AppArmor, plus the accepted
  `KVM_CREATE_VM` slowdown mitigation. A non-bare-metal host shape requires its own explicit risk decision.
- The accepted O10 implementation: either guest daemon boot dial-out with no tenant-addressable listener, or
  the separately accepted and measured AF_VSOCK denial. This document does not select between them.
- Generation/instance-unique jail/UDS/vsock authority, conditional cleanup and trusted host-owned engine
  attestation.

Done when:

- The applicable E1–E5 gates in [sandbox-engine.md](specs/sandbox-engine.md) pass on the declared Linux/KVM
  host and production image at the Boss-confirmed finite Alpha cap. Use the dependency order
  E1 → E3 → E2 → E5 → E4; E6 may run independently for macOS developer parity. Full E3/E5 qualification at
  5,000 HOT routes/sandboxes remains a WP-10 production gate.
- Positive, negative, peer, stale, restart and deliberately aliased controls prove both pass and fail paths.
- A Firecracker-configured deployment refuses startup when trusted host measurement cannot prove the engine;
  it never falls back to Docker.
- Every Internal Alpha §6 gate, engine-neutral limit, operation and recovery journey is rerun through the
  fresh Firecracker publication and the mandatory integrated adversarial review has no P0/P1/P2.

### WP-10 — Production effects, durable store, Postgres and scale

**State:** `[U] POST-ALPHA PRODUCTION PROMOTION`
**Prerequisites:** WP-09 plus measured workload inputs from O5.

This package should remain split into separately reviewable production streams:

1. **Credential/egress/effect broker.** After its separate Boss decision, implement policy-selected egress,
   the accepted short-lived least-privilege projection, intent/outbox, provider idempotency, append-only result
   audit, and honest `UNKNOWN` for dispatched calls whose outcome cannot be established. No master credential
   enters a guest; any projected tenant-visible byte is assumed copyable into Workspace or Transcript.
2. **Production object CAS and physical GC.** Postgres ownership graph, production object adapter, selected
   restore shape, bytes-before-manifest, live-byte accounting, mixed-pack repack, atomic index switch, old-pack
   grace and crash recovery under concurrent ingest.
3. **Production/off-host backup and restore.** Extend the WP-07 schema-v12 attributed restore semantics to
   production object/Postgres adapters, off-host backup and an external trust anchor; do not reintroduce the
   historical restore API.
4. **Postgres O12 and cross-host recovery.** Typed semantic parity with SQLite, row-lock/CAS and DB-time lease,
   two independent Runtime/controllers, host-owned endpoint allocation, failover and every publication/abort
   crash point against actual Transcript, Workspace and effect stores.
5. **Measured scale.** 100,000 durable Sessions, 5,000 HOT sandboxes, separately limited Runtime/model
   concurrency, the measured O5 lifecycle/workspace distributions, GC cadence, host drain and sufficient
   CPU/memory/storage/network headroom, including the full E3/E5 5,000-HOT density/route qualification that
   the finite Alpha cap does not claim.

Done when:

- Provider, CAS, Postgres and cross-host failure matrices pass without claiming generic exactly-once remote
  effects.
- Synchronous effects commit attribution/intent before the call, revalidate the current lease immediately
  before invocation, and start no new call after abort/expiry. Deferred effects remain `PENDING` until the
  owning Turn commit atomically makes them `DISPATCHABLE`; that committed outbox remains dispatchable across
  route replacement and uses its stable idempotency key rather than the old Turn lease.
- For both effect modes, late or unknown outcomes append audit evidence but can never change current Session
  authority; no implementation claims generic exactly-once remote effects.
- A 100,000-manifest mixed live/dead pack test with concurrent ingest can mark, sweep, repack and recover from
  interruption without deleting a live blob or leaving a dangling manifest.
- Clock skew, connection loss, timeout, failover, response loss, controller death, host death and stale handle
  tests return typed/auditable outcomes.
- Capacity thresholds derive from measured distributions, not from the fixed 5,000-HOT inventory alone.

## 7. Decisions and inputs that must not be guessed

The following are explicit stop points for the future implementation owner:

| Choice/input | Needed by | Current disposition |
|---|---|---|
| Complete Stage-1 R schema/API literal postimage | WP-01 / Stage 1 | `[U]` render the complete two-file schema/canonical-pure-API generation plus intended-reason RED bytes, independently review it and obtain Boss's explicit whole-SHA confirmation before code. No concrete provider/classifier enters this packet. |
| Remaining B physical graph and complete classifier literal postimages | WP-01 / Stages 4–5 | `[A]/[U]` Stage 4 owns the separately confirmed B1/B2/B3 physical parent/position annex; Stage 5 owns the separately confirmed F01–F18/concrete-R/global-classifier generation. Root-bound B2 shared records remain absent. |
| Root-catalog RG1–RG7 branch and RG8 target packet | WP-02 / Stage 6 | `[A]/[U]` the current root-catalog preparation is research-only. Both retained packets require independent review and explicit whole-SHA confirmation before root/shared/post-D construction. |
| Navigation stale-base disposition and remaining physical source graph | WP-01/WP-05 | `[U]` logical O13 is closed, physical implementation is not. |
| Per-action authorization matrices | WP-04/WP-08 | `[U]` asset publication, Agent update/archive, config rollback, product message, upload/download/status/resume/abort/restore/navigation each need accepted scope, grant, assertion/fact/audit, success graph, codec and retry semantics before their product route/writer exists. Decision #55 authorizes only its synthetic sidecar preview. |
| Message request codec/domain and one-use delivery handle | #55 preview; WP-05/WP-08 product | `[V]` #55 closes the bounded preview at 8 KiB user text plus one scope-bound, one-use, 60-second handle. `[U]` The final product codec, assertion/audit ownership, durable event/Action/attempt/entry, retry/reaper and recovery semantics remain open. |
| OIDC issuer/client/callback/group mapping and sealed secret source | WP-02/WP-03 | `[U]` the publisher needs the concrete secret adapter/private capture and initializer-only installation seed path before OIDC operational composition. |
| O10 AF_VSOCK topology | WP-09 | `[U]` choose no in-guest listener/dial-out or prove tenant AF_VSOCK denial on real Firecracker. |
| Finite preview/Alpha limits and host/load profile | WP-07/WP-08/WP-09 | `[V]` #55 fixes only its local sidecar at one provider task per Session and four globally, with 8 KiB user text, a reserved 256 KiB assistant allowance inside a 1 MiB per-Session Transcript, 4,096 retained/64 live prepared intents, 64 global/eight per-Session service bindings, 16 global/two per-Session SSE subscribers, and a 1,024-event/512 KiB pending queue per subscriber. Its CRS transport further caps each decoded response at 8 MiB, one SSE frame at 2 MiB, an error body at 64 KiB, and an attempt at 65,536 events; aborted providers retain their slots until they settle. `[A]` Boss must still confirm durable Session, HOT Sandbox, product active-Turn/model-call/Runtime-slot caps, Docker load profile, Linux/KVM host shape and Alpha load cap; do not infer them from #55 or production targets. |
| Firecracker successor physical schema/publication | WP-09 | `[U]` accept exact jailer/microVM/vsock authority, manifest and fresh-publication contract before Firecracker code; never reuse `DOCKER_PREVIEW`. |
| Effect parent, credential projection, egress DNS/policy and failure topology | WP-10 only | `[U]` until separately accepted; M2 remains zero-DML through Internal Alpha and projected bytes are assumed copyable. |
| O4 expiry warning/pinning UX | WP-08 | `[U]` must close for the product functional preview. |
| O5 lifecycle/Workspace rates and distributions | WP-10 | `[U]` must be measured; inventory counts do not supply rates. |
| O7 shared DAX/virtio-pmem dependency layer | WP-09/WP-10 memory plan | `[U]` close it before Alpha, or accept an explicit no-DAX Alpha carve-out and measured lower cap; only genuinely public bytes could ever be eligible. |
| ~~O8 escalation if no-virtio-fs breaks under pressure~~ | Future durability | `[V]` closed by Decision #56: no auto-enabled virtio-fs or host-side guest-path resolver and no current code branch. A future named request refuses before mutation and offers only approved import/export, CAS or virtio-blk-backed workflows; weakening requires a new Boss decision explicitly superseding #17, a new threat model and executable adversarial evidence. |

### 7.1 Explicitly disabled or deferred scope

For the Docker functional preview and Internal Alpha, the following MUST be absent or return a typed refusal,
not sit behind a warning or undocumented flag:

- tenant general-purpose egress, tenant-visible platform/provider credentials and privileged external effects;
- tenant-authored Runtime modules/extensions/TypeScript and host-side stdio MCP;
- Agent-to-Agent invocation, Slack/Teams/other connectors and cross-Session writable directories.

The trusted Runtime may call the configured model provider, but its credential remains outside every guest.

`[U]` Postgres, HA/control-plane failover, cross-host authority/live migration, 100,000-Session/5,000-HOT
qualification, WARM snapshots, global packing/production GC, semantic memory/search, brokered effects and
production Runtime-shard sizing are deliberately post-Alpha work in WP-10. Broader CLI, PAT/service-account,
Connections/token, audit-export and connector administration also need a later accepted product contract;
they are not silently implied by the Web Internal Alpha.

## 8. Refuted shortcuts and non-negotiable boundaries

Before changing any mechanism, reread [falsified.md](falsified.md). The highest-risk shortcuts are:

- `[R]` prompt text, Agent-writable config, environment variables, paths, model output, structural TypeScript
  types or ambient module state are not authority or provenance.
- `[R]` path policy, `openat2`, bearer tokens, Host/Origin checks and a fresh IP network namespace are useful
  controls, but none substitutes for the required isolation boundary or proves AF_VSOCK isolation.
- `[R]` a stable port or token is not generation authority. Never unlink-before-bind and never let stale
  cleanup delete a current endpoint.
- `[R]` a second route check is still a TOCTOU. The entire Turn must publish through one fenced authority CAS.
- `[R]` cancellation is not durable abort, and a client wall clock cannot expire a database lease.
- `[R]` mutation ownership is not Action authorship. Role strings, pi phase, AsyncLocalStorage and a digest
  alone do not prove exact message origin.
- `[R]` an allowlist that excludes a credential path does not prevent tenant code from copying a visible
  credential elsewhere. Do not expose credentials in Internal Alpha.
- `[R]` SQLite UPDATE/DELETE triggers alone do not close `REPLACE`/UPSERT conflict semantics. Every conflict
  domain needs exact no-replace, immutable, retained and global-manifest coverage.
- `[R]` at-most-one pre-marker row does not prove an exact-one initializer seed, and a green local codec/schema
  gate does not prove global publication or product composition.
- `[R]` Docker, SQLite, a local byte store and one host do not prove Firecracker, Postgres, production CAS,
  cross-host recovery or scale.

## 9. Stage/session execution protocol

Decision #58 assigns corrected Stages 1–16 to one persistent roadmap `/goal`. Each Stage still owns one
bounded executable postimage, completion receipt and handoff. Ordinary issues follow the documented
recommendation without waiting; retained Boss gates, genuine new material forks and external-authority
requirements remain explicit stops. When a Stage exits:

1. update [implementation-stage-execution-plan.md](implementation-stage-execution-plan.md) and this handoff;
2. write `docs/reviews/internal-alpha/execution-stage-XX-completion-YYYYMMDD.md`, then write
   `docs/handoffs/stage-XX-to-stage-YY-YYYYMMDD.md` with exact receipts, code identities, dirty-state
   inventory, tests, reviews, retained non-authority and the next first RED/choice;
3. advance the persistent roadmap goal's current Stage only after the exiting Stage's executable criteria
   pass; do not complete or replace the roadmap goal at a routine Stage boundary;
4. re-read the canonical plan, this handoff and latest transition handoff before changing the next Stage;
5. continue under the same roadmap goal without a routine approval stop; and
6. stop at every independently retained Boss-confirmation gate instead of inferring authority from an earlier
   receipt.

When any retained Boss stop occurs inside a Stage, emit `docs/handoffs/stage-XX-checkpoint-YYYYMMDD.md`, stop,
and resume the same Stage under the same roadmap goal after explicit confirmation. Use a fresh conversation
when Boss requests one or recovery/context isolation requires it. The checkpoint is a recoverable boundary,
not another Stage.

The current transition file is the
[Stage 0 to corrected Stage 1 handoff][stage-00-corrected-01-handoff]. The old Stage-0-to-Stage-1 handoff and
S00–S10/P1–Pn stream keys are historical inputs only and must not be used as current Stage status.

If parallel owners are introduced later, partition by authority owner rather than by arbitrary files. One
owner must still integrate the global manifest and publisher because split ownership cannot prove one exact
publication graph.

## 10. Verification playbook

### 10.1 Established baseline and current #55 evidence

Run from `skeleton/runtime`:

```sh
npm run typecheck
npm run registry-admin-policy-v12-mainline
npm run platform-registry
npm run registry-web-preview
```

Established evidence on the handoff base before the #55 extension:

```text
typecheck                                  PASS
registry-admin-policy-v12-mainline        159/159 PASS
platform-registry                         93/93 PASS
registry-web-preview                      15/15 PASS
```

Those base numbers are not copied onto the #55 branch. The integrated Decision-#55 bytes at
`770cc66c2b52f05ca60e256e60086404b5ce5b28` were run from `skeleton/runtime` with:

```sh
npm run typecheck
npm run registry-admin-policy-v12-mainline
npm run platform-registry
npm run registry-web-build
npm run registry-web-app-test
npm run registry-web-message-preview
npm run registry-web-preview
npm run registry-admin-policy-v12-production-runtime
```

Recorded Decision-#55 results before the local Stage-0 evidence commit:

```text
typecheck                                  PASS
registry-admin-policy-v12-mainline        159/159 PASS
platform-registry                         94/94 PASS
registry-web-build                        PASS; 704 modules; two byte-identical builds
registry-web-app-test                     25/25 PASS
registry-web-message-preview              55/55 PASS
registry-web-preview                      17/17 PASS
registry-admin-policy-v12-production-runtime 15/15 PASS
npm audit (runtime and frontend)           0 vulnerabilities
```

The later local Stage-0 evidence commit `96c58ca27f76a09da3f522cdd62cf1cf167eb092` records this newer bounded
baseline:

```text
typecheck                                  PASS
registry-admin-policy-v12-mainline        159/159 PASS
platform-registry                         100/100 PASS
registry-admin-policy-v12-production-runtime 15/15 PASS
selected-Node Web build                   PASS
selected-Node host/Linux Gate-2            PASS
```

The later uncommitted, independently reviewed S0-09 working-tree postimages `a38a4380...c5ffd9` /
`c32242ee...0b64c2` add exactly one mainline test and record `registry-admin-policy-v12-mainline 160/160 PASS`.

The three blocks are different exact-byte checkpoints, not contradictory “current” totals. None proves the
global publisher, product composition, milestone slice 4 or O12.

All test gates above completed with zero skip/todo. The full HTTP integration covers durable commit,
provisional SSE, disconnect/reconnect, Transcript re-read and abort; the real model runner is exercised
against a local Responses/SSE server. The in-app browser controller reported zero connected browser
instances, so it could not exercise the visual journey. Remaining manual/environmental evidence is to open
the built page in a real same-origin browser, select the eligible Session, send a message, observe provisional
SSE, re-read the committed Transcript, reconnect, abort an active Turn, and repeat through an exact
operator-supplied Tailscale bind while bootstrapping the bearer only through the immediately stripped URL
fragment and never sending it in the HTTP request target or query. Do not report that journey as
passed until it is actually executed.

`turn-authority` is intentionally not listed as green. Run it when working on WP-06, retain the failure
output as a baseline, and do not close the package until the current final-v12 aggregate passes.

### 10.2 Slice completion protocol

For each implementation PR:

1. Add the smallest positive and negative executable evidence for the exact authority boundary.
2. Run its named gate, `npm run typecheck`, adjacent regression gates and the relevant full aggregate.
3. Run dual-driver SQLite gates where the contract claims driver-independent schema or reopen semantics.
4. Inject failure before and after every durable boundary introduced by the PR.
5. Review logical closure, malformed/cross-scope inputs, crash/retry, unknown COMMIT, replacement/UPSERT,
   stale handles and zero-side-effect denial.
6. Obtain the required current-byte external review for milestone slices and resolve all P0/P1/P2 findings.
7. Update README, decisions, spec, review record and milestone status in the same PR when the evidence boundary
   changes.

## 11. Completion-claim checklist

Do not claim a checkpoint until every statement in its row is true:

| Claim | Required proof |
|---|---|
| Registry-local developer preview | A 17/17 gate on the exact claimed commit; synthetic/disposable/private boundary remains explicit. Current evidence is bound to `770cc66...5b28`, not `96c58ca...b092`. |
| Decision #55 model-only messaging developer preview | Focused kernel/adapter/service and frontend tests, typecheck, adjacent Registry/Web regressions, production frontend build, and real same-origin browser journey all pass on one exact commit; expiry/replay/foreign-handle, authorization, 1 MiB Transcript reservation, prepared-intent/binding, provider-task, subscriber/SSE-backlog and CRS response/frame/event limits, failure, reconnect, authoritative terminal reconciliation, abort/commit and retryable shutdown-fence controls pass; synthetic identity and separate disposable-sidecar/zero-product-credit boundary remains explicit. Automated evidence at Decision-#55 commit `770cc66...5b28` is 55/55 + 25/25 + 17/17 + 159/159 + 94/94 + 15/15; the real-browser/Tailnet journey is the remaining #55 qualification item. |
| Docker functional preview | WP-00–WP-07, WP-07.5 milestone slice 4 PASS, and WP-08 complete; Internal Alpha §§6.1–6.6 engine-neutral gates and final adversarial journey pass through Docker; status reports Docker. |
| Internal Alpha | Docker preview plus the accepted/fresh-published Firecracker successor schema and WP-09; every §6 gate reruns on the declared Linux/KVM Firecracker+jailer path; O10 and finite resource/operations gates pass. |
| Production | Internal Alpha plus all five WP-10 streams and measured deployment SLOs. Any capability excluded by a future narrower accepted production stage must be structurally absent, removed from API/UI/claims, and cannot weaken Postgres, production-CAS, cross-host or scale gates. |

The final product journey must prove:

```text
authenticate current authorized actor
  -> create/select Agent and publish configuration
  -> create Session without compute
  -> complete a model-only Turn without compute
  -> upload a file
  -> lazily allocate exactly one sandbox on the first sandbox-bound tool
  -> publish committed Transcript + Workspace atomically
  -> kill Runtime and sandbox compute
  -> restart, re-authorize and recover identical committed state

while unauthorized, peer, stale-generation, abort-resistant-provider and over-quota controls all fail closed
without cross-tenant state, model, sandbox or effect side effects.
```

## 12. Adversarial handoff review

The five most likely ways this handoff could misdirect implementation were attacked as follows:

1. **Local/historical test-count inflation.** Corrected by separating bounded 93/93, 159/159 and 15/15 base
   gates from checkpoint credit, recording the commit-bound Decision-#55 counts separately, keeping the current
   `turn-authority` red boundary, and marking historical milestone-slice-2/3 results as zero final-v12 credit.
2. **An impossible dependency order.** The first draft put Docker-required resources/operations after Docker
   preview and put Workspace parents after their full-Turn consumer. Corrected by moving authority substrate
   into WP-06, resources/restore into WP-07, operations into WP-08, and making milestone slice 4 PASS explicit.
3. **Implementing an undecided design.** Corrected by the authority ladder and hard stops for research-only
   physical packets, every later product-action matrix, final product-message authority, OIDC inputs, finite
   product/Alpha caps, O4/O7, Firecracker successor schema and post-Alpha credential/effect topology. O8 is
   separately closed by Decision #56 without a current code branch.
   Decision #55 closes only its explicitly bounded preview codec, handle and local limits.
4. **Crossing delivery horizons.** Corrected by keeping M2 zero-DML through Alpha, sizing Firecracker gates to
   the accepted finite Alpha cap, retaining full 5,000-HOT evidence for production, and requiring a fresh
   Firecracker physical publication rather than reusing `DOCKER_PREVIEW`.
5. **Weakening failure/security semantics.** Corrected by one-shot final-marker closure, cleanup-error
   precedence, exact navigation unknown-COMMIT handling, two-phase old-first replacement, committed-outbox
   survival, O10 measurement and fail-closed credential/effect rules.

## 13. Primary source index

- Product invariants and present production gaps: [core-principles.md](core-principles.md).
- Accepted mechanisms and open decisions: [decisions.md](decisions.md), especially Decisions #31, #37–#58
  and [§Open](decisions.md#open).
- Rejected mechanisms and corrected boundaries: [falsified.md](falsified.md).
- Delivery checkpoints, slices and complete Definition of Done:
  [milestones/internal-alpha.md](milestones/internal-alpha.md).
- Final route/Turn/Action/publication gates:
  [specs/route-turn-authority.md](specs/route-turn-authority.md).
- Sandbox-host, Firecracker and E1–E6:
  [specs/sandbox-engine.md](specs/sandbox-engine.md).
- RPC transport and production lease/route obligations:
  [specs/rpc-executionenv.md](specs/rpc-executionenv.md).
- Lifecycle, lazy activation, eviction and capacity inputs:
  [specs/lifecycle.md](specs/lifecycle.md).
- Workspace CAS, physical GC and schema-v12 restore:
  [specs/durable-store.md](specs/durable-store.md).
- Resume, authorization, taint and attribution:
  [specs/resume-taint-attribution.md](specs/resume-taint-attribution.md).
- milestone slice 4 evidence boundary:
  [reviews/internal-alpha/stage-04-runtime-authority.md](reviews/internal-alpha/stage-04-runtime-authority.md).
- Architecture-changing walking-skeleton measurements:
  [skeleton-plan.md](skeleton-plan.md).

[decision-53]: decisions.md#53-agent-asset-parent-and-toolskill-v2-codecs-have-one-exact-local-contract--accepted
[decision-54]: decisions.md#54-identity-ingress-has-one-exact-local-cryptoschema-contract--accepted
[walking-gates-review]: reviews/internal-alpha/walking-skeleton-gates-1-2-20260829.md
[stage-00-corrected-01-handoff]: handoffs/stage-00-to-corrected-stage-01-20260902.md
