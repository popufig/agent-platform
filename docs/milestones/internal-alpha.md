# Milestone: single-node Web internal Alpha

**Contract status:** ACCEPTED. **Delivery status:** IN_PROGRESS; no release checkpoint has passed yet.

Allowed delivery-status values are `IN_PROGRESS`, `FUNCTIONAL_PREVIEW`, and `INTERNAL_ALPHA`. Reaching
`FUNCTIONAL_PREVIEW` does not imply that the Firecracker security checkpoint has passed.

This milestone defines the first stage that may be called usable by invited internal users. It is narrower
than the production platform in [core-principles.md](../core-principles.md), but it preserves every platform
invariant. It must not be used to relabel Docker-validation evidence, SQLite behaviour, or single-host measurements
as production multi-tenant evidence.

## 1. User-visible outcome

An invited Web actor can:

1. authenticate;
2. select an authorized Agent;
3. create or resume a Session;
4. upload or create Workspace files;
5. run a real model Turn whose file and shell tools execute inside that Session's sandbox;
6. observe the committed Transcript, files, lifecycle state, and audit attribution;
7. abort a Turn without waiting forever for a provider that ignores cancellation; and
8. kill and restart both Runtime and sandbox compute, then recover the same committed Transcript and
   Workspace from durable state.

An unauthorized or unverifiable actor cannot create or resume a platform Session, write a platform
Transcript row, reach the model, allocate a sandbox, or cause an Agent-driven side effect.

## 2. Honest stage boundary

The milestone has two named checkpoints. They are not interchangeable.

| Checkpoint | Allowed use | Required engine and evidence |
|---|---|---|
| **Docker functional preview** | Trusted developers, synthetic or disposable data, and a loopback, VPN, or equivalently private ingress; no multi-tenant security claim | Sections 6.1-6.3, the engine-neutral limits in 6.4, 6.5, and 6.6 through the Docker adapter; the Firecracker-only requirements remain explicitly unpassed |
| **Internal Alpha** | Invited internal actors using approved internal data and tenant-authored shell/tool code | Every section 6 gate repeated through one dedicated Linux/KVM node, Firecracker + jailer, the production-shaped guest rootfs, and the real O10 AF_VSOCK path |

The Internal Alpha is not complete on macOS, OrbStack, Docker, or a shared-kernel container boundary. Local
tests may validate interfaces and state machines, but the security checkpoint requires evidence from the
Linux/KVM host that runs the selected engine. The Web UI and status endpoint must expose the active checkpoint
and sandbox engine. A Firecracker-configured deployment must refuse startup if it cannot prove that engine;
it must never silently fall back to Docker. That proof is a measured mechanism fact, not a configuration label
or guest-daemon self-report: the trusted host controller must own the expected jailer/Firecracker process,
verify the pinned executable identity and jail/cgroup/API resources for the allocation, and complete a real
microVM positive probe. A Docker process presented under a Firecracker configuration is a mandatory negative
control and must fail startup or allocation.

## 3. Scope

### 3.1 Included

- one organization and one deployment control plane;
- Web as the only interaction application;
- invited actors authenticated by a server-side trusted identity integration;
- stable `org_id`, `agent_id`, `session_id`, `turn_id`, actor assertion, action sequence, and trace identity;
- an immutable Web application/conversation binding on each Session at creation; the Web application may
  list, open, or operate only Sessions bound to the verified current conversation;
- a persistent Agent registry and versioned prompt/tool/skill/policy configuration;
- Session create, list, open, resume, and archive, where `ARCHIVED` is product Registry status rather than
  an execution-lifecycle label, plus independently represented Workspace expiry;
- one serialized Turn per resolved Session, with multiple Sessions of one Agent allowed concurrently;
- a single-node SQLite authority, registry, Transcript, audit, and manifest graph, with backup and restore;
- immutable per-Session Workspace restore bundles in an object-store-shaped durable byte store;
- model-only Turns without a sandbox route, lazy sandbox creation on the first sandbox-bound tool call, idle
  eviction after a durability barrier, and restart reconciliation;
- file upload/download, Transcript replay, abort, status, and explicit failure/recovery UX;
- per-Sandbox and per-Agent resource/admission limits; and
- Firecracker + jailer on a dedicated Linux/KVM node for the Internal Alpha checkpoint.

### 3.2 Structurally disabled

Until later milestones provide a broker, credential projection, and effect/outbox evidence, the Alpha MUST
fail closed on:

- tenant general-purpose network egress;
- tenant-visible platform or provider credentials;
- privileged external side effects;
- tenant-authored Runtime modules, extensions, TypeScript, or host-side stdio MCP;
- Agent-to-Agent invocation;
- Slack, Teams, and other connectors; and
- cross-Session writable directories.

The trusted Runtime may call the configured model provider. The model credential remains outside every
sandbox and is never projected into the guest.

### 3.3 Deferred without weakening this milestone

- Postgres, cross-host authority, HA, live migration, and control-plane failover;
- the 100,000 durable Session and 5,000 HOT Sandbox production capacity gates;
- WARM VM snapshots and snapshot-based latency optimization;
- global cross-Session small-blob packing, FastCDC, pack compaction, and production physical GC;
- Agent-wide search, taint-gated egress, semantic memory, and connector-specific UX;
- brokered external effects and provider idempotency; and
- production Runtime-shard sizing and model-only fleet-capacity validation.

Deferred capabilities must be absent or refused, not present behind a warning or an undocumented flag.

## 4. Accepted Alpha mechanisms

### 4.1 Control-plane database

SQLite remains acceptable only for this single-node milestone. It owns Agent/Session registry state,
completeness-sealed configuration versions and their exact configuration key `C`, actor assertions,
Transcript, audit, route/Turn/Admin authority, and Workspace
manifest pointers. It uses the same typed semantic API and transaction invariants required by O12.

The database must live outside the repository on a durable volume, use owner-only permissions, foreign keys,
WAL, bounded busy handling, the one fresh Registry-v7/authority-v12 publication contract from decision #37,
online backup, and a tested restore procedure. There is no v6/v11 migration, repair, or compatibility path. A
later Postgres implementation replaces SQLite; no backward-compatibility layer is required by this milestone.

### 4.2 Workspace restore shape

The Alpha resolves the current conflict between a one-object restore and globally mixed restic-style packs
by choosing an **immutable, generation-owned restore bundle per Session manifest generation**.

- The bundle contains only the allowed `/workspace` capture plus required file metadata.
- A key of the form
  `org/<org>/agent/<agent>/session/<session>/manifest-generation/<manifest_generation>/<sha256>` identifies
  the immutable object. The digest is integrity metadata, not a shared object identity. A manifest generation
  is a monotonically allocated, never-reused candidate identity distinct from the O12 route generation; one
  route generation may produce several manifest generations. The database manifest candidate records key,
  digest, bundle byte size, file count, captured route generation, expected prior manifest, base image
  digest, complete source configuration key `C`, state, and lifecycle timestamps; the bundle records path, type, mode, and
  mtime per entry.
- Bundle bytes become durable before the manifest candidate becomes `READY`.
- The current Session manifest pointer changes only in the fenced Turn/Admin publication transaction.
- A stale candidate becomes `ORPHANED` and cannot advance the current pointer.
- Alpha GC removes complete unreferenced bundles only after a grace period. It never deletes a row for one
  logical blob while leaving that blob mixed with live data in an immutable pack.

Fresh v12 stores `next_manifest_generation` in the allocator-only
`platform_workspace_generation_allocators` row, initialized to one with the Session. Candidate allocation
and counter increment are one authority transaction. A committed generation is never reused, no reader or
recovery path derives it with `MAX(manifest_generation)`, and allocator-only changes do not bump the Session
row version or select current Workspace state. The
candidate composite primary key, unique object key, and retained tombstones make aliasing structurally
impossible. Two manifest generations with the same digest still own different keys, eliminating cross-Agent
and cross-generation object/GC coupling. Before the first object-store PUT, capture creates a bounded
`BUILDING` candidate with its final key. It always completes and verifies the PUT before becoming `READY`;
an existence probe is never durability evidence. A retry can reuse the key only under the same current
`BUILDING` claim. A failed or expired `BUILDING` candidate may become `ORPHANED`; a `READY` candidate that
loses fenced publication or is superseded follows the same transition. A later attempt allocates a new
manifest generation instead of reopening the old row.

Candidate birth at the exact current counter and the counter's `+1` advance are one guarded transaction.
Standalone increment, decrement, skip, delete/reinsert, REPLACE, UPSERT, or allocation without a retained
`BUILDING` candidate fails. Concurrent allocation yields distinct generations without consulting `MAX`.

The publication transaction atomically requires the exact Session's `READY` candidate, its captured route
generation to remain current, and its expected prior manifest to equal the current pointer, so an
`ORPHANED` or `DELETING` candidate can never become current. GC may transition only a non-current candidate
whose grace period from `orphaned_at` has elapsed to `DELETING`, and it transactionally rechecks that row,
the current manifest pointer, and every reference to the same object key immediately before deleting the
uniquely owned object. Deletion is idempotent, ends in a retained `DELETED` tombstone, and reconciliation
resumes `DELETING` work after a controller crash. Workspace expiry atomically clears the current manifest
pointer, marks Workspace `EXPIRED`, and moves the prior `READY` candidate to `ORPHANED`; it never deletes the
Session or Transcript. The production mixed-pack collector remains separate.

This deliberately forgoes global small-file deduplication in the first usable milestone. Production packing,
parallel multi-pack restore, and physical pack compaction remain open design work rather than hidden Alpha
requirements.

### 4.3 Lifecycle

The closed Session execution lifecycle is
`NEW | RESTORING | HOT | WARM | CAPTURING | COLD | EXPIRED | FAILED`. The Alpha path may omit WARM and uses
`NEW -> RESTORING -> HOT -> CAPTURING -> COLD`; resume uses `COLD -> RESTORING -> HOT`, and an expired
Workspace uses `EXPIRED -> RESTORING -> HOT` with a clean filesystem and retained Transcript.
`ABSENT/PRESENT/EXPIRED` remain Workspace-state labels. `ARCHIVED` remains product Registry status.

`FAILED` is used only when no honest stable execution classification remains. Individual failed lifecycle
attempts stay typed on retained operation rows and do not silently collapse the Session to `FAILED`.
The Alpha admits only `SESSION_LAZY_RECOVERY: RESTORING -> FAILED` with reason
`SESSION_LAZY_NO_HONEST_SOURCE`, and trusted `FAILED -> RESTORING`; other theories remain blockers. Either
edge changes `last_lifecycle_reconciliation_id` to a sealed immutable aggregate whose ordered typed refs equal
the complete derived evidence universe and whose domain-separated canonical digest covers its header plus all
ordered refs. Entry refs are terminal reconciled evidence; trusted exit refs deliberately include the RUNNING
recovery intent and its initial non-current INTENDED/RESTORE graph before external effects. `FAILED` has no prepared or current route;
unattributed external ownership blocks in the prior transition state instead of being mislabeled as failure.

- Session creation does not create compute.
- A fresh execution row starts `NEW`, `OPEN`, at generation allocator 1, Transcript/Workspace version 0,
  null lifecycle-reconciliation selector, cwd `/workspace`, canonical empty agent env, and row version 0.
- The first sandbox-bound tool call creates the current Turn's retained `SESSION_LAZY` child and exactly
  one-member startup batch; only complete four-phase activation atomically attaches its route to that Turn.
- Stable `NEW`, `WARM`, `COLD`, and `EXPIRED` have no route pointer; `RESTORING` has only one prepared route;
  `HOT` and `CAPTURING` have only one exact current route/generation. Any transition outside that pointer
  matrix fails closed.
- A HOT Session cannot be destroyed until its capture candidate is durable and its manifest pointer is
  committed, or until the system explicitly reports a failed capture and keeps/reconciles the instance.
- Lazy startup/restore is a typed child of the current Turn, not an Admin mutation. Idle hibernate,
  proactive lifecycle work, and failed-lazy-start recovery are purpose-scoped EXCLUSIVE Admin mutations with
  generation fencing and idempotent recovery records.
- Resume uses current actor authority, current Agent configuration, current base image, committed Transcript,
  and the current Workspace manifest.
- Archive requires a quiescent `NEW`, `COLD`, `EXPIRED`, or `FAILED` execution row and only changes product
  status. It locks `platform_authority_state(singleton = 1)` before the Session and conservatively rejects while
  any scope claim is RUNNING; targeted concurrency waits for a structural affected-Session relation. It
  neither expires nor clears execution authority;
  every later Turn/Admin/route admission requires product status `ACTIVE` in its writer transaction.
- Cwd and agent-authored env use the bounded canonical representation in the Session authority row and may be
  replaced only by a fenced capture/checkpoint. They are not Workspace-bundle bytes and never include the
  daemon environment or current credential projection.

### 4.4 Security engine

The Docker adapter remains a developer and functional-test adapter. The Internal Alpha adapter is a
long-lived sandbox-host that drives Firecracker through the jailer on a dedicated node. It uses no
virtio-fs, gives tenant code no guest root or capabilities, and exposes no general-purpose tenant NIC.

O10 must close through the real Firecracker path. The preferred target remains no tenant-addressable guest
management listener: the trusted daemon establishes the boot connection outward. A seccomp denial of tenant
`AF_VSOCK` is acceptable only if the exact tenant privilege transition and real Firecracker transport prove
it end to end.

### 4.5 Web identity freshness and model configuration

The Alpha accepts only provider-verified Web identity claims with explicit issue and expiry times and a
positive lifetime no greater than 15 minutes. Verification, authentication sessions, and actor assertions
remain anchored to the provider issue time and cannot extend that lifetime by re-verifying an old claim.
Current local actor and interaction-policy rows are still checked when an assertion is consumed, so local
revocation is immediate; the finite provider lifetime bounds stale group or role membership.

Decision #52 fixes the final first-slice authentication topology: OIDC Authorization Code + PKCE `S256`, one
deployment-owned organization/application, one random database-owned installation on fresh publication,
separate configured admission and administrator OIDC GROUPs, single-use server-owned login transactions,
fresh Strict product sessions, exact Origin, and session-bound CSRF. Administrator membership never bypasses
admission. Browser ids are selectors only; interaction authority comes from a server-owned
`(org_id, application_id, installation_id, conversation_id)` namespace and both the active Agent allowlist
and an ACTOR/GROUP/ROLE action grant. Administrative authority uses separate organization/Agent grants.

The current identity and reusable `(application_id, conversation_id)` values first move behind two
independent composition-private issuer/acceptor pairs. Installation-aware payloads arrive later with their
retained parents and consumers, never through an optional field or dual protocol. Decision #54 now freezes
and implements only the exact local identity-ingress carrier and pure crypto; it still does not claim an
operational reader/writer, provider, login/callback route, cookie, policy/allowlist/grant graph, or usable UI.

Agent configuration schema v1 contains no model provider, base URL, provider credential, or model-profile
reference. The deployment supplies one trusted fixed model profile, and each Turn records its non-secret
profile identifier or digest alongside the exact current configuration key `C`. Missing or invalid trusted
model configuration is a startup failure. Provider credentials remain outside Agent configuration and every
sandbox. The deployment likewise supplies one immutable sandbox profile selected by the fresh v7/v12
authority; lazy startup snapshots it and exposes no caller image/profile override or online rotation path in
the Alpha. Fresh publication admits exactly one profile row; additional dormant profile INSERTs are rejected,
not merely left unselected.
The fresh v12 profile/route receipt is explicitly `DOCKER_PREVIEW` and Session-local only; FLEET keeps its
deployment-binding image. Passing the actual Alpha still requires the later Firecracker slice to accept and
freshly publish a new physical schema that records jailer/microVM/vsock authority. Firecracker is not smuggled
into v12 as an unusable dormant adapter literal or online rotation.

## 5. Required delivery slices

Every slice follows the same loop: implement, run local gates, obtain a Claude Code review under section 7,
resolve findings, and rerun the affected and full regression suites.

1. **Milestone and decisions.** Freeze this scope, non-goals, evidence boundary, and Definition of Done.
2. **Identity and control plane.** Build the fresh Registry configuration versions with completeness-sealed
   `C`, actor assertions, Web conversation/actor entitlements, Session APIs, and audit ownership. There is no
   legacy migration or compatibility path.
3. **Durable state.** Build restore bundles, manifest candidates, capture/hydrate, fenced pointer publication,
   expiry, backup, and recovery.
4. **Single-node authority completion.** Close exact shared-row ordering, sequence allocation or explicit
   parallel-tool refusal, bounded asynchronous abort, Runtime restart/reap, controller crash points,
   idempotency, and endpoint ABA cleanup.
5. **Lifecycle and resources.** Add lazy activation, capture-before-evict, reconcile, drain, admission,
   CPU/memory/PID/disk/output/deadline limits, and operator-visible failure states.
6. **Firecracker and O10.** Build the production-shaped sandbox-host/guest transport and pass the Linux/KVM
   security, route, storage, density-baseline, and failure gates required for the Alpha concurrency cap.
7. **Product and operations.** Complete Web workflows, upload/download, audit/status views, supervisor,
   health/readiness, metrics, structured logs, backup/restore, upgrade, and incident runbooks.
8. **End-to-end qualification.** Pass the adversarial user journey in section 6 and the declared Alpha load
   profile without silently weakening a boundary.

Current slice status (2026-08-12):

| Slice | Status | Evidence boundary |
|---|---|---|
| 1. Milestone and decisions | **COMPLETE** | Fable 5/high review passed; see `docs/reviews/internal-alpha/stage-01-milestone.md` |
| 2. Identity and control plane | **HISTORICAL COMPLETE AT STAGE-02 BOUNDARY / FINAL-v12 RECOMPOSITION OPEN IN STAGE 04** | The original Stage 02 close-out remains historical evidence. The later case-varied persistent-trigger defect in the live schema-v11 Registry assertion was corrected with persistent and TEMP red controls, full error-taxonomy coverage, 57/57 Registry gates, 62/62 authority gates, and an exact Fable 5/high re-review with P0=P1=P2=P3=0; see section 7 of `docs/reviews/internal-alpha/stage-02-identity-config-assets.md`. Decision #45 supersedes the affected service/config/assertion/event/binding interfaces, so those results provide zero final-target composition credit. The executable local Docker validation environment still uses a synthetic trusted identity adapter; real Web provider composition and user-facing administration remain later-slice work. |
| 3. Durable state | **HISTORICAL COMPLETE AT STAGE-03 BOUNDARY / FINAL-v12 RECOMPOSITION OPEN IN STAGE 04** | The dated Stage 03 functional-preview slice implemented deterministic generation-owned restore bundles, immutable local bytes, real Workspace candidates, fenced Transcript + Workspace publication, capture/hydrate, expiry, whole-object GC, Docker quiescence/retirement, backup, offline restore, and deployment-epoch fencing. At close-out, typecheck, 38/38 authority, 49/49 local durability, and 7/7 Docker durability passed, and the exact Fable 5/high review found no unresolved P0/P1/P2; see `docs/reviews/internal-alpha/stage-03-durable-state.md`. These facts remain historical mechanism evidence; affected final-#45 binding/route/recovery composition must be rerun and neither release checkpoint nor Firecracker/Postgres/production-CAS evidence follows. |
| 4. Single-node authority completion | **IN_PROGRESS / NOT PASS** | Historical owner-run slices passed the recorded Registry, route/Turn, Web, Workspace, crash, Fleet, and 157/157 structural gates, with exact Fable PASS results for the corrected v11 ordering, composed v12, scope-claim-recovery, mutation-link, and connection roles. The initializer-only publication foundation passes typecheck and 178/178 local gates. Its secure-bootstrap portion covers only secure path handling, eligible-empty classification, and WAL/FULL configured-connection handoff; it installs no schema, seed, or marker and is not `initializeControlPlaneV12`. It assumes unique-initializer/existing-only writer closure, and production ownership/retry for parent creation, `O_CREAT`→`fchmod` fail-closed contention, and `CONTENDED_WAL_PREFLIGHT` remain `[U]`; `INSECURE_STATE_PATH` is not generically retryable. The recorded exact Fable 5/high `SHIP_FOUNDATION` verdict with P0/P1/P2/P3 all zero applies to the earlier driver/protocol snapshot, whose objects remain deliberately non-production demos. The markerless fresh-v12 schema root passes 43/43. The markerless Registry-v7 core's 46/46 result is historical pre-Decision-#45 evidence only: it covered the then-current `SESSION_TREE_NAVIGATION` vocabulary and Session-binding guard, not #45's final Registry/config/service/assertion graph, and provides zero final-target credit. The markerless Session-execution five-object seam passes 72/72, and the standalone canonical Session-context codec passes 26/26; their corrective Opus 5/high review returned `SHIP — P0:0 P1:0 P2:0 P3:0` as supplementary evidence, while the mandatory Fable 5/high slice review remains pending. The separate markerless Session proof-ledger passes 37/37 over its exact eight objects—two `STRICT, WITHOUT ROWID` tables plus six local history guards—and its Opus 5/high verdict is `SHIP_PROOF_LEDGER_LOCAL — P0:0 P1:0 P2:0 P3:0`, also supplementary pending mandatory Fable review. Decision #48's exact markerless ordinary-Admin-purpose five-object fragment passes 58/58 across Node `DatabaseSync` and `better-sqlite3`; Decision #49's exact markerless service-principal namespace four-object fragment passes 46/46 across both drivers. Their earlier whole-slice internal verdicts apply to predecessor bytes; the later database-list shadow hardening was independently reviewed on changed bytes with P0/P1 zero, without relabeling those predecessor verdicts. Decision #50's zero-schema-object service-seed seam passes 24/24; its independent adversarial review returned `SHIP_DECISION_50_LOCAL — P0:0 P1:0 P2:0 P3:0`, while mandatory current-byte Fable remains pending. Decision #51's exact ten-object configuration-C replacement slice passes 55/55 across both drivers; its supplementary current-byte internal verdict is recorded in the dedicated #51 section below, while mandatory current-byte Fable remains pending. These are local evidence/contracts only: #48 does not close root purpose XOR/typed parents/finalizers; #49 does not supply exact-one seed/UTF-8 codec/consumer/global publication; #50 closes only the local codec/write/assertion seam, not the future capture-before-`BEGIN` call order or initializer integration; and #51 does not supply the final asset parent, v2 semantic codec/writer/read/reopen, current pointer/audit, remaining Registry/service consumers, or global publication. None supplies the global manifest, marker, completed reopen/classifier, initializer, Session/Web, Stage 04, or O12 credit. Decision #45 freezes the final one-service-principal, assertion-consumption, provider-event/navigation, complete-config-`C`, binding-member, mutation/route and recovery-first semantic target with no compatibility layer. Its current-documentation Fable 5/high review used session `7fc814f5-48f8-4b2c-98a0-54a5aa071987`: full-review result `e66b8b89-028a-4837-a747-25f92a627fac` returned `SHIP — P0:0 P1:0 P2:0 P3:5`, and after all five non-blocking evidence/wording P3s were corrected without changing semantics, pinpoint result `6cf252b2-0883-44e8-9ab2-ec00d91b529c` returned `P0:0 P1:0 P2:0 P3:0 — SHIP`. This is semantic-documentation evidence only, not final-target implementation or Stage credit. The pre-#45 deployment-binding-v3 18/18/golden bytes, predecessor mutation-link 41/41/157/157, and affected route/rotate results are historical and provide zero final-target implementation or Stage credit. A disposable dual-driver 17-case recovery/FK probe was neither checked in nor final DDL and is not a `[V]` gate. None of these fragments writes a real marker. The final #45 DDL, parents, writers/readers/reopen, global manifest, initializer, Session/Fleet/Web usability, durable explicit rotation application/controller/API/CLI, purpose-specific lifecycle APIs, production cutover, mandatory slice reviews, and final integrated review remain absent. See `docs/reviews/internal-alpha/stage-04-runtime-authority.md`. |
| 5-8 | **NOT_STARTED** | No later slice inherits completion from the earlier work. |

`[R]` Decision #46 is **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE PINPOINT BLOCKED**. It freezes one
six-part mutation-root semantic package: deployment-sealed TURN model digest; immutable source `C` and a
complete optional route projection; exact TURN first-ingress tuple/raw digest/event arm; TURN/ADMIN shared
bidirectional `next_sequence` allocation; database-time lease/deployment fencing with only the two declared
recovery takeovers; and parent-first exactly-one ADMIN purpose authority with the accepted lazy/FAILED orders.
Decision #36's four-field `scope_claim_*` link remains required for claim-owned roots and is not replaced by
the purpose XOR. Fresh v12 provides no compatibility path. The current-byte Fable 5/high review used session
`332e5ff7-5950-4349-9f05-61bc93e5404f`; full-review result
`5fc69789-1945-4c26-80e9-df6b37bf519f` returned `HOLD — P0:0 P1:0 P2:1 P3:1`. Its two
documentation-only findings—an old two-field mutation-link SQL excerpt missing an `[R]` label and an
identity-freeze sentence missing the TURN route-attachment carveout—were mechanically corrected. A
same-session pinpoint read the corrected bytes and reported both fixes plus full cross-reference verification
complete, but API/Fable quota ended before a formal P0–P3/SHIP verdict; error result
`427b02db-c1fb-4710-865a-054fb4ac459c` therefore cannot be recorded as SHIP. No final DDL, guard inventory,
codec, writer, reader/reopen, initializer or executable #46 gate exists; all earlier counts provide zero #46
final-target credit, and Stage 04/O12 remain `NOT PASS`.

`[R]` Decision #47 is **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE PENDING**. It closes five
mutation-root physical directions: the existing `platform_authority_state(singleton = 1)` row owns the exact
sealed `model_profile_digest` and is the TURN FK parent while ADMIN remains null; one narrow retained parent
owns the seven closed ordinary ADMIN purposes while navigation, recovery and claim-owned paths keep their
typed parents; an
Action-scoped first-plan totality seal plus one per-(Session, Action, owner mutation) attempt totality seal
closes every positive Action plan and its exact sequence range; both root kinds use the same `route_id`,
`generation`, `sandbox_instance_id`, and `route_deployment_epoch` physical names; and the non-test Internal
Alpha composition fixes mutation leases at 60,000 ms with Runtime renewal attempts every 15,000 ms. Callers
choose neither timing value, and production-scale timing remains
`[U]`; the exact physical timing carrier remains `[U]` too. Fresh v12 supplies no compatibility aliases,
migration, dual read/write or fallback. Every new primary or UNIQUE conflict domain must join the global
immutable, retained and no-replace closure and exact global manifest. This acceptance is only a physical
direction, not the exact final manifest, column/DDL/trigger/index bytes, codecs,
writers/readers/reopen, initializer or implementation. Existing tests and reviews provide zero #47 credit;
Stage 04 and O12 remain `NOT PASS`.

`[V][R]` Decision #48 is
**ACCEPTED / LOCAL FIVE-OBJECT SLICE IMPLEMENTED (58/58) / CURRENT-BYTE FABLE PENDING**. It freezes one
exact markerless ordinary-Admin-purpose fragment. `platform_ordinary_admin_mutation_purposes` is
`STRICT, WITHOUT ROWID` with the accepted nineteen-column order and sole composite primary key
`(org_id, agent_id, session_id, admin_operation_id)`; it has no secondary `UNIQUE` or index, default,
generated column, or rowid surface. Its route projection and target C each have explicit all-null/all-present
totality. Only `CONFIG_RELOAD` and `ROUTE_REPLACE` may carry a complete target C, and this slice does not yet
require either purpose to carry one.

Session, source C, a present route+C, a present target C, and a present previous reconciliation are immediate
parents. Only the exact same-Session edge to the pre-minted future mutation root is deferred. The exact local
object order is the table followed by `birth_exact`, `no_replace`, `immutable`, and `retained`. The birth
guard requires the byte-exact post-CAS PSE owner and frozen lifecycle/row-version/reconciliation/admission/
route snapshot, the current singleton deployment epoch, and global `mutations.turn_id` absence; the named
order is `PSE owner CAS -> ordinary relation -> mutation root -> COMMIT`. The remaining guards reject every
sole-key replacement/conflict insert, every update including same-value writes, and every delete.

`[V]` The named `ordinary-admin-mutation-purposes-v12-schema` gate passes 58/58 across Node `DatabaseSync`
and `better-sqlite3`. It exercises the exact five-object manifest and current SQL, immediate/deferred parents,
route/target null matrices, PSE/singleton/global-id birth predicates, COMMIT rollback schedules, all seven
purposes, history/replacement attacks, schema tamper, TEMP/attached-schema/database-list-shadow rejection, and both recursive-
trigger settings. Publication foundation 178/178, typecheck, and diff checks also pass as regression and
compile/diff evidence. The earlier whole-slice internal review applies to its predecessor bytes; the later
database-list hardening was independently reviewed on the changed bytes with P0/P1 zero without relabeling
that verdict. Mandatory current-byte Fable 5/high remains pending.

This implementation does not close the mutation-root bounded `UNION ALL` purpose XOR/reverse totality,
separately typed parents, purpose-specific finalizers, canonical global manifest, marker, trusted writer/
reader/reopen, initializer, or operational Session/Fleet/Web composition. Tests and reviews recorded before
#48 remain zero-credit historical evidence; 58/58 grants no Stage 04 or O12 credit. Decision #46 remains
pinpoint-blocked, Decision #47 remains Fable-pending, the broader integrated gate is unchanged, and Stage
04/O12 remain `NOT PASS`.

`[V][R]` Decision #49 is
**ACCEPTED / LOCAL FOUR-OBJECT SLICE IMPLEMENTED (46/46) / CURRENT-BYTE FABLE PENDING**. It freezes one exact markerless
service-principal namespace fragment with these four objects in order:

```text
platform_service_principals
platform_service_principals_no_replace
platform_service_principals_immutable
platform_service_principals_retained
```

The `STRICT, WITHOUT ROWID` table contains only
`service_principal_id TEXT COLLATE BINARY PRIMARY KEY`; that primary key is its sole conflict domain, with no
secondary key/index, default, generated column, or rowid. The insert guard refuses every candidate when any
namespace row exists or the separate global publication catalog already contains exact `registry:7`, so a
different id cannot become a second row and a marker-first empty namespace cannot be repaired late. The
remaining guards reject every UPDATE including same-value writes and every DELETE.

`[V]` The named `service-principal-namespace-v12-schema` gate passes 46/46 across Node `DatabaseSync` and
`better-sqlite3`. Its checked-in suites cover exact manifest/SQL and rollback, table shape, stored-byte/NUL
domain, malformed UTF-8 as an explicit future-codec boundary, empty/non-Registry/exact-Registry marker states,
same-key/different-key/multi-row/NULL insertion attacks, replacement/UPSERT/history forms with recursive
triggers on and off, and schema/TEMP/attached-schema/database-list-shadow tamper. Kernel-owner 110/110,
publication foundation 178/178, fresh-v12 root 43/43, ordinary-purpose 58/58, typecheck, and diff checks also
pass as regression and compile/diff evidence. The earlier whole-slice internal adversarial verdict
`SHIP_DECISION_49_LOCAL — P0:0 P1:0 P2:0 P3:0` applies to its predecessor bytes. The later database-list
hardening was independently reviewed on the changed bytes with P0/P1 zero without relabeling that verdict;
mandatory current-byte Fable remains pending.

This is only an at-most-one/pre-marker local carrier. SQL TEXT affinity plus byte-length/NUL checks does not
prove well-formed UTF-8, and the fragment contains no trusted seed/seed writer, consumer FK, completed
reader/reopen, initializer, marker write, or canonical global manifest. Until those pieces prove the exact-one
completed graph, Decision #45's service namespace is not usable and this slice supplies no Registry,
Session/Fleet/Web, Stage 04, O12, or product credit.

`[V][R]` Decision #50 is
**ACCEPTED / LOCAL ZERO-SCHEMA-OBJECT SEAM IMPLEMENTED (24/24) / CURRENT-BYTE FABLE PENDING**. It freezes one initializer-owned local
service-seed seam, not the initializer. Before the future outer `BEGIN`, a JavaScript primitive string is
validated as a 1..1,024-byte, non-NUL Unicode-scalar UTF-8 value and captured as an immutable reusable opaque
runtime identity whose exact bytes live only in a module-private `WeakMap`. Boxed/coerced inputs and lone surrogates fail;
whitespace, line breaks, U+FEFF, case, and NFC/NFD distinctions are preserved.

Inside the future caller-owned transaction, the fresh writer performs one fixed parameterized plain insert
into `main.platform_service_principals` and, on success, immediately runs the same assertion in that
transaction; insert SQL failure remains raw and runs no query. Each assertion performs one unconditional raw-BLOB `queryAll`, requires
exactly one byte value, uses fatal UTF-8 with `ignoreBOM: true`, proves exact re-encoding and the stored domain,
then compares the expected bytes; the token remains reusable. The exact semantic errors are `INVALID_INPUT`,
`CORRUPT_STORED_SEED`, and `SEED_MISMATCH`; SQL/driver errors pass through unchanged.

`[V]` The named `service-principal-seed-v1` gate passes 24/24 over exact token/capture/codec/write/assertion/
error/dual-driver/marker-first boundaries. Kernel owner 110/110, publication foundation 178/178, namespace
46/46, ordinary purpose 58/58, fresh-v12 root 43/43, typecheck, and diff checks pass. Independent adversarial
review returned `SHIP_DECISION_50_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary and mandatory
current-byte Fable remains pending.

This seam owns zero schema objects and no transaction control, database-state/COMPLETE classifier,
unknown-`COMMIT` classification, initializer, consumer, marker, global manifest, service authentication,
Registry, or product composition. It grants no Stage 04 or O12 credit.

`[V][R]` Decision #51 is
**ACCEPTED / LOCAL TEN-OBJECT SLICE IMPLEMENTED (55/55) / CURRENT-BYTE FABLE PENDING**. It freezes the
replacement configuration-C fragment's exact order: child and parent `STRICT, WITHOUT ROWID` tables, three
child history/conflict guards, then five parent history/birth guards. The parent has exactly thirteen columns
including separate Tool/Skill counts and `resolved_bundle_digest`; the child retains its exact seven-column
reference shape. The parent owns primary-key, creator-assertion, and exact-C UNIQUE domains; the child owns
its primary key and per-kind asset-version UNIQUE. The asset and Agent FKs are immediate, while only the
future config-parent and creator-assertion edges are deferred. `creator_scope` still requires the assertion
already exist and exactly match an ACTIVE Agent's `next_config_version`, creator, `CONFIG_PUBLISH`, null
Session, and trace. Parent birth proves each declared kind count and the exact zero-based contiguous ordinal
set; late child birth and every conflict/update/delete route are refused.

The five-column asset FK is only the child-side interface. SQLite compares it using the parent key's
collations, so byte-exact parent identity remains conditional on the future asset parent's BINARY five-column
UNIQUE and exact global manifest. Local #51 tests may use unowned BINARY asset fixtures; they provide zero
implementation credit for that parent, its retention, or manifest membership.

Consumer/config order means row birth, not DDL creation, and this slice decides no publication-kernel phase.
It cannot be co-installed with the historical 76-object Registry core and supplies no compatibility path.
The historical resolved-config v1 codec/goldens cannot be reused; Decision #52's 19/19 pure-codec gate now
implements the v2 codec/goldens, while its trusted writer, fixed read, and completed control-plane reopen remain pending. `[V]` The named dual-driver gate passes 55/55 over exact
object/SQL/physical/FK, creator/completeness, conflict/history, and tamper boundaries; typecheck, diff checks,
publication foundation 178/178, and fresh-root 43/43 are green. The independent current-byte internal verdict
is exact `SHIP_DECISION_51_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary, and mandatory current-byte
Fable remains pending. This local fragment does
not prove semantic resolved-digest bytes, Agent current pointer/audit, remaining service consumers/Registry,
global manifest, marker, initializer, product/Web/Session/Fleet composition, Stage 04, or O12.

Decision #53 is **ACCEPTED / LOCAL FOURTEEN-OBJECT SCHEMA + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE
FABLE PENDING**. It freezes the
exact Agent-asset local contract: three `STRICT, WITHOUT ROWID` content/parent tables followed by eleven
history, creator-scope, and completeness guards, with no application-owned index. The parent retains actor,
assertion, executor service principal, exact `ASSET_PUBLISH` scope, the BINARY Decision-#51 five-column
interface, and the sole per-Agent/kind content-idempotency selector. Children are born first; the parent seals
one Tool JSON row or the dense zero-based Skill file set and its direct stored byte total last. The local
guard neither authenticates the executor service nor supplies the missing actor-audit reverse edge.

The same decision freezes one shared pure-codec module with disjoint Tool/Skill private provenance, the
typed `RegistryAgentAssetV2Error` code/path contract, fresh `tool-manifest/v2` and `skill-version/v2` framed
digest domains, byte-exact stored parsing, exact canonical/validation precedence, and the complete T1–T5 and
S1–S7 vectors. Tool uses the versioned scalar-only semantic shape and exact aggregate byte preflight; Skill
uses raw stored path bytes, closed frontmatter grammar, untrimmed body, exact path/mode rules, and no
redundant `file_byte_size`.

`[V]` The named schema and pure-codec gates pass 294/294 and 73/73. Their independent current-byte internal
verdicts are exact `SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`; configuration-v2 19/19, `platform-registry` 93/93,
publication foundation 185/185, typecheck, and diff checks pass as regressions. These verdicts are
supplementary and mandatory current-byte Fable remains pending. Fixed SQL reader/writer, publication idempotency transaction, audit reverse totality,
authorization, id/time minting, global manifest, marker, initializer, completed reopen, configuration
integration, Runtime invocation, Admin API/UI, Stage 04, and O12 remain `[U]`, unimplemented, and zero
credit. The old #53 preparation packet is `[R]` and superseded; fresh v12 has no compatibility path.

Decision #54 is **ACCEPTED / LOCAL FOUR-TABLE/EIGHTEEN-OBJECT IDENTITY SCHEMA + PURE CRYPTO SLICES
IMPLEMENTED / CURRENT-BYTE FABLE PENDING**. Its markerless local carrier is four `STRICT, WITHOUT ROWID`
tables followed by fourteen guards: one installation verifier, HMAC-v2 Actor/provider lookup with revoke-
only identity state, child-first GROUP/ROLE subjects, and a parent-last auth session that seals the complete
subject snapshot plus product-session token and session-bound CSRF digests. No raw provider subject, browser
token, CSRF value, root key, derived key, or text digest alias is stored.

The pure module owns the exact one-use 32-byte root capture, four-domain HKDF/HMAC schedule, six-way private
capability split, canonical `was2_`/`csrf2_` credentials, bounded-before-encode text, constant-time verifier/
CSRF comparisons, owned scratch clearing, and two independent vectors. `[V]` The schema, crypto, source-
owner/replacement, and publication-foundation gates pass 32/32, 27/27, 21/21, and 199/199; fresh-root 43/43,
service namespace 46/46, seed 24/24, configuration-C 55/55, configuration-v2 19/19, assets 294/294 + 73/73,
Web capability 26/26, `platform-registry` 93/93, typecheck, and diff checks are green with zero skip/todo.
The exact integrated verdict is `SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0`; it is
supplementary and mandatory current-byte Fable remains pending.

This adds no milestone credit. SQL readers/writers; installation, Actor, and session minting transactions;
OIDC/provider/login/callback/routes/cookies; the concrete secret adapter; initializer/reopen/global manifest;
policy/grants/allowlists; Agent/config/asset Admin UI; CLI/Connections/tokens; Runtime integration; Stage 04;
and O12 remain `[U]`, unimplemented, and zero credit. The old #54 preparation packet is `[R]`; fresh v12 has
no compatibility path.

`[A]` The exact Alpha durable-Session count, HOT-Sandbox admission cap, concurrent active-Turn/model-call
and Runtime-slot caps, concrete identity provider, and Linux/KVM host shape require Boss
confirmation before their implementation-specific defaults are fixed. They do not alter the production
population in core principle 1. No `[A]` permits an unlimited default: implementation must refuse startup
until every required finite admission value is configured.

## 6. Definition of Done

The Internal Alpha is complete only when all of the following are executable evidence.

### 6.1 Identity and authorization

- Every durable fact has all non-null IDs that apply to its scope before its first write: Agent facts carry
  organization and Agent identity; Session facts add Session identity; Turn/action facts add operation,
  actor/service, sequence, complete source configuration key `C`, and trace identity. A narrower fact never uses a null or
  caller-chosen placeholder to stand in for a required parent scope.
- Web derives actor and conversation identity from the accepted OIDC/server-owned integration. The matching
  composition-private acceptor runs before selector validation, id/HMAC generation, or SQL; wrong-pair input
  is `UNAUTHENTICATED` with zero SQL and zero DML.
- Every Web interaction that reads or changes Agent/Session work—including Agent selection, Session create,
  list, open, message, upload, download, status, resume, abort, archive, and restore—rechecks both the
  conversation Agent allowlist and actor/group/role entitlement in one database snapshot/transaction.
  Agent creation and configuration administration instead require the exact separately scoped organization-
  or Agent-administrator action; a conversation entitlement alone never grants configuration authority and
  there is no generic `ADMIN` action.
- A denied or unverifiable request creates no platform Session, Transcript entry, model call, sandbox, or
  Agent effect and does not reveal Agent/Session state. A positive authorized control reaches the intended
  Agent and no other Agent. Negative controls cover both interaction and Agent-administrator authorization.

### 6.2 Product journey

- An authorized actor can create or select an Agent, create a Session, upload a file, run a real model/tool
  Turn, inspect committed Transcript and Workspace, archive, and resume.
- Session creation and a model-only Turn allocate no sandbox; the first sandbox-bound tool call allocates
  exactly one current-generation sandbox through the Turn's one-member `SESSION_LAZY` batch.
- A shared Session records action-level actor attribution; one Session serializes Turns while two Sessions of
  one Agent execute concurrently without sharing mutable state.
- Workspace-expired and failed/recovering states are explicit rather than appearing as an empty healthy
  Session.

### 6.3 Durability and authority

Docker runs of these gates qualify only the functional preview. Every gate that captures, hydrates, destroys,
replaces, or reconciles sandbox compute must pass again through the real Firecracker adapter before the
Internal Alpha checkpoint can pass.

- Kill the sandbox and Runtime after a committed file/tool Turn; restart both; the same committed Transcript
  and Workspace restore without adopting pending or orphaned state.
- Crash before bundle durability; no manifest pointer references missing bytes.
- Race capture/finish against route replacement at the same Session authority row; exactly the O12 truth
  table winner publishes.
- A late old-generation cleanup cannot remove the current endpoint or manifest.
- Prove `SESSION_LAZY` birth commits the Turn-owned child, one ordinal-zero INTENDED member, exact source/
  config/Workspace/context snapshots, exact immutable deployment-owned sandbox profile, and prepared Session
  pointer before restore or compute. Complete
  one-member activation alone atomically publishes HOT/current route, attaches it to the same Turn, and
  terminalizes the child; a generic attach or FLEET single-member shortcut does not exist.
- Race fleet claim and lazy-child birth at their shared `platform_authority_state(singleton = 1)` lock.
  Claim-first returns `SCOPE_OPERATION_IN_PROGRESS` to the tool without mutation; child-first returns
  `SESSION_BUSY` to claim acquisition. A desired Session with a live current/prepared route from a non-target
  `SESSION_LAZY` scope rejects the Fleet claim before claim birth. Neither side waits. Crash/fail after every
  lazy birth/restore/create/allocation/start/Health boundary: the Turn abort transaction also records
  `RECOVERY_REQUIRED` and clears its owner while retaining RESTORING/prepared authority; a later independent
  trusted transaction alone may acquire the EXCLUSIVE `SESSION_LAZY_RECOVERY` Admin and change the child to
  `RECOVERING` before cleanup returns to the retained source or exact FAILED reconciliation. Crash that Admin,
  prove expiry/deployment-fenced owner-epoch takeover, and prove the old handle can no longer mutate.
- For a tool batch in which no tool requests sequential execution, real parallel completion plus durable
  source ordering and exact action attribution are proven; stale concurrent staging must fail on the
  authority head CAS. Otherwise parallel execution is structurally disabled and rejected in this milestone.
- Durable abort commits before cancellation reaches the Harness, returns to HTTP without an unbounded
  provider wait, and a cleanup deadline poisons and removes an uncooperative old Slot.
- Race capture retry against bundle GC on one candidate. GC cannot delete a `BUILDING`, `READY`, current, or
  not-yet-grace-expired object; the existence-check negative control must fail under the same schedule that
  the candidate-state protocol passes. Database constraints reject a duplicate manifest generation or
  object-key alias. After an orphaned attempt, an identical retry receives the next manifest generation;
  publishing it and collecting the first object cannot affect the current bytes.
- Prove Transcript and Workspace genesis, exact `+1` proof birth, owner/current-state predicates, immutable
  history, selected-`READY` reverse ownership, and exact selector reads. Pending Transcript entries,
  non-`READY` candidates, future/unselected proofs, version skips, pointer/null mismatches, `MAX(version)`
  selection, and every REPLACE/UPSERT rewrite fail without changing the Session.
- Exercise every legal lifecycle/pointer edge and reject every undeclared combination. Entering/leaving
  `FAILED` requires a newly selected sealed reconciliation aggregate, exact Admin source snapshot and previous
  selector, contiguous ordered typed refs, and bidirectional equality with the derived evidence universe.
  Missing/extra refs, unselected aggregates, future-version preoccupation, post-seal attachment, and unresolved
  external ownership cannot be hidden by a FAILED label. Race archive-first and claim-first through the shared singleton lock: archive-first
  makes a later per-Session child reject the inactive Session, while claim-first makes archive reject until
  the claim is terminal.
- Explicit `setSessionCwd`, `setSessionEnv`, and `unsetSessionEnv` changes survive only a successful fenced
  finish/capture and reopen; child `cd`/`export`, abort, stale finish, and capture failure do not. Trusted-codec
  vectors cover invalid UTF-8/lone surrogates and exact domain-separated context digests, while raw-SQL tests
  assert only the structural SQL backstop and terminal digest/status immutability it can actually prove. A
  cwd-changing Turn must publish a post-freeze READY Workspace candidate containing the exact directory even
  below the ordinary capture threshold; after host loss and restore, that committed cwd still resolves to a
  directory.
- Advance a controlled authority clock across the 30-day Workspace boundary. Resume of the expired Session
  receives a clean filesystem and the complete retained Transcript. The expiry transaction atomically
  clears the manifest pointer and orphans the prior candidate; after grace, its object is reclaimed while an
  unexpired Session or another generation with the same digest retains its independently owned bytes.

### 6.4 Isolation and resource control

- The Internal Alpha runs the real Firecracker+jailer adapter on the declared Linux/KVM host, not the Docker
  adapter.
- Tenant code cannot reach host or peer bytes, another Session's mutable state, the management RPC endpoint,
  a host directory, a control-plane credential, or a general-purpose external network route.
- Positive, negative, cross-Session, stale-route, restart, and deliberately aliased controls prove the gates
  can both pass and fail.
- CPU, memory, PID, Workspace bytes/files, output, command duration, Turn duration, per-Agent HOT count, and
  fleet HOT count have enforced finite limits and observable refusal reasons.
- Concurrent active Turns, model-provider calls, and Runtime slots have enforced per-Agent and fleet finite
  limits independent of the HOT-Sandbox limits; the first request over each limit receives a typed refusal.

### 6.5 Operations

- One documented deployment path starts the control plane, Runtime, sandbox-host, guest image, durable byte
  store, and Web application with no hand-edited route or actor fixture.
- The UI and status API report the active checkpoint and actual sandbox engine. A Firecracker-configured
  deployment refuses startup instead of falling back to Docker when measured engine proof fails; a config
  echo or guest-daemon label is explicitly insufficient.
- Health and readiness fail closed when authority, durable bytes, or sandbox-host attestation is unavailable.
- Structured audit and metrics answer who acted, on which Agent/Session/Turn, under which config, and why an
  operation committed, aborted, expired, was refused, or was poisoned.
- A single-node backup takes a maintenance lease that pauses publication and GC, snapshots SQLite first,
  then copies the immutable bundle store into the same versioned backup set, verifies that every current
  Workspace manifest and every `READY` candidate in the database snapshot has matching bytes and digest,
  and only then releases the lease. Candidates in other states remain authority/audit records rather than
  required backup bytes. Database and
  Workspace backups are restored into a clean deployment and pass the same resume journey. The GC grace
  period, measured from `orphaned_at`, must exceed the maximum measured backup duration.
- Graceful drain crosses every durability barrier; hard process death is recovered by durable leases and
  reconciliation without impersonating graceful shutdown.

### 6.6 Final adversarial journey

```text
authenticate authorized actor
  -> create/publish Agent configuration
  -> create Session without compute
  -> complete a model-only Turn without compute
  -> upload file
  -> first tool commits a Turn-owned one-member startup, then lazily creates and atomically attaches the sandbox
  -> model reads and writes through ExecutionEnv
  -> Turn atomically publishes Transcript + Workspace pointer
  -> kill Runtime and sandbox-host child
  -> restart and reconcile
  -> re-authenticate current actor and resume
  -> committed Transcript and Workspace are identical

in parallel:
  unauthorized actor -> no Session/Transcript/model/sandbox/effect
  peer Session        -> no mutable-state visibility
  stale generation    -> no publication and no Harness reuse
  provider ignores abort -> bounded HTTP response + timed poison/cleanup
  quota exhaustion    -> typed refusal without cross-tenant resource collapse
```

## 7. Mandatory Claude Code review protocol

Every delivery slice must be reviewed after implementation and local verification with:

```text
model:  claude-fable-5
effort: high
mode:   read-only review; no reviewer edits
```

The reviewer receives the slice contract, changed files, relevant tests, and the applicable core principles,
decisions, falsified mechanisms, and specs. The review must attack:

1. authority or identity moving to the wrong component;
2. stale-route/TOCTOU publication;
3. pending state becoming visible or durable prematurely;
4. credentials, host paths, or tenant code crossing trust boundaries;
5. crash, cancellation, retry, cleanup, ABA, and partial-failure behaviour;
6. a simpler mechanism that preserves the invariant; and
7. evidence overclaim or an omitted positive/negative control.

No slice closes with an unresolved P0, P1, or P2. A P2 must be fixed or converted into an explicitly accepted,
documented stage boundary and then re-reviewed; P3 findings are fixed when cheap or recorded with a concrete
reason. Each review records the exact model/effort, findings, resolutions, commands run, and final verdict
under `docs/reviews/internal-alpha/`.

## 8. Current evidence status

`[V][R]` The repository retains historical pre-#45 mechanism evidence that proved the Runtime-to-
`ExecutionEnv` seam, low marginal short-Session Runtime cost, four concurrent isolated Session slots, hardened
tenant execution in the Docker validation prototype, generation-bound routes, local SQLite Turn/Transcript
fencing, real HTTP/SSE races, in-flight daemon RPC fencing, graceful shutdown abort, and hard-kill lease
expiry for the exact bytes tested. The historical pre-#45 local product slice also had an owner-only SQLite Agent and
Session registry, immutable configuration plus Tool/Skill asset versions, bounded pre-mutation source capture,
exact config/resolved-bundle handoff, read-only Runtime resolution, verified Skill materialization, per-Session
Tool binding, Web identity/interaction policy APIs and deployment-model-profile attribution. The historical Stage 03 slice added a
local generation-owned Workspace bundle/store, durable candidate and operation rows, atomic real Workspace
pointer publication, restore, expiry, whole-object GC, Docker pause/freeze barriers, and a maintenance-fenced
single-node backup/offline-restore path. At the Stage 03 close-out, its recorded gate set passed 38/38 route/Turn,
49/49 local Workspace durability, and 7/7 Docker durability. The exact Stage 03 Fable 5/high final re-review
passed with no unresolved P0/P1/P2. `[V]` The historical 2026-08-06 Stage 04 owner-run snapshot passed 57/57 product
registry, 64/64 route/Turn authority, 10/10 local Web, 4/4 Web daemon, 62/62 local Workspace durability,
11/11 Docker durability, the dedicated four-window Fleet SIGKILL crash matrix, and the full `fleet-gate`.
`[V]` A 2026-08-10 current-tree `make turn-authority` rerun enumerated the same 64 tests but passed only 2;
the other 62 failed during Registry fixture setup with `ENOENT` / `INSECURE_STATE_PATH` before reaching their
authority assertions. The historical 64/64 row is therefore not a current green aggregate and supplies no
current or final-#45 Stage 04 credit.
The later dated Stage 04 Web target included a provider that never settles, bounded durable-abort HTTP/SSE/poison, and a
finish-first barrier that preserves committed Workspace and Transcript without poisoning the Slot. These
historical local gates do not close Stage 04: the corrected v11 ordering, scope-claim-recovery, predecessor
mutation-link, and SQLite connection-invariant slices have exact Fable 5/high PASS results, and that historical
structural aggregate passed 157/157. `[R]` Decisions #43–#44 superseded the mutation-link slice's physical
primary key, phase, and phase trigger; Decision #45 also superseded its remaining service/config/assertion/
event/recovery parent interfaces and the affected binding/route/rotate target. Those counts provide zero
final-target root/link or route/rotate evidence. The initializer-
only publication foundation currently passes typecheck and
178/178 local tests. Its secure-bootstrap portion covers secure path handling, eligible-empty classification,
and WAL/FULL configured-connection handoff; it remains markerless and installs no schema or seed. Classification
and journal assignment are non-atomic and rely on unique-initializer/existing-only writer closure. `[U]`
Production parent-creation ownership and retry/disposition for interim `O_CREAT`→`fchmod` fail-closed results
and `CONTENDED_WAL_PREFLIGHT` remain unset; `INSECURE_STATE_PATH` is not generically retryable. The earlier
driver/protocol snapshot received an exact read-only Fable 5/high `SHIP_FOUNDATION` re-review with no
unresolved P0/P1/P2/P3. `[V]` The markerless fresh-v12 root, Session-execution seam, and canonical Session-
context codec currently pass 43/43, 72/72, and 26/26 local gates respectively. `[R]` The pre-Decision-#45
Registry-v7 core passed 46/46 for its then-current bytes, including the markerless `SESSION_TREE_NAVIGATION`
vocabulary and binding scope. Decision #45 changes the required Registry/config/service/assertion graph, so
46/46 is historical and supplies zero final-target Registry credit; the final authorizer/writer/revalidator/
reopen remains absent. The codec gate
reads both SQLite drivers' retained TEXT as BLOB, rejects malformed/noncanonical bytes before semantic use,
and keeps its limits locked to the SQL backstop. The corrective Opus 5/high slice review returned
`SHIP — P0:0 P1:0 P2:0 P3:0` as supplementary evidence; the mandatory Fable 5/high slice review remains
pending. `[V]` The separate markerless Session proof ledger now passes 37/37 over its
exact eight objects—two `STRICT, WITHOUT ROWID` proof tables and six local history guards. Its final read-only
Opus 5/high verdict is `SHIP_PROOF_LEDGER_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary evidence and
does not satisfy the mandatory Fable 5/high review. The surrounding regression evidence
remains 72/72 PSE, 26/26 codec, 178/178 publication foundation, and 43/43 fresh-v12 root; the separate 46/46
Registry-v7 result remains historical as stated above. This remains local implementation evidence: no real
parent implementation, proof-birth, current-owner,
entry-visibility or candidate-`READY` guard, global manifest, marker, trusted writer/reader, or initializer
exists, and the codec has not yet been composed into all operational writers/readers/reopen paths. The local
proof-ledger verdict grants no Session-usability or Stage 04 completion credit. `[V]` The current
unqualified Registry command is not a passing aggregate: existing-only opener enforcement intentionally
removed implicit database creation while the real Registry-v7/v12 initializer is still absent, so old
fixtures fail rather than silently manufacturing authority. `[R]` Decision #45 accepts the final semantic
contract with no compatibility layer. The current-documentation Fable 5/high review and post-fix pinpoint
used session `7fc814f5-48f8-4b2c-98a0-54a5aa071987`; full-review result
`e66b8b89-028a-4837-a747-25f92a627fac` returned `SHIP — P0:0 P1:0 P2:0 P3:5`. After all five
non-blocking evidence/wording P3s were corrected without changing semantics, pinpoint result
`6cf252b2-0883-44e8-9ab2-ec00d91b529c` returned `P0:0 P1:0 P2:0 P3:0 — SHIP`. This is
semantic-documentation evidence only, not implementation or Stage credit; the disposable dual-driver 17-case recovery/FK probe is non-repository, non-final-
DDL, and explicitly not `[V]`. The old deployment-binding-v3 18/18/golden bytes and affected route/rotate
gates provide zero final-target credit. Final service/config/assertion/event/binding/mutation/route/recovery
DDL, trusted writers/readers, exact-complete reopen, global manifest, durable explicit rotation application/
controller/API/CLI, the concrete `initializeControlPlaneV12` publisher and production Registry cutover,
purpose-specific lifecycle APIs, and the final integrated Fable 5/high review remain pending, so the Stage 04
review remains `NOT PASS`.

`[V]` Decision #52 is **ACCEPTED / LOCAL CAPABILITY + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE
PENDING**. Choice A's immediate composition-private Web provenance replacement passes 26/26, and Choice D's
pure configuration-v2 codec passes 19/19. Independent current-byte internal verdicts are
`SHIP_DECISION_52_CAPABILITY_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_52_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`; they are supplementary, and mandatory Fable review
remains pending. `platform-registry` 93/93, publication foundation 185/185, configuration-C 55/55,
typecheck, and diff checks pass as regressions. This evidence changes no milestone boundary: Choice B/C
identity-policy/OIDC schema and writers, installation-aware payloads, product routes/UI, the global manifest,
markers, initializer, and completed control-plane reopen remain unimplemented and earn zero credit. At #52
acceptance the #53/#54 physical packets were `[U]` preparation. Decision #53's local schema and pure-codec
slices now pass 294/294 and 73/73 with independent P0/P1/P2/P3-zero verdicts; Decision #54 now separately
implements its exact bounded local schema/crypto slices. Mandatory current-byte Fable is pending, and Stage
04 and O12 remain `NOT PASS`.

Decision #53's exact three-table/eleven-trigger schema and shared pure Tool/Skill-v2 codec are
**ACCEPTED / LOCAL FOURTEEN-OBJECT SCHEMA + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**.
The checked-in local gates pass 294/294 and 73/73; exact independent verdicts are
`SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`. This adds no milestone credit: the SQL reader/writer,
audit/global-publication/initializer/configuration/Runtime/UI surfaces remain `[U]` and zero credit. The old
preparation packet is `[R]` and superseded. Stage 04 and O12 remain `NOT PASS`.

Decision #54's exact four-table/fourteen-trigger identity carrier and pure ingress crypto are **ACCEPTED /
LOCAL FOUR-TABLE/EIGHTEEN-OBJECT IDENTITY SCHEMA + PURE CRYPTO SLICES IMPLEMENTED / CURRENT-BYTE FABLE
PENDING**. The checked-in schema, crypto, owner/replacement, and publication-foundation gates pass 32/32,
27/27, 21/21, and 199/199 with zero skip/todo; the integrated independent verdict is
`SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0`. This adds no milestone credit: every SQL
reader/writer, minting transaction, OIDC/provider/login/callback/route/cookie, secret adapter, initializer/
reopen/global manifest, policy/grant/allowlist graph, Agent/config/asset Admin UI, CLI/Connections/tokens,
and Runtime surface remains `[U]` and zero credit. Stage 04 and O12 remain `NOT PASS`.

`[U]` A real Web identity provider and composition into every product route, user-facing Agent/Session
administration, the later-slice lazy-activation/idle-eviction and resource controller, quotas, Firecracker
sandbox-host, O10, Linux/KVM Alpha evidence, an operatorized deployment and disaster-recovery runbook,
production Postgres/object storage, production scale, and the final adversarial journey remain unimplemented.
The local filesystem byte store, SQLite backup, Docker quiescence adapter, synthetic local-validation bootstrap, and
derived Skill cache are not substitutes for those systems.
