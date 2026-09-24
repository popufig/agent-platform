# Stage 04 Package-B complete source-and-test literal annex

**Status:** `[U] WORKING CANDIDATE / NEW TRANSITIVE-PARENT MATERIAL SCOPE GATE / ANNEX REVIEW NOT READY / WHOLE-SHA BOSS CONFIRMATION STILL REQUIRED.`

## 1. Authority, scope and non-implementation boundary

This annex retains complete file blocks while the semantic and test closure required by accepted Decision
#59 remains under repair. It was rendered from the isolated staging tree
`/tmp/agent-platform-stage4-annex-20260908-01/runtime-full`; rendering these fenced bytes gives them **no implementation credit** and changes none of
the repository implementation paths named below.

`[V]` The repository branch is `feat/assistant-ui-agent-messaging`; repository HEAD and the frozen handoff
commit are both `0d6c56d9bf17a468300880ee98086d32f1b72a3d`. The repository worktree is intentionally dirty with
tracked and untracked Stage-1–4 bytes. Application of this annex, if later authorized, uses only path-local
`apply_patch` edits; it never resets, cleans, checks out, overwrites unrelated bytes or treats the diagnostic
Stage-4 draft as credited implementation.

The complete review authority snapshot is:

| Authority | SHA-256 | LF / bytes |
|---|---|---:|
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 |
| `docs/decisions.md` | `98c13b633ebfba527856246ca9e28c79ebf45ae72e7b141d48b9f9b68d5b48a8` | 6281 / 489,073 |
| `docs/research/stage-01-r-schema-api-literal-postimage-20260903.md` | `4a5592813ebcb8fa5ee5ba08317ff4f04fab918ac97c75028e44475b548c05d7` | 7353 / 351,713 |
| `docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md` | `47283b7413a3831ebfa15a1924f71bff9d80a0d4d610ca93ca5d1b9411c62cc9` | 239 / 20,938 |
| `docs/handoffs/stage-01-to-stage-02-20260903.md` | `96137a50febe5ac40d95f3e923e0256412ce16935b94137f5d43f22c0bf4d1aa` | 99 / 9,664 |
| `docs/research/stage-02-operations-configuration-assets-literal-postimage-20260903.md` | `4e5c1fedf110cc2bffc19d88d448e9120fe2dcc739ffe71f2f22f51b873afd6e` | 270 / 17,964 |
| `docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md` | `4f316e1f79d4f4e6f691885d12408ed73ec36af0f03c51728a29e7ec73e91809` | 87 / 7,627 |
| `docs/handoffs/stage-02-to-stage-03-20260904.md` | `c28b3d62b9ebbe366e48a987b127c9da9aa6c190d96fbdc2cff66ad60989c875` | 140 / 9,025 |
| `docs/research/stage-03-material-choice-packet-20260904.md` | `6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` | 754 / 52,120 |
| `docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md` | `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` | 89 / 5,951 |
| `docs/handoffs/stage-03-to-stage-04-20260904.md` | `246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` | 46 / 2,840 |
| `docs/research/stage-04-material-choice-packet-20260904.md` | `755ebf7b3df64c5e89f29f3fcf14835972d06b5459d1956da6a03877af3ec862` | 309 / 25,311 |
| `docs/reviews/internal-alpha/stage-04-material-choice-review-20260904.md` | `432c1f8c529867b29d3559e38b656fa259c40bbce6728875a83608e183547e35` | 62 / 3,766 |
| `docs/reviews/internal-alpha/stage-04-implementation-review-20260905.md` | `1ea060e0fb8eb758dbcfd6dc0c747c0e8df6836d1e1caa8073f3ee5a2c75914a` | 60 / 3,852 |
| `docs/research/stage-04-material-correction-scope-packet-20260905.md` | `7b585c06263a3d5a6ab7fd9c9a0552cc009f6a9be3457ca17301fcb5dc9c46ac` | 312 / 20,229 |
| `docs/reviews/internal-alpha/stage-04-material-correction-scope-review-20260905.md` | `4c61be4d82be91f113aac896fbce63a079d70de3717b4dadcc389cb826ecf8e4` | 76 / 4,984 |

`[V]` The correction packet is exactly
`7b585c06263a3d5a6ab7fd9c9a0552cc009f6a9be3457ca17301fcb5dc9c46ac` (312 LF / 20,229 bytes).
Decision #59 is accepted in the decisions postimage above. The immutable Stage-2 receipt erratum remains
exactly the current Asset test SHA-256
`349ec39543148dcc103324e6bc0e28febc6d82779823de28fcfaae48e3a6945a` (1,369 LF / 54,917 bytes).

## 2. Exact path disposition and application order

The annex freezes 24 complete file postimages. There are 12 TEST-FIRST
postimages (tests plus their exact package/TypeScript gate wiring) and 12 SOURCE-SECOND
postimages. The SOURCE-SECOND phase also removes exactly one superseded diagnostic path:

```text
DELETE skeleton/runtime/src/platform/registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts
PREIMAGE_SHA256 e526cd7ae0470fdba751c159fe2432dedf40ccd7f26bb1c557e536781b991548
PREIMAGE_LF_BYTES 36 / 1634
NO_ALIAS NO_REEXPORT NO_COMPATIBILITY NO_MIGRATION NO_FALLBACK
```

No other path is deleted or renamed. Navigation Result remains Stage 8. Stage 4 adds no production provider,
database opener, port minter, classifier, publisher, root/shared digest, second opener or partial publisher.

After this annex receives its one review and Boss confirms its final whole SHA, implementation order is exact:

1. Apply all TEST-FIRST postimages and no source postimage.
2. Run only `node --import tsx --test src/stage-04-intended-red.test.ts` first. Its nine independent static
   families must fail for their own named intended reasons; a missing module import is not this proof.
3. Run the additional isolated negative commands recorded by the tests wherever their current source imports
   are resolvable, retaining every independent failure transcript.
4. Apply all SOURCE-SECOND postimages and delete only the diagnostic carrier path above.
5. Run `npm run stage-04-material` and `npm run typecheck` as the smallest fresh-only GREEN before any
   adjacent or aggregate gate.

The final Stage-4 completion sequence then reruns both SQLite drivers, exact persistent/TEMP/index inventory,
negative and fault schedules, retained Stage-1/Stage-3 gates, all Stage-2 targeted/aggregate gates including
`npm run registry-admin-policy-v12-publication-contribution` at 16/16, adjacent/aggregate suites, typecheck,
diff review and one current-byte `claude-opus-5` implementation review. Boss's single-model policy forbids
Fable or a second Claude review.

## 3. Frozen per-file measurements

| Path | Phase | SHA-256 | LF / bytes |
|---|---|---|---:|
| `package.json` | TEST-FIRST | `21745f27383b8873800bef018ee72f69a052a66b82a01821a6837ccef0699b2c` | 78 / 8,236 |
| `tsconfig.json` | TEST-FIRST | `eb0756d95071768886b3ac7ed7e1445e0d9b81ef9a6d559e255c7ea32f61069d` | 105 / 5,341 |
| `tsconfig.stages-03-04.json` | TEST-FIRST | `496b270b7af79579cdcf1bb0a84909d84b615975719357e2979496d10bd31b93` | 41 / 1,965 |
| `src/stage-04-intended-red.test.ts` | TEST-FIRST | `3bbd3e529f6acec520e4736d77b8f86524d32d01a77c58ba6ea52310a417cb60` | 115 / 5,986 |
| `src/stage-04-owner-boundary.test.ts` | TEST-FIRST | `37b76674695c675228bafee81b18bfdd787831ff1b9743b4f9712e3dd8455169` | 63 / 3,104 |
| `src/platform/session-source-parents-v12-cross-driver.test.ts` | TEST-FIRST | `7adfa0212c88ecc632e505ecb963ef777ee4f674d7e54f5b9f119202a3c0f373` | 139 / 6,352 |
| `src/platform/session-genesis-v12.test.ts` | TEST-FIRST | `dbf16f64ec01ced6556b5336deeb7f2a455cef8b5e87a2958b6e6ad9506b8fe5` | 417 / 26,251 |
| `src/platform/assertion-consumption-v12-cross-driver.test.ts` | TEST-FIRST | `fe7caaf27445e4d57638c690ae106efa113153c47184f93a150ebd2930376a3d` | 309 / 14,249 |
| `src/platform/session-transcript-action-v12.test.ts` | TEST-FIRST | `3e0e519e77623b380c1fc4c33157e874650f59d96d27b8e5ff96bbe643dc46b6` | 180 / 8,132 |
| `src/platform/session-transcript-action-v12-cross-driver.test.ts` | TEST-FIRST | `7222a018656ad2965d6dda73c3239b6f2d55821e0281d943fbdfe5555e4b20ca` | 1059 / 63,069 |
| `src/platform/final-v12-unknown-commit-temporal-carrier.test.ts` | TEST-FIRST | `26c391b140e916e60d3d80c10d3d2f28f13bc664a08a7cdd4882b9ae1ed997a1` | 99 / 3,536 |
| `src/platform/final-v12-active-position-manifest.test.ts` | TEST-FIRST | `cd9f02cdee3dc6565334661303a949119d7473394239588183ca23390252263a` | 137 / 6,467 |
| `src/platform/session-mutation-v12-schema.ts` | SOURCE-SECOND | `f9b684383eba61c90ca7208105a8acdd61ecdbdf07ae9da27ca191c680fd17cc` | 353 / 18,627 |
| `src/platform/session-interaction-event-v12-schema.ts` | SOURCE-SECOND | `ddebb4d15de2680d6636728ecd82472d95499aa06cf552cce80f6009001e8df8` | 204 / 10,744 |
| `src/platform/session-tree-navigation-v12-schema.ts` | SOURCE-SECOND | `80450b7093bd749b40176132af19aaa609b5b89d58bb28fd7de7650810859b64` | 207 / 10,737 |
| `src/platform/session-genesis-v12.ts` | SOURCE-SECOND | `1371195d87c769c626af29579b842352bf087a42dd31883488066d4c02f20153` | 585 / 31,850 |
| `src/platform/assertion-consumption-v12.ts` | SOURCE-SECOND | `dd4e0a6b1923b3f3b1ecf7bb283ccc5c441929593288ee76a3367a88e0208ceb` | 352 / 16,988 |
| `src/platform/session-transcript-action-v12-schema.ts` | SOURCE-SECOND | `3426d2375ec698b83d57671ed14933e063163d0b0ef0cb55e037d0a3f28b8d14` | 686 / 39,884 |
| `src/platform/session-transcript-action-v12-codec.ts` | SOURCE-SECOND | `ab9704629a6ae7a4eb26dc9a1ae7340a94a1ea976f915a38a7096b8512f713b2` | 534 / 24,691 |
| `src/platform/session-transcript-action-v12-operations.ts` | SOURCE-SECOND | `7a69d7d6c8df24c2e9b935dafd8a46c19988f3362e61584d4985492c0f3ddd90` | 1021 / 51,866 |
| `src/platform/session-effect-outbox-v12-operations.ts` | SOURCE-SECOND | `5b6604a7cf94e09ac60c114171282f5dc20dcefc3e0f17ec84de6c7eddb12e7d` | 208 / 8,293 |
| `src/platform/session-runtime-producer-v12-bridge.ts` | SOURCE-SECOND | `0f00806c824e66bec2d4b4cfdce918990c59e297490abbf33ba05b8b9c787142` | 114 / 5,117 |
| `src/platform/final-v12-unknown-commit-temporal-carrier.ts` | SOURCE-SECOND | `67f02b351b09f3629489c9a0d6c040223492390d6775d0045298025096ca2257` | 69 / 2,597 |
| `src/platform/final-v12-active-position-manifest.ts` | SOURCE-SECOND | `050c22d5a47e0d71c2dbcf5dab73620820d47f9f3df76283612936887d9ea2b5` | 418 / 36,808 |

The working ACTIVE position manifest below contains 16 groups and 100 positions. The 100-position vector
is not exhaustive and must be replaced before review: every owned export, fixed-port method, schema guard,
constraint, codec and carrier position requires its own verified mapping. Every manifest
source-closure hash is a postimage hash from this annex or a frozen predecessor input; array-valued
inapplicable fields use `["NOT_APPLICABLE"]`, scalar-valued inapplicable fields use `"NOT_APPLICABLE"`,
and only `root_sha256` remains empty for Stage 6.

### Verified new material boundary (2026-09-08)

`[V]` Complete frozen PSE/proof/ordinary fragments plus all current candidate owners still lack
`route_generations`, `platform_workspace_manifest_candidates` and
`platform_session_lifecycle_reconciliations`. Both SQLite drivers reject preparation of actual fresh PSE
and version-zero Workspace INSERT statements even with every optional reference NULL. The measured
five-edge gap, zero-DML reproduction and unchanged predecessor hashes are recorded in
[stage-04-transitive-parent-gap-evidence-20260908.md](stage-04-transitive-parent-gap-evidence-20260908.md).
`[U]` Decision #59's exact parent cut does not authorize these additional parents or their transitive
closure. Obtain Boss direction for a supplemental material-scope packet before widening this annex.
Do not submit this incomplete annex for its sole review. Existing drafting green is not real-parent closure.

### Open self-review repairs (2026-09-08)

`[V]` The current isolated revision rejects Proxy/data-getter inputs, lone-surrogate references,
non-ASCII custom discriminators and shared/resizable byte backing. Seven plan goldens remain unchanged.
The mutation tuple CHECKs now reject partial NULL combinations; deadline regression and terminal-time
rewrites reject, and RUNNING-to-COMMITTING retains a null terminal timestamp.
The entry guards reject appends to sealed attempts and publication-slot conflict replacement before
deletion, including with recursive triggers disabled. Each missing guard has an independent failing
dual-driver control. B1 rejects malformed COMMIT responses and thrown transport errors as unknown,
without returning success or requesting rollback after dispatch. The source-parent inventory test now
imports and byte-compares the frozen R/proof/model schemas instead of defining shortened ancestors;
this structural test alone does not close real-parent row-level composition.
The B3 staging writer now fully steps RAW1 entry projections before either seal, validates every native
field/class and physical interval, reconstructs and byte-compares the whole requested plan, and recomputes
physical entry-content digests. Ten independent injected raw-row faults per driver fail without that check
and pass with it; failed validation creates no seal and advances no sequence. H1 now places the first-plan
header before the root advance, and private entry permits expire even when an entry write throws.
The candidate now reads retained Action/header/all-seal/source RAW1 graphs, reconstructs their anchored
first-attempt and per-attempt plan bytes and physical digests, and returns PENDING same-owner replay with
zero DML. Missing/duplicated/malformed graph parts, source mismatches and Action/plan/physical-id conflicts
reject; original ranges remain unchanged even when later Actions have advanced the mutation counter.
Staging rereads the exact root and full sealed graph before returning success. Suppressed root advance or
missing post-seal header must fail, with the outer transaction rolling back Action/entries/seals/source state.
The AGENT contributor check now derives a byte-sorted unique union from fully reconstructed preceding ACTOR
attempts in the same mutation and eligible round. It reads retained Actions, not queued event membership.
Fresh caller mismatches reject before DML; a retained output's inconsistent union is stored corruption.
Replays use their original sequence boundary, so later persisted steering contributes to later output but
does not retroactively change an earlier output. Independent omission controls fail for both fresh-write
and replay validation on both drivers. These diagnostic checks do not establish the pending real-parent
composition or complete actor-grammar/overflow matrix.
The B1 candidate no longer seals ten caller booleans. It validates complete RAW1 ten-node rows, every
native column and direct request correlation, reconstructs the frozen R request/fact encodings, and seals
a stored-derived result with request identity. The independent result-return port has been removed.
All 1,022 two-graph splices and 1,024 presence masks are checked; paired executor/policy substitutions
must fail even when their internal edges agree. Raw-byte mutation after sealing cannot change the result.
These are semantic/native-fixture tests, not the required real-parent SQL or complete collision proof.

`[U]` B1 still needs locked current-authority revalidation, complete foreign-collision resolution,
provider/snapshot-private observation provenance, real-parent dual-driver SQL and complete statement-fault evidence.
B3 still needs eligible cross-owner navigation retry, complete current-owner/PSE/route/claim fencing,
complete normalized source validation and contributor boundary coverage, physical-id ownership,
completed/ACTIVE reopen and allocator/visibility closure.
The first-plan header must retain its anchor, count and digest without duplicating entry/template bytes:
the selected physical preparation section 5.2 explicitly keeps those bytes in the first attempt rows.
The manifest and behavioral RED families remain incomplete. Existing narrow green tests do not close these
requirements or authorize implementation. Finish these ordinary repairs before submitting the one review.

## 4. Complete TEST-FIRST postimages

### 1/24 `package.json`

SHA-256 `21745f27383b8873800bef018ee72f69a052a66b82a01821a6837ccef0699b2c`; 78 LF / 8,236 bytes.

```json
{
  "name": "@agent-platform/skeleton-runtime",
  "private": true,
  "type": "module",
  "engines": {
    "node": "24.15.0"
  },
  "scripts": {
    "preinstall": "node scripts/assert-node-version.mjs",
    "typecheck": "tsc --noEmit && tsc --noEmit -p tsconfig.stages-03-04.json",
    "node-package-root-agreement": "node --import tsx --test src/node-package-root-agreement.test.ts",
    "walking-skeleton-gate-2": "sh scripts/run-gate-2-permission-grpc-tls.sh",
    "walking-skeleton-gate-2-linux": "sh scripts/run-gate-2-permission-grpc-tls-linux.sh",
    "conformance": "tsx src/conformance.ts",
    "control-auth": "node --import tsx src/control-auth-check.ts",
    "fleet-lifecycle": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx src/fleet-lifecycle-check.ts",
    "fleet-crash-matrix": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx src/fleet-crash-matrix.ts",
    "fleet-route-rotation": "node --import tsx src/fleet-route-rotation.ts",
    "turn-authority": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/control-plane-authority.test.ts src/fenced-session-storage.test.ts src/fleet-authority.test.ts src/turn-authority-harness.test.ts",
    "platform-registry": "node --import tsx --test src/deployment-model-profile.test.ts src/manifest-tools.test.ts src/platform/agent-assets.test.ts src/platform/agent-config-v1.test.ts src/platform/policy-recovery.test.ts src/platform/registry.test.ts src/platform/sqlite-control-plane-roles.test.ts src/platform/verified-web-identity.test.ts src/platform/verified-web-interaction.test.ts src/platform/web-authorization.test.ts",
    "sqlite-publication-foundation": "node --experimental-import-meta-resolve --import tsx --test src/platform/control-plane-publication-bootstrap.test.ts src/platform/sqlite-driver-conformance.test.ts src/platform/sqlite-publication-handoff.test.ts src/platform/sqlite-control-plane-roles.test.ts",
    "fresh-v12-schema-root": "node --import tsx --test src/platform/registry-v7-schema-primitives.test.ts src/platform/control-plane-publication-catalog-v12.test.ts src/platform/sandbox-profile-v1.test.ts",
    "registry-v7-core-schema": "node --import tsx --test src/platform/registry-v7-schema-primitives.test.ts src/platform/registry-v7-core-schema.test.ts src/platform/registry-v7-core-schema-cross-driver.test.ts",
    "session-proof-ledger-v12-schema": "node --import tsx --test src/platform/session-proof-ledger-v12-schema.test.ts src/platform/session-proof-ledger-v12-schema-cross-driver.test.ts",
    "session-execution-v12-schema": "node --import tsx --test src/platform/session-execution-v12-schema.test.ts src/platform/session-execution-v12-schema-cross-driver.test.ts",
    "ordinary-admin-mutation-purposes-v12-schema": "node --import tsx --test src/platform/ordinary-admin-mutation-purposes-v12-schema.test.ts src/platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts",
    "service-principal-namespace-v12-schema": "node --import tsx --test src/platform/service-principal-namespace-v12-schema.test.ts src/platform/service-principal-namespace-v12-schema-cross-driver.test.ts",
    "service-principal-seed-v1": "node --import tsx --test src/platform/service-principal-seed-v1.test.ts",
    "registry-configuration-c-v12-schema": "node --import tsx --test src/platform/registry-configuration-c-v12-schema.test.ts src/platform/registry-configuration-c-v12-schema-cross-driver.test.ts",
    "identity-ingress-crypto-v2": "node --import tsx --test src/platform/identity-ingress-crypto-v2.test.ts",
    "registry-identity-ingress-v12-schema": "node --import tsx --test src/platform/registry-identity-ingress-v12-schema.test.ts src/platform/registry-identity-ingress-v12-schema-cross-driver.test.ts",
    "registry-agent-assets-v12-schema": "node --import tsx --test src/platform/registry-agent-assets-v12-schema.test.ts src/platform/registry-agent-assets-v12-schema-cross-driver.test.ts",
    "registry-admin-policy-v12-schema": "node --import tsx --test src/platform/registry-admin-policy-v12-schema.test.ts",
    "registry-admin-policy-v12-random-id": "node --import tsx --test src/platform/registry-admin-policy-v12-random-id.test.ts",
    "registry-admin-policy-v12-stage-1": "node --import tsx --test src/platform/registry-admin-policy-v12-schema.test.ts src/platform/registry-admin-policy-v12-random-id.test.ts src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts src/platform/registry-admin-policy-v12-stage-1-surface.test.ts",
    "registry-admin-policy-v12-publication-contribution": "node --import tsx --test src/platform/registry-admin-policy-v12-publication-contribution.test.ts",
    "stage-03-material": "node --import tsx --test src/stage-03-intended-red.test.ts src/platform/canonical-final-v12-model-profile.test.ts src/platform/final-v12-p-parent-schema.test.ts src/deployment-binding-v4.test.ts src/deployment-binding-file-repair-v4.test.ts src/deployment-binding-authority-v4-schema.test.ts src/deployment-binding-v4-authority.test.ts src/stage-03-owner-boundary.test.ts",
    "stage-04-material": "node --import tsx --test src/stage-04-intended-red.test.ts src/stage-04-owner-boundary.test.ts src/platform/session-source-parents-v12-cross-driver.test.ts src/platform/session-genesis-v12.test.ts src/platform/assertion-consumption-v12-cross-driver.test.ts src/platform/session-transcript-action-v12.test.ts src/platform/session-transcript-action-v12-cross-driver.test.ts src/platform/final-v12-unknown-commit-temporal-carrier.test.ts src/platform/final-v12-active-position-manifest.test.ts",
    "registry-operations-cross-guards-v12-schema": "node --import tsx --test src/platform/registry-operations-cross-guards-v12-schema.test.ts",
    "registry-agent-assets-v2": "node --import tsx --test src/platform/registry-agent-assets-v2.test.ts",
    "verified-web-boundaries": "node --import tsx --test src/platform/verified-web-identity.test.ts src/platform/verified-web-interaction.test.ts",
    "session-context-v1": "node --import tsx --test src/platform/session-context-v1.test.ts",
    "web-authority-local": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-server-renewal.test.ts",
    "web-authority-daemon": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-server-http-authority.test.ts src/fleet-server-http-tool-authority.test.ts src/fleet-server-shutdown.test.ts",
    "workspace-durability-local": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-state-root.test.ts src/fleet-mutation-lock.test.ts src/workspace-bundle.test.ts src/workspace-durability-authority.test.ts src/workspace-durability-service.test.ts src/fleet-server-workspace-durability.test.ts",
    "workspace-durability-docker": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/docker-workspace-controller.test.ts",
    "policy": "tsx src/policy-check.ts",
    "console": "tsx src/console.ts",
    "agent": "tsx src/agent.ts",
    "registry-web-build": "vite build --config src/registry-web-app/vite.config.ts",
    "registry-web-app-test": "node --import tsx --test src/registry-web-app/src/*.test.ts",
    "mux": "tsx src/mux.ts",
    "latency": "tsx src/latency.ts"
  },
  "dependencies": {
    "@assistant-ui/react": "0.15.17",
    "@earendil-works/pi-agent-core": "^0.80.10",
    "@earendil-works/pi-ai": "^0.80.10",
    "@grpc/grpc-js": "^1.14.4",
    "@grpc/proto-loader": "^0.8.1",
    "better-sqlite3": "13.0.3",
    "openai": "6.26.0",
    "react": "19.2.8",
    "react-dom": "19.2.8",
    "yaml": "2.9.0"
  },
  "devDependencies": {
    "@types/better-sqlite3": "9.6.0",
    "@types/node": "24.13.3",
    "@types/react": "19.2.18",
    "@types/react-dom": "19.2.5",
    "@vitejs/plugin-react": "6.1.1",
    "esbuild": "^0.28.1",
    "tsx": "4.23.1",
    "typescript": "7.0.2",
    "vite": "8.2.2"
  }
}
```

### 2/24 `tsconfig.json`

SHA-256 `eb0756d95071768886b3ac7ed7e1445e0d9b81ef9a6d559e255c7ea32f61069d`; 105 LF / 5,341 bytes.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "types": [
      "node"
    ],
    "jsx": "react-jsx",
    "noEmit": true,
    "allowImportingTsExtensions": true
  },
  "include": [
    "src"
  ],
  "exclude": [
    "src/platform/registry-admin-policy-v12-agent-create-sqlite.ts",
    "src/platform/registry-admin-policy-v12-agent-create-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-policy-grants-sqlite.ts",
    "src/platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-conversation-policy-sqlite.ts",
    "src/platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-live-reader-sqlite.ts",
    "src/platform/registry-admin-policy-v12-live-reader-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-local-reopen-sqlite.ts",
    "src/platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-session-create-sqlite.ts",
    "src/platform/registry-admin-policy-v12-session-create-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts",
    "src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-production-assembly.ts",
    "src/platform/registry-admin-policy-v12-production-assembly.test.ts",
    "src/platform/registry-admin-policy-v12-production-runtime.ts",
    "src/platform/registry-admin-policy-v12-production-runtime.test.ts",
    "src/platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
    "src/platform/registry-admin-policy-v12-aggregate-reopen.ts",
    "src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts",
    "src/platform/registry-admin-policy-v12-local-kernel.ts",
    "src/platform/registry-admin-policy-v12-kernel.test.ts",
    "src/platform/registry-admin-policy-v12-authority-wiring.test.ts",
    "src/platform/registry-admin-policy-v12-dev-preview.ts",
    "src/platform/registry-admin-policy-v12-dev-preview.test.ts",
    "src/platform/registry-admin-policy-v12-mainline-test-support.ts",
    "src/platform/registry-admin-policy-v12-mainline-test-support.test.ts",
    "src/platform/registry-agent-assets-v12-operations.ts",
    "src/platform/registry-agent-assets-v12-operations.test.ts",
    "src/platform/registry-agent-configuration-v12-operations.ts",
    "src/platform/registry-agent-configuration-v12-operations.test.ts",
    "src/platform/registry-model-only-message-preview-v12.ts",
    "src/platform/registry-model-only-message-preview-v12.test.ts",
    "src/registry-web-message-adapter.test.ts",
    "src/registry-web-model-runner.test.ts",
    "src/registry-web-message-adapter.ts",
    "src/registry-web-model-runner.ts",
    "src/registry-web-bounded-responses-provider.ts",
    "src/registry-web-message-service.ts",
    "src/registry-web-message-service.test.ts",
    "src/registry-web-server.ts",
    "src/registry-web-server.test.ts",
    "src/web.ts",
    "src/platform/control-plane-publication-kernel.test.ts",
    "src/platform/registry-v7-replacement-exclusion.test.ts",
    "src/platform/registry-configuration-v2.test.ts",
    "src/tool-execution-surface-owner.test.ts",
    "src/platform/sandbox-profile-v1.test.ts",
    "src/platform/canonical-final-v12-model-profile.ts",
    "src/platform/canonical-final-v12-model-profile.test.ts",
    "src/platform/final-v12-p-parent-schema.test.ts",
    "src/deployment-binding-v4.ts",
    "src/deployment-binding-v4.test.ts",
    "src/deployment-binding-file-v4.ts",
    "src/deployment-binding-repair-v4.ts",
    "src/deployment-binding-file-repair-v4.test.ts",
    "src/deployment-binding-authority-v4-schema.test.ts",
    "src/deployment-binding-v4-authority.ts",
    "src/deployment-binding-authority-v4-schema.ts",
    "src/deployment-binding-v4-authority.test.ts",
    "src/stage-03-intended-red.test.ts",
    "src/stage-03-owner-boundary.test.ts",
    "src/platform/session-genesis-v12.ts",
    "src/platform/session-genesis-v12.test.ts",
    "src/platform/session-mutation-v12-schema.ts",
    "src/platform/session-interaction-event-v12-schema.ts",
    "src/platform/session-tree-navigation-v12-schema.ts",
    "src/platform/session-source-parents-v12-cross-driver.test.ts",
    "src/platform/assertion-consumption-v12.ts",
    "src/platform/assertion-consumption-v12-cross-driver.test.ts",
    "src/platform/session-transcript-action-v12-schema.ts",
    "src/platform/session-transcript-action-v12-codec.ts",
    "src/platform/session-transcript-action-v12-operations.ts",
    "src/platform/session-effect-outbox-v12-operations.ts",
    "src/platform/session-runtime-producer-v12-bridge.ts",
    "src/platform/final-v12-unknown-commit-temporal-carrier.ts",
    "src/platform/final-v12-unknown-commit-temporal-carrier.test.ts",
    "src/platform/final-v12-active-position-manifest.ts",
    "src/platform/session-transcript-action-v12.test.ts",
    "src/platform/session-transcript-action-v12-cross-driver.test.ts",
    "src/platform/final-v12-active-position-manifest.test.ts",
    "src/stage-04-intended-red.test.ts",
    "src/stage-04-owner-boundary.test.ts"
  ]
}
```

### 3/24 `tsconfig.stages-03-04.json`

SHA-256 `496b270b7af79579cdcf1bb0a84909d84b615975719357e2979496d10bd31b93`; 41 LF / 1,965 bytes.

```json
{
  "extends": "./tsconfig.json",
  "include": [
    "src/platform/canonical-final-v12-model-profile.ts",
    "src/platform/canonical-final-v12-model-profile.test.ts",
    "src/platform/final-v12-p-parent-schema.test.ts",
    "src/deployment-binding-v4.ts",
    "src/deployment-binding-v4.test.ts",
    "src/deployment-binding-file-v4.ts",
    "src/deployment-binding-repair-v4.ts",
    "src/deployment-binding-file-repair-v4.test.ts",
    "src/deployment-binding-authority-v4-schema.ts",
    "src/deployment-binding-authority-v4-schema.test.ts",
    "src/deployment-binding-v4-authority.ts",
    "src/deployment-binding-v4-authority.test.ts",
    "src/stage-03-intended-red.test.ts",
    "src/stage-03-owner-boundary.test.ts",
    "src/platform/session-mutation-v12-schema.ts",
    "src/platform/session-interaction-event-v12-schema.ts",
    "src/platform/session-tree-navigation-v12-schema.ts",
    "src/platform/session-source-parents-v12-cross-driver.test.ts",
    "src/platform/session-genesis-v12.ts",
    "src/platform/session-genesis-v12.test.ts",
    "src/platform/assertion-consumption-v12.ts",
    "src/platform/assertion-consumption-v12-cross-driver.test.ts",
    "src/platform/session-transcript-action-v12-schema.ts",
    "src/platform/session-transcript-action-v12-codec.ts",
    "src/platform/session-transcript-action-v12-operations.ts",
    "src/platform/session-effect-outbox-v12-operations.ts",
    "src/platform/session-runtime-producer-v12-bridge.ts",
    "src/platform/final-v12-unknown-commit-temporal-carrier.ts",
    "src/platform/final-v12-unknown-commit-temporal-carrier.test.ts",
    "src/platform/final-v12-active-position-manifest.ts",
    "src/platform/session-transcript-action-v12.test.ts",
    "src/platform/session-transcript-action-v12-cross-driver.test.ts",
    "src/platform/final-v12-active-position-manifest.test.ts",
    "src/stage-04-intended-red.test.ts",
    "src/stage-04-owner-boundary.test.ts"
  ],
  "exclude": []
}
```

### 4/24 `src/stage-04-intended-red.test.ts`

SHA-256 `3bbd3e529f6acec520e4736d77b8f86524d32d01a77c58ba6ea52310a417cb60`; 115 LF / 5,986 bytes.

```typescript
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PLATFORM = join(ROOT, "platform");
const read = (path: string): string => readFileSync(join(PLATFORM, path), "utf8");

test("Stage 4 intended reason: all four real fresh parent relations have production owners", () => {
  const owners = [
    ["session-mutation-v12-schema.ts", /CREATE TABLE mutations \(/u],
    ["session-interaction-event-v12-schema.ts", /CREATE TABLE platform_interaction_events \(/u],
    ["session-tree-navigation-v12-schema.ts", /CREATE TABLE platform_tree_navigation_requests \(/u],
    ["session-tree-navigation-v12-schema.ts", /CREATE TABLE platform_tree_navigation_attempt_bindings \(/u],
  ] as const;
  for (const [path, pattern] of owners) {
    assert.equal(existsSync(join(PLATFORM, path)), true, "missing " + path);
    assert.match(read(path), pattern, path);
  }
  assert.doesNotMatch(read("session-tree-navigation-v12-schema.ts"),
    /CREATE TABLE platform_tree_navigation_results/u);
});

test("Stage 4 intended reason: B1 exposes sealed graph observation and closed COMMIT outcomes", () => {
  const source = read("session-genesis-v12.ts");
  assert.match(source, /sealSessionGenesisObservationV12/u);
  assert.match(source, /observeExactGraph/u);
  assert.match(source, /validateCompleteGraph/u);
  assert.doesNotMatch(source, /readExactCompleteResult/u);
  assert.match(source, /"COMMITTED" \| "KNOWN_ROLLBACK" \| "UNKNOWN"/u);
  assert.match(source, /writeWebSessionBindingLast/u);
  assert.doesNotMatch(source, /next_manifest_generation <= OLD/u);
});

test("Stage 4 intended reason: B2 uses its corrected event parent, exact reverse arms and fixed port", () => {
  const source = read("assertion-consumption-v12.ts");
  assert.match(source, /REFERENCES platform_interaction_events/u);
  assert.doesNotMatch(source, /web_interaction_events/u);
  for (const name of [
    "b2_reverse_resume_mutation",
    "b2_reverse_steering_event",
    "b2_reverse_tree_mutation",
    "b2_reverse_turn_mutation",
  ]) assert.match(source, new RegExp(name, "u"));
  assert.match(source, /AssertionConsumptionFixedStatementsV12/u);
  assert.doesNotMatch(source, /createAssertionConsumptionRoleV12\(\s*sql:/u);
});

test("Stage 4 intended reason: B3 source, H1, dense plan and physical-id controls are literal", () => {
  const schema = read("session-transcript-action-v12-schema.ts");
  const operations = read("session-transcript-action-v12-operations.ts");
  assert.match(schema, /platform_transcript_actions_source_exact/u);
  assert.match(schema, /platform_transcript_entries_runtime_producer_exact/u);
  assert.match(schema, /min\(entry\.action_entry_ordinal\)[\s\S]*IS NOT 1/u);
  assert.match(operations, /insertAttemptSeal[\s\S]*advanceMutationSequence[\s\S]*insertFirstPlan/u);
  assert.match(operations, /same-plan physical entry id/u);
  assert.match(operations, /readNavigationBases/u);
  assert.match(operations, /STALE_BASE/u);
});

test("Stage 4 intended reason: exact effect graph includes undispatched cancellation", () => {
  const schema = read("session-transcript-action-v12-schema.ts");
  const operations = read("session-effect-outbox-v12-operations.ts");
  assert.match(schema, /OLD\.state = 'DISPATCHABLE' AND NEW\.state IN \('DISPATCHING', 'CANCELLED'\)/u);
  assert.match(operations, /DISPATCHABLE: \["DISPATCHING", "CANCELLED"\]/u);
  assert.match(operations, /B3EffectOutboxFixedStatementsV12/u);
});

test("Stage 4 intended reason: codec freezes closed variants, typed nulls, UTC and bounded canonical JSON", () => {
  const source = read("session-transcript-action-v12-codec.ts");
  assert.match(source, /canonical body exceeds depth 64/u);
  assert.match(source, /canonical body exceeds 100000 values/u);
  assert.match(source, /unpaired surrogate/u);
  assert.match(source, /customType does not match the selected custom variant/u);
  assert.match(source, /exact 24-byte UTC timestamp/u);
  assert.match(source, /preimage is not canonical/u);
});

test("Stage 4 intended reason: producer and Action/effect roles expose no generic runtime SQL", () => {
  for (const path of [
    "session-transcript-action-v12-operations.ts",
    "session-effect-outbox-v12-operations.ts",
    "session-runtime-producer-v12-bridge.ts",
  ]) {
    const source = read(path);
    assert.doesNotMatch(source, /PublicationMutationSql|DatabaseSync|better-sqlite3/u, path);
  }
  assert.match(read("session-runtime-producer-v12-bridge.ts"),
    /SessionRuntimeProducerFixedStatementsV12/u);
});

test("Stage 4 intended reason: carrier is renamed, validate-first, one-shot and failure-invalidated", () => {
  assert.equal(existsSync(join(PLATFORM, "final-v12-unknown-commit-temporal-carrier.ts")), true);
  assert.equal(existsSync(join(
    PLATFORM,
    "registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts",
  )), false);
  const source = read("final-v12-unknown-commit-temporal-carrier.ts");
  assert.match(source, /for \(const owner of owners\) owner\.acceptor\.validateOwnerReferralV12/u);
  assert.match(source, /attachB1ContributionV12[\s\S]*attachB2ContributionV12[\s\S]*attachB3ContributionV12/u);
  assert.match(source, /invalidateUnknownCommitFrameV12/u);
});

test("Stage 4 intended reason: manifest has sixteen groups, source closure and no fixed 71/B4", () => {
  const source = read("final-v12-active-position-manifest.ts");
  for (const group of [
    "B0_SESSION_SOURCE_PARENTS", "B2_ASSERTION_CONSUMPTION", "B1", "B3", "TEMPORAL_CARRIER",
  ]) assert.match(source, new RegExp('"'+ group + '"', "u"));
  assert.match(source, /source_closure/u);
  assert.match(source, /NOT_APPLICABLE/u);
  assert.match(source, /REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12/u);
  assert.doesNotMatch(source, /FINAL_V12_ACTIVE_POSITION_COUNT = 71|\["B4"/u);
});
```

### 5/24 `src/stage-04-owner-boundary.test.ts`

SHA-256 `37b76674695c675228bafee81b18bfdd787831ff1b9743b4f9712e3dd8455169`; 63 LF / 3,104 bytes.

```typescript
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PLATFORM = join(ROOT, "platform");
const runtimeOwners = [
  "session-genesis-v12.ts",
  "assertion-consumption-v12.ts",
  "session-transcript-action-v12-operations.ts",
  "session-effect-outbox-v12-operations.ts",
  "session-runtime-producer-v12-bridge.ts",
  "final-v12-unknown-commit-temporal-carrier.ts",
] as const;

test("Stage 4 production roles expose fixed methods and no generic SQL/driver handle", () => {
  for (const path of runtimeOwners) {
    const source = readFileSync(join(PLATFORM, path), "utf8");
    assert.doesNotMatch(source, /from ["'](?:node:sqlite|better-sqlite3)["']/u, path);
    if (path !== "session-genesis-v12.ts" && path !== "assertion-consumption-v12.ts") {
      assert.doesNotMatch(source, /PublicationMutationSql/u, path);
    }
    assert.doesNotMatch(source, /\b(?:DatabaseSync|Database\.Database|prepare\(|\.exec\()\b/u, path);
  }
  const b2 = readFileSync(join(PLATFORM, "assertion-consumption-v12.ts"), "utf8");
  assert.match(b2, /AssertionConsumptionFixedStatementsV12/u);
  assert.doesNotMatch(b2, /createAssertionConsumptionRoleV12\(\s*sql:/u);
  const b3 = readFileSync(join(PLATFORM, "session-transcript-action-v12-operations.ts"), "utf8");
  assert.match(b3, /B3ActionTranscriptFixedStatementsV12/u);
  const effects = readFileSync(join(PLATFORM, "session-effect-outbox-v12-operations.ts"), "utf8");
  assert.match(effects, /B3EffectOutboxFixedStatementsV12/u);
  const producer = readFileSync(join(PLATFORM, "session-runtime-producer-v12-bridge.ts"), "utf8");
  assert.match(producer, /SessionRuntimeProducerFixedStatementsV12/u);
});

test("Stage 4 owns exactly the corrected fresh source paths with no predecessor alias", () => {
  for (const path of [
    "session-mutation-v12-schema.ts",
    "session-interaction-event-v12-schema.ts",
    "session-tree-navigation-v12-schema.ts",
    "final-v12-unknown-commit-temporal-carrier.ts",
  ]) assert.equal(existsSync(join(PLATFORM, path)), true, path);
  assert.equal(existsSync(join(
    PLATFORM,
    "registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts",
  )), false);
  for (const path of runtimeOwners) {
    const source = readFileSync(join(PLATFORM, path), "utf8");
    assert.doesNotMatch(source, /compatib|migration|fallback|alias|predecessor digest|fixture parent/iu, path);
  }
});

test("carrier has no semantic-owner, database, file or classifier authority", () => {
  const source = readFileSync(
    join(PLATFORM, "final-v12-unknown-commit-temporal-carrier.ts"),
    "utf8",
  );
  assert.doesNotMatch(source, /(?:node:fs|node:sqlite|better-sqlite3|PublicationMutationSql|query|execute|classif)/u);
  assert.match(source, /attachB1ContributionV12[\s\S]*attachB2ContributionV12[\s\S]*attachB3ContributionV12/u);
  assert.match(source, /validateOwnerReferralV12[\s\S]*consumeOwnerReferralV12/u);
});
```

### 6/24 `src/platform/session-source-parents-v12-cross-driver.test.ts`

SHA-256 `7adfa0212c88ecc632e505ecb963ef777ee4f674d7e54f5b9f119202a3c0f373`; 139 LF / 6,352 bytes.

```typescript
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import { REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS,
  REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./registry-admin-policy-v12-publication-contribution.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS } from "./session-proof-ledger-v12-schema.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,
  PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import {
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS,
} from "./session-interaction-event-v12-schema.ts";
import {
  SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_MUTATION_V12_SCHEMA_OBJECTS,
} from "./session-mutation-v12-schema.ts";
import {
  SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS,
} from "./session-tree-navigation-v12-schema.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): void;
  all<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  begin(): void;
  commit(): void;
  close(): void;
}

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, values = []) => { db.prepare(sql).run(...values); },
    all: (sql, values = []) => db.prepare(sql).all(...values) as never,
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON");
  db.pragma("recursive_triggers=ON");
  db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, values = []) => { db.prepare(sql).run(...values); },
    all: (sql, values = []) => db.prepare(sql).all(...values) as never,
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    close: () => db.close(),
  };
}


for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`corrected Stage-4 source-parent object inventory is exact on ${label}`, () => {
    const driver = factory();
    try {
      driver.begin();
      const sql: PublicationMutationSql = {
        execute(statement, bindings = []) {
          assert.equal(driver.transaction, true);
          driver.run(statement, bindings);
        },
        queryOne() { return undefined; },
        queryAll() { return []; },
        withSavepoint<Result>(): Result {
          return assert.fail("source-parent fragments cannot request savepoints");
        },
      };
      // Reuse complete frozen owner declarations, never shortened parent tables.
      // This is structural evidence; row-level composition is tested separately.
      for (const fragment of REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS) fragment.install(sql);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(sql);
      sql.execute(PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL);
      for (const trigger of PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS) sql.execute(trigger);
      SESSION_MUTATION_V12_SCHEMA_FRAGMENT.install(sql);
      SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT.install(sql);
      SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT.install(sql);
      driver.commit();

      for (const parent of [
        ...REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS,
        ...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
      ]) {
        assert.deepEqual(driver.all<{ sql: string }>(
          "SELECT sql FROM sqlite_schema WHERE type=? AND name=? AND tbl_name=?",
          [parent.type, parent.name, parent.table]).map((row) => row.sql), [parent.sql]);
      }
      assert.deepEqual(driver.all<{ sql: string }>(
        "SELECT sql FROM sqlite_schema WHERE name='platform_authority_state_model_profile'")
        .map((row) => row.sql), [PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL]);

      const expectedObjects = [
        ...SESSION_MUTATION_V12_SCHEMA_OBJECTS,
        ...SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS,
        ...SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS,
      ].sort((left, right) => left.type.localeCompare(right.type) || left.name.localeCompare(right.name));
      const names = [...new Set(expectedObjects.flatMap((entry) => [entry.name, entry.table]))];
      const placeholders = names.map(() => "?").join(",");
      const actual = driver.all<{ type: string; name: string; table_name: string; sql: string }>(
        `SELECT type,name,tbl_name AS table_name,sql FROM sqlite_schema
         WHERE sql IS NOT NULL AND (name IN (${placeholders}) OR tbl_name IN (${placeholders}))
         ORDER BY type COLLATE BINARY,name COLLATE BINARY`, [...names, ...names])
        .map((row) => ({ ...row }));
      assert.deepEqual(actual, expectedObjects.map((entry) => ({
        type: entry.type, name: entry.name, table_name: entry.table, sql: entry.sql,
      })));

      const tableShapes = new Map(driver.all<{ name: string; wr: number; strict: number }>(
        "SELECT name,wr,strict FROM pragma_table_list WHERE schema='main'")
        .map((row) => [row.name, { ...row }]));
      assert.deepEqual(tableShapes.get("mutations"), {
        name: "mutations", wr: 0, strict: 1,
      });
      for (const name of [
        "platform_interaction_events",
        "platform_tree_navigation_requests",
        "platform_tree_navigation_attempt_bindings",
      ]) assert.deepEqual(tableShapes.get(name), { name, wr: 1, strict: 1 });
      assert.deepEqual(driver.all("SELECT name FROM sqlite_schema WHERE name='sqlite_sequence'"), []);
      assert.deepEqual(driver.all("SELECT name FROM temp.sqlite_schema"), []);
    } finally {
      driver.close();
    }
  });
}
```

### 7/24 `src/platform/session-genesis-v12.test.ts`

SHA-256 `dbf16f64ec01ced6556b5336deeb7f2a455cef8b5e87a2958b6e6ad9506b8fe5`; 417 LF / 26,251 bytes.

```typescript
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { RegistrySessionGenesisRequestV12 } from "./registry-admin-policy-v12.ts";
import { REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS } from "./registry-admin-policy-v12-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import {
  B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,
  B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS,
  classifySessionGenesisV12,
  createB1SessionGenesisRoleV12,
  sealSessionGenesisObservationV12,
  type B1SessionGenesisDatabaseV12,
  type B1GenesisRawGraphV12,
  type B1GenesisRawRowV12,
} from "./session-genesis-v12.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): void;
  all(sql: string): readonly Record<string, unknown>[];
  begin(): void;
  commit(): void;
  close(): void;
}

// Independent semantic/native fixtures. These do not claim real-parent SQL composition.
const nodeNames = ["operation", "assertion", "session", "transcript", "workspace", "execution",
  "lazy", "allocator", "audit", "binding"] as const;
function fixtureRequest(letter = "a"): RegistrySessionGenesisRequestV12 {
  const id = (prefix: string) => `${prefix}_${letter.repeat(22)}`;
  const request = { orgId: `org-${letter}`, applicationId: `app-${letter}`, installationId: id("ins"),
    authSessionId: id("was"), actorId: id("act"), providerIssuer: "verified", expiresAtMs: 10000n };
  const value: RegistrySessionGenesisRequestV12 = {
    request, operation: {
      action: "SESSION_CREATE", operationId: id("rwo"), assertionId: id("asn"), auditEventId: id("aud"),
      factKind: "SESSION_BINDING", ...request, agentId: id("agt"), sessionId: id("ses"), conversationId: id("cnv"),
      factIdentityCanonicalBytes: Buffer.from(`{"session":"${id("ses")}"}`),
      requestCanonicalBytes: Buffer.from(`{"fixture":"${letter}"}`), requestDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
      traceId: id("trc"), issuedAtMs: 100n, expiresAtMs: 10000n,
    },
    orgId: request.orgId, agentId: id("agt"), sessionId: id("ses"), applicationId: request.applicationId,
    installationId: request.installationId, conversationId: id("cnv"), title: `title-${letter}`,
    configVersion: BigInt(letter.charCodeAt(0)), configurationDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
    resolvedBundleDigest: new Uint8Array(32).fill(letter.charCodeAt(0) + 1),
  };
  const frame = (value: string | Uint8Array) => {
    const bytes = typeof value === "string" ? Buffer.from(value) : Buffer.from(value);
    const prefix = Buffer.alloc(4); prefix.writeUInt32BE(bytes.length);
    return Buffer.concat([prefix, bytes]);
  };
  const integer = (value: bigint) => { const bytes = Buffer.alloc(8); bytes.writeBigUInt64BE(value); return bytes; };
  const optional = (value: bigint) => Buffer.concat([Buffer.from([1]), integer(value)]);
  const title = Buffer.concat([Buffer.from([1]), frame(value.title!)]);
  const canonical = Buffer.concat([Buffer.from("agent-platform/registry-request/create-session/v1\0"),
    frame(value.conversationId), frame(value.agentId), title]);
  const target = Buffer.concat([Buffer.from([11]), frame(value.conversationId), frame(value.agentId), frame(value.sessionId),
    title, integer(value.configVersion), frame(value.configurationDigest), frame(value.resolvedBundleDigest)]);
  const fact = Buffer.concat([Buffer.from("agent-platform/registry-fact-identity/v1\0"), frame("web-executor"),
    frame(value.applicationId), frame(value.installationId), frame("SESSION_CREATE"), frame("ACTOR"), frame(""),
    frame(value.request.actorId), integer(2n), optional(3n), optional(4n), optional(2n), Buffer.from([0, 0]), frame(target)]);
  return { ...value, operation: { ...value.operation, factIdentityCanonicalBytes: fact,
    requestCanonicalBytes: canonical, requestDigest: createHash("sha256").update(canonical).digest() } };
}

type FixtureValue = string | bigint | Uint8Array | null;
function rawRow(row: Readonly<Record<string, FixtureValue>>): B1GenesisRawRowV12 {
  const result = Object.create(null) as Record<string, unknown>;
  for (const [key, value] of Object.entries(row)) {
    result[key] = Object.freeze(Object.assign(Object.create(null), {
      storageClass: value === null ? "null" : typeof value === "bigint" ? "integer" : typeof value === "string" ? "text" : "blob",
      value: typeof value === "string" ? Buffer.from(value) : value,
    }));
  }
  return Object.freeze(result) as B1GenesisRawRowV12;
}

function fixtureGraph(request: RegistrySessionGenesisRequestV12, present = Array(10).fill(true) as boolean[]): B1GenesisRawGraphV12 {
  const operation = request.operation;
  const scope = { org_id: request.orgId, agent_id: request.agentId, session_id: request.sessionId };
  const web = { application_id: request.applicationId, installation_id: request.installationId, conversation_id: request.conversationId };
  const config = { config_version: request.configVersion, configuration_digest: Buffer.from(request.configurationDigest).toString("hex"),
    resolved_bundle_digest: Buffer.from(request.resolvedBundleDigest).toString("hex") };
  const rows: readonly Readonly<Record<string, FixtureValue>>[] = [
    { operation_id: operation.operationId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, authorizing_action: "SESSION_CREATE", fact_kind: "SESSION_BINDING",
      canonical_request_bytes: operation.requestCanonicalBytes, canonical_request_digest: operation.requestDigest,
      assertion_id: operation.assertionId, audit_event_id: operation.auditEventId, trace_id: operation.traceId,
      executor_service_principal_id: "web-executor", issued_at_ms: 100n, expires_at_ms: 10000n, committed_at_ms: 1000n,
      ...config, session_binding_fact_operation_id: operation.operationId,
      target_admin_action: null, target_interaction_action: null, subject_kind: null, subject_issuer: null, subject_id: null,
      desired_status: null, expected_revision: null, resulting_revision: null, expected_agent_current_config_version: null,
      expected_agent_next_config_version: null, expected_agent_row_version: null, expected_agent_display_name: null,
      expected_agent_status: null, expected_agent_creator_actor_id: null, expected_agent_creator_assertion_id: null,
      expected_agent_creator_trace_id: null, expected_agent_created_at_ms: null, expected_agent_updated_at_ms: null,
      asset_version_id: null, asset_kind: null, asset_digest: null, agent_fact_assertion_id: null,
      org_grant_fact_operation_id: null, agent_grant_fact_operation_id: null, config_fact_assertion_id: null,
      asset_fact_assertion_id: null, conversation_fact_operation_id: null, conversation_agent_fact_operation_id: null,
      interaction_grant_fact_operation_id: null },
    { assertion_id: operation.assertionId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, write_operation_id: operation.operationId, action: "SESSION_CREATE",
      authorization_plane: "INTERACTION", authorizing_action: "SESSION_CREATE", matched_subject_kind: "ACTOR",
      matched_subject_issuer: "", matched_subject_id: request.request.actorId, authorization_revision: 2n,
      conversation_revision: 3n, conversation_agent_revision: 4n, interaction_grant_revision: 2n,
      expected_target_revision: null, expected_agent_row_version: null, trace_id: operation.traceId,
      expires_at_ms: 10000n, created_at_ms: 1000n },
    { ...scope, title: request.title, status: "ACTIVE", created_config_version: request.configVersion,
      created_configuration_digest: config.configuration_digest, created_resolved_bundle_digest: config.resolved_bundle_digest,
      created_by_actor_id: request.request.actorId, created_by_actor_assertion_id: operation.assertionId,
      created_trace_id: operation.traceId, created_at_ms: 1000n },
    { ...scope, transcript_version: 0n, committed_transcript_head: null, publication_mutation_id: null },
    { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null },
    { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null, current_generation: null,
      next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null, current_turn_id: null,
      current_admin_operation_id: null, committed_transcript_head: null, transcript_version: 0n, workspace_manifest_id: null,
      workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: 1000n },
    { ...scope, scope_kind: "SESSION_LAZY", state: "IDLE", scope_epoch: 0n, created_at_ms: 1000n },
    { ...scope, next_manifest_generation: 1n, created_at_ms: 1000n },
    { audit_event_id: operation.auditEventId, actor_assertion_id: operation.assertionId, write_operation_id: operation.operationId,
      audit_action: "SESSION_CREATED", ...scope, ...web, actor_id: request.request.actorId, executor_service_principal_id: "web-executor",
      trace_id: operation.traceId, created_at_ms: 1000n, fact_revision: null, ...config, asset_version_id: null,
      asset_kind: null, asset_digest: null, policy_action: null, subject_kind: null, subject_issuer: null,
      subject_id: null, resulting_status: null },
    { ...scope, ...web, write_operation_id: operation.operationId },
  ];
  return Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
    [name, Object.freeze(present[index] ? [rawRow(rows[index]!)] : [])])))) as B1GenesisRawGraphV12;
}

function replaceNode(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], rows: readonly B1GenesisRawRowV12[]): B1GenesisRawGraphV12 {
  return Object.freeze(Object.assign(Object.create(null), graph, { [name]: Object.freeze(rows) }));
}

function replaceValues(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], values: Readonly<Record<string, FixtureValue>>) {
  const row = Object.assign(Object.create(null), graph[name][0], rawRow(values)) as B1GenesisRawRowV12;
  return replaceNode(graph, name, [Object.freeze(row)]);
}

test("B1 internally matching executor or policy substitution cannot replace the frozen R fact", async (context) => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const service = replaceValues(replaceValues(graph, "operation", { executor_service_principal_id: "different-executor" }),
    "audit", { executor_service_principal_id: "different-executor" });
  const policy = replaceValues(graph, "assertion", { authorization_revision: 9n, interaction_grant_revision: 9n });
  for (const [name, modified] of [["executor", service], ["policy revision", policy]] as const) {
    await context.test(name, () => {
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, modified)), "CORRUPT");
    });
  }
});

test("B1 complete raw graphs reject all 1,022 cross-splices and every native-class mutation", () => {
  const alpha = fixtureRequest("a");
  const beta = fixtureRequest("b");
  const left = fixtureGraph(alpha);
  const right = fixtureGraph(beta);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, left)), "COMPLETE");
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(beta, right)), "COMPLETE");
  for (let mask = 1; mask < 1023; mask += 1) {
    const mixed = Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
      [name, (mask & (1 << index)) ? right[name] : left[name]])))) as B1GenesisRawGraphV12;
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, mixed)), "CORRUPT", `splice ${mask}`);
  }
  for (const name of nodeNames) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
      replaceNode(left, name, [...left[name], ...left[name]]))), "CORRUPT", `duplicate ${name}`);
    for (const [column, cell] of Object.entries(left[name][0]!)) {
      const wrongCell = Object.freeze(Object.assign(Object.create(null), cell, {
        storageClass: cell.storageClass === "text" ? "blob" : "text",
        value: cell.storageClass === "text" ? cell.value : Buffer.from("wrong-native"),
      }));
      const wrongRow = Object.freeze(Object.assign(Object.create(null), left[name][0], { [column]: wrongCell }));
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
        replaceNode(left, name, [wrongRow]))), "CORRUPT", `${name}.${column}`);
    }
  }
});

test("B1 raw fixtures enumerate every real owner column without abbreviated projections", () => {
  const tables = ["web_registry_write_operations", "platform_actor_assertions", "platform_sessions",
    "platform_session_transcript_versions", "platform_session_workspace_versions", "platform_session_execution",
    "platform_session_lazy_scopes", "platform_workspace_generation_allocators", "platform_actor_audit_events", "web_session_bindings"];
  const objects = [...REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS, ...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
    ...SESSION_EXECUTION_V12_SCHEMA_OBJECTS, ...B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS];
  const graph = fixtureGraph(fixtureRequest());
  for (let index = 0; index < tables.length; index += 1) {
    const table = objects.find((object) => object.type === "table" && object.name === tables[index]);
    assert.ok(table);
    const columns = [...table.sql.matchAll(/^  ([a-z_]+) (?:TEXT|INTEGER|BLOB)\b/gmu)].map((match) => match[1]!);
    assert.deepEqual(Object.keys(graph[nodeNames[index]!][0]!).sort(), columns.sort(), tables[index]);
  }
});

test("B1 raw snapshot rejects hostile containers without running accessors", () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  let called = 0;
  const getterGraph = Object.assign(Object.create(null), graph);
  Object.defineProperty(getterGraph, "operation", { enumerable: true, get() { called += 1; return graph.operation; } });
  Object.freeze(getterGraph);
  const proxy = new Proxy(graph, { ownKeys() { called += 1; return Reflect.ownKeys(graph); } });
  for (const bad of [getterGraph, proxy, Object.freeze({ ...graph })]) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, bad)), "CORRUPT");
  }
  const badRows = [...graph.operation];
  Object.defineProperty(badRows, "0", { get() { called += 1; return graph.operation[0]; } });
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceNode(graph, "operation", badRows))), "CORRUPT");
  assert.equal(called, 0);
});

test("B1 sealed replay result is stored-derived, request-bound and performs no writes", async () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const sealed = sealSessionGenesisObservationV12(request, graph);
  let rollbacks = 0;
  let begins = 0;
  const forbidden = () => assert.fail("complete replay cannot issue DML or COMMIT");
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate() { begins += 1; }, observeExactGraph: () => sealed,
    writeCompletedOperation: forbidden, writeActorAssertion: forbidden, writeProductSession: forbidden,
    writeTranscriptGenesis: forbidden, writeWorkspaceGenesis: forbidden, writeFreshSessionExecution: forbidden,
    writeSessionLazyScope: forbidden, writeWorkspaceGenerationAllocator: forbidden, writeSessionCreatedAudit: forbidden,
    writeWebSessionBindingLast: forbidden, commit: forbidden, rollback() { rollbacks += 1; },
  };
  // Mutating a borrowed raw byte view after sealing cannot change stored results.
  (graph.session[0]!.created_configuration_digest!.value as Uint8Array).fill(0);
  const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
  const result = await role.writeSessionGenesisV12(Object.freeze({}));
  assert.deepEqual(result, { kind: "REPLAYED", operationId: "rwo_" + "a".repeat(22), orgId: "org-a",
    agentId: "agt_" + "a".repeat(22), sessionId: "ses_" + "a".repeat(22), applicationId: "app-a",
    installationId: "ins_" + "a".repeat(22), conversationId: "cnv_" + "a".repeat(22), configVersion: "97",
    configurationDigest: "61".repeat(32), resolvedBundleDigest: "62".repeat(32) });
  const borrowed = createB1SessionGenesisRoleV12(backend, { accept: () => fixtureRequest() });
  await assert.rejects(borrowed.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
  assert.equal(begins, 2);
  assert.equal(rollbacks, 2);
  const failedRead = createB1SessionGenesisRoleV12({ ...backend, observeExactGraph() { throw new Error("snapshot read failed"); } },
    { accept: () => request });
  await assert.rejects(failedRead.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRITE_FAILED");
  assert.equal(rollbacks, 3);
});

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON"); db.pragma("recursive_triggers=ON"); db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`B1 diagnostic local physical guards on ${label}`, () => {
    const driver = factory();
    try {
      driver.exec(`CREATE TABLE platform_session_execution(
        org_id TEXT COLLATE BINARY NOT NULL, agent_id TEXT COLLATE BINARY NOT NULL,
        session_id TEXT COLLATE BINARY NOT NULL,
        PRIMARY KEY(org_id,agent_id,session_id)
      ) STRICT, WITHOUT ROWID`);
      driver.begin();
      const facade: PublicationMutationSql = {
        execute(sql, bindings = []) { assert.equal(driver.transaction, true); driver.run(sql, bindings); },
        queryOne() { return undefined; }, queryAll() { return []; },
        withSavepoint<Result>(): Result { return assert.fail("B1 fragment cannot request a savepoint"); },
      };
      B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT.install(facade);
      driver.commit();
      assert.equal(B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS.filter((entry) => entry.type === "table").length, 2);
      assert.deepEqual(driver.all(`SELECT name FROM sqlite_schema WHERE type='table'
        AND name LIKE 'platform_%' ORDER BY name`).map((row) => row.name), [
        "platform_session_execution", "platform_session_lazy_scopes",
        "platform_workspace_generation_allocators",
      ]);
      driver.run("INSERT INTO platform_session_execution VALUES ('o','a','s')");
      driver.run("INSERT INTO platform_session_lazy_scopes VALUES ('o','a','s','SESSION_LAZY','IDLE',0,1)");
      driver.run("INSERT INTO platform_workspace_generation_allocators VALUES ('o','a','s',1,1)");
      assert.throws(() => driver.run("UPDATE platform_session_lazy_scopes SET state='IDLE'"), /immutable/);
      assert.throws(() => driver.run("DELETE FROM platform_session_lazy_scopes"), /retained/);
      assert.throws(() => driver.run("INSERT OR REPLACE INTO platform_workspace_generation_allocators VALUES ('o','a','s',1,1)"), /birth/);
      assert.throws(() => driver.run("UPDATE platform_workspace_generation_allocators SET created_at_ms=2"), /identity/);
      driver.run("UPDATE platform_workspace_generation_allocators SET next_manifest_generation=2");
    } finally { driver.close(); }
  });
}

test("B1 classifier exhausts all 1,024 masks and the writer keeps binding last", async () => {
  const request = fixtureRequest();
  const counts = { clean: 0, complete: 0, corrupt: 0 };
  for (let mask = 0; mask < 1024; mask += 1) {
    const presence = Array.from({ length: 10 }, (_, index) => Boolean(mask & (1 << (9 - index))));
    const result = classifySessionGenesisV12(sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ));
    if (result === "CLEAN_PRESTATE") counts.clean += 1;
    else if (result === "COMPLETE") counts.complete += 1;
    else counts.corrupt += 1;
  }
  assert.deepEqual(counts, { clean: 1, complete: 1, corrupt: 1022 });

  const calls: string[] = [];
  let presence = Array(10).fill(false) as boolean[];
  const methodNames = ["operation", "assertion", "session", "transcript", "workspace",
    "execution", "lazy", "allocator", "audit", "binding"];
  const write = (index: number) => () => { calls.push(methodNames[index] as string); presence[index] = true; };
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate: () => calls.push("begin"),
    observeExactGraph: () => sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ),
    writeCompletedOperation: write(0), writeActorAssertion: write(1), writeProductSession: write(2),
    writeTranscriptGenesis: write(3), writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
    writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
    writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
    commit: () => { calls.push("commit"); return "COMMITTED"; },
    rollback: () => calls.push("rollback"),
  };
  const capability = Object.freeze({});
  const role = createB1SessionGenesisRoleV12(backend, { accept(value) {
    assert.equal(value, capability); return request;
  } });
  const result = await role.writeSessionGenesisV12(capability);
  assert.equal(result.kind, "CREATED");
  assert.deepEqual(calls, ["begin", ...methodNames, "commit"]);
  assert.throws(() => role.classifySessionGenesisV12(capability), /already consumed/);
});

test("B1 replay, corrupt graph and all three closed COMMIT outcomes are explicit", async () => {
  const request = fixtureRequest();

  const run = async (
    initial: boolean[],
    commit: B1SessionGenesisDatabaseV12["commit"],
  ): Promise<Readonly<{ readonly calls: string[]; readonly error?: unknown; readonly kind?: string }>> => {
    const calls: string[] = [];
    const presence = [...initial];
    const write = (index: number) => () => { calls.push(`write:${index}`); presence[index] = true; };
    const backend: B1SessionGenesisDatabaseV12 = {
      beginImmediate: () => calls.push("begin"),
      observeExactGraph: () => sealSessionGenesisObservationV12(
        request, fixtureGraph(request, presence),
      ),
      writeCompletedOperation: write(0), writeActorAssertion: write(1),
      writeProductSession: write(2), writeTranscriptGenesis: write(3),
      writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
      writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
      writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
      commit: () => { calls.push("commit"); return commit(); },
      rollback: () => calls.push("rollback"),
    };
    const capability = Object.freeze({});
    const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
    try {
      const output = await role.writeSessionGenesisV12(capability);
      return Object.freeze({ calls, kind: output.kind });
    } catch (error) {
      return Object.freeze({ calls, error });
    }
  };

  const replay = await run(Array(10).fill(true), () => "COMMITTED");
  assert.equal(replay.kind, "REPLAYED");
  assert.deepEqual(replay.calls, ["begin", "rollback"]);

  const corrupt = await run([true, ...Array(9).fill(false)], () => "COMMITTED");
  assert.equal((corrupt.error as { code?: unknown }).code, "STORED_CORRUPTION");
  assert.deepEqual(corrupt.calls, ["begin", "rollback"]);

  const unknown = await run(Array(10).fill(false), () => "UNKNOWN");
  assert.equal((unknown.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(unknown.calls?.at(-1), "commit");
  assert.equal(unknown.calls?.includes("rollback"), false);

  const rolledBack = await run(Array(10).fill(false), () => "KNOWN_ROLLBACK");
  assert.equal((rolledBack.error as { code?: unknown }).code, "WRITE_FAILED");
  assert.equal(rolledBack.calls?.at(-1), "commit");
  assert.equal(rolledBack.calls?.includes("rollback"), false);

  for (const malformed of [undefined, null, "COMMIT", "committed"]) {
    const invalid = await run(Array(10).fill(false),
      (() => malformed) as B1SessionGenesisDatabaseV12["commit"]);
    assert.equal((invalid.error as { code?: unknown } | undefined)?.code, "COMMIT_OUTCOME_UNKNOWN");
    assert.equal(invalid.kind, undefined);
    assert.equal(invalid.calls.at(-1), "commit");
    assert.equal(invalid.calls.includes("rollback"), false);
  }
  const transportFailure = await run(Array(10).fill(false), () => {
    throw new Error("COMMIT response transport lost after dispatch");
  });
  assert.equal((transportFailure.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(transportFailure.calls.at(-1), "commit");
  assert.equal(transportFailure.calls.includes("rollback"), false);
});
```

### 8/24 `src/platform/assertion-consumption-v12-cross-driver.test.ts`

SHA-256 `fe7caaf27445e4d57638c690ae106efa113153c47184f93a150ebd2930376a3d`; 309 LF / 14,249 bytes.

```typescript
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import {
  ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS,
  createAssertionConsumptionRoleV12,
  type AssertionConsumptionFixedStatementsV12,
  type AssertionConsumptionInputV12,
} from "./assertion-consumption-v12.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "./session-interaction-event-v12-schema.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "./session-mutation-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "./session-tree-navigation-v12-schema.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): void;
  get<Row extends object>(sql: string, bindings?: PublicationBindings): Row | undefined;
  begin(): void;
  commit(): void;
  rollback(): void;
  close(): void;
}

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, values = []) => { db.prepare(sql).run(...values); },
    get: (sql, values = []) => db.prepare(sql).get(...values) as never,
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    rollback: () => db.exec("ROLLBACK"),
    close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON");
  db.pragma("recursive_triggers=ON");
  db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, values = []) => { db.prepare(sql).run(...values); },
    get: (sql, values = []) => db.prepare(sql).get(...values) as never,
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    rollback: () => db.exec("ROLLBACK"),
    close: () => db.close(),
  };
}

const ANCESTORS = `
CREATE TABLE platform_sessions(
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY(org_id,agent_id,session_id)
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_actor_assertions(
  assertion_id TEXT COLLATE BINARY PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  actor_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_agent_config_versions(
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL,
  configuration_digest TEXT COLLATE BINARY NOT NULL,
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL,
  UNIQUE(org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest)
) STRICT;
CREATE TABLE platform_authority_state_model_profile(
  model_profile_digest TEXT COLLATE BINARY PRIMARY KEY
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_service_principals(
  service_principal_id TEXT COLLATE BINARY PRIMARY KEY
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_session_transcript_versions(
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  transcript_version INTEGER NOT NULL,
  committed_transcript_head TEXT COLLATE BINARY,
  PRIMARY KEY(org_id,agent_id,session_id,transcript_version),
  UNIQUE(org_id,agent_id,session_id,transcript_version,committed_transcript_head)
) STRICT, WITHOUT ROWID;
`;

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const DIGEST = "0".repeat(64);
const MODEL = "1".repeat(64);

function publicationFacade(driver: Driver): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.transaction, true);
      driver.run(sql, bindings);
    },
    queryOne: (sql, bindings = []) => driver.get(sql, bindings),
    queryAll() { return []; },
    withSavepoint<Result>(): Result {
      return assert.fail("Stage-4 schema fragments cannot request savepoints");
    },
  };
}

function installStage4Parents(driver: Driver): void {
  driver.exec(ANCESTORS);
  driver.begin();
  const sql = publicationFacade(driver);
  SESSION_MUTATION_V12_SCHEMA_FRAGMENT.install(sql);
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT.install(sql);
  SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT.install(sql);
  ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT.install(sql);
  driver.commit();
  driver.run("INSERT INTO platform_sessions VALUES ('o','a','s')");
  driver.run("INSERT INTO platform_agent_config_versions VALUES ('o','a',1,?,?)", [DIGEST, DIGEST]);
  driver.run("INSERT INTO platform_authority_state_model_profile VALUES (?)", [MODEL]);
  driver.run("INSERT INTO platform_service_principals VALUES ('service')");
  driver.run("INSERT INTO platform_session_transcript_versions VALUES ('o','a','s',0,NULL)");
}

function fixedStatements(driver: Driver): AssertionConsumptionFixedStatementsV12 {
  return {
    insertConsumption(input: AssertionConsumptionInputV12): void {
      assert.equal(driver.transaction, true);
      const mutation = input.consumerKind === "MUTATION";
      driver.run(`INSERT INTO platform_actor_assertion_consumptions(
        assertion_id, org_id, agent_id, session_id, consumer_kind,
        consumer_mutation_id, consumer_source_application_id,
        consumer_source_installation_id, consumer_source_conversation_id,
        consumer_source_event_id, consumed_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${NOW})`, [
        input.assertionId, input.orgId, input.agentId, input.sessionId, input.consumerKind,
        mutation ? input.consumerMutationId : null,
        mutation ? null : input.sourceApplicationId,
        mutation ? null : input.sourceInstallationId,
        mutation ? null : input.sourceConversationId,
        mutation ? null : input.sourceEventId,
      ]);
    },
    readExactCounts() {
      assert.equal(driver.transaction, true);
      const row = driver.get<{ mutation_count: number; steering_count: number }>(`
        SELECT
          sum(CASE WHEN consumer_kind = 'MUTATION' THEN 1 ELSE 0 END) AS mutation_count,
          sum(CASE WHEN consumer_kind = 'STEERING_EVENT' THEN 1 ELSE 0 END) AS steering_count
        FROM platform_actor_assertion_consumptions
        WHERE org_id = 'o' AND agent_id = 'a' AND session_id = 's'`);
      return Object.freeze({
        mutationCount: row?.mutation_count ?? 0,
        steeringEventCount: row?.steering_count ?? 0,
      });
    },
  };
}

function insertAssertion(
  driver: Driver,
  id: string,
  action: "SESSION_MESSAGE" | "SESSION_RESUME" | "SESSION_TREE_NAVIGATION",
  actor: string,
  trace: string,
): void {
  driver.run("INSERT INTO platform_actor_assertions VALUES (?,?,?,?,?,?,?)",
    [id, "o", "a", "s", action, actor, trace]);
}

function insertAdminResume(driver: Driver, mutationId: string, assertionId: string, trace: string): void {
  driver.run(`INSERT INTO mutations(
    turn_id, org_id, agent_id, session_id, kind, purpose, lease_verifier,
    admission_deployment_epoch, service_principal_id, actor_assertion_id, trace_id,
    config_version, configuration_digest, resolved_bundle_digest, model_profile_digest,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    expected_lifecycle_state, expected_row_version, expected_previous_reconciliation_id,
    scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal,
    ingress_source_application_id, ingress_source_installation_id,
    ingress_source_conversation_id, ingress_source_event_id, ingress_digest,
    status, phase, lease_deadline_at_ms, transcript_base_head, transcript_base_version,
    workspace_base_manifest_id, workspace_base_version, next_sequence,
    committed_context_digest, started_at_ms, ended_at_ms
  ) VALUES (
    ?,'o','a','s','ADMIN','RESUME_EVENT',?,1,'service',?,?,
    1,?,?,NULL,NULL,NULL,NULL,NULL,'HOT',0,NULL,NULL,NULL,NULL,NULL,
    NULL,NULL,NULL,NULL,NULL,'RUNNING','EXCLUSIVE',${NOW}+60000,NULL,0,NULL,0,1,NULL,${NOW},NULL
  )`, [mutationId, new Uint8Array(32), assertionId, trace, DIGEST, DIGEST]);
}

function insertTurn(
  driver: Driver,
  role: ReturnType<typeof createAssertionConsumptionRoleV12>,
  mutationId: string,
): void {
  insertAssertion(driver, "asn-ingress", "SESSION_MESSAGE", "actor-ingress", "trace-ingress");
  driver.begin();
  driver.run(`INSERT INTO mutations(
    turn_id, org_id, agent_id, session_id, kind, purpose, lease_verifier,
    admission_deployment_epoch, service_principal_id, actor_assertion_id, trace_id,
    config_version, configuration_digest, resolved_bundle_digest, model_profile_digest,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    expected_lifecycle_state, expected_row_version, expected_previous_reconciliation_id,
    scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal,
    ingress_source_application_id, ingress_source_installation_id,
    ingress_source_conversation_id, ingress_source_event_id, ingress_digest,
    status, phase, lease_deadline_at_ms, transcript_base_head, transcript_base_version,
    workspace_base_manifest_id, workspace_base_version, next_sequence,
    committed_context_digest, started_at_ms, ended_at_ms
  ) VALUES (
    ?,'o','a','s','TURN','INTERACTION_TURN',?,1,NULL,'asn-ingress','trace-ingress',
    1,?,?,?,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,
    'app','ins','cnv','evt-ingress',?,'RUNNING',NULL,${NOW}+60000,NULL,0,NULL,0,1,NULL,${NOW},NULL
  )`, [mutationId, new Uint8Array(32), DIGEST, DIGEST, MODEL, new Uint8Array(32)]);
  role.consumeAssertionV12({
    assertionId: "asn-ingress", orgId: "o", agentId: "a", sessionId: "s",
    consumerKind: "MUTATION", consumerMutationId: mutationId,
  });
  driver.run(`INSERT INTO platform_interaction_events VALUES (
    'o','a','s','app','ins','cnv','evt-ingress','INGRESS',?,?,
    ?,NULL,'actor-ingress','asn-ingress','trace-ingress','ACCEPTED',${NOW}
  )`, [bytes("{}"), new Uint8Array(32), mutationId]);
  driver.commit();
}

const bytes = (value: string): Uint8Array => Buffer.from(value, "utf8");

for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`B2 real mutation/event parents, XOR and four reverse arms close on ${label}`, () => {
    const driver = factory();
    try {
      installStage4Parents(driver);
      const role = createAssertionConsumptionRoleV12(
        fixedStatements(driver),
        { orgId: "o", agentId: "a", sessionId: "s" },
      );

      insertAssertion(driver, "asn-resume", "SESSION_RESUME", "actor", "trace-resume");
      driver.begin();
      insertAdminResume(driver, "11111111-1111-4111-8111-111111111111", "asn-resume", "trace-resume");
      assert.throws(() => driver.run(`INSERT INTO platform_actor_assertion_consumptions VALUES (
        'asn-resume','o','a','s','MUTATION',?,'partial',NULL,NULL,NULL,${NOW})`,
        ["11111111-1111-4111-8111-111111111111"]), /CHECK constraint/);
      role.consumeAssertionV12({
        assertionId: "asn-resume", orgId: "o", agentId: "a", sessionId: "s",
        consumerKind: "MUTATION",
        consumerMutationId: "11111111-1111-4111-8111-111111111111",
      });
      assert.deepEqual(role.classifyAssertionConsumptionV12(),
        { mutationCount: 1, steeringEventCount: 0 });
      driver.commit();
      driver.run(`UPDATE mutations SET status='ABORTED', ended_at_ms=${NOW}
        WHERE turn_id='11111111-1111-4111-8111-111111111111'`);

      insertTurn(driver, role, "22222222-2222-4222-8222-222222222222");
      insertAssertion(driver, "asn-steer", "SESSION_MESSAGE", "actor-steer", "trace-steer");
      driver.begin();
      assert.throws(() => driver.run(`INSERT INTO platform_interaction_events VALUES (
        'o','a','s','app','ins','cnv','evt-steer','STEERING',?,?,?,1,
        'actor-steer','asn-steer','trace-steer','ACCEPTED',${NOW}
      )`, [bytes('{"steer":true}'), new Uint8Array(32), "22222222-2222-4222-8222-222222222222"]),
      /reverse relation/);
      role.consumeAssertionV12({
        assertionId: "asn-steer", orgId: "o", agentId: "a", sessionId: "s",
        consumerKind: "STEERING_EVENT", sourceApplicationId: "app", sourceInstallationId: "ins",
        sourceConversationId: "cnv", sourceEventId: "evt-steer",
      });
      driver.run(`INSERT INTO platform_interaction_events VALUES (
        'o','a','s','app','ins','cnv','evt-steer','STEERING',?,?,?,1,
        'actor-steer','asn-steer','trace-steer','ACCEPTED',${NOW}
      )`, [bytes('{"steer":true}'), new Uint8Array(32), "22222222-2222-4222-8222-222222222222"]);
      driver.commit();

      assert.deepEqual(ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS
        .filter((entry) => entry.name.startsWith("b2_reverse_"))
        .map((entry) => entry.name), [
        "b2_reverse_resume_mutation",
        "b2_reverse_steering_event",
        "b2_reverse_tree_mutation",
        "b2_reverse_turn_mutation",
      ]);
      assert.throws(() => driver.run(
        "UPDATE platform_actor_assertion_consumptions SET consumed_at_ms=consumed_at_ms"),
      /immutable/);
      assert.throws(() => driver.run("DELETE FROM platform_actor_assertion_consumptions"), /retained/);
      assert.throws(() => role.consumeAssertionV12({
        assertionId: "asn-steer", orgId: "foreign", agentId: "a", sessionId: "s",
        consumerKind: "STEERING_EVENT", sourceApplicationId: "app", sourceInstallationId: "ins",
        sourceConversationId: "cnv", sourceEventId: "evt-other",
      }), /outside/);
      role.close();
      assert.throws(() => role.classifyAssertionConsumptionV12(), /closed/);
    } finally {
      if (driver.transaction) driver.rollback();
      driver.close();
    }
  });
}
```

### 9/24 `src/platform/session-transcript-action-v12.test.ts`

SHA-256 `3e0e519e77623b380c1fc4c33157e874650f59d96d27b8e5ff96bbe643dc46b6`; 180 LF / 8,132 bytes.

```typescript
import assert from "node:assert/strict";
import test from "node:test";

import {
  canonicalEntryPlanV12,
  parseCanonicalEntryPlanV12,
  type EntryPlanItemInputV12,
  type EntryPlanReferenceV12,
} from "./session-transcript-action-v12-codec.ts";

const TIMESTAMP = "2026-08-20T01:02:03.004Z";
const BODIES = {
  user: '{"content":"hi","timestamp":0}',
  assistant: '{"api":"openai-responses","content":[{"arguments":{"q":"x"},"id":"call_1","name":"lookup","type":"toolCall"}],"model":"gpt-test","provider":"openai","stopReason":"toolUse","timestamp":1,"usage":{"cacheRead":0,"cacheWrite":0,"cost":{"cacheRead":0,"cacheWrite":0,"input":0,"output":0,"total":0},"input":1,"output":2,"totalTokens":3}}',
  tool: '{"content":[{"text":"ok","type":"text"}],"isError":false,"timestamp":2,"toolCallId":"call_1","toolName":"lookup"}',
  leaf: '{}',
  summary: '{"summary":"back"}',
  custom: '{"content":"ui","display":false}',
} as const;
const bytes = (value: string): Uint8Array => Buffer.from(value, "utf8");
const external = (entryId: string): EntryPlanReferenceV12 =>
  Object.freeze({ kind: "EXTERNAL", entryId });
const local = (ordinal: number): EntryPlanReferenceV12 =>
  Object.freeze({ kind: "PLAN_LOCAL", ordinal });

function item(
  ordinal: number,
  entryType: string,
  messageRole: string | null,
  body: string,
  changes: Partial<EntryPlanItemInputV12> = {},
): EntryPlanItemInputV12 {
  return Object.freeze({
    ordinal,
    parent: null,
    entryType,
    entryTimestamp: TIMESTAMP,
    messageRole,
    customType: null,
    leafTarget: null,
    labelTarget: null,
    compactionFirstKept: null,
    canonicalBodyBytes: bytes(body),
    ...changes,
  });
}

test("B3 v1 plan framing reproduces all seven independent goldens", () => {
  const vectors: readonly [string, readonly EntryPlanItemInputV12[], number, string][] = [
    ["G1", [item(1, "message", "user", BODIES.user)], 190,
      "af1af53d31f718068f6a88e34c147a093a4c7febdb7afeaa187f94f338402355"],
    ["G2", [item(1, "message", "user", BODIES.user, { parent: external("ext_head_A") })], 209,
      "2bd9b357869129753dd9d8e2cb9adda8890cda8a181f92d1142eca35de3efbd8"],
    ["G3", [item(1, "message", "assistant", BODIES.assistant, { parent: external("ext_head_A") })], 515,
      "69c369c5870abec1032033346081cbb38578d0dfbb337eef8d07a2ca382481ff"],
    ["G4", [item(1, "message", "toolResult", BODIES.tool, { parent: external("ext_head_A") })], 298,
      "691dba781586e9fb54e3a353d4988cb63a8c5cd19a5b85e9ae56ac0cafd58123"],
    ["G5", [item(1, "leaf", null, BODIES.leaf, { parent: external("ext_head_A") })], 166,
      "06f81cb83bd0f9ea8ab8213524ff49f256143261797b948e2ee8d0084ec08db5"],
    ["G6", [
      item(1, "leaf", null, BODIES.leaf, {
        parent: external("ext_head_A"),
        leafTarget: external("ext_target_A"),
      }),
      item(2, "branch_summary", null, BODIES.summary, { parent: external("ext_target_A") }),
    ], 323, "116fdb455e2b95897af172e8dbf938b8a2a088b15fabffeb925a437676a67dc5"],
    ["G7", [
      item(1, "message", "user", BODIES.user, { parent: external("ext_head_A") }),
      item(2, "custom_message", null, BODIES.custom, {
        parent: local(1),
        customType: "panel",
      }),
    ], 368, "f40ca8df61316ae3ab1f01b3663b07e503eceef93741d5d75984e601b9ebf773"],
  ];
  for (const [name, value, length, digest] of vectors) {
    const plan = canonicalEntryPlanV12(value);
    assert.equal(plan.copyPreimage().byteLength, length, name);
    assert.equal(plan.digestHex, digest, name);
    assert.equal(parseCanonicalEntryPlanV12(plan.copyPreimage()).digestHex, digest, name);
  }
});

test("B3 codec rejects noncanonical, unknown, typed-null and structure-limit inputs", () => {
  const mutable = bytes(BODIES.user);
  const plan = canonicalEntryPlanV12([
    item(1, "message", "user", BODIES.user, { canonicalBodyBytes: mutable }),
  ]);
  mutable.fill(0);
  assert.equal(plan.digestHex,
    "af1af53d31f718068f6a88e34c147a093a4c7febdb7afeaa187f94f338402355");

  assert.throws(() => canonicalEntryPlanV12(new Array(1)), /dense/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", '{"timestamp":0,"content":"hi"}'),
  ]), /canonical JSON/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "unknown", BODIES.user),
  ]), /messageRole/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "custom", null, "{}", { customType: null }),
  ]), /customType/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "leaf", null, '{"unknown":true}'),
  ]), /unknown or missing/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", '{"content":"\\ud800","timestamp":0}'),
  ]), /surrogate/);

  const accessor = Object.defineProperty({}, "ordinal", {
    enumerable: true,
    get: () => 1,
  });
  for (const key of [
    "parent", "entryType", "entryTimestamp", "messageRole", "customType",
    "leafTarget", "labelTarget", "compactionFirstKept", "canonicalBodyBytes",
  ]) Object.defineProperty(accessor, key, { enumerable: true, value: null });
  assert.throws(() => canonicalEntryPlanV12([accessor]), /data property/);
});

test("B3 codec rejects executable input surfaces before invoking caller code", () => {
  const valid = item(1, "message", "user", BODIES.user);
  let calls = 0;
  const proxy = new Proxy(valid, {
    getPrototypeOf() { calls += 1; return Object.prototype; },
    ownKeys(target) { calls += 1; return Reflect.ownKeys(target); },
  });
  assert.throws(() => canonicalEntryPlanV12([proxy]), /proxy/i);
  assert.equal(calls, 0);
  const array = [valid];
  Object.defineProperty(array, "0", { enumerable: true, get() { calls += 1; return valid; } });
  assert.throws(() => canonicalEntryPlanV12(array), /data property/);
  assert.equal(calls, 0);
  const proxiedArray = new Proxy([valid], { get() { calls += 1; throw new Error("trap"); } });
  assert.throws(() => canonicalEntryPlanV12(proxiedArray), /proxy/i);
  assert.equal(calls, 0);
  const referenceProxy = new Proxy({ kind: "EXTERNAL", entryId: "entry" }, {
    getOwnPropertyDescriptor() { calls += 1; throw new Error("reference trap"); },
  });
  assert.throws(() => canonicalEntryPlanV12([
    { ...valid, parent: referenceProxy },
  ]), /proxy/i);
  assert.equal(calls, 0);
  const body = bytes(BODIES.user);
  Object.defineProperty(body, Symbol.iterator, { get() { calls += 1; throw new Error("iterator"); } });
  Object.defineProperty(body, "buffer", { get() { calls += 1; throw new Error("buffer"); } });
  assert.equal(canonicalEntryPlanV12([{ ...valid, canonicalBodyBytes: body }]).digestHex,
    "af1af53d31f718068f6a88e34c147a093a4c7febdb7afeaa187f94f338402355");
  assert.equal(calls, 0);
});

test("B3 codec rejects invalid scalar references, custom discriminators and unstable byte backing", () => {
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", BODIES.user, { parent: external("bad\ud800") }),
  ]), /surrogate/);
  for (const customType of ["面板", "panel\n", "panel\u007f"]) {
    assert.throws(() => canonicalEntryPlanV12([
      item(1, "custom", null, "{}", { customType }),
    ]), /ASCII/);
  }
  for (const backing of [new SharedArrayBuffer(2), Reflect.construct(ArrayBuffer, [2, { maxByteLength: 4 }])]) {
    const body = new Uint8Array(backing);
    body.set(bytes("{}"));
    assert.throws(() => canonicalEntryPlanV12([
      item(1, "leaf", null, "{}", { canonicalBodyBytes: body }),
    ]), /fixed|shared|resizable/);
    assert.throws(() => parseCanonicalEntryPlanV12(body), /fixed|shared|resizable/);
  }
});

test("B3 canonical body bound accepts the exact maximum and rejects maximum plus one", () => {
  const maximum = 16_760_832;
  const prefix = '{"content":"';
  const suffix = '","timestamp":0}';
  const body = prefix + "x".repeat(maximum - prefix.length - suffix.length) + suffix;
  const plan = canonicalEntryPlanV12([item(1, "message", "user", body)]);
  assert.equal(plan.copyItems()[0]!.canonicalBodyBytes.byteLength, maximum);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", prefix + "x" + body.slice(prefix.length)),
  ]), /bound/);
});
```

### 10/24 `src/platform/session-transcript-action-v12-cross-driver.test.ts`

SHA-256 `7222a018656ad2965d6dda73c3239b6f2d55821e0281d943fbdfe5555e4b20ca`; 1059 LF / 63,069 bytes.

```typescript
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "./assertion-consumption-v12.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "./session-interaction-event-v12-schema.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "./session-mutation-v12-schema.ts";
import {
  canonicalEntryPlanV12,
  type EntryPlanItemInputV12,
  type EntryPlanReferenceV12,
} from "./session-transcript-action-v12-codec.ts";
import {
  createB3ActionTranscriptRoleV12,
  type B3ActionIdentityV12,
  type B3ActionTranscriptFixedStatementsV12,
  type B3NavigationBaseV12,
  type B3RawEntryRowV12,
  type B3RawSqlValueV12,
  type B3RetainedActionGraphV12,
} from "./session-transcript-action-v12-operations.ts";
import {
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS,
  SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES,
} from "./session-transcript-action-v12-schema.ts";
import {
  createB3EffectOutboxRoleV12,
  type B3EffectOutboxFixedStatementsV12,
} from "./session-effect-outbox-v12-operations.ts";
import {
  createSessionRuntimeProducerBridgeV12,
  type SessionRuntimeProducerFixedStatementsV12,
} from "./session-runtime-producer-v12-bridge.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "./session-tree-navigation-v12-schema.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): number;
  get<Row extends object>(sql: string, bindings?: PublicationBindings): Row | undefined;
  all<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  allBigInt(sql: string, bindings?: PublicationBindings): readonly Record<string, unknown>[];
  begin(): void;
  commit(): void;
  rollback(): void;
  close(): void;
}

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run(sql, values = []) {
      return Number(db.prepare(sql).run(...values).changes);
    },
    get: (sql, values = []) => db.prepare(sql).get(...values) as never,
    all: (sql, values = []) => db.prepare(sql).all(...values) as never,
    allBigInt(sql, values = []) {
      const statement = db.prepare(sql);
      statement.setReadBigInts(true);
      return statement.all(...values);
    },
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    rollback: () => db.exec("ROLLBACK"),
    close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON");
  db.pragma("recursive_triggers=ON");
  db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run(sql, values = []) {
      return db.prepare(sql).run(...values).changes;
    },
    get: (sql, values = []) => db.prepare(sql).get(...values) as never,
    all: (sql, values = []) => db.prepare(sql).all(...values) as never,
    allBigInt: (sql, values = []) => db.prepare(sql).safeIntegers(true).all(...values) as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    rollback: () => db.exec("ROLLBACK"),
    close: () => db.close(),
  };
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const DIGEST = "0".repeat(64);
const MODEL = "1".repeat(64);
const TIMESTAMP = "2026-08-20T01:02:03.004Z";
const USER_BODY = '{"content":"hi","timestamp":0}';
const ASSISTANT_BODY = '{"api":"openai-responses","content":[],"model":"gpt-test","provider":"openai","stopReason":"stop","timestamp":1,"usage":{}}';
const bytes = (value: string): Uint8Array => Buffer.from(value, "utf8");

const ANCESTORS = `
CREATE TABLE platform_sessions(
  org_id TEXT COLLATE BINARY NOT NULL, agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL, PRIMARY KEY(org_id,agent_id,session_id)
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_actor_assertions(
  assertion_id TEXT COLLATE BINARY PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL, agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL, action TEXT COLLATE BINARY NOT NULL,
  actor_id TEXT COLLATE BINARY NOT NULL, trace_id TEXT COLLATE BINARY NOT NULL
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_agent_config_versions(
  org_id TEXT COLLATE BINARY NOT NULL, agent_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL, configuration_digest TEXT COLLATE BINARY NOT NULL,
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL,
  UNIQUE(org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest)
) STRICT;
CREATE TABLE platform_authority_state_model_profile(
  model_profile_digest TEXT COLLATE BINARY PRIMARY KEY
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_service_principals(
  service_principal_id TEXT COLLATE BINARY PRIMARY KEY
) STRICT, WITHOUT ROWID;
CREATE TABLE platform_session_transcript_versions(
  org_id TEXT COLLATE BINARY NOT NULL, agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL, transcript_version INTEGER NOT NULL,
  committed_transcript_head TEXT COLLATE BINARY,
  PRIMARY KEY(org_id,agent_id,session_id,transcript_version),
  UNIQUE(org_id,agent_id,session_id,transcript_version,committed_transcript_head)
) STRICT, WITHOUT ROWID;
`;

function publicationFacade(driver: Driver): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.transaction, true);
      driver.run(sql, bindings);
    },
    queryOne: (sql, bindings = []) => driver.get(sql, bindings),
    queryAll: (sql, bindings = []) => driver.all(sql, bindings),
    withSavepoint<Result>(): Result {
      return assert.fail("Stage-4 schema fragments cannot request savepoints");
    },
  };
}

function install(driver: Driver): void {
  driver.exec(ANCESTORS);
  driver.begin();
  const sql = publicationFacade(driver);
  SESSION_MUTATION_V12_SCHEMA_FRAGMENT.install(sql);
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT.install(sql);
  SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT.install(sql);
  ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT.install(sql);
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT.install(sql);
  driver.commit();
  driver.run("INSERT INTO platform_sessions VALUES ('o','a','s')");
  driver.run("INSERT INTO platform_agent_config_versions VALUES ('o','a',1,?,?)", [DIGEST, DIGEST]);
  driver.run("INSERT INTO platform_authority_state_model_profile VALUES (?)", [MODEL]);
  driver.run("INSERT INTO platform_service_principals VALUES ('service')");
  driver.run("INSERT INTO platform_session_transcript_versions VALUES ('o','a','s',0,NULL)");
}

function insertAssertion(
  driver: Driver,
  id: string,
  action: "SESSION_MESSAGE" | "SESSION_TREE_NAVIGATION",
  actor: string,
  trace: string,
): void {
  driver.run("INSERT INTO platform_actor_assertions VALUES (?,?,?,?,?,?,?)",
    [id, "o", "a", "s", action, actor, trace]);
}

function insertTurnAndIngress(driver: Driver): void {
  insertAssertion(driver, "asn-ingress", "SESSION_MESSAGE", "actor", "trace");
  driver.begin();
  driver.run(`INSERT INTO mutations(
    turn_id, org_id, agent_id, session_id, kind, purpose, lease_verifier,
    admission_deployment_epoch, service_principal_id, actor_assertion_id, trace_id,
    config_version, configuration_digest, resolved_bundle_digest, model_profile_digest,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    expected_lifecycle_state, expected_row_version, expected_previous_reconciliation_id,
    scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal,
    ingress_source_application_id, ingress_source_installation_id,
    ingress_source_conversation_id, ingress_source_event_id, ingress_digest,
    status, phase, lease_deadline_at_ms, transcript_base_head, transcript_base_version,
    workspace_base_manifest_id, workspace_base_version, next_sequence,
    committed_context_digest, started_at_ms, ended_at_ms
  ) VALUES (
    '11111111-1111-4111-8111-111111111111','o','a','s','TURN','INTERACTION_TURN',?,1,
    NULL,'asn-ingress','trace',1,?,?,?,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,
    'app','ins','cnv','evt',?,'RUNNING',NULL,${NOW}+60000,NULL,0,NULL,0,1,NULL,${NOW},NULL
  )`, [new Uint8Array(32), DIGEST, DIGEST, MODEL, new Uint8Array(32)]);
  driver.run(`INSERT INTO platform_actor_assertion_consumptions VALUES (
    'asn-ingress','o','a','s','MUTATION','11111111-1111-4111-8111-111111111111',
    NULL,NULL,NULL,NULL,${NOW})`);
  driver.run(`INSERT INTO platform_interaction_events VALUES (
    'o','a','s','app','ins','cnv','evt','INGRESS',?,?,
    '11111111-1111-4111-8111-111111111111',NULL,'actor','asn-ingress','trace','ACCEPTED',${NOW}
  )`, [bytes(USER_BODY), new Uint8Array(32)]);
  driver.commit();
}

function references(item: EntryPlanItemInputV12): readonly EntryPlanReferenceV12[] {
  return [item.parent, item.leafTarget, item.labelTarget, item.compactionFirstKept];
}

function actionStatements(
  driver: Driver,
  currentNavigationBase: () => B3NavigationBaseV12,
  inspectRows: (rows: readonly B3RawEntryRowV12[]) => readonly B3RawEntryRowV12[] = (rows) => rows,
  inspectGraph: (graph: B3RetainedActionGraphV12) => B3RetainedActionGraphV12 = (graph) => graph,
): B3ActionTranscriptFixedStatementsV12 {
  const readRows = <Key extends string>(
    table: string, columns: readonly Key[], predicate: string, bindings: PublicationBindings,
  ): readonly Readonly<Record<Key, B3RawSqlValueV12>>[] => {
    assert.equal(driver.transaction, true);
    const projection = columns.map((column) => `typeof(row.${column}) AS ${column}_class,
      CASE WHEN typeof(row.${column})='text' THEN CAST(row.${column} AS BLOB)
        ELSE row.${column} END AS ${column}_value`).join(",");
    return Object.freeze(driver.allBigInt(`SELECT ${projection} FROM main.${table} AS row
      WHERE row.org_id='o' COLLATE BINARY AND row.agent_id='a' COLLATE BINARY
        AND row.session_id='s' COLLATE BINARY AND (${predicate})
      ORDER BY ${columns.map((column) => `row.${column}`).join(",")}`, bindings).map((native) => {
      const raw: Record<string, B3RawSqlValueV12> = Object.create(null);
      for (const column of columns) raw[column] = Object.freeze(Object.assign(Object.create(null), {
        storageClass: native[`${column}_class`], value: native[`${column}_value`],
      })) as B3RawSqlValueV12;
      return Object.freeze(raw) as Readonly<Record<Key, B3RawSqlValueV12>>;
    }));
  };
  return {
    readContributorActions(ownerMutationId, roundSeq, beforeMutationSequence) {
      return readRows("platform_transcript_actions", [
        "org_id", "agent_id", "session_id", "action_id", "action_kind", "author_kind", "origin_actor_id",
        "origin_actor_assertion_id", "origin_trace_id", "producer_service_identity", "contributing_actor_ids_bytes",
        "round_seq", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id",
        "navigation_request_id", "action_input_digest", "created_at_ms",
      ], `row.author_kind='ACTOR' AND row.round_seq<=? AND (
        EXISTS (SELECT 1 FROM main.platform_transcript_action_attempts AS attempt
          WHERE attempt.org_id=row.org_id COLLATE BINARY AND attempt.agent_id=row.agent_id COLLATE BINARY
            AND attempt.session_id=row.session_id COLLATE BINARY AND attempt.action_id=row.action_id COLLATE BINARY
            AND attempt.owner_mutation_id=? COLLATE BINARY AND attempt.first_mutation_sequence<?)
        OR EXISTS (SELECT 1 FROM main.platform_transcript_entries AS entry
          WHERE entry.org_id=row.org_id COLLATE BINARY AND entry.agent_id=row.agent_id COLLATE BINARY
            AND entry.session_id=row.session_id COLLATE BINARY AND entry.action_id=row.action_id COLLATE BINARY
            AND entry.owner_mutation_id=? COLLATE BINARY AND entry.mutation_sequence<?))`,
      [roundSeq, ownerMutationId, beforeMutationSequence, ownerMutationId, beforeMutationSequence]);
    },
    readRetainedActionGraph(action) {
      return inspectGraph(Object.freeze(Object.assign(Object.create(null), {
        actions: readRows("platform_transcript_actions", [
          "org_id", "agent_id", "session_id", "action_id", "action_kind", "author_kind", "origin_actor_id",
          "origin_actor_assertion_id", "origin_trace_id", "producer_service_identity", "contributing_actor_ids_bytes",
          "round_seq", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id",
          "navigation_request_id", "action_input_digest", "created_at_ms",
        ], `row.action_id=? COLLATE BINARY OR (row.source_application_id=? COLLATE BINARY
          AND row.source_installation_id=? COLLATE BINARY AND row.source_conversation_id=? COLLATE BINARY
          AND row.source_event_id=? COLLATE BINARY) OR row.navigation_request_id=? COLLATE BINARY`,
        [action.actionId, action.sourceApplicationId, action.sourceInstallationId, action.sourceConversationId,
          action.sourceEventId, action.navigationRequestId]),
        firstPlans: readRows("platform_transcript_action_first_plans", [
          "org_id", "agent_id", "session_id", "action_id", "first_owner_mutation_id", "expected_entry_count",
          "entry_plan_digest", "sealed_at_ms",
        ], "row.action_id=? COLLATE BINARY", [action.actionId]),
        attempts: readRows("platform_transcript_action_attempts", [
          "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "expected_entry_count",
          "entry_plan_digest", "first_mutation_sequence", "next_mutation_sequence", "sealed_at_ms",
        ], "row.action_id=? COLLATE BINARY", [action.actionId]),
        interactionEvents: readRows("platform_interaction_events", [
          "org_id", "agent_id", "session_id", "source_application_id", "source_installation_id", "source_conversation_id",
          "source_event_id", "event_kind", "canonical_request_bytes", "canonical_request_digest", "accepted_owner_mutation_id",
          "queue_ordinal", "origin_actor_id", "origin_actor_assertion_id", "origin_trace_id", "delivery_state", "accepted_at_ms",
        ], `row.source_application_id=? COLLATE BINARY AND row.source_installation_id=? COLLATE BINARY
          AND row.source_conversation_id=? COLLATE BINARY AND row.source_event_id=? COLLATE BINARY`,
        [action.sourceApplicationId, action.sourceInstallationId, action.sourceConversationId, action.sourceEventId]),
        navigationRequests: readRows("platform_tree_navigation_requests", [
          "org_id", "agent_id", "session_id", "navigation_request_id", "canonical_request_bytes", "canonical_request_digest",
          "requested_target_entry_id", "canonical_options_bytes", "caller_summary_text", "origin_actor_id",
          "origin_actor_assertion_id", "origin_trace_id", "base_transcript_version", "base_physical_head_entry_id",
          "base_semantic_leaf_entry_id", "first_binding_ordinal", "accepted_at_ms",
        ], "row.navigation_request_id=? COLLATE BINARY", [action.navigationRequestId]),
        runtimeProducers: readRows("platform_transcript_runtime_producers", [
          "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "producer_evidence_id",
          "producer_service_identity", "canonical_message_bytes", "canonical_message_digest", "consumption_nonce", "consumed_at_ms",
        ], "row.action_id=? COLLATE BINARY", [action.actionId]),
      })) as B3RetainedActionGraphV12);
    },
    readNextMutationSequence(ownerMutationId) {
      assert.equal(driver.transaction, true);
      const row = driver.get<{ next_sequence: number }>(`SELECT next_sequence FROM mutations
        WHERE org_id='o' AND agent_id='a' AND session_id='s' AND turn_id=?
          AND status='RUNNING' AND lease_deadline_at_ms>${NOW}`, [ownerMutationId]);
      return row?.next_sequence ?? null;
    },
    readNavigationBases(navigationRequestId) {
      assert.equal(driver.transaction, true);
      const row = driver.get<{
        base_transcript_version: number;
        base_physical_head_entry_id: string | null;
        base_semantic_leaf_entry_id: string | null;
      }>(`SELECT base_transcript_version, base_physical_head_entry_id,
          base_semantic_leaf_entry_id FROM platform_tree_navigation_requests
        WHERE org_id='o' AND agent_id='a' AND session_id='s' AND navigation_request_id=?`,
      [navigationRequestId]);
      assert.ok(row);
      return Object.freeze({
        request: Object.freeze({
          transcriptVersion: row.base_transcript_version,
          physicalHeadEntryId: row.base_physical_head_entry_id,
          semanticLeafEntryId: row.base_semantic_leaf_entry_id,
        }),
        current: Object.freeze({ ...currentNavigationBase() }),
      });
    },
    validateExternalReferences(_action, _ownerMutationId, items) {
      assert.equal(driver.transaction, true);
      return items.every((item) => references(item).every((reference) => {
        if (reference === null || reference.kind === "PLAN_LOCAL") return true;
        const row = driver.get<{ count: number }>(`SELECT count(*) AS count
          FROM platform_transcript_entries
          WHERE org_id='o' AND agent_id='a' AND session_id='s' AND entry_id=?`,
        [reference.entryId]);
        const base = currentNavigationBase();
        return row?.count === 1 || reference.entryId === base.physicalHeadEntryId ||
          reference.entryId === base.semanticLeafEntryId;
      }));
    },
    insertActionAndConsumeSource(action) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_actions(
        org_id,agent_id,session_id,action_id,action_kind,author_kind,
        origin_actor_id,origin_actor_assertion_id,origin_trace_id,
        producer_service_identity,contributing_actor_ids_bytes,round_seq,
        source_application_id,source_installation_id,source_conversation_id,
        source_event_id,navigation_request_id,action_input_digest,created_at_ms
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,${NOW})`, [
        action.orgId, action.agentId, action.sessionId, action.actionId,
        action.actionKind, action.authorKind, action.originActorId,
        action.originActorAssertionId, action.originTraceId,
        action.producerServiceIdentity, action.contributingActorIdsBytes, action.roundSeq,
        action.sourceApplicationId, action.sourceInstallationId, action.sourceConversationId,
        action.sourceEventId, action.navigationRequestId, action.actionInputDigest,
      ]);
      if (action.sourceEventId !== null) {
        assert.equal(driver.run(`UPDATE platform_interaction_events SET delivery_state='CONSUMED'
          WHERE org_id=? AND agent_id=? AND session_id=?
            AND source_application_id=? AND source_installation_id=?
            AND source_conversation_id=? AND source_event_id=? AND delivery_state='ACCEPTED'`, [
          action.orgId, action.agentId, action.sessionId, action.sourceApplicationId,
          action.sourceInstallationId, action.sourceConversationId, action.sourceEventId,
        ]), 1);
      }
    },
    insertEntry(row) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_entries(
        org_id,agent_id,session_id,entry_id,owner_mutation_id,action_id,
        action_entry_ordinal,mutation_sequence,publication_version,visibility,
        created_at_ms,committed_at_ms,parent_entry_id,entry_type,entry_timestamp,
        message_role,custom_type,leaf_target_entry_id,label_target_entry_id,
        compaction_first_kept_entry_id,canonical_body_bytes,entry_content_digest
      ) VALUES (?,?,?,?,?,?,?,?,NULL,'PENDING',${NOW},NULL,?,?,?,?,?,?,?,?,?,?)`, [
        row.action.orgId, row.action.agentId, row.action.sessionId, row.entryId,
        row.ownerMutationId, row.action.actionId, row.actionEntryOrdinal,
        row.mutationSequence, row.parentEntryId, row.entryType, row.entryTimestamp,
        row.messageRole, row.customType, row.leafTargetEntryId, row.labelTargetEntryId,
        row.compactionFirstKeptEntryId, row.canonicalBodyBytes, row.entryContentDigest,
      ]);
    },
    readAttemptEntryRows(actionId, ownerMutationId) {
      assert.equal(driver.transaction, true);
      const columns = [
        "storage_row_id", "org_id", "agent_id", "session_id", "entry_id", "owner_mutation_id", "action_id",
        "action_entry_ordinal", "mutation_sequence", "publication_version", "visibility", "created_at_ms",
        "committed_at_ms", "parent_entry_id", "entry_type", "entry_timestamp", "message_role", "custom_type",
        "leaf_target_entry_id", "label_target_entry_id", "compaction_first_kept_entry_id",
        "canonical_body_bytes", "entry_content_digest",
      ] as const;
      const projection = columns.map((column) => `typeof(entry.${column}) AS ${column}_class,
        CASE WHEN typeof(entry.${column})='text' THEN CAST(entry.${column} AS BLOB)
          ELSE entry.${column} END AS ${column}_value`).join(",");
      const rows = driver.allBigInt(`SELECT ${projection} FROM main.platform_transcript_entries AS entry
        WHERE entry.org_id='o' COLLATE BINARY AND entry.agent_id='a' COLLATE BINARY
          AND entry.session_id='s' COLLATE BINARY AND entry.action_id=? COLLATE BINARY
          AND entry.owner_mutation_id=? COLLATE BINARY ORDER BY entry.action_entry_ordinal`,
      [actionId, ownerMutationId]).map((row) => {
        const raw: Record<string, B3RawSqlValueV12> = Object.create(null);
        for (const column of columns) raw[column] = Object.freeze(Object.assign(Object.create(null), {
          storageClass: row[`${column}_class`], value: row[`${column}_value`],
        })) as B3RawSqlValueV12;
        return Object.freeze(raw) as B3RawEntryRowV12;
      });
      return inspectRows(Object.freeze(rows));
    },
    insertAttemptSeal(row) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_action_attempts VALUES (
        ?,?,?,?,?,?,?,?,?,${NOW})`, [
        row.action.orgId, row.action.agentId, row.action.sessionId, row.action.actionId,
        row.ownerMutationId, row.expectedEntryCount, row.entryPlanDigest,
        row.firstMutationSequence, row.nextMutationSequence,
      ]);
    },
    advanceMutationSequence(ownerMutationId, firstMutationSequence, nextMutationSequence) {
      assert.equal(driver.run(`UPDATE mutations SET next_sequence=?
        WHERE org_id='o' AND agent_id='a' AND session_id='s'
          AND turn_id=? AND next_sequence=?`,
      [nextMutationSequence, ownerMutationId, firstMutationSequence]), 1);
    },
    insertFirstPlan(row) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_action_first_plans VALUES (
        ?,?,?,?,?,?,?,${NOW})`, [
        row.action.orgId, row.action.agentId, row.action.sessionId, row.action.actionId,
        row.firstOwnerMutationId, row.expectedEntryCount, row.entryPlanDigest,
      ]);
    },
    readExactClassification() {
      assert.equal(driver.transaction, true);
      const row = driver.get<{
        action_count: number; attempt_count: number; first_plan_count: number;
        entry_count: number; effect_count: number; audit_count: number;
      }>(`WITH exact_scope(org_id,agent_id,session_id) AS (VALUES ('o','a','s'))
        SELECT
          (SELECT count(*) FROM platform_transcript_actions, exact_scope
            WHERE platform_transcript_actions.org_id=exact_scope.org_id
              AND platform_transcript_actions.agent_id=exact_scope.agent_id
              AND platform_transcript_actions.session_id=exact_scope.session_id) action_count,
          (SELECT count(*) FROM platform_transcript_action_attempts, exact_scope
            WHERE platform_transcript_action_attempts.org_id=exact_scope.org_id
              AND platform_transcript_action_attempts.agent_id=exact_scope.agent_id
              AND platform_transcript_action_attempts.session_id=exact_scope.session_id) attempt_count,
          (SELECT count(*) FROM platform_transcript_action_first_plans, exact_scope
            WHERE platform_transcript_action_first_plans.org_id=exact_scope.org_id
              AND platform_transcript_action_first_plans.agent_id=exact_scope.agent_id
              AND platform_transcript_action_first_plans.session_id=exact_scope.session_id) first_plan_count,
          (SELECT count(*) FROM platform_transcript_entries, exact_scope
            WHERE platform_transcript_entries.org_id=exact_scope.org_id
              AND platform_transcript_entries.agent_id=exact_scope.agent_id
              AND platform_transcript_entries.session_id=exact_scope.session_id) entry_count,
          (SELECT count(*) FROM platform_effect_intents, exact_scope
            WHERE platform_effect_intents.org_id=exact_scope.org_id
              AND platform_effect_intents.agent_id=exact_scope.agent_id
              AND platform_effect_intents.session_id=exact_scope.session_id) effect_count,
          (SELECT count(*) FROM platform_effect_audit_events, exact_scope
            WHERE platform_effect_audit_events.org_id=exact_scope.org_id
              AND platform_effect_audit_events.agent_id=exact_scope.agent_id
              AND platform_effect_audit_events.session_id=exact_scope.session_id) audit_count`);
      assert.ok(row);
      return Object.freeze({
        actionCount: row.action_count, attemptCount: row.attempt_count,
        firstPlanCount: row.first_plan_count, entryCount: row.entry_count,
        effectCount: row.effect_count, auditCount: row.audit_count,
      });
    },
  };
}

function effectStatements(driver: Driver): B3EffectOutboxFixedStatementsV12 {
  return {
    insertEffectIntent(row) {
      driver.run(`INSERT INTO platform_effect_intents VALUES (
        ?,?,?,?,?,?,?,?,?,?,?, 'PENDING',${NOW},${NOW})`, [
        row.orgId, row.agentId, row.sessionId, row.ownerMutationId, row.effectId,
        row.effectSequence, row.operationKind, row.canonicalRequestBytes,
        row.requestDigest, row.providerIdempotencyKey, row.dispatchClass,
      ]);
    },
    transitionEffectIntent(row) {
      return driver.get<{ state: string }>(`UPDATE platform_effect_intents
        SET state=?,updated_at_ms=${NOW}
        WHERE org_id=? AND agent_id=? AND session_id=? AND effect_id=? AND state=?
        RETURNING state`, [row.next, row.orgId, row.agentId, row.sessionId, row.effectId, row.expected])?.state === row.next;
    },
    appendEffectAudit(row) {
      const result = driver.get<{ audit_sequence: number }>(`INSERT INTO platform_effect_audit_events(
        org_id,agent_id,session_id,effect_id,audit_sequence,audit_event_id,
        service_principal_id,audit_kind,canonical_payload_bytes,payload_digest,observed_at_ms
      ) SELECT ?,?,?,?,COALESCE(max(audit_sequence)+1,1),?,?,?,?,?,${NOW}
        FROM platform_effect_audit_events
        WHERE org_id=? AND agent_id=? AND session_id=? AND effect_id=?
        RETURNING audit_sequence`, [
        row.orgId, row.agentId, row.sessionId, row.effectId, row.auditEventId,
        row.servicePrincipalId, row.auditKind, row.canonicalPayloadBytes, row.payloadDigest,
        row.orgId, row.agentId, row.sessionId, row.effectId,
      ]);
      return result?.audit_sequence ?? -1;
    },
  };
}

function producerStatements(driver: Driver): SessionRuntimeProducerFixedStatementsV12 {
  return {
    insertRuntimeProducer(row) {
      driver.run(`INSERT INTO platform_transcript_runtime_producers VALUES (
        ?,?,?,?,?,?,?,?,?,?,${NOW})`, [
        row.orgId, row.agentId, row.sessionId, row.actionId, row.ownerMutationId,
        row.producerEvidenceId, row.producerServiceIdentity, row.canonicalMessageBytes,
        row.canonicalMessageDigest, row.consumptionNonce,
      ]);
    },
  };
}

function item(
  entryType: string,
  messageRole: string | null,
  body: string,
  changes: Partial<EntryPlanItemInputV12> = {},
): EntryPlanItemInputV12 {
  return Object.freeze({
    ordinal: 1, parent: null, entryType, entryTimestamp: TIMESTAMP,
    messageRole, customType: null, leafTarget: null, labelTarget: null,
    compactionFirstKept: null, canonicalBodyBytes: bytes(body), ...changes,
  });
}

for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`B3 diagnostic fixed ports, H1, producer and effect graph on ${label}`, async (context) => {
    const driver = factory();
    try {
      install(driver);
      insertTurnAndIngress(driver);
      for (const attack of [
        "UPDATE mutations SET route_id='partial-route',sandbox_instance_id='sandbox',route_deployment_epoch=1",
        "UPDATE mutations SET lease_deadline_at_ms=lease_deadline_at_ms-1",
      ]) {
        driver.exec("SAVEPOINT malformed_mutation");
        try { assert.throws(() => driver.run(attack), /mutation|CHECK constraint/); }
        finally { driver.exec("ROLLBACK TO malformed_mutation; RELEASE malformed_mutation"); }
      }
      driver.exec("SAVEPOINT committing_state");
      try {
        driver.run("UPDATE mutations SET status='COMMITTING'");
        assert.equal(driver.get<{ ended_at_ms: number | null }>(
          "SELECT ended_at_ms FROM mutations")?.ended_at_ms, null);
      } finally { driver.exec("ROLLBACK TO committing_state; RELEASE committing_state"); }
      let currentBase: B3NavigationBaseV12 = {
        transcriptVersion: 0, physicalHeadEntryId: null, semanticLeafEntryId: null,
      };
      const statements = actionStatements(driver, () => currentBase);
      const role = createB3ActionTranscriptRoleV12(
        statements,
        { orgId: "o", agentId: "a", sessionId: "s" },
      );
      const userAction: B3ActionIdentityV12 = {
        orgId: "o", agentId: "a", sessionId: "s",
        actionId: "tac_aaaaaaaaaaaaaaaaaaaaaa",
        actionKind: "TURN_INGRESS_USER", authorKind: "ACTOR",
        originActorId: "actor", originActorAssertionId: "asn-ingress", originTraceId: "trace",
        producerServiceIdentity: null, contributingActorIdsBytes: bytes('["actor"]'), roundSeq: 1,
        sourceApplicationId: "app", sourceInstallationId: "ins", sourceConversationId: "cnv",
        sourceEventId: "evt", navigationRequestId: null, actionInputDigest: new Uint8Array(32),
      };
      const replaceCell = <Row extends object>(row: Row, column: keyof Row,
        storageClass: B3RawSqlValueV12["storageClass"], value: B3RawSqlValueV12["value"]): Row =>
        Object.freeze(Object.assign(Object.create(null), row, {
          [column]: Object.freeze(Object.assign(Object.create(null), { storageClass, value })),
        })) as Row;
      const rawFaults: readonly ((rows: readonly B3RawEntryRowV12[]) => readonly B3RawEntryRowV12[])[] = [
        () => [],
        (rows) => [...rows, rows[0]!],
        (rows) => [replaceCell(rows[0]!, "org_id", "text", bytes("other-org"))],
        (rows) => [replaceCell(rows[0]!, "entry_id", "text", bytes("other-entry"))],
        (rows) => [replaceCell(rows[0]!, "mutation_sequence", "integer", 2n)],
        (rows) => [replaceCell(rows[0]!, "visibility", "text", bytes("COMMITTED"))],
        (rows) => [replaceCell(rows[0]!, "entry_type", "text", new Uint8Array([0xff]))],
        (rows) => [replaceCell(rows[0]!, "canonical_body_bytes", "blob", bytes('{"content":"changed","timestamp":0}'))],
        (rows) => [replaceCell(rows[0]!, "entry_content_digest", "blob", new Uint8Array(32))],
        (rows) => [replaceCell(rows[0]!, "action_entry_ordinal", "text", bytes("1"))],
      ];
      for (const [index, fault] of rawFaults.entries()) {
        await context.test(`staged RAW1 fault ${index + 1} rejects before sealing or sequence advance`, () => {
        driver.exec("SAVEPOINT raw_row_fault");
        const faultyRole = createB3ActionTranscriptRoleV12(
          actionStatements(driver, () => currentBase, fault), { orgId: "o", agentId: "a", sessionId: "s" });
        try {
          assert.throws(() => faultyRole.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "user", USER_BODY)]), physicalEntryIds: ["entry-user"],
          }), (error: unknown) => typeof error === "object" && error !== null &&
            "code" in error && error.code === "STORED_CORRUPTION");
          assert.equal(driver.get<{ count: number }>(
            "SELECT count(*) AS count FROM platform_transcript_action_attempts")?.count, 0);
          assert.equal(driver.get<{ next_sequence: number }>(
            "SELECT next_sequence FROM mutations")?.next_sequence, 1);
        } finally {
          faultyRole.close();
          driver.exec("ROLLBACK TO raw_row_fault; RELEASE raw_row_fault");
        }
        });
      }
      for (const phase of ["root advance", "post-seal header reread"] as const) {
        await context.test(`staging rejects a failed ${phase} and rolls back the whole unit`, () => {
          const baseStatements = actionStatements(driver, () => currentBase, (rows) => rows, (graph) =>
            phase === "post-seal header reread" && graph.actions.length > 0
              ? Object.freeze(Object.assign(Object.create(null), graph, { firstPlans: Object.freeze([]) })) as B3RetainedActionGraphV12
              : graph);
          const faultyRole = createB3ActionTranscriptRoleV12(
            phase === "root advance" ? { ...baseStatements, advanceMutationSequence() {} } : baseStatements,
            { orgId: "o", agentId: "a", sessionId: "s" });
          driver.begin();
          try {
            assert.throws(() => faultyRole.writeActionAttemptV12({
              action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: canonicalEntryPlanV12([item("message", "user", USER_BODY)]), physicalEntryIds: ["entry-user"],
            }), (error: unknown) => typeof error === "object" && error !== null &&
              "code" in error && error.code === "STORED_CORRUPTION");
          } finally { faultyRole.close(); driver.rollback(); }
          for (const table of ["platform_transcript_actions", "platform_transcript_action_attempts",
            "platform_transcript_action_first_plans", "platform_transcript_entries"]) {
            assert.equal(driver.get<{ count: number }>(`SELECT count(*) AS count FROM ${table}`)!.count, 0);
          }
          assert.equal(driver.get<{ next_sequence: number }>("SELECT next_sequence FROM mutations")!.next_sequence, 1);
          assert.equal(driver.get<{ delivery_state: string }>("SELECT delivery_state FROM platform_interaction_events")!.delivery_state, "ACCEPTED");
        });
      }
      driver.begin();
      const userPlan = canonicalEntryPlanV12([item("message", "user", USER_BODY)]);
      const result = role.writeActionAttemptV12({
        action: userAction,
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        plan: userPlan,
        physicalEntryIds: ["entry-user"],
      });
      assert.equal(result.firstMutationSequence, 1);
      assert.equal(result.nextMutationSequence, 2);
      driver.commit();

      await context.test("same-owner retained first attempt is byte-exact and zero DML", () => {
        driver.begin();
        try {
          const before = driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id");
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          const replay = role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          });
          assert.deepEqual(replay, { ...result, kind: "REPLAYED" });
          assert.deepEqual(driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id"), before);
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          assert.equal(driver.get<{ next_sequence: number }>("SELECT next_sequence FROM mutations")!.next_sequence, 2);
        } finally { driver.rollback(); }
      });

      const graphWith = (graph: B3RetainedActionGraphV12, changed: Partial<B3RetainedActionGraphV12>): B3RetainedActionGraphV12 =>
        Object.freeze(Object.assign(Object.create(null), graph, changed)) as B3RetainedActionGraphV12;
      const retainedFaults: readonly [string, (graph: B3RetainedActionGraphV12) => B3RetainedActionGraphV12][] = [
        ["wrong Action text class", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "org_id", "blob", bytes("o")),
        ]) })],
        ["wrong Action integer class", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "round_seq", "text", bytes("1")),
        ]) })],
        ["unknown Action kind", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "action_kind", "text", bytes("OTHER")),
        ]) })],
        ["noncanonical contributor bytes", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "contributing_actor_ids_bytes", "blob", bytes('[ "actor" ]')),
        ]) })],
        ["wrong ACTOR contributor", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "contributing_actor_ids_bytes", "blob", bytes('["other"]')),
        ]) })],
        ["missing header", (graph) => graphWith(graph, { firstPlans: Object.freeze([]) })],
        ["duplicated header", (graph) => graphWith(graph, { firstPlans: Object.freeze([...graph.firstPlans, ...graph.firstPlans]) })],
        ["missing seal", (graph) => graphWith(graph, { attempts: Object.freeze([]) })],
        ["wrong first owner", (graph) => graphWith(graph, { firstPlans: Object.freeze([
          replaceCell(graph.firstPlans[0]!, "first_owner_mutation_id", "text", bytes("other-owner")),
        ]) })],
        ["wrong first digest", (graph) => graphWith(graph, { firstPlans: Object.freeze([
          replaceCell(graph.firstPlans[0]!, "entry_plan_digest", "blob", new Uint8Array(32)),
        ]) })],
        ["wrong attempt count", (graph) => graphWith(graph, { attempts: Object.freeze([
          replaceCell(graph.attempts[0]!, "expected_entry_count", "integer", 2n),
        ]) })],
        ["wrong attempt interval", (graph) => graphWith(graph, { attempts: Object.freeze([
          replaceCell(graph.attempts[0]!, "first_mutation_sequence", "integer", 2n),
        ]) })],
        ["duplicate owner seal", (graph) => graphWith(graph, { attempts: Object.freeze([...graph.attempts, ...graph.attempts]) })],
        ["foreign seal", (graph) => graphWith(graph, { attempts: Object.freeze([
          replaceCell(graph.attempts[0]!, "agent_id", "text", bytes("foreign-agent")),
        ]) })],
        ["unconsumed source", (graph) => graphWith(graph, { interactionEvents: Object.freeze([
          replaceCell(graph.interactionEvents[0]!, "delivery_state", "text", bytes("ACCEPTED")),
        ]) })],
        ["foreign source actor", (graph) => graphWith(graph, { interactionEvents: Object.freeze([
          replaceCell(graph.interactionEvents[0]!, "origin_actor_id", "text", bytes("foreign-actor")),
        ]) })],
      ];
      for (const [name, fault] of retainedFaults) {
        await context.test(`retained graph rejects ${name} without DML`, () => {
          driver.begin();
          const faultyRole = createB3ActionTranscriptRoleV12(
            actionStatements(driver, () => currentBase, (rows) => rows, fault), { orgId: "o", agentId: "a", sessionId: "s" });
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => faultyRole.writeActionAttemptV12({
              action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: userPlan, physicalEntryIds: ["entry-user"],
            }), (error: unknown) => typeof error === "object" && error !== null &&
              "code" in error && error.code === "STORED_CORRUPTION");
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { faultyRole.close(); driver.rollback(); }
        });
      }

      for (const [name, changed, code] of [
        ["Action trace", { action: { ...userAction, originTraceId: "different-trace" } }, "ACTION_CONFLICT"],
        ["Action id", { action: { ...userAction, actionId: "tac_zzzzzzzzzzzzzzzzzzzzzz" } }, "ACTION_CONFLICT"],
        ["plan bytes", { plan: canonicalEntryPlanV12([item("message", "user", '{"content":"different","timestamp":0}')]) }, "ACTION_CONFLICT"],
        ["physical id", { physicalEntryIds: ["replacement-entry"] }, "ENTRY_CONFLICT"],
      ] as const) {
        await context.test(`same-owner changed ${name} is a zero-DML conflict`, () => {
          driver.begin();
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => role.writeActionAttemptV12({
              action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: userPlan, physicalEntryIds: ["entry-user"], ...changed,
            }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === code);
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { driver.rollback(); }
        });
      }

      driver.exec("SAVEPOINT sealed_plan_append");
      try {
        assert.throws(() => driver.run(`INSERT INTO platform_transcript_entries(
          org_id,agent_id,session_id,entry_id,owner_mutation_id,action_id,
          action_entry_ordinal,mutation_sequence,publication_version,visibility,
          created_at_ms,committed_at_ms,parent_entry_id,entry_type,entry_timestamp,
          message_role,custom_type,leaf_target_entry_id,label_target_entry_id,
          compaction_first_kept_entry_id,canonical_body_bytes,entry_content_digest
        ) SELECT org_id,agent_id,session_id,'extra-sealed-entry',owner_mutation_id,action_id,
          2,2,NULL,'PENDING',${NOW},NULL,parent_entry_id,entry_type,entry_timestamp,
          message_role,custom_type,leaf_target_entry_id,label_target_entry_id,
          compaction_first_kept_entry_id,canonical_body_bytes,entry_content_digest
          FROM platform_transcript_entries WHERE entry_id='entry-user'`), /sealed attempt/);
        assert.equal(driver.get<{ count: number }>(
          "SELECT count(*) AS count FROM platform_transcript_entries")?.count, 1);
      } finally { driver.exec("ROLLBACK TO sealed_plan_append; RELEASE sealed_plan_append"); }

      const runtimeAction: B3ActionIdentityV12 = {
        ...userAction,
        actionId: "tac_bbbbbbbbbbbbbbbbbbbbbb",
        actionKind: "TURN_RUNTIME_OUTPUT", authorKind: "AGENT",
        producerServiceIdentity: "runtime", roundSeq: 2,
        sourceApplicationId: null, sourceInstallationId: null,
        sourceConversationId: null, sourceEventId: null, actionInputDigest: null,
      };
      insertAssertion(driver, "asn-queued", "SESSION_MESSAGE", "queued", "trace-queued");
      driver.begin();
      driver.run(`INSERT INTO platform_actor_assertion_consumptions VALUES (
        'asn-queued','o','a','s','STEERING_EVENT',NULL,'app','ins','cnv','evt-queued',${NOW})`);
      driver.run(`INSERT INTO platform_interaction_events VALUES (
        'o','a','s','app','ins','cnv','evt-queued','STEERING',?,?,
        '11111111-1111-4111-8111-111111111111',1,'queued','asn-queued','trace-queued','ACCEPTED',${NOW}
      )`, [bytes(USER_BODY), new Uint8Array(32)]);
      driver.commit();
      const bridge = createSessionRuntimeProducerBridgeV12(
        producerStatements(driver),
        { orgId: "o", agentId: "a", sessionId: "s" },
      );
      driver.begin();
      const referral = bridge.mintRuntimeProducerReferralV12({
        actionId: runtimeAction.actionId,
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        producerEvidenceId: "producer-1", producerServiceIdentity: "runtime",
        canonicalMessageBytes: bytes(ASSISTANT_BODY), consumptionNonce: new Uint8Array(32),
      });
      bridge.consumeRuntimeProducerReferralV12(referral);
      assert.throws(() => bridge.consumeRuntimeProducerReferralV12(referral), /replayed/);
      for (const supplied of ["[]", '["actor","queued"]', '["actor","actor"]']) {
        await context.test(`AGENT contributor claim ${supplied} rejects before DML`, () => {
          driver.exec("SAVEPOINT invalid_contributors");
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => role.writeActionAttemptV12({
              action: { ...runtimeAction, contributingActorIdsBytes: bytes(supplied) },
              ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
            }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "ACTION_CONFLICT");
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { driver.exec("ROLLBACK TO invalid_contributors; RELEASE invalid_contributors"); }
        });
      }
      for (const fault of ["duplicate scan", "partial source graph"] as const) {
        await context.test(`AGENT contributor ${fault} rejects before DML`, () => {
          const baseStatements = actionStatements(driver, () => currentBase, (rows) => rows,
            (graph) => fault === "partial source graph" && graph.actions.length === 1 &&
              Buffer.from(graph.actions[0]!.action_id.value as Uint8Array).equals(bytes(userAction.actionId))
              ? graphWith(graph, { firstPlans: Object.freeze([]) }) : graph);
          const faultyRole = createB3ActionTranscriptRoleV12(fault === "duplicate scan" ? {
            ...baseStatements,
            readContributorActions(owner, round, before) {
              const rows = baseStatements.readContributorActions(owner, round, before);
              return Object.freeze([...rows, ...rows]);
            },
          } : baseStatements, { orgId: "o", agentId: "a", sessionId: "s" });
          driver.exec("SAVEPOINT contributor_graph_fault");
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => faultyRole.writeActionAttemptV12({
              action: runtimeAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
            }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { faultyRole.close(); driver.exec("ROLLBACK TO contributor_graph_fault; RELEASE contributor_graph_fault"); }
        });
      }
      const runtime = role.writeActionAttemptV12({
        action: runtimeAction,
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]),
        physicalEntryIds: ["entry-runtime"],
      });
      assert.equal(runtime.firstMutationSequence, 2);
      driver.commit();

      await context.test("older sealed range and consumed Runtime producer replay without DML", () => {
        driver.begin();
        try {
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.equal(role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          }).nextMutationSequence, 2);
          assert.deepEqual(role.writeActionAttemptV12({
            action: runtimeAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
          }), { ...runtime, kind: "REPLAYED" });
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          assert.equal(driver.get<{ next_sequence: number }>("SELECT next_sequence FROM mutations")!.next_sequence, 3);
        } finally { driver.rollback(); }
      });

      await context.test("retained AGENT union corruption rejects before DML", () => {
        const corruptBytes = bytes('["actor","queued"]');
        const corruptRole = createB3ActionTranscriptRoleV12(actionStatements(driver, () => currentBase,
          (rows) => rows, (graph) => graph.actions.length === 1 &&
            Buffer.from(graph.actions[0]!.action_id.value as Uint8Array).equals(bytes(runtimeAction.actionId))
            ? graphWith(graph, { actions: Object.freeze([
              replaceCell(graph.actions[0]!, "contributing_actor_ids_bytes", "blob", corruptBytes),
            ]) }) : graph), { orgId: "o", agentId: "a", sessionId: "s" });
        driver.begin();
        try {
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.throws(() => corruptRole.writeActionAttemptV12({
            action: { ...runtimeAction, contributingActorIdsBytes: corruptBytes },
            ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
        } finally { corruptRole.close(); driver.rollback(); }
      });

      await context.test("persisted steering contributes only to subsequent output, not earlier replay", () => {
        driver.begin();
        try {
          const steeringAction: B3ActionIdentityV12 = {
            ...userAction, actionId: "tac_dddddddddddddddddddddd", actionKind: "TURN_STEERING_USER",
            originActorId: "queued", originActorAssertionId: "asn-queued", originTraceId: "trace-queued",
            contributingActorIdsBytes: bytes('["queued"]'), roundSeq: 2, sourceEventId: "evt-queued",
          };
          assert.equal(role.writeActionAttemptV12({
            action: steeringAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-steering"],
          }).firstMutationSequence, 3);
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.deepEqual(role.writeActionAttemptV12({
            action: runtimeAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
          }), { ...runtime, kind: "REPLAYED" });
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);

          const laterAction: B3ActionIdentityV12 = {
            ...runtimeAction, actionId: "tac_eeeeeeeeeeeeeeeeeeeeee", roundSeq: 2,
            contributingActorIdsBytes: bytes('["actor","queued"]'),
          };
          bridge.consumeRuntimeProducerReferralV12(bridge.mintRuntimeProducerReferralV12({
            actionId: laterAction.actionId, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            producerEvidenceId: "producer-later", producerServiceIdentity: "runtime",
            canonicalMessageBytes: bytes(ASSISTANT_BODY), consumptionNonce: new Uint8Array(32).fill(1),
          }));
          const beforeLater = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.throws(() => role.writeActionAttemptV12({
            action: { ...laterAction, contributingActorIdsBytes: bytes('["queued","actor"]') },
            ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-later"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "ACTION_CONFLICT");
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, beforeLater);
          assert.equal(role.writeActionAttemptV12({
            action: laterAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-later"],
          }).firstMutationSequence, 4);
          assert.deepEqual(Buffer.from(driver.get<{ contributors: Uint8Array }>(`SELECT contributing_actor_ids_bytes AS contributors
            FROM platform_transcript_actions WHERE action_id=?`, [laterAction.actionId])!.contributors),
          bytes('["actor","queued"]'));
        } finally { driver.rollback(); }
      });

      const effect = createB3EffectOutboxRoleV12(
        effectStatements(driver),
        { orgId: "o", agentId: "a", sessionId: "s" },
      );
      driver.begin();
      effect.writeEffectIntentV12({
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        effectId: "effect-1", effectSequence: 1, operationKind: "HTTP_POST",
        canonicalRequestBytes: bytes("{}"), providerIdempotencyKey: "provider-key",
        dispatchClass: "DEFERRED",
      });
      assert.equal(effect.appendEffectAuditV12({
        effectId: "effect-1", auditEventId: "audit-1", servicePrincipalId: "service",
        auditKind: "AUTHORIZED", canonicalPayloadBytes: bytes("{}"),
      }), 1);
      effect.transitionEffectIntentV12("effect-1", "PENDING", "DISPATCHABLE");
      effect.transitionEffectIntentV12("effect-1", "DISPATCHABLE", "CANCELLED");
      assert.throws(() => effect.transitionEffectIntentV12("effect-1", "CANCELLED", "DISPATCHING"), /transition/);
      driver.commit();

      driver.run(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW}
        WHERE turn_id='11111111-1111-4111-8111-111111111111'`);
      assert.throws(() => driver.run(`UPDATE mutations SET ended_at_ms=ended_at_ms+1
        WHERE turn_id='11111111-1111-4111-8111-111111111111'`), /terminal/);
      assert.throws(() => driver.run(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000
        WHERE turn_id='11111111-1111-4111-8111-111111111111'`), /lease/);
      insertAssertion(driver, "asn-nav", "SESSION_TREE_NAVIGATION", "actor", "trace-nav");
      driver.begin();
      driver.run(`INSERT INTO platform_tree_navigation_requests VALUES (
        'o','a','s','tnr_cccccccccccccccccccccc',?,?,NULL,?,NULL,
        'actor','asn-nav','trace-nav',0,NULL,NULL,1,${NOW}
      )`, [bytes('{"target":null}'), new Uint8Array(32), bytes("{}")]);
      driver.run(`INSERT INTO platform_tree_navigation_attempt_bindings VALUES (
        'o','a','s','tnr_cccccccccccccccccccccc',1,
        '33333333-3333-4333-8333-333333333333','asn-nav','trace-nav',${NOW}
      )`);
      driver.run(`INSERT INTO mutations(
        turn_id,org_id,agent_id,session_id,kind,purpose,lease_verifier,
        admission_deployment_epoch,service_principal_id,actor_assertion_id,trace_id,
        config_version,configuration_digest,resolved_bundle_digest,model_profile_digest,
        route_id,generation,sandbox_instance_id,route_deployment_epoch,
        expected_lifecycle_state,expected_row_version,expected_previous_reconciliation_id,
        scope_claim_id,scope_claim_epoch,scope_claim_scope_id,scope_claim_child_ordinal,
        ingress_source_application_id,ingress_source_installation_id,
        ingress_source_conversation_id,ingress_source_event_id,ingress_digest,
        status,phase,lease_deadline_at_ms,transcript_base_head,transcript_base_version,
        workspace_base_manifest_id,workspace_base_version,next_sequence,
        committed_context_digest,started_at_ms,ended_at_ms
      ) VALUES (
        '33333333-3333-4333-8333-333333333333','o','a','s','ADMIN','TREE_NAVIGATION',?,1,
        'service','asn-nav','trace-nav',1,?,?,NULL,NULL,NULL,NULL,NULL,'HOT',0,NULL,
        NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'RUNNING','EXCLUSIVE',${NOW}+60000,
        NULL,0,NULL,0,1,NULL,${NOW},NULL
      )`, [new Uint8Array(32), DIGEST, DIGEST]);
      driver.run(`INSERT INTO platform_actor_assertion_consumptions VALUES (
        'asn-nav','o','a','s','MUTATION','33333333-3333-4333-8333-333333333333',
        NULL,NULL,NULL,NULL,${NOW})`);
      driver.commit();

      const navigationAction: B3ActionIdentityV12 = {
        ...userAction,
        actionId: "tac_cccccccccccccccccccccc",
        actionKind: "ADMIN_TREE_NAVIGATION", roundSeq: 0,
        originActorAssertionId: "asn-nav", originTraceId: "trace-nav",
        sourceApplicationId: null, sourceInstallationId: null,
        sourceConversationId: null, sourceEventId: null,
        navigationRequestId: "tnr_cccccccccccccccccccccc",
      };
      currentBase = { transcriptVersion: 1, physicalHeadEntryId: null, semanticLeafEntryId: null };
      driver.begin();
      assert.throws(() => role.writeActionAttemptV12({
        action: navigationAction,
        ownerMutationId: "33333333-3333-4333-8333-333333333333",
        plan: canonicalEntryPlanV12([item("leaf", null, "{}")]),
        physicalEntryIds: ["entry-nav"],
      }), (error: unknown) => typeof error === "object" && error !== null &&
        "code" in error && error.code === "STALE_BASE");
      assert.equal(driver.get<{ next_sequence: number }>(`SELECT next_sequence FROM mutations
        WHERE turn_id='33333333-3333-4333-8333-333333333333'`)?.next_sequence, 1);
      driver.rollback();

      driver.begin();
      currentBase = { transcriptVersion: 0, physicalHeadEntryId: null, semanticLeafEntryId: null };
      role.writeActionAttemptV12({
        action: navigationAction,
        ownerMutationId: "33333333-3333-4333-8333-333333333333",
        plan: canonicalEntryPlanV12([item("leaf", null, "{}")]),
        physicalEntryIds: ["entry-nav"],
      });
      assert.deepEqual(role.classifyActionTranscriptEffectV12(), {
        actionCount: 3, attemptCount: 3, entryCount: 3, effectCount: 1, auditCount: 1,
      });
      driver.commit();

      const b3Names = [...SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES];

      await context.test("same-owner navigation replay and cross-owner ingress refusal are zero DML", () => {
        driver.begin();
        try {
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          const replay = role.writeActionAttemptV12({
            action: navigationAction, ownerMutationId: "33333333-3333-4333-8333-333333333333",
            plan: canonicalEntryPlanV12([item("leaf", null, "{}")]), physicalEntryIds: ["entry-nav"],
          });
          assert.equal(replay.kind, "REPLAYED");
          assert.deepEqual(replay.physicalEntryIds, ["entry-nav"]);
          assert.throws(() => role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRONG_OWNER");
          assert.throws(() => role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "33333333-3333-4333-8333-333333333333",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRONG_OWNER");
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
        } finally { driver.rollback(); }
      });

      // Conflict replacement must fail before deleting the occupied row, even
      // when SQLite does not invoke recursive DELETE triggers for REPLACE.
      for (const recursive of [0, 1]) {
        driver.exec(`PRAGMA recursive_triggers=${recursive}`);
        driver.exec("SAVEPOINT occupied_publication");
        try {
          driver.run(`UPDATE platform_transcript_entries
            SET visibility='COMMITTED',publication_version=1,committed_at_ms=${NOW}
            WHERE entry_id='entry-user'`);
          const before = driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id");
          assert.throws(() => driver.run(`UPDATE OR REPLACE platform_transcript_entries
            SET visibility='COMMITTED',publication_version=1,committed_at_ms=${NOW}
            WHERE entry_id='entry-nav'`), /publication slot/);
          assert.deepEqual(driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id"), before);
        } finally { driver.exec("ROLLBACK TO occupied_publication; RELEASE occupied_publication"); }
      }
      driver.exec("PRAGMA recursive_triggers=ON");
      const placeholders = b3Names.map(() => "?").join(",");
      const stored = driver.all<{ type: string; name: string; table_name: string; sql: string }>(
        `SELECT type,name,tbl_name AS table_name,sql FROM sqlite_schema
         WHERE sql IS NOT NULL AND (name IN (${placeholders}) OR tbl_name IN (${placeholders}))
         ORDER BY type COLLATE BINARY,name COLLATE BINARY`, [...b3Names, ...b3Names])
        .map((row) => ({ ...row }));
      const expected = [...SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS]
        .sort((left, right) => left.type.localeCompare(right.type) || left.name.localeCompare(right.name))
        .map((entry) => ({ type: entry.type, name: entry.name, table_name: entry.table, sql: entry.sql }));
      assert.deepEqual(stored, expected);
      assert.deepEqual(driver.all("SELECT name FROM sqlite_schema WHERE name='sqlite_sequence'"), []);
      assert.throws(() => driver.run("DELETE FROM platform_transcript_entries"), /retained/);
    } finally {
      if (driver.transaction) driver.rollback();
      driver.close();
    }
  });
}
```

### 11/24 `src/platform/final-v12-unknown-commit-temporal-carrier.test.ts`

SHA-256 `26c391b140e916e60d3d80c10d3d2f28f13bc664a08a7cdd4882b9ae1ed997a1`; 99 LF / 3,536 bytes.

```typescript
import assert from "node:assert/strict";
import test from "node:test";

import {
  createFinalV12UnknownCommitTemporalCarrier,
  type FinalV12TemporalFrameSink,
  type FinalV12TemporalOwnerReferralAcceptor,
} from "./final-v12-unknown-commit-temporal-carrier.ts";

function owner(
  name: "b1" | "b2" | "b3",
  log: string[],
  failAt: "validate" | "consume" | null = null,
): Readonly<{ readonly referral: unknown; readonly acceptor: FinalV12TemporalOwnerReferralAcceptor }> {
  const referral = Object.freeze(Object.create(null));
  let consumed = false;
  const contribution = Object.freeze(Object.create(null));
  return Object.freeze({
    referral,
    acceptor: Object.freeze({
      validateOwnerReferralV12(candidate: unknown): void {
        log.push(`validate:${name}`);
        if (failAt === "validate") throw new Error(`validate:${name}`);
        if (candidate !== referral || consumed) throw new TypeError(`invalid ${name} referral`);
      },
      consumeOwnerReferralV12(candidate: unknown): unknown {
        log.push(`consume:${name}`);
        if (failAt === "consume") throw new Error(`consume:${name}`);
        if (candidate !== referral || consumed) throw new TypeError(`invalid ${name} referral`);
        consumed = true;
        return contribution;
      },
    }),
  });
}

function sink(log: string[]): FinalV12TemporalFrameSink {
  let frame: unknown;
  return Object.freeze({
    attachB1ContributionV12(candidate: unknown): void {
      log.push("attach:b1");
      frame ??= candidate;
      assert.equal(candidate, frame);
    },
    attachB2ContributionV12(candidate: unknown): void {
      log.push("attach:b2");
      assert.equal(candidate, frame);
    },
    attachB3ContributionV12(candidate: unknown): void {
      log.push("attach:b3");
      assert.equal(candidate, frame);
    },
    sealUnknownCommitFrameV12(candidate: unknown): void {
      log.push("seal");
      assert.equal(candidate, frame);
    },
    invalidateUnknownCommitFrameV12(candidate: unknown): void {
      log.push("invalidate");
      frame ??= candidate;
      assert.equal(candidate, frame);
    },
  });
}

test("temporal carrier validates all owners, then consumes B1 -> B2 -> B3 and seals once", () => {
  const log: string[] = [];
  const carrier = createFinalV12UnknownCommitTemporalCarrier(
    owner("b1", log), owner("b2", log), owner("b3", log), sink(log),
  );
  assert.deepEqual(Reflect.ownKeys(carrier), ["observeSameSnapshotV12"]);
  assert.equal(carrier.observeSameSnapshotV12(), undefined);
  assert.deepEqual(log, [
    "validate:b1", "validate:b2", "validate:b3",
    "consume:b1", "attach:b1",
    "consume:b2", "attach:b2",
    "consume:b3", "attach:b3", "seal",
  ]);
  assert.throws(() => carrier.observeSameSnapshotV12(), /replayed/);
  assert.throws(() => carrier.observeSameSnapshotV12.call({}), /forged/);
});

test("validation and partial-consumption failures invalidate the private frame", () => {
  for (const [failureOwner, failurePoint] of [
    ["b2", "validate"],
    ["b2", "consume"],
  ] as const) {
    const log: string[] = [];
    const carrier = createFinalV12UnknownCommitTemporalCarrier(
      owner("b1", log),
      owner("b2", log, failurePoint),
      owner("b3", log),
      sink(log),
    );
    assert.throws(() => carrier.observeSameSnapshotV12(), new RegExp(`${failurePoint}:${failureOwner}`));
    assert.equal(log.at(-1), "invalidate");
    assert.equal(log.includes("seal"), false);
    assert.throws(() => carrier.observeSameSnapshotV12(), /replayed/);
  }
});
```

### 12/24 `src/platform/final-v12-active-position-manifest.test.ts`

SHA-256 `cd9f02cdee3dc6565334661303a949119d7473394239588183ca23390252263a`; 137 LF / 6,467 bytes.

```typescript
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  FINAL_V12_ACTIVE_GROUP_DEFINITIONS,
  FINAL_V12_ACTIVE_GROUPS,
  FINAL_V12_ACTIVE_POSITION_COUNT,
  FINAL_V12_ACTIVE_POSITIONS,
} from "./final-v12-active-position-manifest.ts";

const RUNTIME_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PREFIX = "skeleton/runtime/";
const sha256 = (value: string | Buffer): string =>
  createHash("sha256").update(value).digest("hex");
const localPath = (manifestPath: string): string => {
  assert.equal(manifestPath.startsWith(PREFIX), true, manifestPath);
  return resolve(RUNTIME_ROOT, manifestPath.slice(PREFIX.length));
};
const manifestPath = (absolutePath: string): string =>
  PREFIX + relative(RUNTIME_ROOT, absolutePath).split("\\").join("/");

test("final-v12 Stage-4 manifest freezes sixteen groups and exactly 100 positions", () => {
  assert.equal(FINAL_V12_ACTIVE_GROUP_DEFINITIONS.length, 16);
  assert.equal(FINAL_V12_ACTIVE_POSITION_COUNT, 100);
  assert.equal(FINAL_V12_ACTIVE_POSITIONS.length, 100);
  assert.deepEqual(FINAL_V12_ACTIVE_GROUPS.map((entry) => entry[0]),
    FINAL_V12_ACTIVE_GROUP_DEFINITIONS.map((entry) => entry[0]));
  assert.deepEqual(FINAL_V12_ACTIVE_GROUPS.map((entry) => entry[2]), [
    2, 2, 2, 10, 24, 6, 3, 5, 1, 1, 1, 7, 9, 7, 19, 1,
  ]);
  assert.equal(new Set(FINAL_V12_ACTIVE_POSITIONS.map((entry) => entry.slot_id)).size, 100);
  assert.equal(FINAL_V12_ACTIVE_POSITIONS.some((entry) =>
    entry.owner_group === "B4" || entry.owned_export_or_operation.includes("navigation_results")), false);
});

test("position order, metadata markers and record digests are exact", () => {
  const groupOrder = new Map<string, number>(FINAL_V12_ACTIVE_GROUP_DEFINITIONS
    .map((entry, index) => [entry[0], index] as const));
  for (const [index, position] of FINAL_V12_ACTIVE_POSITIONS.entries()) {
    assert.match(position.source_sha256, /^[0-9a-f]{64}$/u);
    assert.match(position.owned_payload_sha256, /^[0-9a-f]{64}$/u);
    assert.match(position.record_digest, /^[0-9a-f]{64}$/u);
    assert.equal(position.root_sha256, "");
    for (const field of [
      position.projection_columns,
      position.parent_keys,
      position.constraint_signatures,
      position.sql_statements,
      position.source_closure,
    ]) assert.equal(field.length > 0, true, position.slot_id);
    assert.notEqual(position.codec_domain, "");
    assert.notEqual(position.codec_version, "");
    for (const field of [
      position.projection_columns,
      position.parent_keys,
      position.constraint_signatures,
      position.sql_statements,
    ]) {
      if (field.includes("NOT_APPLICABLE")) assert.deepEqual(field, ["NOT_APPLICABLE"]);
    }
    const payload = {
      slot_id: position.slot_id,
      owner_group: position.owner_group,
      annex_id: position.annex_id,
      module_path: position.module_path,
      owned_export_or_operation: position.owned_export_or_operation,
      record_kind: position.record_kind,
      projection_columns: position.projection_columns,
      parent_keys: position.parent_keys,
      constraint_signatures: position.constraint_signatures,
      codec_domain: position.codec_domain,
      codec_version: position.codec_version,
      sql_statements: position.sql_statements,
      source_closure: position.source_closure,
    };
    assert.equal(position.owned_payload_sha256, sha256(JSON.stringify(payload)));
    assert.equal(position.record_digest, sha256(JSON.stringify({
      owned_payload_sha256: position.owned_payload_sha256,
      source_sha256: position.source_sha256,
      source_closure: position.source_closure,
      root_sha256: position.root_sha256,
    })));
    if (index > 0) {
      const previous = FINAL_V12_ACTIVE_POSITIONS[index - 1]!;
      const beforeGroup = groupOrder.get(previous.owner_group)!;
      const currentGroup = groupOrder.get(position.owner_group)!;
      assert.equal(currentGroup > beforeGroup ||
        (currentGroup === beforeGroup && previous.slot_id < position.slot_id), true);
    }
  }
});

test("every source closure is current and equals owner plus direct production imports", () => {
  const checked = new Set<string>();
  for (const position of FINAL_V12_ACTIVE_POSITIONS) {
    assert.equal(position.source_closure[0]?.module_path, position.module_path);
    assert.equal(position.source_closure[0]?.source_sha256, position.source_sha256);
    for (const entry of position.source_closure) {
      const source = readFileSync(localPath(entry.module_path));
      assert.equal(sha256(source), entry.source_sha256, entry.module_path);
    }
    const source = readFileSync(localPath(position.module_path), "utf8");
    assert.equal(source.includes(position.owned_export_or_operation), true,
      position.slot_id + ":" + position.owned_export_or_operation);
    if (checked.has(position.module_path)) continue;
    checked.add(position.module_path);
    const imports = [...source.matchAll(/from\s+["']([^"']+)["']/gu)]
      .map((match) => match[1]!)
      .filter((specifier) => specifier.startsWith("."))
      .map((specifier) => manifestPath(resolve(dirname(localPath(position.module_path)), specifier)))
      .filter((path, index, values) => values.indexOf(path) === index);
    assert.deepEqual(
      position.source_closure.slice(1).map((entry) => entry.module_path),
      imports,
      position.module_path,
    );
  }
});

test("corrected owner mappings are literal and no historical carrier survives", () => {
  const bySlot = new Map(FINAL_V12_ACTIVE_POSITIONS
    .map((position) => [position.slot_id, position] as const));
  assert.equal(bySlot.get("R_ASSERTION_PARTITION")?.owned_export_or_operation,
    "REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12");
  assert.equal(bySlot.get("R_ASSERTION_PARTITION")?.module_path,
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts");
  assert.equal(bySlot.get("A_FILE_PORT")?.module_path,
    "skeleton/runtime/src/deployment-binding-file-v4.ts");
  assert.equal(bySlot.get("A_REPAIR_PORT")?.module_path,
    "skeleton/runtime/src/deployment-binding-repair-v4.ts");
  assert.equal(bySlot.get("TEMPORAL_CARRIER_B1_B2_B3")?.module_path,
    "skeleton/runtime/src/platform/final-v12-unknown-commit-temporal-carrier.ts");
});
```
## 5. Complete SOURCE-SECOND postimages

These source blocks are not implementation authority until Boss confirms this annex's final whole SHA.

### 13/24 `src/platform/session-mutation-v12-schema.ts`

SHA-256 `f9b684383eba61c90ca7208105a8acdd61ecdbdf07ae9da27ca191c680fd17cc`; 353 LF / 18,627 bytes.

```typescript
/** Final-v12 unified Session mutation parent owned by corrected Stage 4. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionMutationSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: "mutations";
  readonly sql: string;
}

function object(
  type: SessionMutationSchemaObjectV12["type"],
  name: string,
  sql: string,
): SessionMutationSchemaObjectV12 {
  return Object.freeze({ type, name, table: "mutations" as const, sql });
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const UUID_V4 = `(length(CAST(turn_id AS BLOB)) = 36
    AND turn_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]')`;

const TABLE = object("table", "mutations", `CREATE TABLE mutations (
  mutation_storage_row_id INTEGER PRIMARY KEY CHECK (mutation_storage_row_id > 0),
  turn_id TEXT COLLATE BINARY NOT NULL UNIQUE CHECK (${UUID_V4}),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
  purpose TEXT COLLATE BINARY NOT NULL CHECK (purpose IN (
    'INTERACTION_TURN', 'CONFIG_RELOAD', 'COMPACTION', 'TREE_NAVIGATION',
    'RESUME_EVENT', 'HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE',
    'SESSION_LAZY_RECOVERY', 'SCOPE_DRAIN', 'WORKSPACE_CAPTURE', 'STARTUP', 'CLEANUP'
  )),
  lease_verifier BLOB NOT NULL CHECK (typeof(lease_verifier) = 'blob' AND length(lease_verifier) = 32),
  admission_deployment_epoch INTEGER NOT NULL CHECK (
    typeof(admission_deployment_epoch) = 'integer' AND admission_deployment_epoch > 0
  ),
  service_principal_id TEXT COLLATE BINARY,
  actor_assertion_id TEXT COLLATE BINARY,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(trace_id) = 'text' AND length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(trace_id, char(0)) = 0
  ),
  config_version INTEGER NOT NULL CHECK (typeof(config_version) = 'integer' AND config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(configuration_digest AS BLOB)) = 64
    AND configuration_digest NOT GLOB '*[^0-9a-f]*'
  ),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(resolved_bundle_digest AS BLOB)) = 64
    AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'
  ),
  model_profile_digest TEXT COLLATE BINARY,
  route_id TEXT COLLATE BINARY,
  generation INTEGER,
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER,
  expected_lifecycle_state TEXT COLLATE BINARY,
  expected_row_version INTEGER,
  expected_previous_reconciliation_id TEXT COLLATE BINARY,
  scope_claim_id TEXT COLLATE BINARY,
  scope_claim_epoch INTEGER,
  scope_claim_scope_id TEXT COLLATE BINARY,
  scope_claim_child_ordinal INTEGER,
  ingress_source_application_id TEXT COLLATE BINARY,
  ingress_source_installation_id TEXT COLLATE BINARY,
  ingress_source_conversation_id TEXT COLLATE BINARY,
  ingress_source_event_id TEXT COLLATE BINARY,
  ingress_digest BLOB,
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN (
    'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED',
    'ABORTED_CRASH', 'FAILED', 'ABORTED', 'EXPIRED'
  )),
  phase TEXT COLLATE BINARY,
  lease_deadline_at_ms INTEGER NOT NULL CHECK (
    typeof(lease_deadline_at_ms) = 'integer' AND lease_deadline_at_ms >= 0
  ),
  transcript_base_head TEXT COLLATE BINARY,
  transcript_base_version INTEGER NOT NULL CHECK (
    typeof(transcript_base_version) = 'integer' AND transcript_base_version >= 0
  ),
  workspace_base_manifest_id TEXT COLLATE BINARY,
  workspace_base_version INTEGER NOT NULL CHECK (
    typeof(workspace_base_version) = 'integer' AND workspace_base_version >= 0
  ),
  next_sequence INTEGER NOT NULL CHECK (typeof(next_sequence) = 'integer' AND next_sequence > 0),
  committed_context_digest TEXT COLLATE BINARY CHECK (
    committed_context_digest IS NULL OR (
      length(CAST(committed_context_digest AS BLOB)) = 64
      AND committed_context_digest NOT GLOB '*[^0-9a-f]*'
    )
  ),
  started_at_ms INTEGER NOT NULL CHECK (typeof(started_at_ms) = 'integer' AND started_at_ms >= 0),
  ended_at_ms INTEGER CHECK (ended_at_ms IS NULL OR (typeof(ended_at_ms) = 'integer' AND ended_at_ms >= 0)),
  UNIQUE (org_id, agent_id, session_id, turn_id),
  UNIQUE (
    org_id, agent_id, session_id, turn_id,
    expected_lifecycle_state, expected_row_version
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(
      org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest
    ),
  FOREIGN KEY (model_profile_digest)
    REFERENCES platform_authority_state_model_profile(model_profile_digest),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertion_consumptions(assertion_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (
    org_id, agent_id, session_id,
    ingress_source_application_id, ingress_source_installation_id,
    ingress_source_conversation_id, ingress_source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (route_id IS NULL AND generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL)
    OR (route_id IS NOT NULL AND generation IS NOT NULL AND generation > 0
      AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL
      AND route_deployment_epoch > 0)
  ),
  CHECK (
    (scope_claim_id IS NULL AND scope_claim_epoch IS NULL
      AND scope_claim_scope_id IS NULL AND scope_claim_child_ordinal IS NULL)
    OR (scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL AND scope_claim_epoch > 0
      AND scope_claim_scope_id IS NOT NULL AND scope_claim_child_ordinal IS NOT NULL
      AND scope_claim_child_ordinal > 0)
  ),
  CHECK (
    (kind = 'TURN'
      AND purpose = 'INTERACTION_TURN'
      AND service_principal_id IS NULL
      AND actor_assertion_id IS NOT NULL
      AND model_profile_digest IS NOT NULL
      AND length(CAST(model_profile_digest AS BLOB)) = 64
      AND model_profile_digest NOT GLOB '*[^0-9a-f]*'
      AND ingress_source_application_id IS NOT NULL
      AND ingress_source_installation_id IS NOT NULL
      AND ingress_source_conversation_id IS NOT NULL
      AND ingress_source_event_id IS NOT NULL
      AND typeof(ingress_digest) = 'blob' AND length(ingress_digest) = 32
      AND expected_lifecycle_state IS NULL AND expected_row_version IS NULL
      AND expected_previous_reconciliation_id IS NULL
      AND scope_claim_id IS NULL AND phase IS NULL
      AND status IN (
        'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE',
        'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'
      ))
    OR
    (kind = 'ADMIN'
      AND purpose <> 'INTERACTION_TURN'
      AND service_principal_id IS NOT NULL
      AND model_profile_digest IS NULL
      AND ingress_source_application_id IS NULL
      AND ingress_source_installation_id IS NULL
      AND ingress_source_conversation_id IS NULL
      AND ingress_source_event_id IS NULL AND ingress_digest IS NULL
      AND expected_lifecycle_state IS NOT NULL AND expected_lifecycle_state IN (
        'NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED'
      )
      AND typeof(expected_row_version) = 'integer' AND expected_row_version >= 0
      AND phase IS NOT NULL AND phase = 'EXCLUSIVE'
      AND status IN ('RUNNING', 'COMMITTED', 'ABORTED', 'EXPIRED')
      AND (
        (purpose IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NOT NULL)
        OR (purpose NOT IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NULL)
      ))
  ),
  CHECK (
    (status IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NULL)
    OR (status NOT IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NOT NULL)
  ),
  CHECK (
    ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE')
      AND status = 'COMMITTED' AND committed_context_digest IS NOT NULL)
    OR (NOT ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE') AND status = 'COMMITTED')
      AND committed_context_digest IS NULL)
  )
) STRICT`);

const ACTIVE_INDEX = object("index", "one_active_mutation_per_session", `CREATE UNIQUE INDEX one_active_mutation_per_session
ON mutations(org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE status IN ('RUNNING', 'COMMITTING')`);

const GUARDS = Object.freeze([
  object("trigger", "mutations_birth_exact", `CREATE TRIGGER mutations_birth_exact
BEFORE INSERT ON mutations
WHEN NEW.status COLLATE BINARY IS NOT 'RUNNING'
  OR NEW.next_sequence IS NOT 1
  OR NEW.started_at_ms IS NOT ${NOW}
  OR NEW.ended_at_ms IS NOT NULL
  OR NEW.lease_deadline_at_ms IS NOT ${NOW} + 60000
BEGIN SELECT RAISE(ABORT, 'mutation birth is not exact'); END`),
  object("trigger", "mutations_tree_navigation_binding_exact", `CREATE TRIGGER mutations_tree_navigation_binding_exact
BEFORE INSERT ON mutations
WHEN (NEW.kind = 'ADMIN' AND NEW.purpose = 'TREE_NAVIGATION') IS NOT (
  EXISTS (
    SELECT 1 FROM platform_tree_navigation_attempt_bindings AS binding
    WHERE binding.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND binding.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND binding.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND binding.admin_mutation_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
      AND binding.actor_assertion_id COLLATE BINARY IS NEW.actor_assertion_id COLLATE BINARY
      AND binding.origin_trace_id COLLATE BINARY IS NEW.trace_id COLLATE BINARY
  )
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation mutation binding is not exact'); END`),
  object("trigger", "mutations_no_replace", `CREATE TRIGGER mutations_no_replace
BEFORE INSERT ON mutations
WHEN EXISTS (
  SELECT 1 FROM mutations AS existing
  WHERE existing.mutation_storage_row_id IS NEW.mutation_storage_row_id
     OR existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
     OR (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
       AND existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY)
     OR (NEW.status IN ('RUNNING', 'COMMITTING')
       AND existing.status IN ('RUNNING', 'COMMITTING')
       AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'mutation occupied identity cannot be replaced'); END`),
  object("trigger", "mutations_authority_identity_immutable", `CREATE TRIGGER mutations_authority_identity_immutable
BEFORE UPDATE ON mutations
WHEN NEW.mutation_storage_row_id IS NOT OLD.mutation_storage_row_id
  OR NEW.turn_id COLLATE BINARY IS NOT OLD.turn_id COLLATE BINARY
  OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.kind COLLATE BINARY IS NOT OLD.kind COLLATE BINARY
  OR NEW.purpose COLLATE BINARY IS NOT OLD.purpose COLLATE BINARY
  OR NEW.lease_verifier IS NOT OLD.lease_verifier
  OR NEW.admission_deployment_epoch IS NOT OLD.admission_deployment_epoch
  OR NEW.service_principal_id COLLATE BINARY IS NOT OLD.service_principal_id COLLATE BINARY
  OR NEW.actor_assertion_id COLLATE BINARY IS NOT OLD.actor_assertion_id COLLATE BINARY
  OR NEW.trace_id COLLATE BINARY IS NOT OLD.trace_id COLLATE BINARY
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest COLLATE BINARY IS NOT OLD.configuration_digest COLLATE BINARY
  OR NEW.resolved_bundle_digest COLLATE BINARY IS NOT OLD.resolved_bundle_digest COLLATE BINARY
  OR NEW.model_profile_digest COLLATE BINARY IS NOT OLD.model_profile_digest COLLATE BINARY
  OR NOT (
    OLD.kind = 'TURN' AND OLD.status = 'RUNNING'
    AND OLD.route_id IS NULL AND OLD.generation IS NULL
    AND OLD.sandbox_instance_id IS NULL AND OLD.route_deployment_epoch IS NULL
    AND NEW.route_id IS NOT NULL AND NEW.generation > 0
    AND NEW.sandbox_instance_id IS NOT NULL AND NEW.route_deployment_epoch > 0
  ) AND (
    NEW.route_id COLLATE BINARY IS NOT OLD.route_id COLLATE BINARY
    OR NEW.generation IS NOT OLD.generation
    OR NEW.sandbox_instance_id COLLATE BINARY IS NOT OLD.sandbox_instance_id COLLATE BINARY
    OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  )
  OR NEW.expected_lifecycle_state COLLATE BINARY IS NOT OLD.expected_lifecycle_state COLLATE BINARY
  OR NEW.expected_row_version IS NOT OLD.expected_row_version
  OR NEW.expected_previous_reconciliation_id COLLATE BINARY IS NOT OLD.expected_previous_reconciliation_id COLLATE BINARY
  OR NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
  OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
  OR NEW.scope_claim_scope_id COLLATE BINARY IS NOT OLD.scope_claim_scope_id COLLATE BINARY
  OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
  OR NEW.ingress_source_application_id COLLATE BINARY IS NOT OLD.ingress_source_application_id COLLATE BINARY
  OR NEW.ingress_source_installation_id COLLATE BINARY IS NOT OLD.ingress_source_installation_id COLLATE BINARY
  OR NEW.ingress_source_conversation_id COLLATE BINARY IS NOT OLD.ingress_source_conversation_id COLLATE BINARY
  OR NEW.ingress_source_event_id COLLATE BINARY IS NOT OLD.ingress_source_event_id COLLATE BINARY
  OR NEW.ingress_digest IS NOT OLD.ingress_digest
  OR NEW.phase COLLATE BINARY IS NOT OLD.phase COLLATE BINARY
  OR NEW.transcript_base_head COLLATE BINARY IS NOT OLD.transcript_base_head COLLATE BINARY
  OR NEW.transcript_base_version IS NOT OLD.transcript_base_version
  OR NEW.workspace_base_manifest_id COLLATE BINARY IS NOT OLD.workspace_base_manifest_id COLLATE BINARY
  OR NEW.workspace_base_version IS NOT OLD.workspace_base_version
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
BEGIN SELECT RAISE(ABORT, 'mutation authority identity changed'); END`),
  object("trigger", "mutations_status_monotonic", `CREATE TRIGGER mutations_status_monotonic
BEFORE UPDATE OF status ON mutations
WHEN NOT (
  (OLD.kind = 'TURN' AND (
    (OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTING', 'ABORTED_STALE', 'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'))
    OR (OLD.status = 'COMMITTING' AND NEW.status IN ('COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED'))
  ))
  OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTED', 'ABORTED', 'EXPIRED'))
)
BEGIN SELECT RAISE(ABORT, 'mutation status transition is not legal'); END`),
  object("trigger", "mutations_terminal_fields_immutable", `CREATE TRIGGER mutations_terminal_fields_immutable
BEFORE UPDATE ON mutations
WHEN (
    NEW.status COLLATE BINARY IS OLD.status COLLATE BINARY
    AND NEW.ended_at_ms IS NOT OLD.ended_at_ms
  ) OR (
    NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
    AND (
      (NEW.status IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT NULL)
      OR (NEW.status NOT IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT ${NOW})
      OR NEW.lease_deadline_at_ms IS NOT OLD.lease_deadline_at_ms
      OR NEW.next_sequence IS NOT OLD.next_sequence
    )
  )
BEGIN SELECT RAISE(ABORT, 'mutation terminal fields are not exact'); END`),
  object("trigger", "mutations_lease_deadline_monotonic", `CREATE TRIGGER mutations_lease_deadline_monotonic
BEFORE UPDATE OF lease_deadline_at_ms ON mutations
WHEN OLD.status IS NOT 'RUNNING' OR NEW.status IS NOT OLD.status
  OR NEW.lease_deadline_at_ms <= OLD.lease_deadline_at_ms
  OR NEW.lease_deadline_at_ms IS NOT ${NOW} + 60000
BEGIN SELECT RAISE(ABORT, 'mutation lease renewal is not monotonic database time'); END`),
  object("trigger", "mutations_terminal_context_digest_transition", `CREATE TRIGGER mutations_terminal_context_digest_transition
BEFORE UPDATE OF committed_context_digest ON mutations
WHEN NOT (
  OLD.committed_context_digest IS NULL
  AND NEW.committed_context_digest IS NOT NULL
  AND NEW.status = 'COMMITTED'
  AND ((OLD.kind = 'TURN' AND OLD.status = 'COMMITTING')
    OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND OLD.purpose = 'WORKSPACE_CAPTURE'))
)
BEGIN SELECT RAISE(ABORT, 'mutation committed context digest transition is not exact'); END`),
  object("trigger", "mutations_next_sequence_exact", `CREATE TRIGGER mutations_next_sequence_exact
BEFORE UPDATE OF next_sequence ON mutations
WHEN NEW.next_sequence <= OLD.next_sequence
  OR NOT EXISTS (
    SELECT 1 FROM platform_transcript_action_attempts AS attempt
    WHERE attempt.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
      AND attempt.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
      AND attempt.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
      AND attempt.owner_mutation_id COLLATE BINARY IS OLD.turn_id COLLATE BINARY
      AND attempt.first_mutation_sequence IS OLD.next_sequence
      AND attempt.next_mutation_sequence IS NEW.next_sequence
  )
BEGIN SELECT RAISE(ABORT, 'mutation sequence advance lacks its exact attempt seal'); END`),
  object("trigger", "mutations_retained", `CREATE TRIGGER mutations_retained
BEFORE DELETE ON mutations
BEGIN SELECT RAISE(ABORT, 'mutation is retained'); END`),
]);

export const SESSION_MUTATION_V12_SCHEMA_OBJECTS: readonly SessionMutationSchemaObjectV12[] =
  Object.freeze([TABLE, ACTIVE_INDEX, ...GUARDS]);

export const SESSION_MUTATION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-mutation-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_MUTATION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
```

### 14/24 `src/platform/session-interaction-event-v12-schema.ts`

SHA-256 `ddebb4d15de2680d6636728ecd82472d95499aa06cf552cce80f6009001e8df8`; 204 LF / 10,744 bytes.

```typescript
/** Final-v12 retained interaction-event parent owned by corrected Stage 4. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionInteractionEventSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: "platform_interaction_events";
  readonly sql: string;
}

function object(
  type: SessionInteractionEventSchemaObjectV12["type"],
  name: string,
  sql: string,
): SessionInteractionEventSchemaObjectV12 {
  return Object.freeze({ type, name, table: "platform_interaction_events" as const, sql });
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const TABLE = object("table", "platform_interaction_events", `CREATE TABLE platform_interaction_events (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  source_application_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_application_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_application_id, char(0)) = 0
  ),
  source_installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_installation_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_installation_id, char(0)) = 0
  ),
  source_conversation_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_conversation_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_conversation_id, char(0)) = 0
  ),
  source_event_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_event_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_event_id, char(0)) = 0
  ),
  event_kind TEXT COLLATE BINARY NOT NULL CHECK (event_kind IN ('INGRESS', 'STEERING')),
  canonical_request_bytes BLOB NOT NULL CHECK (
    typeof(canonical_request_bytes) = 'blob'
    AND length(canonical_request_bytes) BETWEEN 1 AND 16760832
  ),
  canonical_request_digest BLOB NOT NULL CHECK (
    typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32
  ),
  accepted_owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  queue_ordinal INTEGER CHECK (
    queue_ordinal IS NULL OR (typeof(queue_ordinal) = 'integer' AND queue_ordinal > 0)
  ),
  origin_actor_id TEXT COLLATE BINARY NOT NULL,
  origin_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  delivery_state TEXT COLLATE BINARY NOT NULL CHECK (
    delivery_state IN ('ACCEPTED', 'CONSUMED', 'UNDELIVERED')
  ),
  accepted_at_ms INTEGER NOT NULL CHECK (
    typeof(accepted_at_ms) = 'integer' AND accepted_at_ms >= 0
  ),
  PRIMARY KEY (
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, accepted_owner_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (origin_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  CHECK (
    (event_kind = 'INGRESS' AND queue_ordinal IS NULL)
    OR (event_kind = 'STEERING' AND queue_ordinal IS NOT NULL)
  )
) STRICT, WITHOUT ROWID`);

const INDEXES = Object.freeze([
  object("index", "platform_interaction_events_one_ingress_per_owner", `CREATE UNIQUE INDEX platform_interaction_events_one_ingress_per_owner
ON platform_interaction_events(org_id, agent_id, session_id, accepted_owner_mutation_id)
WHERE event_kind = 'INGRESS'`),
  object("index", "platform_interaction_events_steering_queue", `CREATE UNIQUE INDEX platform_interaction_events_steering_queue
ON platform_interaction_events(org_id, agent_id, session_id, accepted_owner_mutation_id, queue_ordinal)
WHERE event_kind = 'STEERING'`),
]);

const GUARDS = Object.freeze([
  object("trigger", "platform_interaction_events_birth_exact", `CREATE TRIGGER platform_interaction_events_birth_exact
BEFORE INSERT ON platform_interaction_events
WHEN NEW.delivery_state COLLATE BINARY IS NOT 'ACCEPTED'
  OR NEW.accepted_at_ms IS NOT ${NOW}
  OR NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
  OR NOT EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
      AND mutation.kind = 'TURN' AND mutation.purpose = 'INTERACTION_TURN'
      AND (
        NEW.event_kind = 'STEERING'
        OR (
          mutation.actor_assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
          AND mutation.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
          AND
          mutation.ingress_source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
          AND mutation.ingress_source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
          AND mutation.ingress_source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
          AND mutation.ingress_source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
          AND mutation.ingress_digest IS NEW.canonical_request_digest
        )
      )
  )
  OR (
    NEW.event_kind = 'STEERING'
    AND NEW.queue_ordinal IS NOT COALESCE((
      SELECT max(existing.queue_ordinal) + 1
      FROM platform_interaction_events AS existing
      WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND existing.accepted_owner_mutation_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
        AND existing.event_kind = 'STEERING'
    ), 1)
  )
BEGIN SELECT RAISE(ABORT, 'interaction-event birth is not exact'); END`),
  object("trigger", "platform_interaction_events_no_replace", `CREATE TRIGGER platform_interaction_events_no_replace
BEFORE INSERT ON platform_interaction_events
WHEN EXISTS (
  SELECT 1 FROM platform_interaction_events AS existing
  WHERE (
    existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
    AND existing.source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
    AND existing.source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
    AND existing.source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
  ) OR (
    NEW.event_kind = 'INGRESS' AND existing.event_kind = 'INGRESS'
    AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.accepted_owner_mutation_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
  ) OR (
    NEW.event_kind = 'STEERING' AND existing.event_kind = 'STEERING'
    AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.accepted_owner_mutation_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
    AND existing.queue_ordinal IS NEW.queue_ordinal
  )
)
BEGIN SELECT RAISE(ABORT, 'interaction-event occupied identity cannot be replaced'); END`),
  object("trigger", "platform_interaction_events_immutable", `CREATE TRIGGER platform_interaction_events_immutable
BEFORE UPDATE ON platform_interaction_events
WHEN NOT (
  OLD.delivery_state = 'ACCEPTED'
  AND NEW.delivery_state IN ('CONSUMED', 'UNDELIVERED')
  AND (OLD.event_kind = 'STEERING' OR NEW.delivery_state = 'CONSUMED')
  AND NEW.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
  AND NEW.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
  AND NEW.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
  AND NEW.source_application_id COLLATE BINARY IS OLD.source_application_id COLLATE BINARY
  AND NEW.source_installation_id COLLATE BINARY IS OLD.source_installation_id COLLATE BINARY
  AND NEW.source_conversation_id COLLATE BINARY IS OLD.source_conversation_id COLLATE BINARY
  AND NEW.source_event_id COLLATE BINARY IS OLD.source_event_id COLLATE BINARY
  AND NEW.event_kind COLLATE BINARY IS OLD.event_kind COLLATE BINARY
  AND NEW.canonical_request_bytes IS OLD.canonical_request_bytes
  AND NEW.canonical_request_digest IS OLD.canonical_request_digest
  AND NEW.accepted_owner_mutation_id COLLATE BINARY IS OLD.accepted_owner_mutation_id COLLATE BINARY
  AND NEW.queue_ordinal IS OLD.queue_ordinal
  AND NEW.origin_actor_id COLLATE BINARY IS OLD.origin_actor_id COLLATE BINARY
  AND NEW.origin_actor_assertion_id COLLATE BINARY IS OLD.origin_actor_assertion_id COLLATE BINARY
  AND NEW.origin_trace_id COLLATE BINARY IS OLD.origin_trace_id COLLATE BINARY
  AND NEW.accepted_at_ms IS OLD.accepted_at_ms
)
BEGIN SELECT RAISE(ABORT, 'interaction-event transition or immutable bytes changed'); END`),
  object("trigger", "platform_interaction_events_retained", `CREATE TRIGGER platform_interaction_events_retained
BEFORE DELETE ON platform_interaction_events
BEGIN SELECT RAISE(ABORT, 'interaction event is retained'); END`),
]);

export const SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS: readonly SessionInteractionEventSchemaObjectV12[] =
  Object.freeze([TABLE, ...INDEXES, ...GUARDS]);

export const SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-interaction-event-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
```

### 15/24 `src/platform/session-tree-navigation-v12-schema.ts`

SHA-256 `80450b7093bd749b40176132af19aaa609b5b89d58bb28fd7de7650810859b64`; 207 LF / 10,737 bytes.

```typescript
/** Final-v12 retained tree-navigation Request and attempt-binding parents. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionTreeNavigationSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table:
    | "platform_tree_navigation_requests"
    | "platform_tree_navigation_attempt_bindings";
  readonly sql: string;
}

function object(
  type: SessionTreeNavigationSchemaObjectV12["type"],
  name: string,
  table: SessionTreeNavigationSchemaObjectV12["table"],
  sql: string,
): SessionTreeNavigationSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const REQUEST = "platform_tree_navigation_requests";
const BINDING = "platform_tree_navigation_attempt_bindings";
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const TABLES = Object.freeze([
  object("table", REQUEST, REQUEST, `CREATE TABLE platform_tree_navigation_requests (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  navigation_request_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(navigation_request_id) = 'text'
    AND length(CAST(navigation_request_id AS BLOB)) = 26
    AND substr(navigation_request_id, 1, 4) = 'tnr_'
    AND substr(navigation_request_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  canonical_request_bytes BLOB NOT NULL CHECK (
    typeof(canonical_request_bytes) = 'blob'
    AND length(canonical_request_bytes) BETWEEN 1 AND 16760832
  ),
  canonical_request_digest BLOB NOT NULL CHECK (
    typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32
  ),
  requested_target_entry_id TEXT COLLATE BINARY,
  canonical_options_bytes BLOB NOT NULL CHECK (
    typeof(canonical_options_bytes) = 'blob' AND length(canonical_options_bytes) BETWEEN 2 AND 65536
  ),
  caller_summary_text TEXT COLLATE BINARY CHECK (
    caller_summary_text IS NULL OR (
      typeof(caller_summary_text) = 'text'
      AND length(CAST(caller_summary_text AS BLOB)) BETWEEN 1 AND 65536
      AND instr(caller_summary_text, char(0)) = 0
    )
  ),
  origin_actor_id TEXT COLLATE BINARY NOT NULL,
  origin_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  base_transcript_version INTEGER NOT NULL CHECK (
    typeof(base_transcript_version) = 'integer' AND base_transcript_version >= 0
  ),
  base_physical_head_entry_id TEXT COLLATE BINARY,
  base_semantic_leaf_entry_id TEXT COLLATE BINARY,
  first_binding_ordinal INTEGER NOT NULL CHECK (first_binding_ordinal = 1),
  accepted_at_ms INTEGER NOT NULL CHECK (typeof(accepted_at_ms) = 'integer' AND accepted_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, navigation_request_id),
  UNIQUE (navigation_request_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (origin_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    base_transcript_version, base_physical_head_entry_id
  ) REFERENCES platform_session_transcript_versions(
    org_id, agent_id, session_id,
    transcript_version, committed_transcript_head
  ),
  FOREIGN KEY (org_id, agent_id, session_id, navigation_request_id, first_binding_ordinal)
    REFERENCES platform_tree_navigation_attempt_bindings(
      org_id, agent_id, session_id, navigation_request_id, attempt_ordinal
    ) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`),
  object("table", BINDING, BINDING, `CREATE TABLE platform_tree_navigation_attempt_bindings (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  navigation_request_id TEXT COLLATE BINARY NOT NULL,
  attempt_ordinal INTEGER NOT NULL CHECK (typeof(attempt_ordinal) = 'integer' AND attempt_ordinal > 0),
  admin_mutation_id TEXT COLLATE BINARY NOT NULL,
  actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  bound_at_ms INTEGER NOT NULL CHECK (typeof(bound_at_ms) = 'integer' AND bound_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, navigation_request_id, attempt_ordinal),
  UNIQUE (org_id, agent_id, session_id, navigation_request_id, admin_mutation_id),
  UNIQUE (org_id, agent_id, session_id, admin_mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, navigation_request_id)
    REFERENCES platform_tree_navigation_requests(org_id, agent_id, session_id, navigation_request_id),
  FOREIGN KEY (org_id, agent_id, session_id, admin_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id)
) STRICT, WITHOUT ROWID`),
]);

function immutable(table: SessionTreeNavigationSchemaObjectV12["table"]): SessionTreeNavigationSchemaObjectV12 {
  return object("trigger", `${table}_immutable`, table,
    `CREATE TRIGGER ${table}_immutable BEFORE UPDATE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is immutable'); END`);
}

function retained(table: SessionTreeNavigationSchemaObjectV12["table"]): SessionTreeNavigationSchemaObjectV12 {
  return object("trigger", `${table}_retained`, table,
    `CREATE TRIGGER ${table}_retained BEFORE DELETE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is retained'); END`);
}

const GUARDS = Object.freeze([
  object("trigger", "platform_tree_navigation_requests_birth_exact", REQUEST,
    `CREATE TRIGGER platform_tree_navigation_requests_birth_exact
BEFORE INSERT ON platform_tree_navigation_requests
WHEN NEW.first_binding_ordinal IS NOT 1
  OR NEW.accepted_at_ms IS NOT ${NOW}
  OR NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND assertion.action = 'SESSION_TREE_NAVIGATION'
  )
BEGIN SELECT RAISE(ABORT, 'tree-navigation Request birth is not exact'); END`),
  object("trigger", "platform_tree_navigation_requests_no_replace", REQUEST,
    `CREATE TRIGGER platform_tree_navigation_requests_no_replace
BEFORE INSERT ON platform_tree_navigation_requests
WHEN EXISTS (
  SELECT 1 FROM platform_tree_navigation_requests AS existing
  WHERE existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
     OR (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
       AND existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation Request occupied identity cannot be replaced'); END`),
  immutable(REQUEST), retained(REQUEST),
  object("trigger", "platform_tree_navigation_attempt_bindings_birth_exact", BINDING,
    `CREATE TRIGGER platform_tree_navigation_attempt_bindings_birth_exact
BEFORE INSERT ON platform_tree_navigation_attempt_bindings
WHEN NEW.bound_at_ms IS NOT ${NOW}
  OR NEW.attempt_ordinal IS NOT COALESCE((
    SELECT max(existing.attempt_ordinal) + 1
    FROM platform_tree_navigation_attempt_bindings AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
  ), 1)
  OR NOT EXISTS (
    SELECT 1 FROM platform_tree_navigation_requests AS request
    WHERE request.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND request.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND request.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND request.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
      AND request.origin_actor_id COLLATE BINARY IS (
        SELECT assertion.actor_id FROM platform_actor_assertions AS assertion
        WHERE assertion.assertion_id COLLATE BINARY IS NEW.actor_assertion_id COLLATE BINARY
          AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
          AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
          AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
          AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
          AND assertion.action = 'SESSION_TREE_NAVIGATION'
      )
  )
BEGIN SELECT RAISE(ABORT, 'tree-navigation attempt binding is not exact'); END`),
  object("trigger", "platform_tree_navigation_attempt_bindings_no_replace", BINDING,
    `CREATE TRIGGER platform_tree_navigation_attempt_bindings_no_replace
BEFORE INSERT ON platform_tree_navigation_attempt_bindings
WHEN EXISTS (
  SELECT 1 FROM platform_tree_navigation_attempt_bindings AS existing
  WHERE (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND (
      (existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
        AND existing.attempt_ordinal IS NEW.attempt_ordinal)
      OR (existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
        AND existing.admin_mutation_id COLLATE BINARY IS NEW.admin_mutation_id COLLATE BINARY)
      OR existing.admin_mutation_id COLLATE BINARY IS NEW.admin_mutation_id COLLATE BINARY
    ))
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation binding occupied identity cannot be replaced'); END`),
  immutable(BINDING), retained(BINDING),
]);

export const SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS: readonly SessionTreeNavigationSchemaObjectV12[] =
  Object.freeze([...TABLES, ...GUARDS]);

export const SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-tree-navigation-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
```

### 16/24 `src/platform/session-genesis-v12.ts`

SHA-256 `1371195d87c769c626af29579b842352bf087a42dd31883488066d4c02f20153`; 585 LF / 31,850 bytes.

```typescript
/**
 * Final-v12 B1 Session-genesis owner.
 *
 * The module owns the two B1 physical parents and the locked ten-node
 * transaction protocol.  R supplies only its already-authenticated one-use
 * request capability and a fixed parent writer.  Neither surface exposes a
 * database handle, SQL text, a transaction callback, or a partial publisher.
 */
import { types as nativeTypes } from "node:util";
import { createHash } from "node:crypto";
import type {
  RegistrySessionGenesisRequestAcceptorV12,
  RegistrySessionGenesisRequestV12,
  RegistrySessionGenesisResultV12,
} from "./registry-admin-policy-v12.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface B1SessionGenesisSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function schemaObject(
  type: B1SessionGenesisSchemaObjectV12["type"],
  name: string,
  table: string,
  sql: string,
): B1SessionGenesisSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const LAZY_SCOPE = "platform_session_lazy_scopes";
const WORKSPACE_ALLOCATOR = "platform_workspace_generation_allocators";

const TABLES = Object.freeze([
  schemaObject("table", LAZY_SCOPE, LAZY_SCOPE, `CREATE TABLE platform_session_lazy_scopes (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind = 'SESSION_LAZY'),
  state TEXT COLLATE BINARY NOT NULL CHECK (state = 'IDLE'),
  scope_epoch INTEGER NOT NULL CHECK (typeof(scope_epoch) = 'integer' AND scope_epoch = 0),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id)
) STRICT, WITHOUT ROWID`),
  schemaObject("table", WORKSPACE_ALLOCATOR, WORKSPACE_ALLOCATOR,
    `CREATE TABLE platform_workspace_generation_allocators (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  next_manifest_generation INTEGER NOT NULL CHECK (
    typeof(next_manifest_generation) = 'integer' AND next_manifest_generation > 0
  ),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id)
) STRICT, WITHOUT ROWID`),
]);

const TRIGGERS = Object.freeze([
  schemaObject("trigger", "platform_session_lazy_scopes_birth_no_replace", LAZY_SCOPE,
    `CREATE TRIGGER platform_session_lazy_scopes_birth_no_replace
BEFORE INSERT ON platform_session_lazy_scopes
WHEN NEW.scope_kind COLLATE BINARY IS NOT 'SESSION_LAZY'
  OR NEW.state COLLATE BINARY IS NOT 'IDLE'
  OR NEW.scope_epoch IS NOT 0
  OR EXISTS (
    SELECT 1 FROM platform_session_lazy_scopes AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
  )
BEGIN
  SELECT RAISE(ABORT, 'B1 Session-lazy scope birth is not exact');
END`),
  schemaObject("trigger", "platform_session_lazy_scopes_immutable", LAZY_SCOPE,
    `CREATE TRIGGER platform_session_lazy_scopes_immutable
BEFORE UPDATE ON platform_session_lazy_scopes
BEGIN
  SELECT RAISE(ABORT, 'B1 Session-lazy scope is immutable');
END`),
  schemaObject("trigger", "platform_session_lazy_scopes_retained", LAZY_SCOPE,
    `CREATE TRIGGER platform_session_lazy_scopes_retained
BEFORE DELETE ON platform_session_lazy_scopes
BEGIN
  SELECT RAISE(ABORT, 'B1 Session-lazy scope is retained');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocators_birth_no_replace", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_birth_no_replace
BEFORE INSERT ON platform_workspace_generation_allocators
WHEN NEW.next_manifest_generation IS NOT 1
  OR EXISTS (
    SELECT 1 FROM platform_workspace_generation_allocators AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
  )
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator birth is not exact');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocators_identity_immutable", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_identity_immutable
BEFORE UPDATE ON platform_workspace_generation_allocators
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator identity is immutable');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocators_retained", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_retained
BEFORE DELETE ON platform_workspace_generation_allocators
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator is retained');
END`),
]);

export const B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS: readonly B1SessionGenesisSchemaObjectV12[] =
  Object.freeze([...TABLES, ...TRIGGERS]);

export const B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "b1-session-genesis-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export type B1GenesisRawValueV12 = Readonly<{
  storageClass: "null" | "integer" | "text" | "blob";
  value: null | bigint | Uint8Array;
}>;
export type B1GenesisRawRowV12 = Readonly<Record<string, B1GenesisRawValueV12>>;
/** Fully stepped fixed RAW1 projections, including target/conflict occupants. */
export interface B1GenesisRawGraphV12 {
  readonly operation: readonly B1GenesisRawRowV12[];
  readonly assertion: readonly B1GenesisRawRowV12[];
  readonly session: readonly B1GenesisRawRowV12[];
  readonly transcript: readonly B1GenesisRawRowV12[];
  readonly workspace: readonly B1GenesisRawRowV12[];
  readonly execution: readonly B1GenesisRawRowV12[];
  readonly lazy: readonly B1GenesisRawRowV12[];
  readonly allocator: readonly B1GenesisRawRowV12[];
  readonly audit: readonly B1GenesisRawRowV12[];
  readonly binding: readonly B1GenesisRawRowV12[];
}

export type SessionGenesisClassificationV12 =
  | "CLEAN_PRESTATE"
  | "COMPLETE"
  | "CORRUPT";

export interface B1SessionGenesisObservationV12 {
  readonly kind: "B1_SESSION_GENESIS_OBSERVATION_V12";
}

type NativeValue = null | bigint | string | Uint8Array;
type NativeRow = Readonly<Record<string, NativeValue>>;
type StoredGenesisResult = Omit<RegistrySessionGenesisResultV12, "kind">;
const observations = new WeakMap<B1SessionGenesisObservationV12, Readonly<{
  request: RegistrySessionGenesisRequestV12;
  classification: SessionGenesisClassificationV12;
  result: StoredGenesisResult | null;
}>>();
const GENESIS_NODES = Object.freeze([
  "operation", "assertion", "session", "transcript", "workspace", "execution",
  "lazy", "allocator", "audit", "binding",
] as const);

function dataRecord(value: unknown, keys?: readonly string[]): Record<string, unknown> {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      Object.getPrototypeOf(value) !== null || !Object.isFrozen(value)) throw new TypeError("invalid B1 RAW1 record");
  const names = Reflect.ownKeys(value);
  if (names.some((key) => typeof key !== "string") ||
      (keys && (names.length !== keys.length || keys.some((key) => !names.includes(key))))) {
    throw new TypeError("invalid B1 RAW1 columns");
  }
  for (const key of names) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (!("value" in descriptor) || !descriptor.enumerable) throw new TypeError("B1 RAW1 accessor");
  }
  return value as Record<string, unknown>;
}

function dataArray(value: unknown): readonly unknown[] {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      !Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || !Object.isFrozen(value)) {
    throw new TypeError("invalid B1 RAW1 array");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1) throw new TypeError("B1 RAW1 sparse or extended array");
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) throw new TypeError("B1 RAW1 array accessor");
  }
  return value;
}

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype) as object;
const backingBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;
const backingOffset = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;
const backingLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;
const resizableBuffer = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;
function fixedBytes(value: unknown): Uint8Array {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      !nativeTypes.isUint8Array(value)) throw new TypeError("invalid B1 RAW1 bytes");
  const buffer = backingBuffer.call(value) as ArrayBuffer;
  if (nativeTypes.isSharedArrayBuffer(buffer) || resizableBuffer.call(buffer)) throw new TypeError("invalid B1 RAW1 byte backing");
  return new Uint8Array(new Uint8Array(buffer, backingOffset.call(value) as number, backingLength.call(value) as number));
}

function nativeRow(value: unknown): NativeRow {
  const raw = dataRecord(value);
  const row = Object.create(null) as Record<string, NativeValue>;
  for (const key of Object.keys(raw)) {
    const cell = dataRecord(raw[key], ["storageClass", "value"]);
    if (cell.storageClass === "null" && cell.value === null) row[key] = null;
    else if (cell.storageClass === "integer" && typeof cell.value === "bigint" &&
        cell.value >= -9223372036854775808n && cell.value <= 9223372036854775807n) row[key] = cell.value;
    else if (cell.storageClass === "blob") row[key] = fixedBytes(cell.value);
    else if (cell.storageClass === "text") {
      const bytes = fixedBytes(cell.value);
      const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
      if (!Buffer.from(text, "utf8").equals(bytes) || text.includes("\0")) throw new TypeError("invalid B1 native TEXT");
      row[key] = text;
    } else throw new TypeError("invalid B1 native storage class/value");
  }
  return Object.freeze(row);
}

function exactRow(row: NativeRow, expected: NativeRow): void {
  const keys = Object.keys(expected);
  if (Object.keys(row).length !== keys.length) throw new TypeError("B1 graph projection is not complete");
  for (const key of keys) {
    const actual = row[key];
    const wanted = expected[key];
    if (wanted instanceof Uint8Array) {
      if (!(actual instanceof Uint8Array) || !Buffer.from(wanted).equals(actual)) throw new TypeError(`B1 byte mismatch: ${key}`);
    } else if (actual !== wanted) throw new TypeError(`B1 correlation mismatch: ${key}`);
  }
}

function positive(value: NativeValue | undefined): bigint {
  if (typeof value !== "bigint" || value < 1n || value > 9223372036854775807n) throw new TypeError("B1 positive INTEGER required");
  return value;
}

// This is the frozen R encoding, not a new request or fact-identity domain.
function frame(value: string | Uint8Array): Uint8Array {
  const bytes = typeof value === "string" ? Buffer.from(value, "utf8") : fixedBytes(value);
  const prefix = new Uint8Array(4);
  new DataView(prefix.buffer).setUint32(0, bytes.length, false);
  return Buffer.concat([prefix, bytes]);
}
function integerBytes(value: bigint): Uint8Array {
  if (value < 0n || value > 9223372036854775807n) throw new TypeError("B1 framed integer outside int64");
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigUint64(0, value, false);
  return bytes;
}
function verifyPreparedBytes(request: RegistrySessionGenesisRequestV12, assertion: NativeRow, service: string): void {
  const optionalRevision = (column: string) => Buffer.concat([Buffer.from([1]), integerBytes(positive(assertion[column]))]);
  const title = request.title === null ? Buffer.from([0]) : Buffer.concat([Buffer.from([1]), frame(request.title)]);
  const body = Buffer.concat([Buffer.from("agent-platform/registry-request/create-session/v1\0"),
    frame(request.conversationId), frame(request.agentId), title]);
  const target = Buffer.concat([Buffer.from([0x0b]), frame(request.conversationId), frame(request.agentId),
    frame(request.sessionId), title, integerBytes(request.configVersion), frame(request.configurationDigest), frame(request.resolvedBundleDigest)]);
  const fact = Buffer.concat([Buffer.from("agent-platform/registry-fact-identity/v1\0"), frame(service),
    frame(request.applicationId), frame(request.installationId), frame("SESSION_CREATE"),
    frame(assertion.matched_subject_kind as string), frame(assertion.matched_subject_issuer as string),
    frame(assertion.matched_subject_id as string), integerBytes(positive(assertion.authorization_revision)),
    optionalRevision("conversation_revision"), optionalRevision("conversation_agent_revision"),
    optionalRevision("interaction_grant_revision"), Buffer.from([0, 0]), frame(target)]);
  if (!body.equals(fixedBytes(request.operation.requestCanonicalBytes)) ||
      !createHash("sha256").update(body).digest().equals(fixedBytes(request.operation.requestDigest)) ||
      !fact.equals(fixedBytes(request.operation.factIdentityCanonicalBytes))) {
    throw new TypeError("B1 stored graph differs from the exact frozen R request or fact bytes");
  }
}

/** Verify every intrinsic ten-node column and request correlation before sealing. */
function validateCompleteGraph(request: RegistrySessionGenesisRequestV12, rows: readonly NativeRow[]): StoredGenesisResult {
  const [operation, assertion, session, transcript, workspace, execution, lazy, allocator, audit, binding] = rows as
    readonly [NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow];
  const handle = request.operation;
  const actor = request.request;
  const scope = { org_id: request.orgId, agent_id: request.agentId, session_id: request.sessionId };
  const web = { application_id: request.applicationId, installation_id: request.installationId, conversation_id: request.conversationId };
  const configuration = Buffer.from(request.configurationDigest).toString("hex");
  const bundle = Buffer.from(request.resolvedBundleDigest).toString("hex");
  if (handle.action !== "SESSION_CREATE" || handle.factKind !== "SESSION_BINDING" ||
      handle.orgId !== scope.org_id || handle.agentId !== scope.agent_id || handle.sessionId !== scope.session_id ||
      handle.applicationId !== web.application_id || handle.installationId !== web.installation_id ||
      handle.conversationId !== web.conversation_id || actor.orgId !== scope.org_id ||
      actor.applicationId !== web.application_id || actor.installationId !== web.installation_id ||
      actor.actorId !== handle.actorId || actor.authSessionId !== handle.authSessionId ||
      configuration.length !== 64 || bundle.length !== 64) throw new TypeError("B1 request correlation differs");
  for (const [value, prefix] of [[scope.agent_id, "agt"], [scope.session_id, "ses"], [web.installation_id, "ins"],
    [web.conversation_id, "cnv"], [actor.actorId, "act"], [actor.authSessionId, "was"],
    [handle.operationId, "rwo"], [handle.assertionId, "asn"], [handle.auditEventId, "aud"], [handle.traceId, "trc"]] as const) {
    if (!new RegExp(`^${prefix}_[A-Za-z0-9_-]{22}$`, "u").test(value)) throw new TypeError("B1 identity grammar differs");
  }
  positive(request.configVersion);
  const time = operation.committed_at_ms;
  const service = operation.executor_service_principal_id;
  if (typeof time !== "bigint" || time < 0n || time < handle.issuedAtMs || time >= handle.expiresAtMs ||
      handle.expiresAtMs - handle.issuedAtMs < 1n || handle.expiresAtMs - handle.issuedAtMs > 300000n ||
      typeof service !== "string" || Buffer.byteLength(service) < 1 || Buffer.byteLength(service) > 1024) {
    throw new TypeError("B1 operation time or executor differs");
  }
  exactRow(operation, {
    operation_id: handle.operationId, ...scope, ...web, auth_session_id: actor.authSessionId, actor_id: actor.actorId,
    authorizing_action: "SESSION_CREATE", fact_kind: "SESSION_BINDING", canonical_request_bytes: handle.requestCanonicalBytes,
    canonical_request_digest: handle.requestDigest, assertion_id: handle.assertionId, audit_event_id: handle.auditEventId,
    trace_id: handle.traceId, executor_service_principal_id: service, issued_at_ms: handle.issuedAtMs,
    expires_at_ms: handle.expiresAtMs, committed_at_ms: time, config_version: request.configVersion,
    configuration_digest: configuration, resolved_bundle_digest: bundle, session_binding_fact_operation_id: handle.operationId,
    target_admin_action: null, target_interaction_action: null, subject_kind: null, subject_issuer: null, subject_id: null,
    desired_status: null, expected_revision: null, resulting_revision: null, expected_agent_current_config_version: null,
    expected_agent_next_config_version: null, expected_agent_row_version: null, expected_agent_display_name: null,
    expected_agent_status: null, expected_agent_creator_actor_id: null, expected_agent_creator_assertion_id: null,
    expected_agent_creator_trace_id: null, expected_agent_created_at_ms: null, expected_agent_updated_at_ms: null,
    asset_version_id: null, asset_kind: null, asset_digest: null, agent_fact_assertion_id: null,
    org_grant_fact_operation_id: null, agent_grant_fact_operation_id: null, config_fact_assertion_id: null,
    asset_fact_assertion_id: null, conversation_fact_operation_id: null, conversation_agent_fact_operation_id: null,
    interaction_grant_fact_operation_id: null,
  });
  const subject = assertion.matched_subject_kind;
  const issuer = assertion.matched_subject_issuer;
  const subjectId = assertion.matched_subject_id;
  if (subject === "ACTOR") {
    if (issuer !== "" || subjectId !== actor.actorId) throw new TypeError("B1 ACTOR subject mismatch");
  } else if ((subject !== "GROUP" && subject !== "ROLE") || typeof issuer !== "string" ||
      typeof subjectId !== "string" || Buffer.byteLength(issuer) < 1 || Buffer.byteLength(issuer) > 1024 ||
      Buffer.byteLength(subjectId) < 1 || Buffer.byteLength(subjectId) > 1024) throw new TypeError("B1 subject mismatch");
  const assertionExpiry = assertion.expires_at_ms;
  if (typeof assertionExpiry !== "bigint" || assertionExpiry <= time || assertionExpiry - time > 300000n ||
      assertionExpiry > actor.expiresAtMs) throw new TypeError("B1 assertion validity differs");
  const grantRevision = positive(assertion.interaction_grant_revision);
  exactRow(assertion, {
    assertion_id: handle.assertionId, ...scope, ...web, auth_session_id: actor.authSessionId, actor_id: actor.actorId,
    write_operation_id: handle.operationId, action: "SESSION_CREATE", authorization_plane: "INTERACTION",
    authorizing_action: "SESSION_CREATE", matched_subject_kind: subject, matched_subject_issuer: issuer,
    matched_subject_id: subjectId, authorization_revision: grantRevision,
    conversation_revision: positive(assertion.conversation_revision),
    conversation_agent_revision: positive(assertion.conversation_agent_revision), interaction_grant_revision: grantRevision,
    expected_target_revision: null, expected_agent_row_version: null, trace_id: handle.traceId,
    expires_at_ms: assertionExpiry, created_at_ms: time,
  });
  verifyPreparedBytes(request, assertion, service);
  exactRow(session, { ...scope, title: request.title, status: "ACTIVE", created_config_version: request.configVersion,
    created_configuration_digest: configuration, created_resolved_bundle_digest: bundle, created_by_actor_id: actor.actorId,
    created_by_actor_assertion_id: handle.assertionId, created_trace_id: handle.traceId, created_at_ms: time });
  exactRow(transcript, { ...scope, transcript_version: 0n, committed_transcript_head: null, publication_mutation_id: null });
  exactRow(workspace, { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null });
  exactRow(execution, { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null,
    current_generation: null, next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null,
    current_turn_id: null, current_admin_operation_id: null, committed_transcript_head: null, transcript_version: 0n,
    workspace_manifest_id: null, workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: time });
  exactRow(lazy, { ...scope, scope_kind: "SESSION_LAZY", state: "IDLE", scope_epoch: 0n, created_at_ms: time });
  exactRow(allocator, { ...scope, next_manifest_generation: 1n, created_at_ms: time });
  exactRow(audit, { audit_event_id: handle.auditEventId, actor_assertion_id: handle.assertionId,
    write_operation_id: handle.operationId, audit_action: "SESSION_CREATED", ...scope, ...web, actor_id: actor.actorId,
    executor_service_principal_id: service, trace_id: handle.traceId, created_at_ms: time, fact_revision: null,
    config_version: request.configVersion, configuration_digest: configuration, resolved_bundle_digest: bundle,
    asset_version_id: null, asset_kind: null, asset_digest: null, policy_action: null, subject_kind: null,
    subject_issuer: null, subject_id: null, resulting_status: null });
  exactRow(binding, { ...scope, ...web, write_operation_id: handle.operationId });
  return Object.freeze({ operationId: operation.operation_id as string, orgId: binding.org_id as string,
    agentId: binding.agent_id as string, sessionId: binding.session_id as string, applicationId: binding.application_id as string,
    installationId: binding.installation_id as string, conversationId: binding.conversation_id as string,
    configVersion: (session.created_config_version as bigint).toString(), configurationDigest: session.created_configuration_digest as string,
    resolvedBundleDigest: session.created_resolved_bundle_digest as string });
}

export function sealSessionGenesisObservationV12(
  request: RegistrySessionGenesisRequestV12,
  graph: B1GenesisRawGraphV12,
): B1SessionGenesisObservationV12 {
  let classification: SessionGenesisClassificationV12 = "CORRUPT";
  let result: StoredGenesisResult | null = null;
  try {
    const raw = dataRecord(graph, GENESIS_NODES);
    const rows = GENESIS_NODES.map((name) => dataArray(raw[name]).map(nativeRow));
    if (rows.every((node) => node.length === 0)) classification = "CLEAN_PRESTATE";
    else if (rows.every((node) => node.length === 1)) {
      result = validateCompleteGraph(request, rows.map((node) => node[0]!));
      classification = "COMPLETE";
    }
  } catch { /* A complete obtained snapshot with invalid native values is corruption. */ }
  const observation = Object.freeze({
    kind: "B1_SESSION_GENESIS_OBSERVATION_V12" as const,
  });
  observations.set(observation, Object.freeze({ request, classification, result }));
  return observation;
}

export function classifySessionGenesisV12(
  observation: B1SessionGenesisObservationV12,
): SessionGenesisClassificationV12 {
  const stored = observations.get(observation);
  if (!stored) throw new TypeError("B1 observation was not sealed by its owner");
  return stored.classification;
}

function exactObservation(observation: B1SessionGenesisObservationV12, request: RegistrySessionGenesisRequestV12) {
  const stored = observations.get(observation);
  if (!stored || stored.request !== request) throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 observation belongs to another request");
  return stored;
}

/** Fixed parent methods are provider-owned.  Their order is the B1 authority order. */
export interface B1SessionGenesisDatabaseV12 {
  beginImmediate(): void;
  observeExactGraph(request: RegistrySessionGenesisRequestV12): B1SessionGenesisObservationV12;
  writeCompletedOperation(request: RegistrySessionGenesisRequestV12): void;
  writeActorAssertion(request: RegistrySessionGenesisRequestV12): void;
  writeProductSession(request: RegistrySessionGenesisRequestV12): void;
  writeTranscriptGenesis(request: RegistrySessionGenesisRequestV12): void;
  writeWorkspaceGenesis(request: RegistrySessionGenesisRequestV12): void;
  writeFreshSessionExecution(request: RegistrySessionGenesisRequestV12): void;
  writeSessionLazyScope(request: RegistrySessionGenesisRequestV12): void;
  writeWorkspaceGenerationAllocator(request: RegistrySessionGenesisRequestV12): void;
  writeSessionCreatedAudit(request: RegistrySessionGenesisRequestV12): void;
  writeWebSessionBindingLast(request: RegistrySessionGenesisRequestV12): void;
  /** Every outcome closes or discards the transaction-bearing connection before return. */
  commit(): "COMMITTED" | "KNOWN_ROLLBACK" | "UNKNOWN";
  rollback(): void;
}

export class B1SessionGenesisErrorV12 extends Error {
  constructor(
    readonly code:
      | "INVALID_ROLE"
      | "ALREADY_EXISTS"
      | "STORED_CORRUPTION"
      | "WRITE_FAILED"
      | "COMMIT_OUTCOME_UNKNOWN",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "B1SessionGenesisErrorV12";
  }
}

export interface B1SessionGenesisRoleV12 {
  writeSessionGenesisV12(requestCapability: unknown): Promise<RegistrySessionGenesisResultV12>;
  classifySessionGenesisV12(requestCapability: unknown): SessionGenesisClassificationV12;
  close(): void;
}

/**
 * Mint the sole B1 role for one provider.  Receiver identity, role lifetime and
 * the R-issued request's one-use identity are all checked before backend work.
 */
export function createB1SessionGenesisRoleV12(
  database: B1SessionGenesisDatabaseV12,
  requestAcceptor: RegistrySessionGenesisRequestAcceptorV12,
): B1SessionGenesisRoleV12 {
  const consumedCapabilities = new WeakSet<object>();
  let closed = false;
  const accept = (capability: unknown): RegistrySessionGenesisRequestV12 => {
    if (closed) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 role is closed");
    if ((typeof capability !== "object" && typeof capability !== "function") || capability === null) {
      throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 request capability has no identity");
    }
    if (consumedCapabilities.has(capability)) {
      throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 request capability was already consumed");
    }
    const request = requestAcceptor.accept(capability);
    consumedCapabilities.add(capability);
    return request;
  };

  const facade = Object.create(null) as B1SessionGenesisRoleV12;
  Object.defineProperties(facade, {
    writeSessionGenesisV12: {
      enumerable: true,
      value: async function writeSessionGenesisV12(
        this: B1SessionGenesisRoleV12,
        capability: unknown,
      ): Promise<RegistrySessionGenesisResultV12> {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        const request = accept(capability);
        database.beginImmediate();
        let transactionOpen = true;
        try {
          const before = exactObservation(database.observeExactGraph(request), request);
          if (before.classification === "COMPLETE") {
            const result = Object.freeze({ ...before.result!, kind: "REPLAYED" as const });
            database.rollback();
            transactionOpen = false;
            return result;
          }
          if (before.classification === "CORRUPT") {
            throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 ten-node graph is partial or mismatched");
          }
          database.writeCompletedOperation(request);
          database.writeActorAssertion(request);
          database.writeProductSession(request);
          database.writeTranscriptGenesis(request);
          database.writeWorkspaceGenesis(request);
          database.writeFreshSessionExecution(request);
          database.writeSessionLazyScope(request);
          database.writeWorkspaceGenerationAllocator(request);
          database.writeSessionCreatedAudit(request);
          database.writeWebSessionBindingLast(request);
          const after = exactObservation(database.observeExactGraph(request), request);
          if (after.classification !== "COMPLETE") {
            throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 graph did not close before COMMIT");
          }
          const result = Object.freeze({ ...after.result!, kind: "CREATED" as const });
          // The COMMIT port owns connection disposal from dispatch onward. An
          // exception or malformed response cannot prove rollback or success.
          transactionOpen = false;
          let commitOutcome: ReturnType<B1SessionGenesisDatabaseV12["commit"]>;
          try {
            commitOutcome = database.commit();
          } catch (cause) {
            throw new B1SessionGenesisErrorV12(
              "COMMIT_OUTCOME_UNKNOWN",
              "B1 COMMIT did not return a closed outcome; fresh reopen is required",
              { cause },
            );
          }
          if (commitOutcome !== "COMMITTED" && commitOutcome !== "KNOWN_ROLLBACK") {
            throw new B1SessionGenesisErrorV12(
              "COMMIT_OUTCOME_UNKNOWN",
              "B1 COMMIT outcome is unknown or invalid; fresh reopen is required",
            );
          }
          if (commitOutcome === "KNOWN_ROLLBACK") {
            throw new B1SessionGenesisErrorV12(
              "WRITE_FAILED",
              "B1 COMMIT is known not to have committed",
            );
          }
          return result;
        } catch (cause) {
          if (transactionOpen) {
            try { database.rollback(); } catch { /* preserve the primary failure */ }
          }
          if (cause instanceof B1SessionGenesisErrorV12) throw cause;
          throw new B1SessionGenesisErrorV12("WRITE_FAILED", "B1 Session genesis failed", { cause });
        }
      },
    },
    classifySessionGenesisV12: {
      enumerable: true,
      value: function classify(
        this: B1SessionGenesisRoleV12,
        capability: unknown,
      ): SessionGenesisClassificationV12 {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        const request = accept(capability);
        database.beginImmediate();
        try {
          const classification = exactObservation(database.observeExactGraph(request), request).classification;
          database.rollback();
          return classification;
        } catch (cause) {
          try { database.rollback(); } catch { /* preserve the primary failure */ }
          throw cause;
        }
      },
    },
    close: {
      enumerable: true,
      value: function close(this: B1SessionGenesisRoleV12): void {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        closed = true;
      },
    },
  });
  return Object.freeze(facade);
}
```

### 17/24 `src/platform/assertion-consumption-v12.ts`

SHA-256 `dd4e0a6b1923b3f3b1ecf7bb283ccc5c441929593288ee76a3367a88e0208ceb`; 352 LF / 16,988 bytes.

```typescript
/** Final-v12 B2 assertion-consumption owner. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface AssertionConsumptionSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function schemaObject(
  type: AssertionConsumptionSchemaObjectV12["type"],
  name: string,
  table: string,
  sql: string,
): AssertionConsumptionSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const TABLE_NAME = "platform_actor_assertion_consumptions";
const DATABASE_NOW_MS_SQL = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

const TABLE = schemaObject("table", TABLE_NAME, TABLE_NAME,
  `CREATE TABLE platform_actor_assertion_consumptions (
  assertion_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  consumer_kind TEXT COLLATE BINARY NOT NULL CHECK (consumer_kind IN ('MUTATION', 'STEERING_EVENT')),
  consumer_mutation_id TEXT COLLATE BINARY,
  consumer_source_application_id TEXT COLLATE BINARY,
  consumer_source_installation_id TEXT COLLATE BINARY,
  consumer_source_conversation_id TEXT COLLATE BINARY,
  consumer_source_event_id TEXT COLLATE BINARY,
  consumed_at_ms INTEGER NOT NULL CHECK (typeof(consumed_at_ms) = 'integer' AND consumed_at_ms >= 0),
  PRIMARY KEY (assertion_id),
  UNIQUE (org_id, agent_id, session_id, consumer_mutation_id),
  UNIQUE (
    org_id, agent_id, session_id,
    consumer_source_application_id, consumer_source_installation_id,
    consumer_source_conversation_id, consumer_source_event_id
  ),
  FOREIGN KEY (assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, consumer_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    consumer_source_application_id, consumer_source_installation_id,
    consumer_source_conversation_id, consumer_source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (
      consumer_kind = 'MUTATION'
      AND consumer_mutation_id IS NOT NULL
      AND consumer_source_application_id IS NULL
      AND consumer_source_installation_id IS NULL
      AND consumer_source_conversation_id IS NULL
      AND consumer_source_event_id IS NULL
    )
    OR (
      consumer_kind = 'STEERING_EVENT'
      AND consumer_mutation_id IS NULL
      AND consumer_source_application_id IS NOT NULL
      AND consumer_source_installation_id IS NOT NULL
      AND consumer_source_conversation_id IS NOT NULL
      AND consumer_source_event_id IS NOT NULL
    )
  )
) STRICT, WITHOUT ROWID`);

const NO_REPLACE = schemaObject("trigger", "platform_actor_assertion_consumptions_birth_no_replace", TABLE_NAME,
  `CREATE TRIGGER platform_actor_assertion_consumptions_birth_no_replace
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumed_at_ms IS NOT ${DATABASE_NOW_MS_SQL}
  OR EXISTS (
    SELECT 1 FROM platform_actor_assertion_consumptions AS existing
    WHERE existing.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
       OR (
         NEW.consumer_mutation_id IS NOT NULL
         AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
         AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
         AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
         AND existing.consumer_mutation_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
       )
       OR (
         NEW.consumer_source_event_id IS NOT NULL
         AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
         AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
         AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
         AND existing.consumer_source_application_id COLLATE BINARY IS NEW.consumer_source_application_id COLLATE BINARY
         AND existing.consumer_source_installation_id COLLATE BINARY IS NEW.consumer_source_installation_id COLLATE BINARY
         AND existing.consumer_source_conversation_id COLLATE BINARY IS NEW.consumer_source_conversation_id COLLATE BINARY
         AND existing.consumer_source_event_id COLLATE BINARY IS NEW.consumer_source_event_id COLLATE BINARY
       )
  )
BEGIN
  SELECT RAISE(ABORT, 'B2 assertion consumption birth or conflict domain is not exact');
END`);

const REVERSE_GUARDS = Object.freeze([
  schemaObject("trigger", "b2_mutation_consumption_parent_exact", TABLE_NAME,
    `CREATE TRIGGER b2_mutation_consumption_parent_exact
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND NOT EXISTS (
    SELECT 1 FROM mutations AS mutation
    JOIN platform_actor_assertions AS assertion
      ON assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND (
        (mutation.kind = 'TURN' AND assertion.action = 'SESSION_MESSAGE')
        OR (mutation.kind = 'ADMIN' AND mutation.purpose = 'RESUME_EVENT'
          AND assertion.action = 'SESSION_RESUME')
        OR (mutation.kind = 'ADMIN' AND mutation.purpose = 'TREE_NAVIGATION'
          AND assertion.action = 'SESSION_TREE_NAVIGATION')
      )
  )
BEGIN SELECT RAISE(ABORT, 'B2 mutation consumption parent is not exact'); END`),
  schemaObject("trigger", "b2_reverse_resume_mutation", TABLE_NAME,
    `CREATE TRIGGER b2_reverse_resume_mutation
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.kind = 'ADMIN' AND mutation.purpose = 'RESUME_EVENT'
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
  )
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_RESUME'
  )
BEGIN SELECT RAISE(ABORT, 'B2 resume mutation reverse relation is not exact'); END`),
  schemaObject("trigger", "b2_reverse_steering_event", TABLE_NAME,
    `CREATE TRIGGER b2_reverse_steering_event
BEFORE INSERT ON platform_interaction_events
WHEN NEW.event_kind = 'STEERING'
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertion_consumptions AS consumption
    JOIN platform_actor_assertions AS assertion
      ON assertion.assertion_id COLLATE BINARY IS consumption.assertion_id COLLATE BINARY
    WHERE consumption.consumer_kind = 'STEERING_EVENT'
      AND consumption.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND consumption.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND consumption.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND consumption.consumer_source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
      AND consumption.consumer_source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
      AND consumption.consumer_source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
      AND consumption.consumer_source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
      AND consumption.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND NEW.origin_actor_id COLLATE BINARY IS assertion.actor_id COLLATE BINARY
      AND NEW.origin_trace_id COLLATE BINARY IS assertion.trace_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
BEGIN SELECT RAISE(ABORT, 'B2 steering-event reverse relation is not exact'); END`),
  schemaObject("trigger", "b2_steering_consumption_parent_exact", TABLE_NAME,
    `CREATE TRIGGER b2_steering_consumption_parent_exact
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'STEERING_EVENT'
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
BEGIN SELECT RAISE(ABORT, 'B2 steering consumption assertion parent is not exact'); END`),
  schemaObject("trigger", "b2_reverse_tree_mutation", TABLE_NAME,
    `CREATE TRIGGER b2_reverse_tree_mutation
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.kind = 'ADMIN' AND mutation.purpose = 'TREE_NAVIGATION'
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
  )
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_TREE_NAVIGATION'
  )
BEGIN SELECT RAISE(ABORT, 'B2 tree-navigation mutation reverse relation is not exact'); END`),
  schemaObject("trigger", "b2_reverse_turn_mutation", TABLE_NAME,
    `CREATE TRIGGER b2_reverse_turn_mutation
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.kind = 'TURN'
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
  )
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
BEGIN SELECT RAISE(ABORT, 'B2 Turn mutation reverse relation is not exact'); END`),
]);

const IMMUTABLE = schemaObject("trigger", "platform_actor_assertion_consumptions_immutable", TABLE_NAME,
  `CREATE TRIGGER platform_actor_assertion_consumptions_immutable
BEFORE UPDATE ON platform_actor_assertion_consumptions
BEGIN SELECT RAISE(ABORT, 'B2 assertion consumption is immutable'); END`);
const RETAINED = schemaObject("trigger", "platform_actor_assertion_consumptions_retained", TABLE_NAME,
  `CREATE TRIGGER platform_actor_assertion_consumptions_retained
BEFORE DELETE ON platform_actor_assertion_consumptions
BEGIN SELECT RAISE(ABORT, 'B2 assertion consumption is retained'); END`);

export const ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS: readonly AssertionConsumptionSchemaObjectV12[] =
  Object.freeze([TABLE, NO_REPLACE, ...REVERSE_GUARDS, IMMUTABLE, RETAINED]);

export const ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "assertion-consumption-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export type AssertionConsumptionInputV12 = Readonly<{
  assertionId: string;
  orgId: string;
  agentId: string;
  sessionId: string;
} & (
  | { consumerKind: "MUTATION"; consumerMutationId: string }
  | {
      consumerKind: "STEERING_EVENT";
      sourceApplicationId: string;
      sourceInstallationId: string;
      sourceConversationId: string;
      sourceEventId: string;
    }
)>;

export interface AssertionConsumptionRoleV12 {
  consumeAssertionV12(input: AssertionConsumptionInputV12): void;
  classifyAssertionConsumptionV12(): Readonly<{
    readonly mutationCount: number;
    readonly steeringEventCount: number;
  }>;
  close(): void;
}

export interface AssertionConsumptionFixedStatementsV12 {
  insertConsumption(input: AssertionConsumptionInputV12): void;
  readExactCounts(): Readonly<{
    readonly mutationCount: number;
    readonly steeringEventCount: number;
  }>;
}

export function createAssertionConsumptionRoleV12(
  statements: AssertionConsumptionFixedStatementsV12,
  scope: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
  }>,
): AssertionConsumptionRoleV12 {
  const exactScope = Object.freeze({
    orgId: scope.orgId,
    agentId: scope.agentId,
    sessionId: scope.sessionId,
  });
  if ([exactScope.orgId, exactScope.agentId, exactScope.sessionId].some(
    (value) => typeof value !== "string" || value.length === 0 || value.includes("\0"),
  )) throw new TypeError("B2 role requires one exact non-empty Session scope");
  let closed = false;
  const facade = Object.create(null) as AssertionConsumptionRoleV12;
  Object.defineProperties(facade, {
    consumeAssertionV12: {
      enumerable: true,
      value: function consumeAssertionV12(
        this: AssertionConsumptionRoleV12,
        input: AssertionConsumptionInputV12,
      ): void {
        if (this !== facade || closed) throw new TypeError("invalid or closed B2 role");
        if (input.orgId !== exactScope.orgId || input.agentId !== exactScope.agentId ||
            input.sessionId !== exactScope.sessionId) {
          throw new TypeError("B2 assertion consumption is outside the role's exact Session");
        }
        statements.insertConsumption(Object.freeze({ ...input }));
      },
    },
    classifyAssertionConsumptionV12: {
      enumerable: true,
      value: function classifyAssertionConsumptionV12(
        this: AssertionConsumptionRoleV12,
      ): Readonly<{ readonly mutationCount: number; readonly steeringEventCount: number }> {
        if (this !== facade || closed) throw new TypeError("invalid or closed B2 role");
        const counts = statements.readExactCounts();
        if (!Number.isSafeInteger(counts.mutationCount) || counts.mutationCount < 0 ||
            !Number.isSafeInteger(counts.steeringEventCount) || counts.steeringEventCount < 0) {
          throw new TypeError("B2 fixed count projection is corrupt");
        }
        return Object.freeze({
          mutationCount: counts.mutationCount,
          steeringEventCount: counts.steeringEventCount,
        });
      },
    },
    close: {
      enumerable: true,
      value: function close(this: AssertionConsumptionRoleV12): void {
        if (this !== facade) throw new TypeError("invalid B2 role receiver");
        closed = true;
      },
    },
  });
  return Object.freeze(facade);
}
```

### 18/24 `src/platform/session-transcript-action-v12-schema.ts`

SHA-256 `3426d2375ec698b83d57671ed14933e063163d0b0ef0cb55e037d0a3f28b8d14`; 686 LF / 39,884 bytes.

```typescript
/** Final-v12 B3 Action, Transcript and effect physical schema owner. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionTranscriptActionSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function object(
  type: SessionTranscriptActionSchemaObjectV12["type"],
  name: string,
  table: string,
  sql: string,
): SessionTranscriptActionSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const ACTION = "platform_transcript_actions";
const FIRST_PLAN = "platform_transcript_action_first_plans";
const ATTEMPT = "platform_transcript_action_attempts";
const ENTRY = "platform_transcript_entries";
const PRODUCER = "platform_transcript_runtime_producers";
const EFFECT = "platform_effect_intents";
const EFFECT_AUDIT = "platform_effect_audit_events";
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

const TABLES = Object.freeze([
  object("table", ACTION, ACTION, `CREATE TABLE platform_transcript_actions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(action_id) = 'text' AND length(CAST(action_id AS BLOB)) = 26
    AND substr(action_id, 1, 4) = 'tac_'
    AND substr(action_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  action_kind TEXT COLLATE BINARY NOT NULL CHECK (action_kind IN (
    'TURN_INGRESS_USER', 'TURN_STEERING_USER',
    'TURN_RUNTIME_OUTPUT', 'ADMIN_TREE_NAVIGATION'
  )),
  author_kind TEXT COLLATE BINARY NOT NULL CHECK (author_kind IN ('ACTOR', 'AGENT')),
  origin_actor_id TEXT COLLATE BINARY NOT NULL,
  origin_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  producer_service_identity TEXT COLLATE BINARY,
  contributing_actor_ids_bytes BLOB NOT NULL CHECK (
    typeof(contributing_actor_ids_bytes) = 'blob'
    AND length(contributing_actor_ids_bytes) BETWEEN 2 AND 7425
  ),
  round_seq INTEGER NOT NULL CHECK (typeof(round_seq) = 'integer' AND round_seq >= 0),
  source_application_id TEXT COLLATE BINARY,
  source_installation_id TEXT COLLATE BINARY,
  source_conversation_id TEXT COLLATE BINARY,
  source_event_id TEXT COLLATE BINARY,
  navigation_request_id TEXT COLLATE BINARY,
  action_input_digest BLOB,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, action_id),
  UNIQUE (action_id),
  UNIQUE (
    org_id, agent_id, session_id,
    source_application_id, source_installation_id, source_conversation_id, source_event_id
  ),
  UNIQUE (org_id, agent_id, session_id, navigation_request_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (origin_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    source_application_id, source_installation_id, source_conversation_id, source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id, source_conversation_id, source_event_id
  ),
  FOREIGN KEY (org_id, agent_id, session_id, navigation_request_id)
    REFERENCES platform_tree_navigation_requests(
      org_id, agent_id, session_id, navigation_request_id
    ),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_action_first_plans(org_id, agent_id, session_id, action_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (action_kind IN ('TURN_INGRESS_USER', 'TURN_STEERING_USER')
      AND author_kind = 'ACTOR' AND producer_service_identity IS NULL
      AND round_seq > 0
      AND source_application_id IS NOT NULL AND source_installation_id IS NOT NULL
      AND source_conversation_id IS NOT NULL AND source_event_id IS NOT NULL
      AND navigation_request_id IS NULL AND action_input_digest IS NOT NULL
      AND typeof(action_input_digest) = 'blob' AND length(action_input_digest) = 32)
    OR (action_kind = 'TURN_RUNTIME_OUTPUT'
      AND author_kind = 'AGENT' AND producer_service_identity IS NOT NULL
      AND length(CAST(producer_service_identity AS BLOB)) BETWEEN 1 AND 1024
      AND instr(producer_service_identity, char(0)) = 0 AND round_seq > 0
      AND source_application_id IS NULL AND source_installation_id IS NULL
      AND source_conversation_id IS NULL AND source_event_id IS NULL
      AND navigation_request_id IS NULL AND action_input_digest IS NULL)
    OR (action_kind = 'ADMIN_TREE_NAVIGATION'
      AND author_kind = 'ACTOR' AND producer_service_identity IS NULL AND round_seq = 0
      AND source_application_id IS NULL AND source_installation_id IS NULL
      AND source_conversation_id IS NULL AND source_event_id IS NULL
      AND navigation_request_id IS NOT NULL AND action_input_digest IS NOT NULL
      AND typeof(action_input_digest) = 'blob' AND length(action_input_digest) = 32)
  )
) STRICT, WITHOUT ROWID`),
  object("table", ATTEMPT, ATTEMPT, `CREATE TABLE platform_transcript_action_attempts (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  expected_entry_count INTEGER NOT NULL CHECK (typeof(expected_entry_count) = 'integer' AND expected_entry_count > 0),
  entry_plan_digest BLOB NOT NULL CHECK (typeof(entry_plan_digest) = 'blob' AND length(entry_plan_digest) = 32),
  first_mutation_sequence INTEGER NOT NULL CHECK (typeof(first_mutation_sequence) = 'integer' AND first_mutation_sequence > 0),
  next_mutation_sequence INTEGER NOT NULL CHECK (typeof(next_mutation_sequence) = 'integer' AND next_mutation_sequence > 1),
  sealed_at_ms INTEGER NOT NULL CHECK (typeof(sealed_at_ms) = 'integer' AND sealed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, action_id, owner_mutation_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, first_mutation_sequence),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id),
  FOREIGN KEY (org_id, agent_id, session_id, owner_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  CHECK (next_mutation_sequence - first_mutation_sequence = expected_entry_count)
) STRICT, WITHOUT ROWID`),
  object("table", FIRST_PLAN, FIRST_PLAN, `CREATE TABLE platform_transcript_action_first_plans (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  first_owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  expected_entry_count INTEGER NOT NULL CHECK (typeof(expected_entry_count) = 'integer' AND expected_entry_count > 0),
  entry_plan_digest BLOB NOT NULL CHECK (typeof(entry_plan_digest) = 'blob' AND length(entry_plan_digest) = 32),
  sealed_at_ms INTEGER NOT NULL CHECK (typeof(sealed_at_ms) = 'integer' AND sealed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, action_id),
  UNIQUE (org_id, agent_id, session_id, action_id, first_owner_mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id),
  FOREIGN KEY (org_id, agent_id, session_id, action_id, first_owner_mutation_id)
    REFERENCES platform_transcript_action_attempts(
      org_id, agent_id, session_id, action_id, owner_mutation_id
    )
) STRICT, WITHOUT ROWID`),
  object("table", ENTRY, ENTRY, `CREATE TABLE platform_transcript_entries (
  storage_row_id INTEGER PRIMARY KEY CHECK (storage_row_id > 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  entry_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  action_entry_ordinal INTEGER NOT NULL CHECK (typeof(action_entry_ordinal) = 'integer' AND action_entry_ordinal > 0),
  mutation_sequence INTEGER NOT NULL CHECK (typeof(mutation_sequence) = 'integer' AND mutation_sequence > 0),
  publication_version INTEGER CHECK (publication_version IS NULL OR (typeof(publication_version) = 'integer' AND publication_version > 0)),
  visibility TEXT COLLATE BINARY NOT NULL CHECK (visibility IN ('PENDING', 'COMMITTED', 'ABORTED')),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  committed_at_ms INTEGER CHECK (committed_at_ms IS NULL OR (typeof(committed_at_ms) = 'integer' AND committed_at_ms >= 0)),
  parent_entry_id TEXT COLLATE BINARY,
  entry_type TEXT COLLATE BINARY NOT NULL CHECK (entry_type IN (
    'message', 'thinking_level_change', 'model_change', 'active_tools_change',
    'compaction', 'branch_summary', 'custom', 'custom_message', 'label',
    'session_info', 'leaf'
  )),
  entry_timestamp TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(entry_timestamp AS BLOB)) = 24
    AND entry_timestamp GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]T[0-9][0-9]:[0-9][0-9]:[0-9][0-9].[0-9][0-9][0-9]Z'
    AND strftime('%Y-%m-%dT%H:%M:%fZ', entry_timestamp) = entry_timestamp
  ),
  message_role TEXT COLLATE BINARY CHECK (message_role IS NULL OR message_role IN (
    'user', 'assistant', 'toolResult', 'bashExecution', 'custom',
    'branchSummary', 'compactionSummary'
  )),
  custom_type TEXT COLLATE BINARY,
  leaf_target_entry_id TEXT COLLATE BINARY,
  label_target_entry_id TEXT COLLATE BINARY,
  compaction_first_kept_entry_id TEXT COLLATE BINARY,
  canonical_body_bytes BLOB NOT NULL CHECK (typeof(canonical_body_bytes) = 'blob' AND length(canonical_body_bytes) <= 16760832),
  entry_content_digest BLOB NOT NULL CHECK (typeof(entry_content_digest) = 'blob' AND length(entry_content_digest) = 32),
  UNIQUE (org_id, agent_id, session_id, entry_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, mutation_sequence),
  UNIQUE (org_id, agent_id, session_id, action_id, owner_mutation_id, action_entry_ordinal),
  UNIQUE (org_id, agent_id, session_id, publication_version, mutation_sequence),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id),
  FOREIGN KEY (org_id, agent_id, session_id, action_id, owner_mutation_id)
    REFERENCES platform_transcript_action_attempts(
      org_id, agent_id, session_id, action_id, owner_mutation_id
    ) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, parent_entry_id)
    REFERENCES platform_transcript_entries(org_id, agent_id, session_id, entry_id),
  CHECK (
    (visibility = 'PENDING' AND publication_version IS NULL AND committed_at_ms IS NULL)
    OR (visibility = 'COMMITTED' AND publication_version IS NOT NULL AND committed_at_ms IS NOT NULL)
    OR (visibility = 'ABORTED' AND publication_version IS NULL AND committed_at_ms IS NULL)
  ),
  CHECK ((entry_type = 'message') = (message_role IS NOT NULL)),
  CHECK (custom_type IS NULL OR (
    typeof(custom_type) = 'text' AND length(CAST(custom_type AS BLOB)) BETWEEN 1 AND 128
    AND custom_type NOT GLOB '*[^ -~]*'
  )),
  CHECK (
    ((entry_type IN ('custom', 'custom_message') OR message_role = 'custom')
      AND custom_type IS NOT NULL)
    OR ((entry_type NOT IN ('custom', 'custom_message') AND message_role IS NOT 'custom')
      AND custom_type IS NULL)
  ),
  CHECK (entry_type = 'leaf' OR leaf_target_entry_id IS NULL),
  CHECK ((entry_type = 'label') = (label_target_entry_id IS NOT NULL)),
  CHECK ((entry_type = 'compaction') = (compaction_first_kept_entry_id IS NOT NULL))
) STRICT`),
  object("table", PRODUCER, PRODUCER, `CREATE TABLE platform_transcript_runtime_producers (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  producer_evidence_id TEXT COLLATE BINARY NOT NULL,
  producer_service_identity TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(producer_service_identity AS BLOB)) BETWEEN 1 AND 1024
    AND instr(producer_service_identity, char(0)) = 0
  ),
  canonical_message_bytes BLOB NOT NULL CHECK (
    typeof(canonical_message_bytes) = 'blob' AND length(canonical_message_bytes) <= 16760832
  ),
  canonical_message_digest BLOB NOT NULL CHECK (typeof(canonical_message_digest) = 'blob' AND length(canonical_message_digest) = 32),
  consumption_nonce BLOB NOT NULL CHECK (typeof(consumption_nonce) = 'blob' AND length(consumption_nonce) = 32),
  consumed_at_ms INTEGER NOT NULL CHECK (typeof(consumed_at_ms) = 'integer' AND consumed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, producer_evidence_id),
  UNIQUE (org_id, agent_id, session_id, action_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, consumption_nonce),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, action_id, owner_mutation_id)
    REFERENCES platform_transcript_action_attempts(
      org_id, agent_id, session_id, action_id, owner_mutation_id
    ) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`),
  object("table", EFFECT, EFFECT, `CREATE TABLE platform_effect_intents (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  effect_id TEXT COLLATE BINARY NOT NULL,
  effect_sequence INTEGER NOT NULL CHECK (typeof(effect_sequence) = 'integer' AND effect_sequence > 0),
  operation_kind TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(operation_kind) = 'text' AND length(CAST(operation_kind AS BLOB)) BETWEEN 1 AND 128
    AND operation_kind NOT GLOB '*[^A-Z0-9_:-]*'
  ),
  canonical_request_bytes BLOB NOT NULL CHECK (
    typeof(canonical_request_bytes) = 'blob' AND length(canonical_request_bytes) <= 16760832
  ),
  request_digest BLOB NOT NULL CHECK (typeof(request_digest) = 'blob' AND length(request_digest) = 32),
  provider_idempotency_key TEXT COLLATE BINARY CHECK (
    provider_idempotency_key IS NULL OR (
      length(CAST(provider_idempotency_key AS BLOB)) BETWEEN 1 AND 1024
      AND instr(provider_idempotency_key, char(0)) = 0
    )
  ),
  dispatch_class TEXT COLLATE BINARY NOT NULL CHECK (dispatch_class IN ('DEFERRED', 'SYNCHRONOUS')),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN (
    'PENDING', 'DISPATCHABLE', 'DISPATCHING', 'SUCCEEDED',
    'FAILED', 'UNKNOWN', 'CANCELLED'
  )),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (typeof(updated_at_ms) = 'integer' AND updated_at_ms >= created_at_ms),
  PRIMARY KEY (org_id, agent_id, session_id, effect_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, effect_sequence),
  UNIQUE (org_id, agent_id, provider_idempotency_key),
  FOREIGN KEY (org_id, agent_id, session_id, owner_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
) STRICT, WITHOUT ROWID`),
  object("table", EFFECT_AUDIT, EFFECT_AUDIT, `CREATE TABLE platform_effect_audit_events (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  effect_id TEXT COLLATE BINARY NOT NULL,
  audit_sequence INTEGER NOT NULL CHECK (typeof(audit_sequence) = 'integer' AND audit_sequence > 0),
  audit_event_id TEXT COLLATE BINARY NOT NULL,
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  audit_kind TEXT COLLATE BINARY NOT NULL CHECK (audit_kind IN (
    'AUTHORIZED', 'CLAIMED', 'SUCCEEDED', 'FAILED', 'UNKNOWN', 'LATE_SUCCEEDED', 'LATE_FAILED'
  )),
  canonical_payload_bytes BLOB NOT NULL CHECK (typeof(canonical_payload_bytes) = 'blob'),
  payload_digest BLOB NOT NULL CHECK (typeof(payload_digest) = 'blob' AND length(payload_digest) = 32),
  observed_at_ms INTEGER NOT NULL CHECK (typeof(observed_at_ms) = 'integer' AND observed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, effect_id, audit_sequence),
  UNIQUE (audit_event_id),
  FOREIGN KEY (org_id, agent_id, session_id, effect_id)
    REFERENCES platform_effect_intents(org_id, agent_id, session_id, effect_id)
) STRICT, WITHOUT ROWID`),
]);

function retained(table: string): SessionTranscriptActionSchemaObjectV12 {
  return object("trigger", `${table}_retained`, table,
    `CREATE TRIGGER ${table}_retained BEFORE DELETE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is retained'); END`);
}

function immutable(table: string): SessionTranscriptActionSchemaObjectV12 {
  return object("trigger", `${table}_immutable`, table,
    `CREATE TRIGGER ${table}_immutable BEFORE UPDATE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is immutable'); END`);
}

function pkNoReplace(
  table: string,
  predicate: string,
): SessionTranscriptActionSchemaObjectV12 {
  return object("trigger", `${table}_birth_no_replace`, table,
    `CREATE TRIGGER ${table}_birth_no_replace BEFORE INSERT ON ${table}
WHEN EXISTS (SELECT 1 FROM ${table} AS existing WHERE ${predicate})
BEGIN SELECT RAISE(ABORT, '${table} occupied identity cannot be replaced'); END`);
}

const COMMON_SCOPE_PREDICATE = `existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
  AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
  AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY`;

const GUARDS = Object.freeze([
  pkNoReplace(ACTION, `existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY OR (
    ${COMMON_SCOPE_PREDICATE}
    AND (
      (NEW.source_event_id IS NOT NULL
        AND existing.source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
        AND existing.source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
        AND existing.source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
        AND existing.source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY)
      OR (NEW.navigation_request_id IS NOT NULL
        AND existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY)
    )
  )`),
  object("trigger", "platform_transcript_actions_origin_exact", ACTION,
    `CREATE TRIGGER platform_transcript_actions_origin_exact
BEFORE INSERT ON platform_transcript_actions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_actor_assertions AS assertion
  WHERE assertion.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
    AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
    AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
    AND assertion.action COLLATE BINARY IS CASE
      WHEN NEW.action_kind = 'ADMIN_TREE_NAVIGATION' THEN 'SESSION_TREE_NAVIGATION'
      ELSE 'SESSION_MESSAGE'
    END COLLATE BINARY
)
BEGIN SELECT RAISE(ABORT, 'B3 Action origin assertion is not exact'); END`),
  object("trigger", "platform_transcript_actions_source_exact", ACTION,
    `CREATE TRIGGER platform_transcript_actions_source_exact
BEFORE INSERT ON platform_transcript_actions
WHEN (
  NEW.action_kind IN ('TURN_INGRESS_USER', 'TURN_STEERING_USER')
  AND NOT EXISTS (
    SELECT 1 FROM platform_interaction_events AS event
    WHERE event.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND event.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND event.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND event.source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
      AND event.source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
      AND event.source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
      AND event.source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
      AND event.event_kind COLLATE BINARY IS CASE NEW.action_kind
        WHEN 'TURN_INGRESS_USER' THEN 'INGRESS' ELSE 'STEERING' END COLLATE BINARY
      AND event.delivery_state COLLATE BINARY IS 'ACCEPTED'
      AND event.origin_actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND event.origin_actor_assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND event.origin_trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND event.canonical_request_digest IS NEW.action_input_digest
  )
)
OR (
  NEW.action_kind = 'ADMIN_TREE_NAVIGATION'
  AND NOT EXISTS (
    SELECT 1 FROM platform_tree_navigation_requests AS request
    WHERE request.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND request.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND request.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND request.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
      AND request.origin_actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND request.origin_actor_assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND request.origin_trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND request.canonical_request_digest IS NEW.action_input_digest
  )
)
BEGIN SELECT RAISE(ABORT, 'B3 Action source parent is not exact'); END`),
  object("trigger", "platform_transcript_actions_runtime_producer_exact", ACTION,
    `CREATE TRIGGER platform_transcript_actions_runtime_producer_exact
BEFORE INSERT ON platform_transcript_actions
WHEN (
  NEW.action_kind = 'TURN_RUNTIME_OUTPUT'
  AND NOT EXISTS (
    SELECT 1 FROM platform_transcript_runtime_producers AS producer
    WHERE producer.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND producer.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND producer.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND producer.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND producer.producer_service_identity COLLATE BINARY
            IS NEW.producer_service_identity COLLATE BINARY
  )
)
OR (
  NEW.action_kind <> 'TURN_RUNTIME_OUTPUT'
  AND EXISTS (
    SELECT 1 FROM platform_transcript_runtime_producers AS producer
    WHERE producer.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND producer.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND producer.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND producer.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
  )
)
BEGIN SELECT RAISE(ABORT, 'B3 Action Runtime producer evidence is not exact'); END`),
  immutable(ACTION), retained(ACTION),
  pkNoReplace(ATTEMPT, `${COMMON_SCOPE_PREDICATE}
    AND existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY`),
  object("trigger", "platform_transcript_action_attempts_totality", ATTEMPT,
    `CREATE TRIGGER platform_transcript_action_attempts_totality
BEFORE INSERT ON platform_transcript_action_attempts
WHEN NEW.sealed_at_ms IS NOT ${NOW}
  OR (SELECT count(*) FROM platform_transcript_entries AS entry
      WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
        AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY)
     IS NOT NEW.expected_entry_count
  OR EXISTS (
    SELECT 1 FROM platform_transcript_entries AS entry
    WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND entry.mutation_sequence IS NOT NEW.first_mutation_sequence + entry.action_entry_ordinal - 1
  )
  OR (SELECT min(entry.action_entry_ordinal) FROM platform_transcript_entries AS entry
      WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
        AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY) IS NOT 1
  OR (SELECT max(entry.action_entry_ordinal) FROM platform_transcript_entries AS entry
      WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
        AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY)
     IS NOT NEW.expected_entry_count
  OR EXISTS (
    SELECT 1 FROM platform_transcript_actions AS action
    WHERE action.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND action.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND action.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND action.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND action.action_kind IN ('TURN_INGRESS_USER', 'TURN_STEERING_USER')
      AND NOT EXISTS (
        SELECT 1 FROM platform_interaction_events AS event
        WHERE event.org_id COLLATE BINARY IS action.org_id COLLATE BINARY
          AND event.agent_id COLLATE BINARY IS action.agent_id COLLATE BINARY
          AND event.session_id COLLATE BINARY IS action.session_id COLLATE BINARY
          AND event.source_application_id COLLATE BINARY IS action.source_application_id COLLATE BINARY
          AND event.source_installation_id COLLATE BINARY IS action.source_installation_id COLLATE BINARY
          AND event.source_conversation_id COLLATE BINARY IS action.source_conversation_id COLLATE BINARY
          AND event.source_event_id COLLATE BINARY IS action.source_event_id COLLATE BINARY
          AND event.delivery_state = 'CONSUMED'
      )
  )
BEGIN SELECT RAISE(ABORT, 'B3 attempt seal does not cover a complete dense plan'); END`),
  immutable(ATTEMPT), retained(ATTEMPT),
  pkNoReplace(FIRST_PLAN, `${COMMON_SCOPE_PREDICATE}
    AND existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY`),
  object("trigger", "platform_transcript_action_first_plans_anchor_exact", FIRST_PLAN,
    `CREATE TRIGGER platform_transcript_action_first_plans_anchor_exact
BEFORE INSERT ON platform_transcript_action_first_plans
WHEN NEW.sealed_at_ms IS NOT ${NOW}
  OR NOT EXISTS (
    SELECT 1 FROM platform_transcript_action_attempts AS attempt
    WHERE attempt.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND attempt.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND attempt.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND attempt.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND attempt.owner_mutation_id COLLATE BINARY IS NEW.first_owner_mutation_id COLLATE BINARY
      AND attempt.expected_entry_count IS NEW.expected_entry_count
      AND attempt.entry_plan_digest IS NEW.entry_plan_digest
  )
BEGIN SELECT RAISE(ABORT, 'B3 first-plan header lacks its prior exact attempt seal'); END`),
  immutable(FIRST_PLAN), retained(FIRST_PLAN),
  pkNoReplace(ENTRY, `existing.storage_row_id IS NEW.storage_row_id OR (
    ${COMMON_SCOPE_PREDICATE} AND (
    existing.entry_id COLLATE BINARY IS NEW.entry_id COLLATE BINARY
    OR (existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.mutation_sequence IS NEW.mutation_sequence)
    OR (existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.action_entry_ordinal IS NEW.action_entry_ordinal)
    OR (NEW.publication_version IS NOT NULL
      AND existing.publication_version IS NEW.publication_version
      AND existing.mutation_sequence IS NEW.mutation_sequence)
  ))`),
  object("trigger", "platform_transcript_entries_birth_exact", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_birth_exact BEFORE INSERT ON platform_transcript_entries
WHEN NEW.visibility COLLATE BINARY IS NOT 'PENDING'
  OR NEW.publication_version IS NOT NULL OR NEW.committed_at_ms IS NOT NULL
  OR NEW.created_at_ms IS NOT ${NOW}
BEGIN SELECT RAISE(ABORT, 'B3 Transcript entry must be born PENDING at database time'); END`),
  object("trigger", "platform_transcript_entries_runtime_producer_exact", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_runtime_producer_exact
BEFORE INSERT ON platform_transcript_entries
WHEN EXISTS (
  SELECT 1 FROM platform_transcript_actions AS action
  WHERE action.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND action.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND action.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND action.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND action.action_kind = 'TURN_RUNTIME_OUTPUT'
)
AND NOT EXISTS (
  SELECT 1 FROM platform_transcript_runtime_producers AS producer
  WHERE producer.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND producer.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND producer.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND producer.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND producer.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
    AND producer.canonical_message_bytes IS NEW.canonical_body_bytes
)
BEGIN SELECT RAISE(ABORT, 'B3 Runtime entry lacks exact producer evidence'); END`),
  object("trigger", "platform_transcript_entries_no_append_after_seal", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_no_append_after_seal
BEFORE INSERT ON platform_transcript_entries
WHEN EXISTS (
  SELECT 1 FROM platform_transcript_action_attempts AS attempt
  WHERE attempt.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND attempt.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND attempt.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND attempt.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND attempt.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
)
BEGIN SELECT RAISE(ABORT, 'B3 entry cannot attach to a sealed attempt'); END`),
  object("trigger", "platform_transcript_entries_publication_slot_unoccupied", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_publication_slot_unoccupied
BEFORE UPDATE ON platform_transcript_entries
WHEN NEW.publication_version IS NOT NULL AND EXISTS (
  SELECT 1 FROM platform_transcript_entries AS existing
  WHERE existing.storage_row_id IS NOT OLD.storage_row_id
    AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.publication_version IS NEW.publication_version
    AND existing.mutation_sequence IS NEW.mutation_sequence
)
BEGIN SELECT RAISE(ABORT, 'B3 occupied publication slot cannot be replaced'); END`),
  object("trigger", "platform_transcript_entries_immutable", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_immutable BEFORE UPDATE ON platform_transcript_entries
WHEN NOT (
  OLD.visibility = 'PENDING'
  AND (
    ((NEW.publication_version > 0) IS TRUE
      AND NEW.visibility = 'COMMITTED' AND NEW.committed_at_ms IS ${NOW})
    OR (NEW.visibility = 'ABORTED' AND NEW.publication_version IS NULL AND NEW.committed_at_ms IS NULL)
  )
  AND NEW.storage_row_id IS OLD.storage_row_id
  AND NEW.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
  AND NEW.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
  AND NEW.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
  AND NEW.entry_id COLLATE BINARY IS OLD.entry_id COLLATE BINARY
  AND NEW.owner_mutation_id COLLATE BINARY IS OLD.owner_mutation_id COLLATE BINARY
  AND NEW.action_id COLLATE BINARY IS OLD.action_id COLLATE BINARY
  AND NEW.action_entry_ordinal IS OLD.action_entry_ordinal
  AND NEW.mutation_sequence IS OLD.mutation_sequence
  AND NEW.created_at_ms IS OLD.created_at_ms
  AND NEW.parent_entry_id COLLATE BINARY IS OLD.parent_entry_id COLLATE BINARY
  AND NEW.entry_type COLLATE BINARY IS OLD.entry_type COLLATE BINARY
  AND NEW.entry_timestamp COLLATE BINARY IS OLD.entry_timestamp COLLATE BINARY
  AND NEW.message_role COLLATE BINARY IS OLD.message_role COLLATE BINARY
  AND NEW.custom_type COLLATE BINARY IS OLD.custom_type COLLATE BINARY
  AND NEW.leaf_target_entry_id COLLATE BINARY IS OLD.leaf_target_entry_id COLLATE BINARY
  AND NEW.label_target_entry_id COLLATE BINARY IS OLD.label_target_entry_id COLLATE BINARY
  AND NEW.compaction_first_kept_entry_id COLLATE BINARY IS OLD.compaction_first_kept_entry_id COLLATE BINARY
  AND NEW.canonical_body_bytes IS OLD.canonical_body_bytes
  AND NEW.entry_content_digest IS OLD.entry_content_digest
)
BEGIN SELECT RAISE(ABORT, 'B3 Transcript entry transition or immutable bytes are invalid'); END`),
  retained(ENTRY),
  pkNoReplace(PRODUCER, `${COMMON_SCOPE_PREDICATE} AND (
    existing.producer_evidence_id COLLATE BINARY IS NEW.producer_evidence_id COLLATE BINARY
    OR existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    OR (existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.consumption_nonce IS NEW.consumption_nonce)
  )`),
  immutable(PRODUCER), retained(PRODUCER),
  pkNoReplace(EFFECT, `${COMMON_SCOPE_PREDICATE} AND (
    existing.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
    OR (existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.effect_sequence IS NEW.effect_sequence)
    OR (NEW.provider_idempotency_key IS NOT NULL
      AND existing.provider_idempotency_key COLLATE BINARY IS NEW.provider_idempotency_key COLLATE BINARY)
  )`),
  object("trigger", "platform_effect_intents_birth_exact", EFFECT,
    `CREATE TRIGGER platform_effect_intents_birth_exact BEFORE INSERT ON platform_effect_intents
WHEN NEW.state COLLATE BINARY IS NOT 'PENDING'
  OR NEW.created_at_ms IS NOT ${NOW} OR NEW.updated_at_ms IS NOT NEW.created_at_ms
BEGIN SELECT RAISE(ABORT, 'B3 effect intent must be born PENDING at database time'); END`),
  object("trigger", "platform_effect_intents_immutable", EFFECT,
    `CREATE TRIGGER platform_effect_intents_immutable BEFORE UPDATE ON platform_effect_intents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.owner_mutation_id COLLATE BINARY IS NOT OLD.owner_mutation_id COLLATE BINARY
  OR NEW.effect_id COLLATE BINARY IS NOT OLD.effect_id COLLATE BINARY
  OR NEW.effect_sequence IS NOT OLD.effect_sequence
  OR NEW.operation_kind COLLATE BINARY IS NOT OLD.operation_kind COLLATE BINARY
  OR NEW.canonical_request_bytes IS NOT OLD.canonical_request_bytes
  OR NEW.request_digest IS NOT OLD.request_digest
  OR NEW.provider_idempotency_key COLLATE BINARY IS NOT OLD.provider_idempotency_key COLLATE BINARY
  OR NEW.dispatch_class COLLATE BINARY IS NOT OLD.dispatch_class COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'B3 effect intent immutable fields changed'); END`),
  object("trigger", "platform_effect_intents_legal_transition", EFFECT,
    `CREATE TRIGGER platform_effect_intents_legal_transition BEFORE UPDATE ON platform_effect_intents
WHEN NEW.updated_at_ms IS NOT ${NOW}
  OR NOT (
    (OLD.state = 'PENDING' AND NEW.state IN ('DISPATCHABLE', 'SUCCEEDED', 'FAILED', 'UNKNOWN', 'CANCELLED'))
    OR (OLD.state = 'DISPATCHABLE' AND NEW.state IN ('DISPATCHING', 'CANCELLED'))
    OR (OLD.state = 'DISPATCHING' AND NEW.state IN ('SUCCEEDED', 'FAILED', 'UNKNOWN'))
    OR (OLD.state = 'UNKNOWN' AND NEW.state IN ('SUCCEEDED', 'FAILED'))
  )
BEGIN SELECT RAISE(ABORT, 'B3 effect intent transition is not in the closed state graph'); END`),
  retained(EFFECT),
  pkNoReplace(EFFECT_AUDIT, `${COMMON_SCOPE_PREDICATE}
    AND existing.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
    AND existing.audit_sequence IS NEW.audit_sequence
    OR existing.audit_event_id COLLATE BINARY IS NEW.audit_event_id COLLATE BINARY`),
  object("trigger", "platform_effect_audit_events_dense_birth", EFFECT_AUDIT,
    `CREATE TRIGGER platform_effect_audit_events_dense_birth BEFORE INSERT ON platform_effect_audit_events
WHEN NEW.observed_at_ms IS NOT ${NOW}
  OR NEW.audit_sequence IS NOT COALESCE((
    SELECT max(existing.audit_sequence) + 1
    FROM platform_effect_audit_events AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND existing.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
  ), 1)
BEGIN SELECT RAISE(ABORT, 'B3 effect audit sequence is not positive and dense'); END`),
  object("trigger", "platform_effect_audit_events_state_exact", EFFECT_AUDIT,
    `CREATE TRIGGER platform_effect_audit_events_state_exact
BEFORE INSERT ON platform_effect_audit_events
WHEN NOT EXISTS (
  SELECT 1 FROM platform_effect_intents AS effect
  WHERE effect.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND effect.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND effect.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND effect.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
    AND (
      (NEW.audit_kind = 'AUTHORIZED' AND effect.state = 'PENDING')
      OR (NEW.audit_kind = 'CLAIMED' AND effect.state = 'DISPATCHING')
      OR (NEW.audit_kind = 'SUCCEEDED' AND effect.state = 'SUCCEEDED')
      OR (NEW.audit_kind = 'FAILED' AND effect.state = 'FAILED')
      OR (NEW.audit_kind = 'UNKNOWN' AND effect.state = 'UNKNOWN')
      OR (NEW.audit_kind = 'LATE_SUCCEEDED' AND effect.state = 'SUCCEEDED')
      OR (NEW.audit_kind = 'LATE_FAILED' AND effect.state = 'FAILED')
    )
)
BEGIN SELECT RAISE(ABORT, 'B3 effect audit does not match retained effect state'); END`),
  immutable(EFFECT_AUDIT), retained(EFFECT_AUDIT),
]);

export const SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS: readonly SessionTranscriptActionSchemaObjectV12[] =
  Object.freeze([...TABLES, ...GUARDS]);

export const SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-transcript-action-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});

export const SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES = Object.freeze([
  ACTION, FIRST_PLAN, ATTEMPT, ENTRY, PRODUCER, EFFECT, EFFECT_AUDIT,
]);
```

### 19/24 `src/platform/session-transcript-action-v12-codec.ts`

SHA-256 `ab9704629a6ae7a4eb26dc9a1ae7340a94a1ea976f915a38a7096b8512f713b2`; 534 LF / 24,691 bytes.

```typescript
/** Canonical v1 Action-entry plan codec selected for final-v12 B3. */
import { createHash } from "node:crypto";
import { types } from "node:util";

const DOMAIN = Buffer.from("agent-platform/transcript-action-plan/v1\0", "ascii");
const MAX_BODY_BYTES = 16_760_832;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const nativeBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;
const nativeOffset = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;
const nativeLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;
const nativeResizable = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;

export type EntryPlanReferenceV12 =
  | null
  | Readonly<{ readonly kind: "EXTERNAL"; readonly entryId: string }>
  | Readonly<{ readonly kind: "PLAN_LOCAL"; readonly ordinal: number }>;

export interface EntryPlanItemInputV12 {
  readonly ordinal: number;
  readonly parent: EntryPlanReferenceV12;
  readonly entryType: string;
  readonly entryTimestamp: string;
  readonly messageRole: string | null;
  readonly customType: string | null;
  readonly leafTarget: EntryPlanReferenceV12;
  readonly labelTarget: EntryPlanReferenceV12;
  readonly compactionFirstKept: EntryPlanReferenceV12;
  readonly canonicalBodyBytes: Uint8Array;
}

declare const canonicalPlanBrand: unique symbol;
export interface CanonicalEntryPlanV12 {
  readonly [canonicalPlanBrand]: true;
  readonly itemCount: number;
  readonly digestHex: string;
  copyPreimage(): Uint8Array;
  copyItems(): readonly EntryPlanItemInputV12[];
}

interface StoredPlan {
  readonly preimage: Buffer;
  readonly items: readonly EntryPlanItemInputV12[];
  readonly digestHex: string;
}
const storedPlans = new WeakMap<CanonicalEntryPlanV12, StoredPlan>();

function fail(message: string): never {
  throw new TypeError(`invalid B3 entry plan: ${message}`);
}

function captureRecord(value: unknown, names: readonly string[], where: string): Record<string, unknown> {
  if (types.isProxy(value)) fail(`${where} must not be a proxy`);
  if (typeof value !== "object" || value === null) fail(`${where} must be an object`);
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) fail(`${where} must be a plain data object`);
  const keys = Reflect.ownKeys(value);
  if (keys.length !== names.length || keys.some((key) => typeof key !== "string" || !names.includes(key))) {
    fail(`${where} has unknown or missing fields`);
  }
  const output: Record<string, unknown> = Object.create(null);
  for (const name of names) {
    const descriptor = Object.getOwnPropertyDescriptor(value, name);
    if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) {
      fail(`${where}.${name} must be an enumerable data property`);
    }
    output[name] = descriptor.value;
  }
  return output;
}

function u64(value: number): Buffer {
  if (!Number.isSafeInteger(value) || value < 0) fail("integer is not a safe unsigned value");
  const result = Buffer.alloc(8);
  result.writeBigUInt64BE(BigInt(value));
  return result;
}

function frame(value: Uint8Array | null): Buffer {
  if (value === null) return Buffer.from([0]);
  const bytes = Buffer.from(value);
  return Buffer.concat([Buffer.from([1]), u64(bytes.length), bytes]);
}

function requireText(value: unknown, where: string, maximum = 1024): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) fail(`${where} is not text`);
  assertUnicodeScalarText(value, where);
  const bytes = textEncoder.encode(value);
  if (bytes.length > maximum) fail(`${where} exceeds its byte bound`);
  return value;
}

function copyFixedBytes(value: unknown, where: string, maximum = Number.MAX_SAFE_INTEGER): Uint8Array {
  if (types.isProxy(value) || !types.isUint8Array(value)) fail(`${where} must be a fixed Uint8Array`);
  const backing = nativeBuffer.call(value);
  if (!types.isArrayBuffer(backing) || nativeResizable.call(backing)) {
    fail(`${where} must have fixed, non-shared, non-resizable backing`);
  }
  const length = nativeLength.call(value) as number;
  if (length > maximum) fail(`${where} exceeds the selected bound`);
  return new Uint8Array(new Uint8Array(backing, nativeOffset.call(value), length));
}

function nullableText(value: unknown, where: string, maximum = 128): string | null {
  return value === null ? null : requireText(value, where, maximum);
}

function reference(
  value: unknown,
  currentOrdinal: number,
  where: string,
): EntryPlanReferenceV12 {
  if (value === null) return null;
  if (types.isProxy(value)) fail(`${where} must not be a proxy`);
  const captured = captureRecord(value, ["kind", value && typeof value === "object" &&
    Object.prototype.hasOwnProperty.call(value, "ordinal") ? "ordinal" : "entryId"], where);
  if (captured.kind === "EXTERNAL") {
    return Object.freeze({ kind: "EXTERNAL" as const, entryId: requireText(captured.entryId, `${where}.entryId`) });
  }
  if (captured.kind === "PLAN_LOCAL") {
    const ordinal = captured.ordinal;
    if (!Number.isSafeInteger(ordinal) || (ordinal as number) <= 0 || (ordinal as number) >= currentOrdinal) {
      fail(`${where} plan-local ordinal must name an earlier item`);
    }
    return Object.freeze({ kind: "PLAN_LOCAL" as const, ordinal: ordinal as number });
  }
  return fail(`${where}.kind is not closed`);
}

function encodeReference(value: EntryPlanReferenceV12): Buffer {
  if (value === null) return frame(null);
  if (value.kind === "EXTERNAL") {
    return frame(Buffer.concat([Buffer.from([0]), Buffer.from(value.entryId, "utf8")]));
  }
  return frame(Buffer.concat([Buffer.from([1]), u64(value.ordinal)]));
}

function cloneReference(value: EntryPlanReferenceV12): EntryPlanReferenceV12 {
  return value === null ? null : Object.freeze({ ...value });
}

function cloneItem(value: EntryPlanItemInputV12): EntryPlanItemInputV12 {
  return Object.freeze({
    ...value,
    parent: cloneReference(value.parent),
    leafTarget: cloneReference(value.leafTarget),
    labelTarget: cloneReference(value.labelTarget),
    compactionFirstKept: cloneReference(value.compactionFirstKept),
    canonicalBodyBytes: Uint8Array.from(value.canonicalBodyBytes),
  });
}

interface JsonBudget {
  values: number;
  members: number;
}

function assertUnicodeScalarText(value: string, where: string): void {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) fail(`${where} contains an unpaired surrogate`);
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      fail(`${where} contains an unpaired surrogate`);
    }
  }
}

function canonicalJson(value: unknown, depth = 0, budget: JsonBudget = { values: 0, members: 0 }): string {
  if (depth > 64) fail("canonical body exceeds depth 64");
  budget.values += 1;
  if (budget.values > 100_000) fail("canonical body exceeds 100000 values");
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "string") {
    assertUnicodeScalarText(value, "canonical body string");
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) fail("canonical body contains a non-finite number");
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (Array.isArray(value)) {
    budget.members += value.length;
    if (budget.members > 100_000) fail("canonical body exceeds 100000 members and elements");
    return `[${value.map((entry) => canonicalJson(entry, depth + 1, budget)).join(",")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const keys = Object.keys(value as Record<string, unknown>);
    budget.members += keys.length;
    if (budget.members > 100_000) fail("canonical body exceeds 100000 members and elements");
    for (const key of keys) {
      assertUnicodeScalarText(key, "canonical body key");
      if (textEncoder.encode(key).byteLength > 1024) fail("canonical body key exceeds 1024 UTF-8 bytes");
    }
    const entries = keys.sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key], depth + 1, budget)}`);
    return `{${entries.join(",")}}`;
  }
  return fail("canonical body contains a non-JSON value");
}

function assertExactMembers(
  body: Record<string, unknown>,
  required: readonly string[],
  optional: readonly string[],
  where: string,
): void {
  const allowed = new Set([...required, ...optional]);
  const keys = Object.keys(body);
  if (required.some((key) => !Object.prototype.hasOwnProperty.call(body, key)) ||
      keys.some((key) => !allowed.has(key))) fail(`${where} has unknown or missing members`);
}

function requireBodyText(value: unknown, where: string): void {
  if (typeof value !== "string") fail(`${where} must be text`);
  assertUnicodeScalarText(value, where);
}

function requireBodyTimestamp(value: unknown, where: string): void {
  if (!Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > 8_640_000_000_000_000) {
    fail(`${where} must be a bounded non-negative safe integer`);
  }
}

function requireStringArray(value: unknown, where: string): void {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string") ||
      new Set(value).size !== value.length) fail(`${where} must be a dense duplicate-free text array`);
}

function assertBodyShape(
  body: Record<string, unknown>,
  entryType: string,
  messageRole: string | null,
): void {
  const shape = (required: readonly string[], optional: readonly string[] = []): void =>
    assertExactMembers(body, required, optional, `${entryType}:${messageRole ?? ""} body`);
  if (entryType === "message") {
    if (messageRole === "user") {
      shape(["content", "timestamp"]); requireBodyTimestamp(body.timestamp, "user.timestamp");
    } else if (messageRole === "assistant") {
      shape(["content", "api", "provider", "model", "usage", "stopReason", "timestamp"],
        ["responseModel", "responseId", "diagnostics", "errorMessage"]);
      for (const key of ["api", "provider", "model", "stopReason"] as const) requireBodyText(body[key], `assistant.${key}`);
      requireBodyTimestamp(body.timestamp, "assistant.timestamp");
    } else if (messageRole === "toolResult") {
      shape(["toolCallId", "toolName", "content", "isError", "timestamp"],
        ["details", "addedToolNames"]);
      requireBodyText(body.toolCallId, "toolResult.toolCallId");
      requireBodyText(body.toolName, "toolResult.toolName");
      if (typeof body.isError !== "boolean") fail("toolResult.isError must be boolean");
      if (body.addedToolNames !== undefined) requireStringArray(body.addedToolNames, "toolResult.addedToolNames");
      requireBodyTimestamp(body.timestamp, "toolResult.timestamp");
    } else if (messageRole === "bashExecution") {
      shape(["command", "output", "cancelled", "truncated", "timestamp"],
        ["exitCode", "fullOutputPath", "excludeFromContext"]);
      requireBodyText(body.command, "bashExecution.command");
      requireBodyText(body.output, "bashExecution.output");
      if (typeof body.cancelled !== "boolean" || typeof body.truncated !== "boolean") {
        fail("bashExecution flags must be boolean");
      }
      requireBodyTimestamp(body.timestamp, "bashExecution.timestamp");
    } else if (messageRole === "custom") {
      shape(["content", "display", "timestamp"], ["details"]);
      if (typeof body.display !== "boolean") fail("custom.display must be boolean");
      requireBodyTimestamp(body.timestamp, "custom.timestamp");
    } else if (messageRole === "branchSummary") {
      shape(["summary", "fromId", "timestamp"]);
      requireBodyText(body.summary, "branchSummary.summary");
      requireBodyText(body.fromId, "branchSummary.fromId");
      requireBodyTimestamp(body.timestamp, "branchSummary.timestamp");
    } else if (messageRole === "compactionSummary") {
      shape(["summary", "tokensBefore", "timestamp"]);
      requireBodyText(body.summary, "compactionSummary.summary");
      requireBodyTimestamp(body.tokensBefore, "compactionSummary.tokensBefore");
      requireBodyTimestamp(body.timestamp, "compactionSummary.timestamp");
    }
    return;
  }
  if (entryType === "thinking_level_change") {
    shape(["thinkingLevel"]); requireBodyText(body.thinkingLevel, "thinkingLevel");
  } else if (entryType === "model_change") {
    shape(["provider", "modelId"]); requireBodyText(body.provider, "provider"); requireBodyText(body.modelId, "modelId");
  } else if (entryType === "active_tools_change") {
    shape(["activeToolNames"]); requireStringArray(body.activeToolNames, "activeToolNames");
  } else if (entryType === "compaction") {
    shape(["summary", "tokensBefore"], ["details", "fromHook"]);
    requireBodyText(body.summary, "compaction.summary"); requireBodyTimestamp(body.tokensBefore, "compaction.tokensBefore");
  } else if (entryType === "branch_summary") {
    shape(["summary"], ["details", "fromHook"]); requireBodyText(body.summary, "branch_summary.summary");
  } else if (entryType === "custom") {
    shape([], ["data"]);
  } else if (entryType === "custom_message") {
    shape(["content", "display"], ["details"]);
    if (typeof body.display !== "boolean") fail("custom_message.display must be boolean");
  } else if (entryType === "label") {
    shape([], ["label"]); if (body.label !== undefined) requireBodyText(body.label, "label.label");
  } else if (entryType === "session_info") {
    shape([], ["name"]); if (body.name !== undefined) requireBodyText(body.name, "session_info.name");
  } else if (entryType === "leaf") {
    shape([]);
  }
}

function encodeItem(item: EntryPlanItemInputV12): Buffer {
  return Buffer.concat([
    frame(u64(item.ordinal)),
    encodeReference(item.parent),
    frame(Buffer.from(item.entryType, "utf8")),
    frame(Buffer.from(item.entryTimestamp, "utf8")),
    frame(item.messageRole === null ? null : Buffer.from(item.messageRole, "utf8")),
    frame(item.customType === null ? null : Buffer.from(item.customType, "utf8")),
    encodeReference(item.leafTarget),
    encodeReference(item.labelTarget),
    encodeReference(item.compactionFirstKept),
    frame(item.canonicalBodyBytes),
  ]);
}

function captureItem(value: unknown, expectedOrdinal: number): EntryPlanItemInputV12 {
  const captured = captureRecord(value, [
    "ordinal", "parent", "entryType", "entryTimestamp", "messageRole", "customType",
    "leafTarget", "labelTarget", "compactionFirstKept", "canonicalBodyBytes",
  ], `items[${expectedOrdinal - 1}]`);
  if (captured.ordinal !== expectedOrdinal) fail("items must have dense positive ordinals");
  const body = copyFixedBytes(captured.canonicalBodyBytes, "canonicalBodyBytes", MAX_BODY_BYTES);
  let decodedBody: string;
  try {
    decodedBody = textDecoder.decode(body);
  } catch {
    fail("canonicalBodyBytes must be fatal UTF-8 bytes");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodedBody!);
  } catch {
    fail("canonicalBodyBytes must contain JSON");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed) ||
      canonicalJson(parsed) !== decodedBody!) {
    fail("canonicalBodyBytes must be an exact canonical JSON object");
  }
  const parsedBody = parsed as Record<string, unknown>;
  const entryType = requireText(captured.entryType, "entryType", 128);
  if (!new Set([
    "message", "thinking_level_change", "model_change", "active_tools_change",
    "compaction", "branch_summary", "custom", "custom_message", "label",
    "session_info", "leaf",
  ]).has(entryType)) fail("entryType is not in the closed v1 set");
  const entryTimestamp = requireText(captured.entryTimestamp, "entryTimestamp", 24);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(entryTimestamp) ||
      new Date(entryTimestamp).toISOString() !== entryTimestamp) {
    fail("entryTimestamp is not an exact 24-byte UTC timestamp");
  }
  const messageRole = nullableText(captured.messageRole, "messageRole");
  if (messageRole !== null && !new Set([
    "user", "assistant", "toolResult", "bashExecution", "custom",
    "branchSummary", "compactionSummary",
  ]).has(messageRole)) fail("messageRole is not in the closed v1 set");
  if ((entryType === "message") !== (messageRole !== null)) fail("messageRole and entryType do not match");
  const customType = nullableText(captured.customType, "customType");
  if (customType !== null && !/^[\x20-\x7e]+$/u.test(customType)) {
    fail("customType must contain only printable ASCII bytes");
  }
  const customTypeRequired = entryType === "custom" || entryType === "custom_message" || messageRole === "custom";
  if (customTypeRequired !== (customType !== null)) fail("customType does not match the selected custom variant");
  assertBodyShape(parsedBody, entryType, messageRole);
  const leafTarget = reference(captured.leafTarget, expectedOrdinal, "leafTarget");
  const labelTarget = reference(captured.labelTarget, expectedOrdinal, "labelTarget");
  const compactionFirstKept = reference(captured.compactionFirstKept, expectedOrdinal, "compactionFirstKept");
  if (entryType !== "leaf" && leafTarget !== null) fail("leafTarget is enabled only for leaf");
  if ((entryType === "label") !== (labelTarget !== null)) fail("labelTarget and entryType do not match");
  if ((entryType === "compaction") !== (compactionFirstKept !== null)) {
    fail("compactionFirstKept and entryType do not match");
  }
  return Object.freeze({
    ordinal: expectedOrdinal,
    parent: reference(captured.parent, expectedOrdinal, "parent"),
    entryType,
    entryTimestamp,
    messageRole,
    customType,
    leafTarget,
    labelTarget,
    compactionFirstKept,
    canonicalBodyBytes: body,
  });
}

function mint(items: readonly EntryPlanItemInputV12[]): CanonicalEntryPlanV12 {
  if (items.length === 0) fail("plan must contain at least one item");
  const itemFrames = items.map((item) => frame(encodeItem(item)));
  const preimage = Buffer.concat([DOMAIN, frame(u64(items.length)), ...itemFrames]);
  const digestHex = createHash("sha256").update(preimage).digest("hex");
  const facade = Object.create(null) as CanonicalEntryPlanV12;
  Object.defineProperties(facade, {
    itemCount: { enumerable: true, value: items.length },
    digestHex: { enumerable: true, value: digestHex },
    copyPreimage: {
      enumerable: true,
      value: function copyPreimage(this: CanonicalEntryPlanV12): Uint8Array {
        if (this !== facade || !storedPlans.has(facade)) fail("invalid canonical plan receiver");
        return Uint8Array.from(preimage);
      },
    },
    copyItems: {
      enumerable: true,
      value: function copyItems(this: CanonicalEntryPlanV12): readonly EntryPlanItemInputV12[] {
        if (this !== facade || !storedPlans.has(facade)) fail("invalid canonical plan receiver");
        return Object.freeze(items.map(cloneItem));
      },
    },
  });
  storedPlans.set(facade, Object.freeze({ preimage, items, digestHex }));
  return Object.freeze(facade);
}

export function canonicalEntryPlanV12(input: unknown): CanonicalEntryPlanV12 {
  if (types.isProxy(input)) fail("plan must not be a proxy");
  if (!Array.isArray(input)) fail("plan must be an array");
  const lengthDescriptor = Object.getOwnPropertyDescriptor(input, "length");
  if (Reflect.ownKeys(input).length !== input.length + 1 || lengthDescriptor?.value !== input.length) {
    fail("plan array must be dense and contain no extra properties");
  }
  const items: EntryPlanItemInputV12[] = [];
  for (let index = 0; index < input.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(input, String(index));
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      fail(`items[${index}] must be an enumerable data property`);
    }
    items.push(captureItem(descriptor.value, index + 1));
  }
  return mint(items);
}

class Cursor {
  offset = 0;
  constructor(readonly bytes: Buffer) {}
  take(length: number): Buffer {
    if (!Number.isSafeInteger(length) || length < 0 || this.offset + length > this.bytes.length) fail("truncated preimage");
    const output = this.bytes.subarray(this.offset, this.offset + length);
    this.offset += length;
    return output;
  }
  u64(): number {
    const value = this.take(8).readBigUInt64BE();
    if (value > BigInt(Number.MAX_SAFE_INTEGER)) fail("u64 exceeds JavaScript safe integer range");
    return Number(value);
  }
  frame(): Buffer | null {
    const tag = this.take(1)[0];
    if (tag === 0) return null;
    if (tag !== 1) fail("invalid presence tag");
    return this.take(this.u64());
  }
}

function decodeText(bytes: Buffer | null, where: string, nullable = false): string | null {
  if (bytes === null) {
    if (nullable) return null;
    return fail(`${where} is unexpectedly null`);
  }
  let text: string;
  try { text = textDecoder.decode(bytes); } catch { return fail(`${where} is not UTF-8`); }
  return requireText(text, where, where === "entryTimestamp" ? 64 : 1024);
}

function decodeReference(cursor: Cursor, ordinal: number, where: string): EntryPlanReferenceV12 {
  const payload = cursor.frame();
  if (payload === null) return null;
  const tag = payload[0];
  if (tag === 0) {
    return Object.freeze({ kind: "EXTERNAL" as const, entryId: decodeText(payload.subarray(1), where) as string });
  }
  if (tag === 1 && payload.length === 9) {
    const referenceOrdinal = Number(payload.readBigUInt64BE(1));
    if (!Number.isSafeInteger(referenceOrdinal) || referenceOrdinal <= 0 || referenceOrdinal >= ordinal) {
      fail(`${where} does not name an earlier plan ordinal`);
    }
    return Object.freeze({ kind: "PLAN_LOCAL" as const, ordinal: referenceOrdinal });
  }
  return fail(`${where} has an invalid reference tag or length`);
}

export function parseCanonicalEntryPlanV12(input: Uint8Array): CanonicalEntryPlanV12 {
  const bytes = Buffer.from(copyFixedBytes(input, "preimage"));
  if (bytes.length < DOMAIN.length || !bytes.subarray(0, DOMAIN.length).equals(DOMAIN)) fail("domain mismatch");
  const cursor = new Cursor(bytes);
  cursor.offset = DOMAIN.length;
  const countFrame = cursor.frame();
  if (countFrame === null || countFrame.length !== 8) fail("item count frame is invalid");
  const count = Number(countFrame.readBigUInt64BE());
  if (!Number.isSafeInteger(count) || count <= 0) fail("item count is not positive");
  const items: EntryPlanItemInputV12[] = [];
  for (let ordinal = 1; ordinal <= count; ordinal += 1) {
    const itemFrame = cursor.frame();
    if (itemFrame === null) fail("item frame is null");
    const item = new Cursor(itemFrame);
    const ordinalFrame = item.frame();
    if (ordinalFrame === null || ordinalFrame.length !== 8 || Number(ordinalFrame.readBigUInt64BE()) !== ordinal) {
      fail("item ordinal is not dense");
    }
    const captured: EntryPlanItemInputV12 = Object.freeze({
      ordinal,
      parent: decodeReference(item, ordinal, "parent"),
      entryType: decodeText(item.frame(), "entryType") as string,
      entryTimestamp: decodeText(item.frame(), "entryTimestamp") as string,
      messageRole: decodeText(item.frame(), "messageRole", true),
      customType: decodeText(item.frame(), "customType", true),
      leafTarget: decodeReference(item, ordinal, "leafTarget"),
      labelTarget: decodeReference(item, ordinal, "labelTarget"),
      compactionFirstKept: decodeReference(item, ordinal, "compactionFirstKept"),
      canonicalBodyBytes: Uint8Array.from(item.frame() ?? fail("canonical body is null")),
    });
    if (item.offset !== item.bytes.length) fail("item contains trailing bytes");
    items.push(captureItem(captured, ordinal));
  }
  if (cursor.offset !== bytes.length) fail("preimage contains trailing bytes");
  const plan = mint(items);
  if (!Buffer.from(plan.copyPreimage()).equals(bytes)) fail("preimage is not canonical");
  return plan;
}

export function isCanonicalEntryPlanV12(value: unknown): value is CanonicalEntryPlanV12 {
  return typeof value === "object" && value !== null && storedPlans.has(value as CanonicalEntryPlanV12);
}

export function entryPlanDigestBytesV12(plan: CanonicalEntryPlanV12): Uint8Array {
  const stored = storedPlans.get(plan);
  if (!stored) fail("plan was not minted by the B3 codec");
  return Uint8Array.from(Buffer.from(stored.digestHex, "hex"));
}
```

### 20/24 `src/platform/session-transcript-action-v12-operations.ts`

SHA-256 `7a69d7d6c8df24c2e9b935dafd8a46c19988f3362e61584d4985492c0f3ddd90`; 1021 LF / 51,866 bytes.

```typescript
/** Fixed B3 Action/Transcript operations over one caller-owned transaction. */
import { createHash } from "node:crypto";
import { types } from "node:util";

import {
  canonicalEntryPlanV12,
  entryPlanDigestBytesV12,
  isCanonicalEntryPlanV12,
  type CanonicalEntryPlanV12,
  type EntryPlanItemInputV12,
  type EntryPlanReferenceV12,
} from "./session-transcript-action-v12-codec.ts";

const ENTRY_DOMAIN = Buffer.from("agent-platform/transcript-entry/v1\0", "ascii");

export class B3ActionTranscriptErrorV12 extends Error {
  constructor(
    readonly code:
      | "INVALID_ROLE"
      | "INVALID_INPUT"
      | "WRONG_OWNER"
      | "FOREIGN_SESSION"
      | "STALE_BASE"
      | "ACTION_CONFLICT"
      | "ENTRY_CONFLICT"
      | "STORED_CORRUPTION",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "B3ActionTranscriptErrorV12";
  }
}

export interface B3ActionIdentityV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly actionKind:
    | "TURN_INGRESS_USER"
    | "TURN_STEERING_USER"
    | "TURN_RUNTIME_OUTPUT"
    | "ADMIN_TREE_NAVIGATION";
  readonly authorKind: "ACTOR" | "AGENT";
  readonly originActorId: string;
  readonly originActorAssertionId: string;
  readonly originTraceId: string;
  readonly producerServiceIdentity: string | null;
  readonly contributingActorIdsBytes: Uint8Array;
  readonly roundSeq: number;
  readonly sourceApplicationId: string | null;
  readonly sourceInstallationId: string | null;
  readonly sourceConversationId: string | null;
  readonly sourceEventId: string | null;
  readonly navigationRequestId: string | null;
  readonly actionInputDigest: Uint8Array | null;
}

export interface B3WriteActionAttemptInputV12 {
  readonly action: B3ActionIdentityV12;
  readonly ownerMutationId: string;
  readonly plan: CanonicalEntryPlanV12;
  readonly physicalEntryIds: readonly string[];
}

export interface B3ActionAttemptResultV12 {
  readonly kind: "WRITTEN" | "REPLAYED";
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly firstMutationSequence: number;
  readonly nextMutationSequence: number;
  readonly entryPlanDigest: string;
  readonly physicalEntryIds: readonly string[];
}

export interface B3ActionTranscriptClassificationV12 {
  readonly actionCount: number;
  readonly attemptCount: number;
  readonly entryCount: number;
  readonly effectCount: number;
  readonly auditCount: number;
}

export interface B3ActionTranscriptRoleV12 {
  writeActionAttemptV12(input: B3WriteActionAttemptInputV12): B3ActionAttemptResultV12;
  classifyActionTranscriptEffectV12(): B3ActionTranscriptClassificationV12;
  close(): void;
}

export interface B3NavigationBaseV12 {
  readonly transcriptVersion: number;
  readonly physicalHeadEntryId: string | null;
  readonly semanticLeafEntryId: string | null;
}

export interface B3ActionTranscriptFixedStatementsV12 {
  /** Null is a non-current/expired/terminal owner, never an absent sequence to initialize. */
  readNextMutationSequence(ownerMutationId: string): number | null;
  /** Optional exact Action and its complete retained header/seal/source graph. No SQL or handles escape. */
  readRetainedActionGraph(action: B3ActionIdentityV12): B3RetainedActionGraphV12;
  /** Fully stepped ACTOR candidates linked to this owner before the output's original sequence. */
  readContributorActions(ownerMutationId: string, roundSeq: number, beforeMutationSequence: number): readonly B3RawActionRowV12[];
  readNavigationBases(navigationRequestId: string): Readonly<{
    readonly request: B3NavigationBaseV12;
    readonly current: B3NavigationBaseV12;
  }>;
  validateExternalReferences(
    action: B3ActionIdentityV12,
    ownerMutationId: string,
    items: readonly EntryPlanItemInputV12[],
  ): boolean;
  insertActionAndConsumeSource(action: B3ActionIdentityV12): void;
  insertEntry(row: Readonly<{
    readonly action: B3ActionIdentityV12;
    readonly ownerMutationId: string;
    readonly entryId: string;
    readonly actionEntryOrdinal: number;
    readonly mutationSequence: number;
    readonly parentEntryId: string | null;
    readonly entryType: string;
    readonly entryTimestamp: string;
    readonly messageRole: string | null;
    readonly customType: string | null;
    readonly leafTargetEntryId: string | null;
    readonly labelTargetEntryId: string | null;
    readonly compactionFirstKeptEntryId: string | null;
    readonly canonicalBodyBytes: Uint8Array;
    readonly entryContentDigest: Uint8Array;
  }>): void;
  /** Fully stepped RAW1 rows in Action ordinal order, inside the same transaction. */
  readAttemptEntryRows(actionId: string, ownerMutationId: string): readonly B3RawEntryRowV12[];
  insertAttemptSeal(row: Readonly<{
    readonly action: B3ActionIdentityV12;
    readonly ownerMutationId: string;
    readonly expectedEntryCount: number;
    readonly entryPlanDigest: Uint8Array;
    readonly firstMutationSequence: number;
    readonly nextMutationSequence: number;
  }>): void;
  advanceMutationSequence(
    ownerMutationId: string,
    firstMutationSequence: number,
    nextMutationSequence: number,
  ): void;
  insertFirstPlan(row: Readonly<{
    readonly action: B3ActionIdentityV12;
    readonly firstOwnerMutationId: string;
    readonly expectedEntryCount: number;
    readonly entryPlanDigest: Uint8Array;
  }>): void;
  readExactClassification(): Readonly<{
    readonly actionCount: number;
    readonly attemptCount: number;
    readonly firstPlanCount: number;
    readonly entryCount: number;
    readonly effectCount: number;
    readonly auditCount: number;
  }>;
}

export interface B3RawSqlValueV12 {
  readonly storageClass: "null" | "integer" | "text" | "blob";
  /** TEXT is original UTF-8 BLOB bytes, never a driver-decoded string. */
  readonly value: null | bigint | Uint8Array;
}

const ENTRY_COLUMNS = [
  "storage_row_id", "org_id", "agent_id", "session_id", "entry_id", "owner_mutation_id", "action_id",
  "action_entry_ordinal", "mutation_sequence", "publication_version", "visibility", "created_at_ms",
  "committed_at_ms", "parent_entry_id", "entry_type", "entry_timestamp", "message_role", "custom_type",
  "leaf_target_entry_id", "label_target_entry_id", "compaction_first_kept_entry_id",
  "canonical_body_bytes", "entry_content_digest",
] as const;
export type B3RawEntryRowV12 = Readonly<Record<typeof ENTRY_COLUMNS[number], B3RawSqlValueV12>>;

const ACTION_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "action_kind", "author_kind", "origin_actor_id",
  "origin_actor_assertion_id", "origin_trace_id", "producer_service_identity", "contributing_actor_ids_bytes",
  "round_seq", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id",
  "navigation_request_id", "action_input_digest", "created_at_ms",
] as const;
const FIRST_PLAN_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "first_owner_mutation_id", "expected_entry_count",
  "entry_plan_digest", "sealed_at_ms",
] as const;
const ATTEMPT_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "expected_entry_count",
  "entry_plan_digest", "first_mutation_sequence", "next_mutation_sequence", "sealed_at_ms",
] as const;
const INTERACTION_COLUMNS = [
  "org_id", "agent_id", "session_id", "source_application_id", "source_installation_id", "source_conversation_id",
  "source_event_id", "event_kind", "canonical_request_bytes", "canonical_request_digest", "accepted_owner_mutation_id",
  "queue_ordinal", "origin_actor_id", "origin_actor_assertion_id", "origin_trace_id", "delivery_state", "accepted_at_ms",
] as const;
const NAVIGATION_COLUMNS = [
  "org_id", "agent_id", "session_id", "navigation_request_id", "canonical_request_bytes", "canonical_request_digest",
  "requested_target_entry_id", "canonical_options_bytes", "caller_summary_text", "origin_actor_id",
  "origin_actor_assertion_id", "origin_trace_id", "base_transcript_version", "base_physical_head_entry_id",
  "base_semantic_leaf_entry_id", "first_binding_ordinal", "accepted_at_ms",
] as const;
const PRODUCER_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "producer_evidence_id",
  "producer_service_identity", "canonical_message_bytes", "canonical_message_digest", "consumption_nonce", "consumed_at_ms",
] as const;
export type B3RawActionRowV12 = Readonly<Record<typeof ACTION_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawFirstPlanRowV12 = Readonly<Record<typeof FIRST_PLAN_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawAttemptRowV12 = Readonly<Record<typeof ATTEMPT_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawInteractionRowV12 = Readonly<Record<typeof INTERACTION_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawNavigationRowV12 = Readonly<Record<typeof NAVIGATION_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawProducerRowV12 = Readonly<Record<typeof PRODUCER_COLUMNS[number], B3RawSqlValueV12>>;
export interface B3RetainedActionGraphV12 {
  readonly actions: readonly B3RawActionRowV12[];
  readonly firstPlans: readonly B3RawFirstPlanRowV12[];
  readonly attempts: readonly B3RawAttemptRowV12[];
  readonly interactionEvents: readonly B3RawInteractionRowV12[];
  readonly navigationRequests: readonly B3RawNavigationRowV12[];
  readonly runtimeProducers: readonly B3RawProducerRowV12[];
}

interface RoleState {
  readonly statements: B3ActionTranscriptFixedStatementsV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  closed: boolean;
}
const roleStates = new WeakMap<B3ActionTranscriptRoleV12, RoleState>();

function fail(code: B3ActionTranscriptErrorV12["code"], message: string): never {
  throw new B3ActionTranscriptErrorV12(code, message);
}

function requireText(value: unknown, name: string): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    fail("INVALID_INPUT", `${name} must be non-empty NUL-free text`);
  }
  return value;
}

function requireRole(role: B3ActionTranscriptRoleV12): RoleState {
  const state = roleStates.get(role);
  if (!state || state.closed) fail("INVALID_ROLE", "B3 Action/Transcript role is invalid or closed");
  return state;
}

function u64(value: number): Buffer {
  const bytes = Buffer.alloc(8);
  bytes.writeBigUInt64BE(BigInt(value));
  return bytes;
}

function frame(value: Uint8Array | null): Buffer {
  if (value === null) return Buffer.from([0]);
  const bytes = Buffer.from(value);
  return Buffer.concat([Buffer.from([1]), u64(bytes.length), bytes]);
}

function text(value: string | null): Buffer | null {
  return value === null ? null : Buffer.from(value, "utf8");
}

function sameBase(left: B3NavigationBaseV12, right: B3NavigationBaseV12): boolean {
  return left.transcriptVersion === right.transcriptVersion &&
    left.physicalHeadEntryId === right.physicalHeadEntryId &&
    left.semanticLeafEntryId === right.semanticLeafEntryId;
}

function materialize(
  reference: EntryPlanReferenceV12,
  physicalIds: readonly string[],
): string | null {
  if (reference === null) return null;
  if (reference.kind === "EXTERNAL") return reference.entryId;
  return physicalIds[reference.ordinal - 1] ?? fail("INVALID_INPUT", "plan-local reference has no physical id");
}

function digestEntry(
  entryId: string,
  item: EntryPlanItemInputV12,
  physicalIds: readonly string[],
): Buffer {
  const fields = [
    text(entryId),
    text(materialize(item.parent, physicalIds)),
    text(item.entryType),
    text(item.entryTimestamp),
    text(item.messageRole),
    text(item.customType),
    text(materialize(item.leafTarget, physicalIds)),
    text(materialize(item.labelTarget, physicalIds)),
    text(materialize(item.compactionFirstKept, physicalIds)),
    Buffer.from(item.canonicalBodyBytes),
  ];
  const hash = createHash("sha256").update(ENTRY_DOMAIN);
  for (const field of fields) hash.update(frame(field));
  return hash.digest();
}

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const rawBufferGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;
const rawOffsetGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;
const rawLengthGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;
const rawResizableGetter = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;

function rawBytes(value: unknown): Buffer {
  if (types.isProxy(value) || !types.isUint8Array(value)) {
    fail("STORED_CORRUPTION", "RAW1 bytes are not a native byte view");
  }
  try {
    const buffer = rawBufferGetter.call(value) as ArrayBuffer;
    if (!types.isArrayBuffer(buffer) || rawResizableGetter.call(buffer)) {
      fail("STORED_CORRUPTION", "RAW1 bytes require fixed non-shared backing");
    }
    const length = rawLengthGetter.call(value) as number;
    if (length > 16777216) fail("STORED_CORRUPTION", "RAW1 field exceeds its absolute byte bound");
    return Buffer.from(new Uint8Array(buffer, rawOffsetGetter.call(value) as number, length));
  } catch (cause) {
    if (cause instanceof B3ActionTranscriptErrorV12) throw cause;
    throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "RAW1 byte backing cannot be read", { cause });
  }
}

function exactRawRecord(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof value !== "object" || value === null || types.isProxy(value) ||
      Object.getPrototypeOf(value) !== null || !Object.isFrozen(value)) {
    fail("STORED_CORRUPTION", "RAW1 record is not frozen owner-projected data");
  }
  const actual = Reflect.ownKeys(value);
  if (actual.length !== keys.length || actual.some((key, index) => key !== keys[index])) {
    fail("STORED_CORRUPTION", "RAW1 record projection order or fields differ");
  }
  const copy: Record<string, unknown> = Object.create(null);
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (!("value" in descriptor)) fail("STORED_CORRUPTION", "RAW1 field is executable");
    copy[key] = descriptor.value;
  }
  return copy;
}

function decodeRawRow(row: unknown, columns: readonly string[]): Record<string, null | bigint | string | Buffer> {
  const input = exactRawRecord(row, columns);
  const decoded: Record<string, null | bigint | string | Buffer> = Object.create(null);
  for (const column of columns) {
    const cell = exactRawRecord(input[column], ["storageClass", "value"]);
    if (cell.storageClass === "null" && cell.value === null) decoded[column] = null;
    else if (cell.storageClass === "integer" && typeof cell.value === "bigint" &&
      cell.value >= -9223372036854775808n && cell.value <= 9223372036854775807n) decoded[column] = cell.value;
    else if (cell.storageClass === "text") {
      const bytes = rawBytes(cell.value);
      try {
        const value = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
        if (!Buffer.from(value, "utf8").equals(bytes)) fail("STORED_CORRUPTION", "RAW1 text changed on decode");
        decoded[column] = value;
      } catch (cause) {
        throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "RAW1 text is not exact UTF-8", { cause });
      }
    } else if (cell.storageClass === "blob") decoded[column] = rawBytes(cell.value);
    else fail("STORED_CORRUPTION", "RAW1 native storage class/value differs");
  }
  return decoded;
}

/** Seals never stand in for the fully stepped native rows which they describe. */
function reconstructEntryRows(
  statements: B3ActionTranscriptFixedStatementsV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  expectedCount: number,
  expectedVisibility?: "PENDING" | "ABORTED" | "COMMITTED",
): Readonly<{ plan: CanonicalEntryPlanV12; physicalEntryIds: readonly string[]; visibility: string }> {
  const rows = statements.readAttemptEntryRows(action.actionId, ownerMutationId);
  if (!Array.isArray(rows) || types.isProxy(rows) || rows.length !== expectedCount) {
    fail("STORED_CORRUPTION", "staged attempt raw-row cardinality differs");
  }
  const storageIds = new Set<bigint>();
  const decodedRows: Record<string, null | bigint | string | Buffer>[] = [];
  for (let index = 0; index < rows.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(rows, String(index));
    if (!descriptor || !("value" in descriptor)) fail("STORED_CORRUPTION", "raw rows are sparse or executable");
    decodedRows.push(decodeRawRow(descriptor.value, ENTRY_COLUMNS));
  }
  const physicalIds = decodedRows.map((row) => {
    if (typeof row.entry_id !== "string" || !row.entry_id || row.entry_id.includes("\0")) {
      fail("STORED_CORRUPTION", "stored physical entry id is invalid");
    }
    return row.entry_id;
  });
  const visibility = expectedVisibility ?? decodedRows[0]?.visibility;
  if (visibility !== "PENDING" && visibility !== "ABORTED" && visibility !== "COMMITTED") {
    fail("STORED_CORRUPTION", "stored attempt has no closed visibility state");
  }
  if (new Set(physicalIds).size !== expectedCount) fail("STORED_CORRUPTION", "stored physical entry ids repeat");
  const items: EntryPlanItemInputV12[] = [];
  const localOrdinals = new Map(physicalIds.map((id, index) => [id, index + 1]));
  const reference = (value: unknown): EntryPlanReferenceV12 => {
    if (value === null) return null;
    if (typeof value !== "string") fail("STORED_CORRUPTION", "staged reference has the wrong native class");
    const ordinal = localOrdinals.get(value);
    return ordinal === undefined ? { kind: "EXTERNAL", entryId: value } : { kind: "PLAN_LOCAL", ordinal };
  };
  for (let index = 0; index < rows.length; index += 1) {
    const row = decodedRows[index]!;
    const publicationExact = visibility === "COMMITTED"
      ? typeof row.publication_version === "bigint" && row.publication_version > 0n &&
        row.publication_version === decodedRows[0]!.publication_version &&
        typeof row.committed_at_ms === "bigint" && row.committed_at_ms >= 0n
      : row.publication_version === null && row.committed_at_ms === null;
    if (row.org_id !== action.orgId || row.agent_id !== action.agentId || row.session_id !== action.sessionId ||
        row.action_id !== action.actionId || row.owner_mutation_id !== ownerMutationId ||
        row.entry_id !== physicalIds[index] || row.action_entry_ordinal !== BigInt(index + 1) ||
        row.mutation_sequence !== BigInt(firstSequence + index) || row.visibility !== visibility || !publicationExact ||
        typeof row.created_at_ms !== "bigint" || row.created_at_ms < 0n ||
        typeof row.storage_row_id !== "bigint" || row.storage_row_id <= 0n || storageIds.has(row.storage_row_id)) {
      fail("STORED_CORRUPTION", "staged attempt physical identity, interval or visibility differs");
    }
    storageIds.add(row.storage_row_id);
    const item = {
      ordinal: index + 1, parent: reference(row.parent_entry_id), entryType: row.entry_type,
      entryTimestamp: row.entry_timestamp, messageRole: row.message_role, customType: row.custom_type,
      leafTarget: reference(row.leaf_target_entry_id), labelTarget: reference(row.label_target_entry_id),
      compactionFirstKept: reference(row.compaction_first_kept_entry_id), canonicalBodyBytes: row.canonical_body_bytes,
    } as EntryPlanItemInputV12;
    items.push(item);
    // The codec below validates native typed fields before the physical digest is recomputed.
    if (!Buffer.isBuffer(row.entry_content_digest) || row.entry_content_digest.length !== 32) {
      fail("STORED_CORRUPTION", "staged entry-content digest is not exactly 32 raw bytes");
    }
  }
  try {
    const reconstructed = canonicalEntryPlanV12(items);
    for (const [index, item] of reconstructed.copyItems().entries()) {
      const row = decodedRows[index]!;
      if (!(row.entry_content_digest as Buffer).equals(digestEntry(physicalIds[index]!, item, physicalIds))) {
        fail("STORED_CORRUPTION", "staged physical entry-content digest differs");
      }
    }
    return Object.freeze({ plan: reconstructed, physicalEntryIds: Object.freeze(physicalIds), visibility });
  } catch (cause) {
    if (cause instanceof B3ActionTranscriptErrorV12) throw cause;
    throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "staged raw plan cannot be reconstructed", { cause });
  }
}

function verifyStagedEntryRows(
  statements: B3ActionTranscriptFixedStatementsV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  plan: CanonicalEntryPlanV12,
  physicalIds: readonly string[],
): void {
  const stored = reconstructEntryRows(statements, action, ownerMutationId, firstSequence, plan.itemCount, "PENDING");
  if (!Buffer.from(stored.plan.copyPreimage()).equals(Buffer.from(plan.copyPreimage())) ||
      stored.physicalEntryIds.some((id, index) => id !== physicalIds[index])) {
    fail("STORED_CORRUPTION", "staged full plan bytes or physical ids differ from the requested plan");
  }
}

type DecodedRow = Record<string, null | bigint | string | Buffer>;

function decodeRawRows(value: unknown, columns: readonly string[]): readonly DecodedRow[] {
  if (types.isProxy(value) || !Array.isArray(value) || !Object.isFrozen(value) ||
      Reflect.ownKeys(value).length !== value.length + 1) {
    fail("STORED_CORRUPTION", "RAW1 row stream is not a complete frozen dense array");
  }
  const rows: DecodedRow[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !("value" in descriptor)) fail("STORED_CORRUPTION", "RAW1 stream contains an accessor or gap");
    rows.push(decodeRawRow(descriptor.value, columns));
  }
  return rows;
}

function exactScope(row: DecodedRow, action: B3ActionIdentityV12): void {
  if (row.org_id !== action.orgId || row.agent_id !== action.agentId || row.session_id !== action.sessionId) {
    fail("STORED_CORRUPTION", "retained graph crosses its exact Session");
  }
}

function positiveExactInteger(value: unknown, name: string): number {
  if (typeof value !== "bigint" || value <= 0n || value > BigInt(Number.MAX_SAFE_INTEGER)) {
    fail("STORED_CORRUPTION", `${name} is not a positive exact integer`);
  }
  return Number(value);
}

function exactStoredBytes(value: unknown, expected: Uint8Array, name: string, code: "ACTION_CONFLICT" | "STORED_CORRUPTION"): void {
  if (!Buffer.isBuffer(value) || !value.equals(Buffer.from(expected))) fail(code, `${name} bytes differ`);
}

function authorityTime(value: unknown): void {
  if (typeof value !== "bigint" || value < 0n) fail("STORED_CORRUPTION", "retained authority time is invalid");
}

function exactAction(row: DecodedRow, action: B3ActionIdentityV12): void {
  const nullableText = new Set(["producer_service_identity", "source_application_id", "source_installation_id",
    "source_conversation_id", "source_event_id", "navigation_request_id"]);
  for (const column of ACTION_COLUMNS) {
    if (["contributing_actor_ids_bytes", "action_input_digest", "round_seq", "created_at_ms"].includes(column)) continue;
    const value = row[column];
    if (value === null && nullableText.has(column)) continue;
    if (typeof value !== "string" || !value || value.includes("\0") || Buffer.byteLength(value, "utf8") > 1024) {
      fail("STORED_CORRUPTION", `retained Action ${column} has an invalid native text value`);
    }
  }
  if (typeof row.action_id !== "string" || !/^tac_[A-Za-z0-9_-]{22}$/.test(row.action_id) ||
      typeof row.round_seq !== "bigint" || row.round_seq < 0n || row.round_seq > BigInt(Number.MAX_SAFE_INTEGER) ||
      !Buffer.isBuffer(row.contributing_actor_ids_bytes) || row.contributing_actor_ids_bytes.length < 2 ||
      row.contributing_actor_ids_bytes.length > 7425) fail("STORED_CORRUPTION", "retained Action native shape is invalid");
  const interaction = row.action_kind === "TURN_INGRESS_USER" || row.action_kind === "TURN_STEERING_USER";
  const navigation = row.action_kind === "ADMIN_TREE_NAVIGATION";
  const runtime = row.action_kind === "TURN_RUNTIME_OUTPUT";
  const sourcePresent = [row.source_application_id, row.source_installation_id, row.source_conversation_id, row.source_event_id];
  if ((!interaction && !navigation && !runtime) ||
      row.author_kind !== (runtime ? "AGENT" : "ACTOR") ||
      (runtime ? row.producer_service_identity === null : row.producer_service_identity !== null) ||
      (interaction ? sourcePresent.some((value) => value === null) : sourcePresent.some((value) => value !== null)) ||
      (navigation ? row.navigation_request_id === null || row.round_seq !== 0n :
        row.navigation_request_id !== null || row.round_seq <= 0n) ||
      (runtime ? row.action_input_digest !== null : !Buffer.isBuffer(row.action_input_digest) || row.action_input_digest.length !== 32)) {
    fail("STORED_CORRUPTION", "retained Action kind/source/author arm is invalid");
  }
  try {
    const contributors = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(row.contributing_actor_ids_bytes)) as unknown;
    if (!Array.isArray(contributors) || contributors.length > 256 ||
        contributors.some((actor, index) => typeof actor !== "string" || !actor || actor.includes("\0") ||
          (index > 0 && Buffer.compare(Buffer.from(contributors[index - 1]), Buffer.from(actor)) >= 0)) ||
        !Buffer.from(JSON.stringify(contributors)).equals(row.contributing_actor_ids_bytes) ||
        (!runtime && (contributors.length !== 1 || contributors[0] !== row.origin_actor_id))) {
      fail("STORED_CORRUPTION", "retained Action contributor bytes are not exact");
    }
  } catch (cause) {
    if (cause instanceof B3ActionTranscriptErrorV12) throw cause;
    throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "retained Action contributors cannot be decoded", { cause });
  }
  const fields = [
    ["org_id", action.orgId], ["agent_id", action.agentId], ["session_id", action.sessionId],
    ["action_id", action.actionId], ["action_kind", action.actionKind], ["author_kind", action.authorKind],
    ["origin_actor_id", action.originActorId], ["origin_actor_assertion_id", action.originActorAssertionId],
    ["origin_trace_id", action.originTraceId], ["producer_service_identity", action.producerServiceIdentity],
    ["round_seq", BigInt(action.roundSeq)], ["source_application_id", action.sourceApplicationId],
    ["source_installation_id", action.sourceInstallationId], ["source_conversation_id", action.sourceConversationId],
    ["source_event_id", action.sourceEventId], ["navigation_request_id", action.navigationRequestId],
  ] as const;
  for (const [column, expected] of fields) {
    if (row[column] !== expected) fail("ACTION_CONFLICT", `retained Action ${column} differs`);
  }
  exactStoredBytes(row.contributing_actor_ids_bytes, action.contributingActorIdsBytes, "Action contributors", "ACTION_CONFLICT");
  if (action.actionInputDigest === null) {
    if (row.action_input_digest !== null) fail("ACTION_CONFLICT", "retained Action input digest differs");
  } else exactStoredBytes(row.action_input_digest, action.actionInputDigest, "Action input digest", "ACTION_CONFLICT");
  authorityTime(row.created_at_ms);
}

function exactRetainedSource(
  graph: Record<string, unknown>, action: B3ActionIdentityV12, ownerMutationId: string,
  plan: CanonicalEntryPlanV12,
): void {
  const events = decodeRawRows(graph.interactionEvents, INTERACTION_COLUMNS);
  const requests = decodeRawRows(graph.navigationRequests, NAVIGATION_COLUMNS);
  const producers = decodeRawRows(graph.runtimeProducers, PRODUCER_COLUMNS);
  if (action.actionKind === "TURN_RUNTIME_OUTPUT") {
    if (events.length !== 0 || requests.length !== 0 || producers.length !== 1) {
      fail("STORED_CORRUPTION", "Runtime Action source arm is not exact-one");
    }
    const source = producers[0]!;
    exactScope(source, action);
    if (source.action_id !== action.actionId || source.owner_mutation_id !== ownerMutationId ||
        source.producer_service_identity !== action.producerServiceIdentity ||
        typeof source.producer_evidence_id !== "string" || !source.producer_evidence_id ||
        !Buffer.isBuffer(source.consumption_nonce) || source.consumption_nonce.length !== 32) {
      fail("STORED_CORRUPTION", "Runtime producer identity or owner differs");
    }
    const message = plan.copyItems()[0]!.canonicalBodyBytes;
    exactStoredBytes(source.canonical_message_bytes, message, "Runtime source message", "STORED_CORRUPTION");
    exactStoredBytes(source.canonical_message_digest, createHash("sha256").update(message).digest(),
      "Runtime source message digest", "STORED_CORRUPTION");
    authorityTime(source.consumed_at_ms);
    return;
  }
  const navigation = action.actionKind === "ADMIN_TREE_NAVIGATION";
  if (producers.length !== 0 || events.length !== (navigation ? 0 : 1) || requests.length !== (navigation ? 1 : 0)) {
    fail("STORED_CORRUPTION", "retained Action source arm is not exact-one");
  }
  const source = (navigation ? requests : events)[0]!;
  exactScope(source, action);
  if (source.origin_actor_id !== action.originActorId || source.origin_actor_assertion_id !== action.originActorAssertionId ||
      source.origin_trace_id !== action.originTraceId || !Buffer.isBuffer(source.canonical_request_bytes) ||
      source.canonical_request_bytes.length < 1 || source.canonical_request_bytes.length > 16760832 ||
      action.actionInputDigest === null) fail("STORED_CORRUPTION", "retained Action source attribution or bytes differ");
  exactStoredBytes(source.canonical_request_digest, action.actionInputDigest, "source digest", "STORED_CORRUPTION");
  authorityTime(source.accepted_at_ms);
  if (navigation) {
    if (source.navigation_request_id !== action.navigationRequestId || source.first_binding_ordinal !== 1n ||
        typeof source.base_transcript_version !== "bigint" || source.base_transcript_version < 0n ||
        !Buffer.isBuffer(source.canonical_options_bytes) || source.canonical_options_bytes.length < 2 ||
        source.canonical_options_bytes.length > 65536 ||
        [source.requested_target_entry_id, source.base_physical_head_entry_id, source.base_semantic_leaf_entry_id]
          .some((value) => value !== null && (typeof value !== "string" || !value || value.includes("\0"))) ||
        (source.caller_summary_text !== null && (typeof source.caller_summary_text !== "string" || !source.caller_summary_text ||
          source.caller_summary_text.includes("\0") || Buffer.byteLength(source.caller_summary_text, "utf8") > 65536))) {
      fail("STORED_CORRUPTION", "navigation Request shape differs");
    }
    const items = plan.copyItems();
    if (items.length !== (source.caller_summary_text === null ? 1 : 2) ||
        (items.length === 2 && JSON.parse(Buffer.from(items[1]!.canonicalBodyBytes).toString("utf8")).summary !== source.caller_summary_text)) {
      fail("STORED_CORRUPTION", "navigation plan does not retain its exact caller summary");
    }
  } else if (source.source_application_id !== action.sourceApplicationId || source.source_installation_id !== action.sourceInstallationId ||
      source.source_conversation_id !== action.sourceConversationId || source.source_event_id !== action.sourceEventId ||
      source.accepted_owner_mutation_id !== ownerMutationId || source.delivery_state !== "CONSUMED" ||
      source.event_kind !== (action.actionKind === "TURN_INGRESS_USER" ? "INGRESS" : "STEERING") ||
      (action.actionKind === "TURN_INGRESS_USER" ? source.queue_ordinal !== null :
        typeof source.queue_ordinal !== "bigint" || source.queue_ordinal <= 0n)) {
    fail("STORED_CORRUPTION", "interaction source identity, ownership or consumed state differs");
  }
}

function resolveRetainedAttempt(
  state: RoleState, input: B3WriteActionAttemptInputV12, nextSequence: number,
): B3ActionAttemptResultV12 | undefined {
  const graph = exactRawRecord(state.statements.readRetainedActionGraph(input.action), [
    "actions", "firstPlans", "attempts", "interactionEvents", "navigationRequests", "runtimeProducers",
  ]);
  const actions = decodeRawRows(graph.actions, ACTION_COLUMNS);
  const headers = decodeRawRows(graph.firstPlans, FIRST_PLAN_COLUMNS);
  const attempts = decodeRawRows(graph.attempts, ATTEMPT_COLUMNS);
  if (actions.length === 0) {
    if (headers.length || attempts.length) fail("STORED_CORRUPTION", "retained attempt graph has no Action");
    return undefined;
  }
  if (actions.length !== 1) fail("STORED_CORRUPTION", "retained Action identity is duplicated");
  exactAction(actions[0]!, input.action);
  if (headers.length !== 1 || attempts.length === 0) {
    fail("STORED_CORRUPTION", "retained Action graph is partial or duplicated");
  }
  const header = headers[0]!;
  exactScope(header, input.action);
  if (header.action_id !== input.action.actionId || typeof header.first_owner_mutation_id !== "string" ||
      !header.first_owner_mutation_id || !Buffer.isBuffer(header.entry_plan_digest) || header.entry_plan_digest.length !== 32) {
    fail("STORED_CORRUPTION", "first-plan anchor or digest is malformed");
  }
  authorityTime(header.sealed_at_ms);
  const count = positiveExactInteger(header.expected_entry_count, "first-plan count");
  if (input.action.actionKind !== "ADMIN_TREE_NAVIGATION" && attempts.length !== 1) {
    fail("STORED_CORRUPTION", "only navigation may retain multiple owner attempts");
  }
  const owners = new Set<string>();
  const allPhysicalIds = new Set<string>();
  const complete = new Map<string, ReturnType<typeof reconstructEntryRows>>();
  let current: DecodedRow | undefined;
  for (const attempt of attempts) {
    exactScope(attempt, input.action);
    if (attempt.action_id !== input.action.actionId || typeof attempt.owner_mutation_id !== "string" ||
        !attempt.owner_mutation_id || owners.has(attempt.owner_mutation_id) || attempt.expected_entry_count !== header.expected_entry_count) {
      fail("STORED_CORRUPTION", "retained attempt key or count differs");
    }
    owners.add(attempt.owner_mutation_id);
    exactStoredBytes(attempt.entry_plan_digest, header.entry_plan_digest, "attempt/header digest", "STORED_CORRUPTION");
    authorityTime(attempt.sealed_at_ms);
    const first = positiveExactInteger(attempt.first_mutation_sequence, "attempt first sequence");
    const next = positiveExactInteger(attempt.next_mutation_sequence, "attempt next sequence");
    if (next - first !== count) fail("STORED_CORRUPTION", "retained attempt interval differs");
    const retained = reconstructEntryRows(state.statements, input.action, attempt.owner_mutation_id, first, count);
    for (const id of retained.physicalEntryIds) {
      if (allPhysicalIds.has(id)) fail("STORED_CORRUPTION", "physical entry identity repeats across retained attempts");
      allPhysicalIds.add(id);
    }
    exactStoredBytes(header.entry_plan_digest, entryPlanDigestBytesV12(retained.plan), "raw plan/header digest", "STORED_CORRUPTION");
    complete.set(attempt.owner_mutation_id, retained);
    if (attempt.owner_mutation_id === input.ownerMutationId) current = attempt;
  }
  const firstPlan = complete.get(header.first_owner_mutation_id);
  if (!firstPlan) fail("STORED_CORRUPTION", "first-plan anchor does not identify a complete attempt");
  const firstBytes = Buffer.from(firstPlan.plan.copyPreimage());
  for (const retained of complete.values()) {
    if (!firstBytes.equals(Buffer.from(retained.plan.copyPreimage()))) {
      fail("STORED_CORRUPTION", "retained attempts do not preserve every first-plan byte");
    }
  }
  if (!firstBytes.equals(Buffer.from(input.plan.copyPreimage()))) fail("ACTION_CONFLICT", "requested plan differs from the immutable first plan");
  if (!current) fail("WRONG_OWNER", "retained Action has no exact attempt under this owner");
  const retained = complete.get(input.ownerMutationId)!;
  if (retained.visibility !== "PENDING") fail("WRONG_OWNER", "this staging role cannot resume a terminal attempt");
  for (const [owner, history] of complete) {
    if (owner !== input.ownerMutationId && history.visibility !== "ABORTED") {
      fail("STORED_CORRUPTION", "a PENDING attempt has a non-aborted predecessor");
    }
  }
  if (nextSequence < positiveExactInteger(current.next_mutation_sequence, "retained next sequence")) {
    fail("STORED_CORRUPTION", "mutation root is behind its retained sealed range");
  }
  if (input.physicalEntryIds.length !== retained.physicalEntryIds.length ||
      retained.physicalEntryIds.some((id, index) => id !== input.physicalEntryIds[index])) {
    fail("ENTRY_CONFLICT", "same-owner replay cannot change physical entry ids");
  }
  exactRetainedSource(graph, input.action, input.ownerMutationId, firstPlan.plan);
  return Object.freeze({
    kind: "REPLAYED", actionId: input.action.actionId, ownerMutationId: input.ownerMutationId,
    firstMutationSequence: positiveExactInteger(current.first_mutation_sequence, "retained first sequence"),
    nextMutationSequence: positiveExactInteger(current.next_mutation_sequence, "retained next sequence"),
    entryPlanDigest: firstPlan.plan.digestHex, physicalEntryIds: retained.physicalEntryIds,
  });
}

function assertContributors(
  state: RoleState, output: B3ActionIdentityV12, ownerMutationId: string, beforeSequence: number,
  mismatchCode: "ACTION_CONFLICT" | "STORED_CORRUPTION",
): void {
  const actors = new Set<string>();
  if (output.authorKind === "ACTOR") actors.add(output.originActorId);
  else {
    const candidates = decodeRawRows(
      state.statements.readContributorActions(ownerMutationId, output.roundSeq, beforeSequence), ACTION_COLUMNS);
    const seenActions = new Set<string>();
    for (const row of candidates) {
      exactScope(row, output);
      if (row.author_kind !== "ACTOR" || typeof row.action_id !== "string" || seenActions.has(row.action_id) ||
          typeof row.round_seq !== "bigint" || row.round_seq <= 0n || row.round_seq > BigInt(output.roundSeq)) {
        fail("STORED_CORRUPTION", "contributor scan contains an ineligible or duplicate Action");
      }
      seenActions.add(row.action_id);
      const action = {
        orgId: row.org_id, agentId: row.agent_id, sessionId: row.session_id, actionId: row.action_id,
        actionKind: row.action_kind, authorKind: row.author_kind, originActorId: row.origin_actor_id,
        originActorAssertionId: row.origin_actor_assertion_id, originTraceId: row.origin_trace_id,
        producerServiceIdentity: row.producer_service_identity, contributingActorIdsBytes: row.contributing_actor_ids_bytes,
        roundSeq: Number(row.round_seq), sourceApplicationId: row.source_application_id,
        sourceInstallationId: row.source_installation_id, sourceConversationId: row.source_conversation_id,
        sourceEventId: row.source_event_id, navigationRequestId: row.navigation_request_id, actionInputDigest: row.action_input_digest,
      } as B3ActionIdentityV12;
      exactAction(row, action);
      const graph = exactRawRecord(state.statements.readRetainedActionGraph(action), [
        "actions", "firstPlans", "attempts", "interactionEvents", "navigationRequests", "runtimeProducers",
      ]);
      const attempts = decodeRawRows(graph.attempts, ATTEMPT_COLUMNS)
        .filter((attempt) => attempt.owner_mutation_id === ownerMutationId);
      if (attempts.length !== 1) fail("STORED_CORRUPTION", "contributor lacks its exact owner attempt");
      const attempt = attempts[0]!;
      const first = positiveExactInteger(attempt.first_mutation_sequence, "contributor first sequence");
      const next = positiveExactInteger(attempt.next_mutation_sequence, "contributor next sequence");
      if (next > beforeSequence) fail("STORED_CORRUPTION", "contributor did not precede the output");
      const stored = reconstructEntryRows(state.statements, action, ownerMutationId, first,
        positiveExactInteger(attempt.expected_entry_count, "contributor count"), "PENDING");
      if (!resolveRetainedAttempt(state, { action, ownerMutationId, plan: stored.plan,
        physicalEntryIds: stored.physicalEntryIds }, beforeSequence)) {
        fail("STORED_CORRUPTION", "contributor graph disappeared before validation");
      }
      actors.add(action.originActorId);
      if (actors.size > 256) fail("INVALID_INPUT", "contributor union exceeds 256 actors");
    }
  }
  const expected = Buffer.from(JSON.stringify([...actors].sort((left, right) =>
    Buffer.compare(Buffer.from(left, "utf8"), Buffer.from(right, "utf8")))));
  if (expected.length > 7425 || !expected.equals(rawBytes(output.contributingActorIdsBytes))) {
    fail(mismatchCode, "Action contributors differ from the complete preceding ACTOR graph");
  }
}

function bodyContainsPhysicalId(body: Uint8Array, ids: ReadonlySet<string>): boolean {
  const visit = (value: unknown): boolean => {
    if (typeof value === "string") return [...ids].some((id) => value.includes(id));
    if (Array.isArray(value)) return value.some(visit);
    if (typeof value === "object" && value !== null) return Object.values(value).some(visit);
    return false;
  };
  try {
    return visit(JSON.parse(Buffer.from(body).toString("utf8")));
  } catch (cause) {
    throw new B3ActionTranscriptErrorV12(
      "INVALID_INPUT",
      "canonical body is no longer valid JSON",
      { cause },
    );
  }
}

function validateActionShape(action: B3ActionIdentityV12, items: readonly EntryPlanItemInputV12[]): void {
  const types = items.map((item) => `${item.entryType}:${item.messageRole ?? ""}`);
  const exact = (...expected: string[]): boolean =>
    types.length === expected.length && types.every((value, index) => value === expected[index]);
  const accepted =
    ((action.actionKind === "TURN_INGRESS_USER" || action.actionKind === "TURN_STEERING_USER") && exact("message:user")) ||
    (action.actionKind === "TURN_RUNTIME_OUTPUT" &&
      (exact("message:assistant") || exact("message:toolResult"))) ||
    (action.actionKind === "ADMIN_TREE_NAVIGATION" &&
      (exact("leaf:") || exact("leaf:", "branch_summary:")));
  if (!accepted) fail("INVALID_INPUT", "entry plan is outside the closed v1 Action matrix");
}

function validateDerivedBodyFields(
  items: readonly EntryPlanItemInputV12[],
  physicalIds: readonly string[],
): void {
  for (const item of items) {
    if (item.entryType === "message" && item.messageRole === "branchSummary") {
      const body = JSON.parse(Buffer.from(item.canonicalBodyBytes).toString("utf8")) as { readonly fromId?: unknown };
      if (body.fromId !== (materialize(item.parent, physicalIds) ?? "root")) {
        fail("INVALID_INPUT", "branchSummary.fromId does not match its semantic parent");
      }
    }
  }
}

function writeEntry(
  statements: B3ActionTranscriptFixedStatementsV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  item: EntryPlanItemInputV12,
  physicalIds: readonly string[],
): void {
  const entryId = physicalIds[item.ordinal - 1] as string;
  const parent = materialize(item.parent, physicalIds);
  const leafTarget = materialize(item.leafTarget, physicalIds);
  const labelTarget = materialize(item.labelTarget, physicalIds);
  const compactionFirstKept = materialize(item.compactionFirstKept, physicalIds);
  statements.insertEntry(Object.freeze({
    action,
    ownerMutationId,
    entryId,
    actionEntryOrdinal: item.ordinal,
    mutationSequence: firstSequence + item.ordinal - 1,
    parentEntryId: parent,
    entryType: item.entryType,
    entryTimestamp: item.entryTimestamp,
    messageRole: item.messageRole,
    customType: item.customType,
    leafTargetEntryId: leafTarget,
    labelTargetEntryId: labelTarget,
    compactionFirstKeptEntryId: compactionFirstKept,
    canonicalBodyBytes: Uint8Array.from(item.canonicalBodyBytes),
    entryContentDigest: digestEntry(entryId, item, physicalIds),
  }));
}

/** B3-private helper: callers cannot mint a permit or reach the SQL facade. */
interface B3EntryWriterPermitV12 { readonly owner: B3ActionTranscriptRoleV12 }
const entryPermits = new WeakMap<B3EntryWriterPermitV12, RoleState>();
export function writeTranscriptEntryV12(
  permit: B3EntryWriterPermitV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  item: EntryPlanItemInputV12,
  physicalIds: readonly string[],
): void {
  const state = entryPermits.get(permit);
  if (!state || state.closed) fail("INVALID_ROLE", "B3 entry-writer permit is invalid");
  writeEntry(state.statements, action, ownerMutationId, firstSequence, item, physicalIds);
}

export function writeActionAttemptV12(
  role: B3ActionTranscriptRoleV12,
  input: B3WriteActionAttemptInputV12,
): B3ActionAttemptResultV12 {
  const state = requireRole(role);
  const action = input.action;
  if (action.orgId !== state.orgId || action.agentId !== state.agentId || action.sessionId !== state.sessionId) {
    fail("FOREIGN_SESSION", "B3 input is outside the role's exact Session");
  }
  requireText(input.ownerMutationId, "ownerMutationId");
  if (!Number.isSafeInteger(action.roundSeq) || action.roundSeq < 0) {
    fail("INVALID_INPUT", "Action round sequence must be an exact nonnegative integer");
  }
  const firstMutationSequence = state.statements.readNextMutationSequence(input.ownerMutationId);
  if (firstMutationSequence === null) fail("WRONG_OWNER", "B3 staging requires the current live owner");
  if (!Number.isSafeInteger(firstMutationSequence) || firstMutationSequence <= 0) {
    fail("STORED_CORRUPTION", "fixed mutation-sequence projection is not positive");
  }
  if (!isCanonicalEntryPlanV12(input.plan)) fail("INVALID_INPUT", "plan was not minted by the B3 codec");
  const items = input.plan.copyItems();
  if (!Array.isArray(input.physicalEntryIds) || input.physicalEntryIds.length !== items.length) {
    fail("INVALID_INPUT", "physical entry id count differs from the sealed plan");
  }
  const physicalIds = input.physicalEntryIds.map((id, index) => requireText(id, `physicalEntryIds[${index}]`));
  if (new Set(physicalIds).size !== physicalIds.length) fail("INVALID_INPUT", "physical entry ids are not unique");
  const ids = new Set(physicalIds);
  if (items.some((item) => bodyContainsPhysicalId(item.canonicalBodyBytes, ids))) {
    fail("INVALID_INPUT", "canonical body contains a same-plan physical entry id");
  }
  validateActionShape(action, items);
  validateDerivedBodyFields(items, physicalIds);
  if (!state.statements.validateExternalReferences(action, input.ownerMutationId, items)) {
    fail("WRONG_OWNER", "B3 Action plan references are not visible under the exact owner");
  }
  if (action.actionKind === "ADMIN_TREE_NAVIGATION") {
    const requestId = action.navigationRequestId ?? fail("INVALID_INPUT", "navigation Action lacks its Request");
    const bases = state.statements.readNavigationBases(requestId);
    if (!sameBase(bases.request, bases.current)) {
      fail("STALE_BASE", "navigation base is stale; no sequence or publication was allocated");
    }
  }
  const retained = resolveRetainedAttempt(state, input, firstMutationSequence);
  if (retained) {
    assertContributors(state, action, input.ownerMutationId, retained.firstMutationSequence, "STORED_CORRUPTION");
    return retained;
  }
  assertContributors(state, action, input.ownerMutationId, firstMutationSequence, "ACTION_CONFLICT");
  const digest = entryPlanDigestBytesV12(input.plan);
  const digestHex = Buffer.from(digest).toString("hex");
  const nextSequence = firstMutationSequence + items.length;
  if (!Number.isSafeInteger(nextSequence)) fail("STORED_CORRUPTION", "mutation sequence interval exceeds exact arithmetic");

  state.statements.insertActionAndConsumeSource(action);

  const permit = Object.freeze({ owner: role });
  entryPermits.set(permit, state);
  try {
    for (const item of items) {
      writeTranscriptEntryV12(permit, action, input.ownerMutationId,
        firstMutationSequence, item, physicalIds);
    }
  } finally {
    entryPermits.delete(permit);
  }

  verifyStagedEntryRows(state.statements, action, input.ownerMutationId,
    firstMutationSequence, input.plan, physicalIds);

  // H1: all entries, then per-attempt seal, then the first-plan header.
  state.statements.insertAttemptSeal(Object.freeze({
    action,
    ownerMutationId: input.ownerMutationId,
    expectedEntryCount: items.length,
    entryPlanDigest: digest,
    firstMutationSequence,
    nextMutationSequence: nextSequence,
  }));
  state.statements.insertFirstPlan(Object.freeze({
    action,
    firstOwnerMutationId: input.ownerMutationId,
    expectedEntryCount: items.length,
    entryPlanDigest: digest,
  }));
  state.statements.advanceMutationSequence(
    input.ownerMutationId,
    firstMutationSequence,
    nextSequence,
  );


  const observedNext = state.statements.readNextMutationSequence(input.ownerMutationId);
  if (observedNext === null) fail("WRONG_OWNER", "B3 owner ceased to be live before staging closed");
  if (observedNext !== nextSequence) fail("STORED_CORRUPTION", "sealed attempt did not advance its exact mutation root");
  const closed = resolveRetainedAttempt(state, input, observedNext);
  if (!closed) fail("STORED_CORRUPTION", "fresh Action graph did not close after both seals");

  return Object.freeze({
    kind: "WRITTEN" as const,
    actionId: action.actionId,
    ownerMutationId: input.ownerMutationId,
    firstMutationSequence,
    nextMutationSequence: nextSequence,
    entryPlanDigest: digestHex,
    physicalEntryIds: Object.freeze([...physicalIds]),
  });
}

export function classifyActionTranscriptEffectV12(
  role: B3ActionTranscriptRoleV12,
): B3ActionTranscriptClassificationV12 {
  const row = requireRole(role).statements.readExactClassification();
  if (!row || Object.values(row).some((value) => !Number.isSafeInteger(value) || value < 0)) {
    fail("STORED_CORRUPTION", "B3 same-snapshot count projection is invalid");
  }
  const actionCount = row.actionCount;
  const attemptCount = row.attemptCount;
  const firstPlanCount = row.firstPlanCount;
  if (firstPlanCount !== actionCount) fail("STORED_CORRUPTION", "B3 Action/first-plan totality is broken");
  return Object.freeze({
    actionCount,
    attemptCount,
    entryCount: row.entryCount,
    effectCount: row.effectCount,
    auditCount: row.auditCount,
  });
}

export function createB3ActionTranscriptRoleV12(
  statements: B3ActionTranscriptFixedStatementsV12,
  scope: Readonly<{ readonly orgId: string; readonly agentId: string; readonly sessionId: string }>,
): B3ActionTranscriptRoleV12 {
  const state: RoleState = {
    statements,
    orgId: requireText(scope.orgId, "orgId"),
    agentId: requireText(scope.agentId, "agentId"),
    sessionId: requireText(scope.sessionId, "sessionId"),
    closed: false,
  };
  const facade = Object.create(null) as B3ActionTranscriptRoleV12;
  Object.defineProperties(facade, {
    writeActionAttemptV12: {
      enumerable: true,
      value: function write(this: B3ActionTranscriptRoleV12, input: B3WriteActionAttemptInputV12) {
        if (this !== facade) fail("INVALID_ROLE", "invalid B3 Action writer receiver");
        return writeActionAttemptV12(facade, input);
      },
    },
    classifyActionTranscriptEffectV12: {
      enumerable: true,
      value: function classify(this: B3ActionTranscriptRoleV12) {
        if (this !== facade) fail("INVALID_ROLE", "invalid B3 classifier receiver");
        return classifyActionTranscriptEffectV12(facade);
      },
    },
    close: {
      enumerable: true,
      value: function close(this: B3ActionTranscriptRoleV12): void {
        if (this !== facade) fail("INVALID_ROLE", "invalid B3 role receiver");
        state.closed = true;
      },
    },
  });
  roleStates.set(facade, state);
  return Object.freeze(facade);
}
```

### 21/24 `src/platform/session-effect-outbox-v12-operations.ts`

SHA-256 `5b6604a7cf94e09ac60c114171282f5dc20dcefc3e0f17ec84de6c7eddb12e7d`; 208 LF / 8,293 bytes.

```typescript
/** B3 effect-intent and append-only audit operations. */
import { createHash } from "node:crypto";

export type EffectIntentStateV12 =
  | "PENDING" | "DISPATCHABLE" | "DISPATCHING"
  | "SUCCEEDED" | "FAILED" | "UNKNOWN" | "CANCELLED";

export interface EffectIntentInputV12 {
  readonly ownerMutationId: string;
  readonly effectId: string;
  readonly effectSequence: number;
  readonly operationKind: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly providerIdempotencyKey: string | null;
  readonly dispatchClass: "DEFERRED" | "SYNCHRONOUS";
}

export interface EffectAuditInputV12 {
  readonly effectId: string;
  readonly auditEventId: string;
  readonly servicePrincipalId: string;
  readonly auditKind:
    | "AUTHORIZED" | "CLAIMED" | "SUCCEEDED" | "FAILED"
    | "UNKNOWN" | "LATE_SUCCEEDED" | "LATE_FAILED";
  readonly canonicalPayloadBytes: Uint8Array;
}

export interface B3EffectOutboxRoleV12 {
  writeEffectIntentV12(input: EffectIntentInputV12): Readonly<{ readonly state: "PENDING"; readonly requestDigest: string }>;
  transitionEffectIntentV12(effectId: string, expected: EffectIntentStateV12, next: EffectIntentStateV12): void;
  appendEffectAuditV12(input: EffectAuditInputV12): number;
  close(): void;
}

export interface B3EffectOutboxFixedStatementsV12 {
  insertEffectIntent(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly ownerMutationId: string;
    readonly effectId: string;
    readonly effectSequence: number;
    readonly operationKind: string;
    readonly canonicalRequestBytes: Uint8Array;
    readonly requestDigest: Uint8Array;
    readonly providerIdempotencyKey: string | null;
    readonly dispatchClass: "DEFERRED" | "SYNCHRONOUS";
  }>): void;
  transitionEffectIntent(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly effectId: string;
    readonly expected: EffectIntentStateV12;
    readonly next: EffectIntentStateV12;
  }>): boolean;
  appendEffectAudit(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly effectId: string;
    readonly auditEventId: string;
    readonly servicePrincipalId: string;
    readonly auditKind: EffectAuditInputV12["auditKind"];
    readonly canonicalPayloadBytes: Uint8Array;
    readonly payloadDigest: Uint8Array;
  }>): number;
}

interface State {
  readonly statements: B3EffectOutboxFixedStatementsV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  closed: boolean;
}
const states = new WeakMap<B3EffectOutboxRoleV12, State>();

function requireText(value: unknown, name: string): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    throw new TypeError(`${name} must be non-empty NUL-free text`);
  }
  return value;
}

function stateFor(role: B3EffectOutboxRoleV12): State {
  const state = states.get(role);
  if (!state || state.closed) throw new TypeError("invalid or closed B3 effect role");
  return state;
}

export function writeEffectIntentV12(
  role: B3EffectOutboxRoleV12,
  input: EffectIntentInputV12,
): Readonly<{ readonly state: "PENDING"; readonly requestDigest: string }> {
  const state = stateFor(role);
  requireText(input.ownerMutationId, "ownerMutationId");
  requireText(input.effectId, "effectId");
  requireText(input.operationKind, "operationKind");
  if (!Number.isSafeInteger(input.effectSequence) || input.effectSequence <= 0) {
    throw new TypeError("effectSequence must be a positive safe integer");
  }
  if (!(input.canonicalRequestBytes instanceof Uint8Array)) throw new TypeError("canonicalRequestBytes must be Uint8Array");
  const requestBytes = Uint8Array.from(input.canonicalRequestBytes);
  const digest = createHash("sha256").update(requestBytes).digest();
  state.statements.insertEffectIntent(Object.freeze({
    orgId: state.orgId,
    agentId: state.agentId,
    sessionId: state.sessionId,
    ownerMutationId: input.ownerMutationId,
    effectId: input.effectId,
    effectSequence: input.effectSequence,
    operationKind: input.operationKind,
    canonicalRequestBytes: requestBytes,
    requestDigest: Uint8Array.from(digest),
    providerIdempotencyKey: input.providerIdempotencyKey,
    dispatchClass: input.dispatchClass,
  }));
  return Object.freeze({ state: "PENDING" as const, requestDigest: digest.toString("hex") });
}

export function transitionEffectIntentV12(
  role: B3EffectOutboxRoleV12,
  effectId: string,
  expected: EffectIntentStateV12,
  next: EffectIntentStateV12,
): void {
  const state = stateFor(role);
  const legal: Readonly<Record<EffectIntentStateV12, readonly EffectIntentStateV12[]>> = {
    PENDING: ["DISPATCHABLE", "SUCCEEDED", "FAILED", "UNKNOWN", "CANCELLED"],
    DISPATCHABLE: ["DISPATCHING", "CANCELLED"],
    DISPATCHING: ["SUCCEEDED", "FAILED", "UNKNOWN"],
    UNKNOWN: ["SUCCEEDED", "FAILED"],
    SUCCEEDED: [], FAILED: [], CANCELLED: [],
  };
  if (!Object.prototype.hasOwnProperty.call(legal, expected) ||
      !Object.prototype.hasOwnProperty.call(legal, next) ||
      !legal[expected].includes(next)) {
    throw new TypeError("effect transition is outside the closed state graph");
  }
  if (!state.statements.transitionEffectIntent(Object.freeze({
    orgId: state.orgId,
    agentId: state.agentId,
    sessionId: state.sessionId,
    effectId: requireText(effectId, "effectId"),
    expected,
    next,
  }))) throw new Error("effect state precondition failed");
}

export function appendEffectAuditV12(
  role: B3EffectOutboxRoleV12,
  input: EffectAuditInputV12,
): number {
  const state = stateFor(role);
  if (!(input.canonicalPayloadBytes instanceof Uint8Array)) throw new TypeError("canonicalPayloadBytes must be Uint8Array");
  const payload = Uint8Array.from(input.canonicalPayloadBytes);
  const digest = createHash("sha256").update(payload).digest();
  const sequence = state.statements.appendEffectAudit(Object.freeze({
    orgId: state.orgId,
    agentId: state.agentId,
    sessionId: state.sessionId,
    effectId: requireText(input.effectId, "effectId"),
    auditEventId: requireText(input.auditEventId, "auditEventId"),
    servicePrincipalId: requireText(input.servicePrincipalId, "servicePrincipalId"),
    auditKind: input.auditKind,
    canonicalPayloadBytes: payload,
    payloadDigest: Uint8Array.from(digest),
  }));
  if (!Number.isSafeInteger(sequence) || sequence <= 0) {
    throw new Error("effect audit allocator is corrupt");
  }
  return sequence;
}

export function createB3EffectOutboxRoleV12(
  statements: B3EffectOutboxFixedStatementsV12,
  scope: Readonly<{ readonly orgId: string; readonly agentId: string; readonly sessionId: string }>,
): B3EffectOutboxRoleV12 {
  const state: State = {
    statements,
    orgId: requireText(scope.orgId, "orgId"),
    agentId: requireText(scope.agentId, "agentId"),
    sessionId: requireText(scope.sessionId, "sessionId"),
    closed: false,
  };
  const facade = Object.create(null) as B3EffectOutboxRoleV12;
  Object.defineProperties(facade, {
    writeEffectIntentV12: { enumerable: true, value: function write(this: B3EffectOutboxRoleV12, input: EffectIntentInputV12) {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      return writeEffectIntentV12(facade, input);
    } },
    transitionEffectIntentV12: { enumerable: true, value: function transition(this: B3EffectOutboxRoleV12, effectId: string, expected: EffectIntentStateV12, next: EffectIntentStateV12) {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      return transitionEffectIntentV12(facade, effectId, expected, next);
    } },
    appendEffectAuditV12: { enumerable: true, value: function append(this: B3EffectOutboxRoleV12, input: EffectAuditInputV12) {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      return appendEffectAuditV12(facade, input);
    } },
    close: { enumerable: true, value: function close(this: B3EffectOutboxRoleV12): void {
      if (this !== facade) throw new TypeError("invalid B3 effect role receiver");
      state.closed = true;
    } },
  });
  states.set(facade, state);
  return Object.freeze(facade);
}
```

### 22/24 `src/platform/session-runtime-producer-v12-bridge.ts`

SHA-256 `0f00806c824e66bec2d4b4cfdce918990c59e297490abbf33ba05b8b9c787142`; 114 LF / 5,117 bytes.

```typescript
/** Closure-private Runtime-producer evidence bridge for B3. */
import { createHash } from "node:crypto";

export interface RuntimeProducerEvidenceV12 {
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly producerEvidenceId: string;
  readonly producerServiceIdentity: string;
  readonly canonicalMessageBytes: Uint8Array;
  readonly consumptionNonce: Uint8Array;
}

export interface SessionRuntimeProducerBridgeV12 {
  mintRuntimeProducerReferralV12(input: RuntimeProducerEvidenceV12): unknown;
  consumeRuntimeProducerReferralV12(referral: unknown): void;
  close(): void;
}

export interface SessionRuntimeProducerFixedStatementsV12 {
  insertRuntimeProducer(row: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
    readonly actionId: string;
    readonly ownerMutationId: string;
    readonly producerEvidenceId: string;
    readonly producerServiceIdentity: string;
    readonly canonicalMessageBytes: Uint8Array;
    readonly canonicalMessageDigest: Uint8Array;
    readonly consumptionNonce: Uint8Array;
  }>): void;
}

interface CapturedEvidence extends Omit<RuntimeProducerEvidenceV12, "canonicalMessageBytes" | "consumptionNonce"> {
  readonly canonicalMessageBytes: Uint8Array;
  readonly consumptionNonce: Uint8Array;
}

function requireText(value: unknown, name: string): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    throw new TypeError(`${name} must be non-empty NUL-free text`);
  }
  return value;
}

export function createSessionRuntimeProducerBridgeV12(
  statements: SessionRuntimeProducerFixedStatementsV12,
  scope: Readonly<{ readonly orgId: string; readonly agentId: string; readonly sessionId: string }>,
): SessionRuntimeProducerBridgeV12 {
  const orgId = requireText(scope.orgId, "orgId");
  const agentId = requireText(scope.agentId, "agentId");
  const sessionId = requireText(scope.sessionId, "sessionId");
  const referrals = new WeakMap<object, CapturedEvidence>();
  const consumed = new WeakSet<object>();
  let closed = false;
  const facade = Object.create(null) as SessionRuntimeProducerBridgeV12;
  Object.defineProperties(facade, {
    mintRuntimeProducerReferralV12: {
      enumerable: true,
      value: function mint(this: SessionRuntimeProducerBridgeV12, input: RuntimeProducerEvidenceV12): unknown {
        if (this !== facade || closed) throw new TypeError("invalid or closed Runtime-producer bridge");
        if (!(input.canonicalMessageBytes instanceof Uint8Array) || !(input.consumptionNonce instanceof Uint8Array)) {
          throw new TypeError("Runtime producer bytes must be Uint8Array");
        }
        if (input.consumptionNonce.byteLength !== 32) throw new TypeError("consumptionNonce must be 32 bytes");
        const captured: CapturedEvidence = Object.freeze({
          actionId: requireText(input.actionId, "actionId"),
          ownerMutationId: requireText(input.ownerMutationId, "ownerMutationId"),
          producerEvidenceId: requireText(input.producerEvidenceId, "producerEvidenceId"),
          producerServiceIdentity: requireText(input.producerServiceIdentity, "producerServiceIdentity"),
          canonicalMessageBytes: Uint8Array.from(input.canonicalMessageBytes),
          consumptionNonce: Uint8Array.from(input.consumptionNonce),
        });
        const referral = Object.freeze(Object.create(null));
        referrals.set(referral, captured);
        return referral;
      },
    },
    consumeRuntimeProducerReferralV12: {
      enumerable: true,
      value: function consume(this: SessionRuntimeProducerBridgeV12, referral: unknown): void {
        if (this !== facade || closed) throw new TypeError("invalid or closed Runtime-producer bridge");
        if (typeof referral !== "object" || referral === null || consumed.has(referral)) {
          throw new TypeError("Runtime-producer referral is forged or replayed");
        }
        const evidence = referrals.get(referral);
        if (!evidence) throw new TypeError("Runtime-producer referral belongs to another bridge");
        consumed.add(referral);
        referrals.delete(referral);
        const digest = createHash("sha256").update(evidence.canonicalMessageBytes).digest();
        statements.insertRuntimeProducer(Object.freeze({
          orgId,
          agentId,
          sessionId,
          actionId: evidence.actionId,
          ownerMutationId: evidence.ownerMutationId,
          producerEvidenceId: evidence.producerEvidenceId,
          producerServiceIdentity: evidence.producerServiceIdentity,
          canonicalMessageBytes: Uint8Array.from(evidence.canonicalMessageBytes),
          canonicalMessageDigest: Uint8Array.from(digest),
          consumptionNonce: Uint8Array.from(evidence.consumptionNonce),
        }));
      },
    },
    close: {
      enumerable: true,
      value: function close(this: SessionRuntimeProducerBridgeV12): void {
        if (this !== facade) throw new TypeError("invalid Runtime-producer bridge receiver");
        closed = true;
      },
    },
  });
  return Object.freeze(facade);
}
```

### 23/24 `src/platform/final-v12-unknown-commit-temporal-carrier.ts`

SHA-256 `67f02b351b09f3629489c9a0d6c040223492390d6775d0045298025096ca2257`; 69 LF / 2,597 bytes.

```typescript
/** Fixed B1 -> B2 -> B3 same-snapshot temporal carrier. */
export interface FinalV12TemporalOwnerReferralAcceptor {
  validateOwnerReferralV12(referral: unknown): void;
  consumeOwnerReferralV12(referral: unknown): unknown;
}

export interface FinalV12TemporalFrameSink {
  attachB1ContributionV12(frame: unknown, ownerSealedContribution: unknown): void;
  attachB2ContributionV12(frame: unknown, ownerSealedContribution: unknown): void;
  attachB3ContributionV12(frame: unknown, ownerSealedContribution: unknown): void;
  sealUnknownCommitFrameV12(frame: unknown): void;
  invalidateUnknownCommitFrameV12(frame: unknown): void;
}

export interface FinalV12UnknownCommitTemporalCarrier {
  observeSameSnapshotV12(): void;
}

type CapturedOwner = Readonly<{
  readonly referral: unknown;
  readonly acceptor: FinalV12TemporalOwnerReferralAcceptor;
}>;

export function createFinalV12UnknownCommitTemporalCarrier(
  b1: CapturedOwner,
  b2: CapturedOwner,
  b3: CapturedOwner,
  sink: FinalV12TemporalFrameSink,
): FinalV12UnknownCommitTemporalCarrier {
  const owners = Object.freeze([
    Object.freeze({ referral: b1.referral, acceptor: b1.acceptor }),
    Object.freeze({ referral: b2.referral, acceptor: b2.acceptor }),
    Object.freeze({ referral: b3.referral, acceptor: b3.acceptor }),
  ] as const);
  let used = false;
  const carrier = Object.create(null) as FinalV12UnknownCommitTemporalCarrier;
  Object.defineProperty(carrier, "observeSameSnapshotV12", {
    enumerable: true,
    value: function observeSameSnapshotV12(this: FinalV12UnknownCommitTemporalCarrier): void {
      if (this !== carrier || used) throw new TypeError("temporal carrier is forged or replayed");
      used = true;
      const frame = Object.freeze(Object.create(null));
      try {
        for (const owner of owners) owner.acceptor.validateOwnerReferralV12(owner.referral);
        sink.attachB1ContributionV12(
          frame,
          owners[0].acceptor.consumeOwnerReferralV12(owners[0].referral),
        );
        sink.attachB2ContributionV12(
          frame,
          owners[1].acceptor.consumeOwnerReferralV12(owners[1].referral),
        );
        sink.attachB3ContributionV12(
          frame,
          owners[2].acceptor.consumeOwnerReferralV12(owners[2].referral),
        );
        sink.sealUnknownCommitFrameV12(frame);
      } catch (cause) {
        try {
          sink.invalidateUnknownCommitFrameV12(frame);
        } catch {
          // The original owner/sink failure remains authoritative.
        }
        throw cause;
      }
    },
  });
  return Object.freeze(carrier);
}
```

### 24/24 `src/platform/final-v12-active-position-manifest.ts`

SHA-256 `050c22d5a47e0d71c2dbcf5dab73620820d47f9f3df76283612936887d9ea2b5`; 418 LF / 36,808 bytes.

```typescript
/** Working Stage-4 final-v12 ACTIVE positions; exhaustive closure remains under repair. */
import { createHash } from "node:crypto";

export const FINAL_V12_ACTIVE_GROUP_DEFINITIONS = Object.freeze([
  ["P_PROFILE", "P_PROFILE_V1"],
  ["P_MODEL", "P_MODEL_V1"],
  ["P_SERVICE", "P_SERVICE_V1"],
  ["R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1"],
  ["R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1"],
  ["R_OPERATIONS", "R_OPERATIONS_V1"],
  ["R_OPERATIONS_CROSS_GUARDS", "R_OPERATIONS_CROSS_GUARDS_V1"],
  ["A_LOCAL", "A_LOCAL_V1"],
  ["IMPORTED_PSE", "IMPORTED_PSE_V1"],
  ["IMPORTED_PROOF", "IMPORTED_PROOF_V1"],
  ["IMPORTED_ORDINARY", "IMPORTED_ORDINARY_V1"],
  ["B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1"],
  ["B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1"],
  ["B1", "B1_SESSION_GENESIS_V1"],
  ["B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1"],
  ["TEMPORAL_CARRIER", "TEMPORAL_CARRIER_V1"],
] as const);

export interface FinalV12SourceClosureEntry {
  readonly module_path: string;
  readonly source_sha256: string;
}

export interface FinalV12ActivePosition {
  readonly slot_id: string;
  readonly owner_group: string;
  readonly annex_id: string;
  readonly module_path: string;
  readonly owned_export_or_operation: string;
  readonly record_kind: string;
  readonly projection_columns: readonly string[];
  readonly parent_keys: readonly string[];
  readonly constraint_signatures: readonly string[];
  readonly codec_domain: string;
  readonly codec_version: string;
  readonly sql_statements: readonly string[];
  readonly source_closure: readonly FinalV12SourceClosureEntry[];
  readonly source_sha256: string;
  readonly owned_payload_sha256: string;
  readonly root_sha256: "";
  readonly record_digest: string;
}

type PositionSpec = readonly [
  slotId: string,
  ownerGroup: string,
  annexId: string,
  modulePath: string,
  operation: string,
  recordKind: string,
];

const P = "skeleton/runtime/src/platform/";
const R_SCHEMA = P + "registry-admin-policy-v12-schema.ts";
const R_API = P + "registry-admin-policy-v12.ts";
const POSITION_SPECS: readonly PositionSpec[] = Object.freeze([
  ["P_PROFILE_CODEC", "P_PROFILE", "P_PROFILE_V1", P + "sandbox-profile-v1.ts", "CanonicalFinalV12SandboxProfile", "CODEC"],
  ["P_PROFILE_PARENT", "P_PROFILE", "P_PROFILE_V1", P + "sandbox-profile-v1.ts", "platform_sandbox_profiles", "SCHEMA_PARENT"],
  ["P_MODEL_CODEC", "P_MODEL", "P_MODEL_V1", P + "canonical-final-v12-model-profile.ts", "CanonicalFinalV12ModelProfile", "CODEC"],
  ["P_MODEL_PARENT", "P_MODEL", "P_MODEL_V1", P + "canonical-final-v12-model-profile.ts", "platform_authority_state_model_profile", "SCHEMA_PARENT"],
  ["P_SERVICE_NAMESPACE", "P_SERVICE", "P_SERVICE_V1", P + "service-principal-namespace-v12-schema.ts", "SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["P_SERVICE_SEED_WRITE", "P_SERVICE", "P_SERVICE_V1", P + "service-principal-seed-v1.ts", "writeFreshPlatformServicePrincipalSeed", "WRITER"],

  ["R_ASSET_PARENT", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", P + "registry-agent-assets-v12-schema.ts", "REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["R_CONFIG_CODEC", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", P + "registry-configuration-v2.ts", "canonicalResolvedAgentConfigurationV2", "CODEC"],
  ["R_CONFIG_PARENT", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", P + "registry-configuration-c-v12-schema.ts", "REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["R_IDENTITY_PARENT", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", P + "registry-identity-ingress-v12-schema.ts", "REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["R_IDENTITY_REQUEST_ROLE", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", P + "identity-ingress-crypto-v2.ts", "IdentityIngressRequestCryptoV2", "ROLE_CAPABILITY"],
  ["R_SESSION_PARENT", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", R_SCHEMA, "platform_sessions", "SCHEMA_PARENT"],
  ["R_SKILL_CODEC", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", P + "registry-agent-assets-v2.ts", "canonicalSkillVersionV2", "CODEC"],
  ["R_TOOL_CODEC", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", P + "registry-agent-assets-v2.ts", "canonicalToolManifestV2", "CODEC"],
  ["R_WEB_BINDING_PARENT", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", R_SCHEMA, "web_session_bindings", "SCHEMA_PARENT"],
  ["R_WEB_CONVERSATION_PARENT", "R_SESSION_WEB_C_ASSET", "R_SESSION_WEB_C_ASSET_V1", R_SCHEMA, "web_conversations", "SCHEMA_PARENT"],

  ["R_ASSERTION_PARENT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_SCHEMA, "platform_actor_assertions", "SCHEMA_PARENT"],
  ["R_ASSERTION_PARTITION", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_SCHEMA, "REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12", "ASSERTION_PARTITION"],
  ["R_ASSET_OUTCOME", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryAssetCommitOutcomeV12", "CODEC"],
  ["R_ASSET_RESULT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryAssetPublishResultV12", "CODEC"],
  ["R_AUDIT_PARENT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_SCHEMA, "platform_actor_audit_events", "SCHEMA_PARENT"],
  ["R_AUTH_REQUEST_ACCEPTOR", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryAuthenticatedRequestAcceptorV12", "ROLE_CAPABILITY"],
  ["R_AUTH_SERVICE_ACCEPTOR", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryAuthenticatedServiceAcceptorV12", "ROLE_CAPABILITY"],
  ["R_CONFIG_OUTCOME", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryConfigurationCommitOutcomeV12", "CODEC"],
  ["R_CONFIG_RESULT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryConfigurationPublishResultV12", "CODEC"],
  ["R_HANDLE_ACCEPTOR", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryVerifiedWriteHandleAcceptorV12", "ROLE_CAPABILITY"],
  ["R_HANDLE_ISSUER", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryWriteHandleIssuerV12", "ROLE_CAPABILITY"],
  ["R_HANDLE_ISSUE_REQUEST", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryWriteHandleIssueRequestV12", "CODEC"],
  ["R_INTEGRITY_PORT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryActorFactIntegrityPortV12", "ROLE_CAPABILITY"],
  ["R_OPERATION_PARENT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_SCHEMA, "web_registry_write_operations", "SCHEMA_PARENT"],
  ["R_PREPARED_WRITE_RESULT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryPreparedWriteResultV12", "CODEC"],
  ["R_SESSION_GENESIS_PORT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistrySessionGenesisPortV12", "ROLE_CAPABILITY"],
  ["R_SESSION_REQUEST_ACCEPTOR", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistrySessionGenesisRequestAcceptorV12", "ROLE_CAPABILITY"],
  ["R_SESSION_REQUEST_ISSUER", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistrySessionGenesisRequestIssuerV12", "ROLE_CAPABILITY"],
  ["R_SESSION_RESULT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistrySessionGenesisResultV12", "CODEC"],
  ["R_STORED_AGGREGATE_REOPEN_PORT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryStoredActorFactAggregateReopenPortV12", "ROLE_CAPABILITY"],
  ["R_STORED_ASSET_FACT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryStoredAssetPublicationFactV12", "CODEC"],
  ["R_STORED_CONFIG_FACT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryStoredConfigurationPublicationFactV12", "CODEC"],
  ["R_STORED_FACT_PORT", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryStoredActorFactIntegrityPortV12", "ROLE_CAPABILITY"],
  ["R_WRITER_ERRORS", "R_ASSERTION_ACTION_OPERATION_AUDIT", "R_ASSERTION_ACTION_OPERATION_AUDIT_V1", R_API, "RegistryWriterErrorCodeV12", "CODEC"],

  ["R_OP_ASSET_READ", "R_OPERATIONS", "R_OPERATIONS_V1", P + "registry-agent-assets-v12-operations.ts", "RegistryAgentAssetResolverPortV12", "READER"],
  ["R_OP_ASSET_REOPEN", "R_OPERATIONS", "R_OPERATIONS_V1", P + "registry-agent-assets-v12-operations.ts", "RegistryAgentAssetReopenPortV12", "REOPEN"],
  ["R_OP_ASSET_WRITE", "R_OPERATIONS", "R_OPERATIONS_V1", P + "registry-agent-assets-v12-operations.ts", "RegistryAgentAssetWriterV12", "WRITER"],
  ["R_OP_CONFIG_READ", "R_OPERATIONS", "R_OPERATIONS_V1", P + "registry-agent-configuration-v12-operations.ts", "createRegistryAgentConfigurationOperationsV12", "READER"],
  ["R_OP_CONFIG_REOPEN", "R_OPERATIONS", "R_OPERATIONS_V1", P + "registry-agent-configuration-v12-operations.ts", "RegistryAgentConfigurationReopenPortV12", "REOPEN"],
  ["R_OP_CONFIG_WRITE", "R_OPERATIONS", "R_OPERATIONS_V1", P + "registry-agent-configuration-v12-operations.ts", "RegistryAgentConfigurationWriterV12", "WRITER"],

  ["R_CROSS_ASSET_AUDIT", "R_OPERATIONS_CROSS_GUARDS", "R_OPERATIONS_CROSS_GUARDS_V1", P + "registry-operations-cross-guards-v12-schema.ts", "platform_agent_asset_versions_actor_audit_exact", "CROSS_GUARD"],
  ["R_CROSS_CONFIG_AUDIT", "R_OPERATIONS_CROSS_GUARDS", "R_OPERATIONS_CROSS_GUARDS_V1", P + "registry-operations-cross-guards-v12-schema.ts", "platform_agent_config_versions_actor_audit_exact", "CROSS_GUARD"],
  ["R_CROSS_CONFIG_CURRENT", "R_OPERATIONS_CROSS_GUARDS", "R_OPERATIONS_CROSS_GUARDS_V1", P + "registry-operations-cross-guards-v12-schema.ts", "platform_agent_config_versions_publish_agent_current", "CROSS_GUARD"],

  ["A_BINDING_CODEC", "A_LOCAL", "A_LOCAL_V1", "skeleton/runtime/src/deployment-binding-v4.ts", "CanonicalBindingV4", "CODEC"],
  ["A_BINDING_SCHEMA", "A_LOCAL", "A_LOCAL_V1", "skeleton/runtime/src/deployment-binding-authority-v4-schema.ts", "A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["A_DATABASE_PORT", "A_LOCAL", "A_LOCAL_V1", "skeleton/runtime/src/deployment-binding-v4-authority.ts", "ALocalDatabasePublicationPortV1", "ROLE_CAPABILITY"],
  ["A_FILE_PORT", "A_LOCAL", "A_LOCAL_V1", "skeleton/runtime/src/deployment-binding-file-v4.ts", "ALocalFilePublicationPortV1", "ROLE_CAPABILITY"],
  ["A_REPAIR_PORT", "A_LOCAL", "A_LOCAL_V1", "skeleton/runtime/src/deployment-binding-repair-v4.ts", "ALocalRepairProvenancePortV1", "ROLE_CAPABILITY"],

  ["IMPORTED_PSE_SCHEMA", "IMPORTED_PSE", "IMPORTED_PSE_V1", P + "session-execution-v12-schema.ts", "SESSION_EXECUTION_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["IMPORTED_PROOF_SCHEMA", "IMPORTED_PROOF", "IMPORTED_PROOF_V1", P + "session-proof-ledger-v12-schema.ts", "SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["IMPORTED_ORDINARY_SCHEMA", "IMPORTED_ORDINARY", "IMPORTED_ORDINARY_V1", P + "ordinary-admin-mutation-purposes-v12-schema.ts", "ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],

  ["B0_INTERACTION_EVENT_SCHEMA", "B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1", P + "session-interaction-event-v12-schema.ts", "SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["B0_INTERACTION_EVENT_TABLE", "B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1", P + "session-interaction-event-v12-schema.ts", "platform_interaction_events", "SCHEMA_PARENT"],
  ["B0_MUTATION_SCHEMA", "B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1", P + "session-mutation-v12-schema.ts", "SESSION_MUTATION_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["B0_MUTATION_TABLE", "B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1", P + "session-mutation-v12-schema.ts", "mutations", "SCHEMA_PARENT"],
  ["B0_NAVIGATION_ATTEMPT_BINDING_TABLE", "B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1", P + "session-tree-navigation-v12-schema.ts", "platform_tree_navigation_attempt_bindings", "SCHEMA_PARENT"],
  ["B0_NAVIGATION_REQUEST_TABLE", "B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1", P + "session-tree-navigation-v12-schema.ts", "platform_tree_navigation_requests", "SCHEMA_PARENT"],
  ["B0_NAVIGATION_SCHEMA", "B0_SESSION_SOURCE_PARENTS", "B0_SESSION_SOURCE_PARENTS_V1", P + "session-tree-navigation-v12-schema.ts", "SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],

  ["B2_CLASSIFY", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "classifyAssertionConsumptionV12", "REOPEN"],
  ["B2_CONSUMPTION_SCHEMA", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["B2_CONSUMPTION_TABLE", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "platform_actor_assertion_consumptions", "CONSUMPTION_TABLE"],
  ["B2_FIXED_STATEMENTS", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "AssertionConsumptionFixedStatementsV12", "ROLE_CAPABILITY"],
  ["B2_REVERSE_RESUME_MUTATION", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "b2_reverse_resume_mutation", "CONSUMPTION_REVERSE"],
  ["B2_REVERSE_STEERING_EVENT", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "b2_reverse_steering_event", "CONSUMPTION_REVERSE"],
  ["B2_REVERSE_TREE_MUTATION", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "b2_reverse_tree_mutation", "CONSUMPTION_REVERSE"],
  ["B2_REVERSE_TURN_MUTATION", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "b2_reverse_turn_mutation", "CONSUMPTION_REVERSE"],
  ["B2_WRITE", "B2_ASSERTION_CONSUMPTION", "B2_ASSERTION_CONSUMPTION_V1", P + "assertion-consumption-v12.ts", "consumeAssertionV12", "WRITER"],

  ["B1_DATABASE_PORT", "B1", "B1_SESSION_GENESIS_V1", P + "session-genesis-v12.ts", "B1SessionGenesisDatabaseV12", "ROLE_CAPABILITY"],
  ["B1_GENESIS_CLASSIFY", "B1", "B1_SESSION_GENESIS_V1", P + "session-genesis-v12.ts", "classifySessionGenesisV12", "REOPEN"],
  ["B1_GENESIS_ROLE", "B1", "B1_SESSION_GENESIS_V1", P + "session-genesis-v12.ts", "B1SessionGenesisRoleV12", "ROLE_CAPABILITY"],
  ["B1_GENESIS_SCHEMA", "B1", "B1_SESSION_GENESIS_V1", P + "session-genesis-v12.ts", "B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["B1_GENESIS_WRITE", "B1", "B1_SESSION_GENESIS_V1", P + "session-genesis-v12.ts", "writeSessionGenesisV12", "WRITER"],
  ["B1_LAZY_SCOPE_PARENT", "B1", "B1_SESSION_GENESIS_V1", P + "session-genesis-v12.ts", "platform_session_lazy_scopes", "SCHEMA_PARENT"],
  ["B1_WORKSPACE_ALLOCATOR_PARENT", "B1", "B1_SESSION_GENESIS_V1", P + "session-genesis-v12.ts", "platform_workspace_generation_allocators", "SCHEMA_PARENT"],

  ["B3_ACTION_FIXED_STATEMENTS", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-operations.ts", "B3ActionTranscriptFixedStatementsV12", "ROLE_CAPABILITY"],
  ["B3_ACTION_SCHEMA", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT", "SCHEMA_PARENT"],
  ["B3_ACTION_TABLE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "platform_transcript_actions", "SCHEMA_PARENT"],
  ["B3_ACTION_WRITE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-operations.ts", "writeActionAttemptV12", "WRITER"],
  ["B3_ATTEMPT_TABLE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "platform_transcript_action_attempts", "SCHEMA_PARENT"],
  ["B3_EFFECT_AUDIT_APPEND", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-effect-outbox-v12-operations.ts", "appendEffectAuditV12", "WRITER"],
  ["B3_EFFECT_AUDIT_TABLE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "platform_effect_audit_events", "SCHEMA_PARENT"],
  ["B3_EFFECT_FIXED_STATEMENTS", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-effect-outbox-v12-operations.ts", "B3EffectOutboxFixedStatementsV12", "ROLE_CAPABILITY"],
  ["B3_EFFECT_TABLE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "platform_effect_intents", "SCHEMA_PARENT"],
  ["B3_EFFECT_TRANSITION", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-effect-outbox-v12-operations.ts", "transitionEffectIntentV12", "WRITER"],
  ["B3_EFFECT_WRITE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-effect-outbox-v12-operations.ts", "writeEffectIntentV12", "WRITER"],
  ["B3_ENTRY_PLAN_CODEC", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-codec.ts", "canonicalEntryPlanV12", "CODEC"],
  ["B3_ENTRY_TABLE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "platform_transcript_entries", "SCHEMA_PARENT"],
  ["B3_FIRST_PLAN_TABLE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "platform_transcript_action_first_plans", "SCHEMA_PARENT"],
  ["B3_PRODUCER_BRIDGE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-runtime-producer-v12-bridge.ts", "SessionRuntimeProducerBridgeV12", "ROLE_CAPABILITY"],
  ["B3_PRODUCER_FIXED_STATEMENTS", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-runtime-producer-v12-bridge.ts", "SessionRuntimeProducerFixedStatementsV12", "ROLE_CAPABILITY"],
  ["B3_PRODUCER_TABLE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-schema.ts", "platform_transcript_runtime_producers", "SCHEMA_PARENT"],
  ["B3_REOPEN", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-operations.ts", "classifyActionTranscriptEffectV12", "REOPEN"],
  ["B3_TRANSCRIPT_WRITE", "B3", "B3_ACTION_TRANSCRIPT_EFFECT_V1", P + "session-transcript-action-v12-operations.ts", "writeTranscriptEntryV12", "WRITER"],

  ["TEMPORAL_CARRIER_B1_B2_B3", "TEMPORAL_CARRIER", "TEMPORAL_CARRIER_V1", P + "final-v12-unknown-commit-temporal-carrier.ts", "createFinalV12UnknownCommitTemporalCarrier", "TEMPORAL_CARRIER"],
]);

const SOURCE_SHA256_BY_MODULE: Readonly<Record<string, string>> = Object.freeze({
  "skeleton/runtime/src/sqlite-schema-sql.ts": "e8793c4a7aa0eb2f01794a3b4a7ec09cefe9ff6799fb3d87b7198abbf337c8aa",
  "skeleton/runtime/src/platform/agent-config-v1.ts": "9c73eea323c8a56ab44af2fbafa05abc73f669cfc14f9c0643ca4f254440914a",
  "skeleton/runtime/src/platform/registry-v7-schema-primitives.ts": "dfa0c4b6318d4ac69f9452a2b4fbacee3cdf403e5e6a8f6d40b54ac48eaacb4f",
  "skeleton/runtime/src/platform/control-plane-publication-kernel.ts": "f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874",
  "skeleton/runtime/src/platform/sandbox-profile-v1.ts": "b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a",
  "skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts": "7b7cbaaf7d5918be7e5e7de39212fef3fbd25b06dc46eab3161f9ff31119fad7",
  "skeleton/runtime/src/platform/service-principal-namespace-v12-schema.ts": "1daa5968d5a0126306564c8b705efa79560c02e333be1dc271747cca30bb8483",
  "skeleton/runtime/src/platform/service-principal-seed-v1.ts": "580f2fef7051c2f1fdf3f052548845c2099ca553e285e0f9ded51ab319c78b32",
  "skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts": "85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444",
  "skeleton/runtime/src/platform/registry-configuration-v2.ts": "d091a658ede0822d2685912572f3d042c424f9390cdca3c0f763942de187b017",
  "skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts": "43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc",
  "skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts": "cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd",
  "skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts": "3984206f62e14a4b9be47ecb697f99415dbf1ba181f652124cbe79010e1743da",
  "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts": "36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f",
  "skeleton/runtime/src/platform/registry-admin-policy-v12.ts": "590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8",
  "skeleton/runtime/src/platform/registry-agent-assets-v2.ts": "5bc76abac187115ea553b97d24f149606a53c4e65a3f1672ccba3cbb8a56c924",
  "skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts": "7d2984252c758ce8c90b4344eca2fabdb3f6da6e3b267a9f696f1f18a8df2e57",
  "skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts": "c0808f02a15652958dd420e7a509e30115bd1130895a3d81e992b612dc8c66d6",
  "skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts": "5be17db86a8b7306d61ee429828bf739440d02dcaf8b42cbf6134d26b820f675",
  "skeleton/runtime/src/deployment-binding-v4.ts": "d07b948885a94585ccf9245ff8d6bb20030ec750e106f9158d052b479fb095dc",
  "skeleton/runtime/src/deployment-binding-authority-v4-schema.ts": "655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f",
  "skeleton/runtime/src/deployment-binding-v4-authority.ts": "5b04de0d7acb4e03082be8c890d7711bac5b910028349a5bc47c8b2884cf6bb2",
  "skeleton/runtime/src/deployment-binding-file-v4.ts": "c8df7477a40d895c3e6ff040c70021f0684e41f8167d0b2ff313c38f7399510f",
  "skeleton/runtime/src/deployment-binding-repair-v4.ts": "fdf2c6eb0f7579fb002e5d57a4499987e9073a60bc6aa5f09bc692157e5e6298",
  "skeleton/runtime/src/platform/session-execution-v12-schema.ts": "953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470",
  "skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts": "52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc",
  "skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts": "f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab",
  "skeleton/runtime/src/platform/session-mutation-v12-schema.ts": "f9b684383eba61c90ca7208105a8acdd61ecdbdf07ae9da27ca191c680fd17cc",
  "skeleton/runtime/src/platform/session-interaction-event-v12-schema.ts": "ddebb4d15de2680d6636728ecd82472d95499aa06cf552cce80f6009001e8df8",
  "skeleton/runtime/src/platform/session-tree-navigation-v12-schema.ts": "80450b7093bd749b40176132af19aaa609b5b89d58bb28fd7de7650810859b64",
  "skeleton/runtime/src/platform/assertion-consumption-v12.ts": "dd4e0a6b1923b3f3b1ecf7bb283ccc5c441929593288ee76a3367a88e0208ceb",
  "skeleton/runtime/src/platform/session-genesis-v12.ts": "1371195d87c769c626af29579b842352bf087a42dd31883488066d4c02f20153",
  "skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts": "3426d2375ec698b83d57671ed14933e063163d0b0ef0cb55e037d0a3f28b8d14",
  "skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts": "ab9704629a6ae7a4eb26dc9a1ae7340a94a1ea976f915a38a7096b8512f713b2",
  "skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts": "7a69d7d6c8df24c2e9b935dafd8a46c19988f3362e61584d4985492c0f3ddd90",
  "skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts": "5b6604a7cf94e09ac60c114171282f5dc20dcefc3e0f17ec84de6c7eddb12e7d",
  "skeleton/runtime/src/platform/session-runtime-producer-v12-bridge.ts": "0f00806c824e66bec2d4b4cfdce918990c59e297490abbf33ba05b8b9c787142",
  "skeleton/runtime/src/platform/final-v12-unknown-commit-temporal-carrier.ts": "67f02b351b09f3629489c9a0d6c040223492390d6775d0045298025096ca2257",
});

const DIRECT_INPUTS_BY_MODULE: Readonly<Record<string, readonly string[]>> = Object.freeze({
  [P + "service-principal-namespace-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
  ],
  [P + "service-principal-seed-v1.ts"]: [P + "control-plane-publication-kernel.ts"],
  [P + "registry-agent-assets-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
  ],
  [P + "registry-configuration-v2.ts"]: [P + "agent-config-v1.ts"],
  [P + "registry-configuration-c-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
    P + "registry-v7-schema-primitives.ts",
  ],
  [P + "registry-identity-ingress-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
  ],
  [R_SCHEMA]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
  ],
  [R_API]: [R_SCHEMA],
  [P + "registry-agent-assets-v12-operations.ts"]: [
    P + "registry-agent-assets-v2.ts",
    R_API,
  ],
  [P + "registry-agent-configuration-v12-operations.ts"]: [
    P + "agent-config-v1.ts",
    P + "registry-configuration-v2.ts",
    R_API,
    P + "registry-agent-assets-v12-operations.ts",
  ],
  [P + "registry-operations-cross-guards-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
  ],
  ["skeleton/runtime/src/deployment-binding-v4-authority.ts"]: [
    "skeleton/runtime/src/deployment-binding-v4.ts",
  ],
  ["skeleton/runtime/src/deployment-binding-file-v4.ts"]: [
    "skeleton/runtime/src/deployment-binding-v4.ts",
  ],
  ["skeleton/runtime/src/deployment-binding-repair-v4.ts"]: [
    "skeleton/runtime/src/deployment-binding-v4.ts",
  ],
  [P + "session-execution-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
  ],
  [P + "session-proof-ledger-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
  ],
  [P + "ordinary-admin-mutation-purposes-v12-schema.ts"]: [
    "skeleton/runtime/src/sqlite-schema-sql.ts",
    P + "control-plane-publication-kernel.ts",
    P + "registry-v7-schema-primitives.ts",
  ],
  [P + "session-mutation-v12-schema.ts"]: [P + "control-plane-publication-kernel.ts"],
  [P + "session-interaction-event-v12-schema.ts"]: [P + "control-plane-publication-kernel.ts"],
  [P + "session-tree-navigation-v12-schema.ts"]: [P + "control-plane-publication-kernel.ts"],
  [P + "assertion-consumption-v12.ts"]: [P + "control-plane-publication-kernel.ts"],
  [P + "session-genesis-v12.ts"]: [R_API, P + "control-plane-publication-kernel.ts"],
  [P + "session-transcript-action-v12-schema.ts"]: [P + "control-plane-publication-kernel.ts"],
  [P + "session-transcript-action-v12-operations.ts"]: [P + "session-transcript-action-v12-codec.ts"],
});

const TABLE_PROJECTIONS: Readonly<Record<string, readonly string[]>> = Object.freeze({
  B0_MUTATION_TABLE: ["mutation_storage_row_id", "turn_id", "org_id", "agent_id", "session_id", "kind", "purpose", "lease_verifier", "admission_deployment_epoch", "service_principal_id", "actor_assertion_id", "trace_id", "config_version", "configuration_digest", "resolved_bundle_digest", "model_profile_digest", "route_id", "generation", "sandbox_instance_id", "route_deployment_epoch", "expected_lifecycle_state", "expected_row_version", "expected_previous_reconciliation_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_scope_id", "scope_claim_child_ordinal", "ingress_source_application_id", "ingress_source_installation_id", "ingress_source_conversation_id", "ingress_source_event_id", "ingress_digest", "status", "phase", "lease_deadline_at_ms", "transcript_base_head", "transcript_base_version", "workspace_base_manifest_id", "workspace_base_version", "next_sequence", "committed_context_digest", "started_at_ms", "ended_at_ms"],
  B0_INTERACTION_EVENT_TABLE: ["org_id", "agent_id", "session_id", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id", "event_kind", "canonical_request_bytes", "canonical_request_digest", "accepted_owner_mutation_id", "queue_ordinal", "origin_actor_id", "origin_actor_assertion_id", "origin_trace_id", "delivery_state", "accepted_at_ms"],
  B0_NAVIGATION_REQUEST_TABLE: ["org_id", "agent_id", "session_id", "navigation_request_id", "canonical_request_bytes", "canonical_request_digest", "requested_target_entry_id", "canonical_options_bytes", "caller_summary_text", "origin_actor_id", "origin_actor_assertion_id", "origin_trace_id", "base_transcript_version", "base_physical_head_entry_id", "base_semantic_leaf_entry_id", "first_binding_ordinal", "accepted_at_ms"],
  B0_NAVIGATION_ATTEMPT_BINDING_TABLE: ["org_id", "agent_id", "session_id", "navigation_request_id", "attempt_ordinal", "admin_mutation_id", "actor_assertion_id", "origin_trace_id", "bound_at_ms"],
  B2_CONSUMPTION_TABLE: ["assertion_id", "org_id", "agent_id", "session_id", "consumer_kind", "consumer_mutation_id", "consumer_source_application_id", "consumer_source_installation_id", "consumer_source_conversation_id", "consumer_source_event_id", "consumed_at_ms"],
  B1_LAZY_SCOPE_PARENT: ["org_id", "agent_id", "session_id", "scope_kind", "state", "scope_epoch", "created_at_ms"],
  B1_WORKSPACE_ALLOCATOR_PARENT: ["org_id", "agent_id", "session_id", "next_manifest_generation", "created_at_ms"],
  B3_ACTION_TABLE: ["org_id", "agent_id", "session_id", "action_id", "action_kind", "author_kind", "origin_actor_id", "origin_actor_assertion_id", "origin_trace_id", "producer_service_identity", "contributing_actor_ids_bytes", "round_seq", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id", "navigation_request_id", "action_input_digest", "created_at_ms"],
  B3_ATTEMPT_TABLE: ["org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "expected_entry_count", "entry_plan_digest", "first_mutation_sequence", "next_mutation_sequence", "sealed_at_ms"],
  B3_FIRST_PLAN_TABLE: ["org_id", "agent_id", "session_id", "action_id", "first_owner_mutation_id", "expected_entry_count", "entry_plan_digest", "sealed_at_ms"],
  B3_ENTRY_TABLE: ["storage_row_id", "org_id", "agent_id", "session_id", "entry_id", "owner_mutation_id", "action_id", "action_entry_ordinal", "mutation_sequence", "publication_version", "visibility", "created_at_ms", "committed_at_ms", "parent_entry_id", "entry_type", "entry_timestamp", "message_role", "custom_type", "leaf_target_entry_id", "label_target_entry_id", "compaction_first_kept_entry_id", "canonical_body_bytes", "entry_content_digest"],
  B3_PRODUCER_TABLE: ["org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "producer_evidence_id", "producer_service_identity", "canonical_message_bytes", "canonical_message_digest", "consumption_nonce", "consumed_at_ms"],
  B3_EFFECT_TABLE: ["org_id", "agent_id", "session_id", "owner_mutation_id", "effect_id", "effect_sequence", "operation_kind", "canonical_request_bytes", "request_digest", "provider_idempotency_key", "dispatch_class", "state", "created_at_ms", "updated_at_ms"],
  B3_EFFECT_AUDIT_TABLE: ["org_id", "agent_id", "session_id", "effect_id", "audit_sequence", "audit_event_id", "service_principal_id", "audit_kind", "canonical_payload_bytes", "payload_digest", "observed_at_ms"],
});

const NOT_APPLICABLE = Object.freeze(["NOT_APPLICABLE"] as const);
const sha256 = (value: string): string =>
  createHash("sha256").update(value, "utf8").digest("hex");
const groupOrder = new Map<string, number>(FINAL_V12_ACTIVE_GROUP_DEFINITIONS
  .map((entry, index) => [entry[0], index] as const));

function metadata(spec: PositionSpec): Readonly<{
  projection: readonly string[];
  parents: readonly string[];
  constraints: readonly string[];
  domain: string;
  version: string;
  statements: readonly string[];
}> {
  const [slotId, ownerGroup, , , operation, kind] = spec;
  const projection = TABLE_PROJECTIONS[slotId] ?? NOT_APPLICABLE;
  if (ownerGroup === "B0_SESSION_SOURCE_PARENTS") return Object.freeze({
    projection,
    parents: ["platform_sessions", "platform_actor_assertions", "platform_agent_config_versions"],
    constraints: ["STRICT", "NO_REPLACE", "IMMUTABLE", "RETAINED", "REAL_STAGE4_PARENT"],
    domain: "NOT_APPLICABLE", version: "v12", statements: [operation],
  });
  if (ownerGroup === "B2_ASSERTION_CONSUMPTION") return Object.freeze({
    projection,
    parents: ["platform_actor_assertions", "platform_sessions", "mutations", "platform_interaction_events"],
    constraints: ["XOR:MUTATION|STEERING_EVENT", "FOUR_REVERSE_ARMS", "FIXED_SESSION_PORT"],
    domain: "NOT_APPLICABLE", version: "v12", statements: [operation],
  });
  if (ownerGroup === "B1") return Object.freeze({
    projection,
    parents: ["platform_sessions", "platform_session_execution", "platform_session_transcript_versions", "platform_session_workspace_versions"],
    constraints: ["ORDER:O>A>S>T0>W0>X0>L0>G0>E>F", "BINDING_LAST", "SEALED_EXACT_GRAPH", "CLOSED_COMMIT_OUTCOME"],
    domain: "NOT_APPLICABLE", version: "v12", statements: [operation],
  });
  if (ownerGroup === "B3") return Object.freeze({
    projection,
    parents: ["mutations", "platform_interaction_events", "platform_tree_navigation_requests", "platform_transcript_actions", "platform_transcript_action_attempts"],
    constraints: ["H1:ENTRIES>ATTEMPT>SEQUENCE>FIRST_PLAN", "STALE_BASE:ZERO_DML", "FIXED_SESSION_PORT"],
    domain: kind === "CODEC" ? "agent-platform/transcript-action-plan/v1\0" : "NOT_APPLICABLE",
    version: kind === "CODEC" ? "v1" : "v12",
    statements: [operation],
  });
  if (ownerGroup === "TEMPORAL_CARRIER") return Object.freeze({
    projection: NOT_APPLICABLE,
    parents: ["B1_OWNER_REFERRAL", "B2_OWNER_REFERRAL", "B3_OWNER_REFERRAL"],
    constraints: ["VALIDATE_ALL", "CONSUME:B1>B2>B3", "ONE_SHOT", "FAILURE_INVALIDATES"],
    domain: "NOT_APPLICABLE", version: "v1", statements: [operation],
  });
  return Object.freeze({
    projection,
    parents: NOT_APPLICABLE,
    constraints: [kind + ":" + operation],
    domain: kind === "CODEC" ? operation : "NOT_APPLICABLE",
    version: "v12",
    statements: NOT_APPLICABLE,
  });
}

const positions = POSITION_SPECS.map((spec) => {
  const [slot_id, owner_group, annex_id, module_path, owned_export_or_operation, record_kind] = spec;
  const source_sha256 = SOURCE_SHA256_BY_MODULE[module_path];
  if (!source_sha256) throw new TypeError("missing final-v12 source hash: " + module_path);
  const source_closure = Object.freeze([
    module_path,
    ...(DIRECT_INPUTS_BY_MODULE[module_path] ?? []),
  ].map((path) => {
    const digest = SOURCE_SHA256_BY_MODULE[path];
    if (!digest) throw new TypeError("missing source-closure hash: " + path);
    return Object.freeze({ module_path: path, source_sha256: digest });
  }));
  const details = metadata(spec);
  const payload = Object.freeze({
    slot_id, owner_group, annex_id, module_path, owned_export_or_operation, record_kind,
    projection_columns: Object.freeze([...details.projection]),
    parent_keys: Object.freeze([...details.parents]),
    constraint_signatures: Object.freeze([...details.constraints]),
    codec_domain: details.domain,
    codec_version: details.version,
    sql_statements: Object.freeze([...details.statements]),
    source_closure,
  });
  const owned_payload_sha256 = sha256(JSON.stringify(payload));
  const root_sha256 = "" as const;
  return Object.freeze({
    ...payload,
    source_sha256,
    owned_payload_sha256,
    root_sha256,
    record_digest: sha256(JSON.stringify({
      owned_payload_sha256, source_sha256, source_closure, root_sha256,
    })),
  });
}).sort((left, right) => {
  const group = (groupOrder.get(left.owner_group) ?? -1) -
    (groupOrder.get(right.owner_group) ?? -1);
  return group || (left.slot_id < right.slot_id ? -1 : left.slot_id > right.slot_id ? 1 : 0);
});

if (positions.length !== 100 || new Set(positions.map((position) => position.slot_id)).size !== 100) {
  throw new TypeError("final-v12 Stage-4 position set must contain exactly 100 unique slots");
}

export const FINAL_V12_ACTIVE_POSITIONS: readonly FinalV12ActivePosition[] =
  Object.freeze(positions);
export const FINAL_V12_ACTIVE_POSITION_COUNT = 100;
export const FINAL_V12_ACTIVE_GROUPS = Object.freeze(
  FINAL_V12_ACTIVE_GROUP_DEFINITIONS.map(([ownerGroup, annexId]) =>
    Object.freeze([
      ownerGroup,
      annexId,
      positions.filter((position) => position.owner_group === ownerGroup).length,
    ] as const)),
);
export const FINAL_V12_ACTIVE_EXECUTION_ORDER = Object.freeze([
  "P_SERVICE", "P_PROFILE", "A", "P_MODEL", "AST", "CFG",
  "B1", "B2", "B3", "PSE_ACTIVE", "R",
] as const);
```
## 6. Mechanical extraction and equality rule

For each heading in sections 4–5, the fenced block is the entire target-file postimage with one final LF.
Extraction must append that one LF, then reproduce the path's table SHA-256, LF count and byte count exactly.
Any mismatch in a block, table row, path order, deletion marker or authority snapshot invalidates the whole
annex. No partial application is authorized.

The annex itself must receive exactly one independent, read-only `claude-opus-5` review. Ordinary review
repairs are incorporated into a newly rendered annex without a second model pass and recorded in a review
receipt. A repair that changes a Decision-#59 selected path, relation spelling, effect edge, fixed-port
boundary, carrier topology, sixteen-group manifest rule, navigation Result boundary or Stage-2 erratum is a
new material fork and stops for Boss rather than being silently repaired.
