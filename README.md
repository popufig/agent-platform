# agent-platform

A self-hosted multi-tenant agent platform for about 100 registered agents and 1,000 resumable sessions per
agent (~100,000 sessions total), designed for up to 50 concurrently sandbox-bearing Sessions per Agent and
therefore a fleet-wide peak of 5,000 HOT sandboxes. A Session gets one ephemeral sandbox only while it
needs tenant-code or tool execution; model-only Runtime concurrency is a separate, still-unmeasured limit.

Rename the folder when the product has a name.

## Read in this order

| | |
|---|---|
| **[docs/core-principles.md](docs/core-principles.md)** | The normative product and architecture contract. Read this before handling any repository task. |
| **[docs/decisions.md](docs/decisions.md)** | What is settled and **why**. Read after the core principles. |
| **[docs/falsified.md](docs/falsified.md)** | What was tried and **proven not to work**. Read before proposing any isolation mechanism. |
| **[docs/milestones/internal-alpha.md](docs/milestones/internal-alpha.md)** | The first usable delivery contract: single-node Web functional preview, then Firecracker-backed internal Alpha. |
| **[docs/remaining-plan-handoff.md](docs/remaining-plan-handoff.md)** | The current dependency-ordered handoff from the Registry-local developer preview to Docker functional preview, Firecracker Internal Alpha, and production. |
| **[docs/architecture.md](docs/architecture.md)** | The full design (v7), with evidence markers. |
| **[docs/skeleton-plan.md](docs/skeleton-plan.md)** | The first engineering action and its acceptance gates. |
| [docs/specs/](docs/specs/) | Buildable specs: [sandbox engine](docs/specs/sandbox-engine.md) · [lifecycle](docs/specs/lifecycle.md) · [durable store](docs/specs/durable-store.md) · [RPC wire](docs/specs/rpc-executionenv.md) · [resume/taint/attribution](docs/specs/resume-taint-attribution.md) |
| [docs/research/](docs/research/) | The evidence base: three earlier analyses of pi, hermes-agent and fastclaw. Superseded as *design*, still valid as *evidence*. |

## Target product shape in one diagram

```
┌─ Control plane (outside; never executes agent-authored code) ─────────────┐
│  identity · agent registry · config · secrets · egress policy · audit     │
│  transcripts (Postgres)   ← the sandbox can neither address nor reach it  │
└───────┬────────────────────┬──────────────────────┬──────────────────────┘
        │ renders config     │ brokers model calls  │ brokers egress
        ▼                    ▼                      ▼
┌─ Agent runtime — OUTSIDE the sandbox, shared pool, multiplexed ───────────┐
│  pi @earendil-works/pi-agent-core                                         │
│  45 modules · zero node builtins · zero module state                      │
│  node --permission (no --allow-child-process)                             │
│  244–294 KB marginal/session in the current N≤200 short-session gate      │
│  [U] production max_sessions_per_runtime_process is not measured yet      │
└───────┬───────────────────────────────────────────────────────────────────┘
        │ authenticated, session-fenced RPC — production topology still open
        ▼
┌─ Sandbox INSTANCE — Firecracker per sandbox-bearing HOT session; no truth ┐
│  NOT a k8s pod — a long-lived sandbox-host DaemonSet drives the FC API    │
│  guest daemon (Go, static) as PID 1; tenant code unprivileged in-guest    │
│  per-session mount ns + pivot_root; no_new_privs + empty tenant caps       │
│  production AF_VSOCK shape open; Docker validation uses fresh net ns    │
│  openat2(RESOLVE_IN_ROOT | RESOLVE_NO_MAGICLINKS) = defence in depth      │
│  virtio-blk only, never virtio-fs                                         │
└───────┬───────────────────────────────────────────────────────────────────┘
        ▼
┌─ Sandbox FILES — per session, durable, content-addressed, 30-day retention ┐
└───────────────────────────────────────────────────────────────────────────┘
```

## The four rules that generate most of the design

1. **Configuration authority, credential sources and platform-policy allowlists are control-plane state.**
   This means tool, capability and egress policy—not the interaction application's channel/actor access
   lists. The sandbox may receive read-only skill/config bytes or a narrowly scoped capability selected by
   the control plane, but it never becomes an authority source. The exact credential-projection mechanism
   remains open. *Nothing outside the sandbox ever reads authority from inside it.* Every mechanism in
   [falsified.md](docs/falsified.md) failed this rule.
2. **`Shell.exec` bypasses any path check made in the RPC layer.** So path-string validation is
   anti-fat-finger, not a boundary. The only real "not addressable" is "not in the mount namespace."
3. **Isolation is the platform's job and its boundary is the agent. Who may see, invoke and continue a
   session is the interaction application's job.** The application must pass both a per-Agent external
   conversation allowlist and a per-conversation actor/group/role allowlist on every interaction;
   installation or channel membership alone is not authorization. Do not import this application model
   into the platform boundary. If either check fails, reject before platform routing, Session harness,
   Transcript or model invocation.
4. **Multiplexing is not an optimization — it is the justification.** Without it, running the runtime
   outside the sandbox is strictly worse than running it inside.

## Status

**The legacy Docker validation skeleton runs; the accepted final-v12 product path does not.**
[skeleton/](skeleton/) implements pi's `ExecutionEnv` over gRPC against a Go guest daemon holding a real
Linux kernel, with per-Session mount/IP-network namespaces, hardened tenant execution, and generation-bound
routes. Decisions #45 and #52–#54 define the final Session/Fleet/Web authority, first product semantics,
exact Agent-asset schema/codec contract, and exact local identity-ingress schema/crypto contract, but that
chain is not implemented or usable as the final product path.

For hands-on inspection of the implemented Registry-local/Admin portion only, `cd skeleton && make web`
starts a fresh markerless non-product v12 developer harness. `WEB_BIND_IP="$(tailscale ip -4)" make web`
asks the local Tailscale CLI for an address and exact-binds that caller-supplied IPv4 for private Tailnet
testing; the server's CGNAT range check alone does not prove interface ownership. This exercises real v12
Agent/grant/asset/configuration/conversation/Session metadata operations, but it is synthetic, disposable,
and deliberately has no prompt/model/Turn/Transcript/Workspace path or production identity claim.

| | |
|---|---|
| conformance over the real wire | **71/71** isolated, 58/58 flat |
| Gate B (`openat2` containment, E1) | **7/7**, and it needs no privilege; the full `make gateb` target also covers UDS ownership and tenant-exec hardening |
| Session mount/IP isolation | `make isolation` passes mount-only/no-network negative controls, same-Session loopback and inherited-listener positive controls, recursive mount hardening, and host/peer-byte denial |
| tenant execution | non-root uid/gid, `NoNewPrivs=1`, all capability views zero, `nosuid,nodev`; isolated root-tenant config refuses boot |
| four-slot fleet (two Sessions share one Agent) | **48/48** file/exec/proc cells clean; alias negative control reports **18** findings; all **12** peer-IP paths return `ENETUNREACH` |
| route/lifecycle fencing | peer/stale tokens refused; same-port old channels become `UNAUTHENTICATED`; duplicate logical Session, removed slot, foreign-name and UDS inode controls pass |
| local Agent registry/config/assets | `[V]` the current unqualified `platform-registry` local regression passes **93/93** after its fixtures adopted existing-only openers; the recorded pre-cutover **57/57** snapshot remains historical evidence for immutable config and Tool/Skill versions, bounded source capture, exact resolved-bundle binding, Web identity/dual authorization, schema collision, and recovery controls. Neither count proves the Decision #45 final Registry/config/service/assertion graph, global publication, product composition, Stage 04, or O12 |
| local route/Turn authority | **historical 64/64**: the 2026-08-06 snapshot covered multi-process admission, old-first replacement refusal, stale publication, durable abort, exact product binding, parallel source ordering, stale-head refusal, startup/Health authority, route-retirement/restore receipts, cross-process ordering, simultaneous Transcript/Workspace recovery, hard-loss recovery, and source/cache tamper controls. A 2026-08-10 rerun was only 2/64 because 62 fixtures failed closed before authority assertions. Decision #45 changes final config/binding/route/recovery identities, so 64/64 provides zero final-target route/rotate credit |
| markerless Registry-local Web developer harness | **15/15**: fresh-only synthetic identity, exact loopback/operator-supplied-CGNAT bind, Host/Origin/bearer/body gates, Agent create/list, non-atomic 14-commit sample chain, Session list/open, fatal UTF-8, partial-failure warning, bounded close, and real HTTP/SQLite E2E. This is a non-product developer fixture with retained disposable state; it has no message/model/Turn/Transcript/Workspace route and earns zero final product, Stage 04, or O12 credit |
| fresh-v12 Session execution/context slice | **72/72 PSE + 26/26 codec**: exact markerless five-object Session row seam, dual-driver FK/timing/byte controls, exact Transcript/Workspace nullable-pointer selection, proof-version nonrollback, canonical cwd/env bytes and digest, fatal UTF-8 BLOB reopen, fixed non-shared byte backing, prototype/constructor integrity, and adversarial JS inputs. The corrective Opus 5/high review returned `SHIP — P0:0 P1:0 P2:0 P3:0`; it is supplementary evidence and does not satisfy the mandatory Fable 5/high slice review. No marker, complete Session writer, binding-last guard, production reader/reopen integration, or Stage 04 credit exists yet |
| fresh-v12 Session proof ledger | **37/37 owner gate**: exact markerless eight-object fragment with two `STRICT, WITHOUT ROWID` Transcript/Workspace proof tables and six local history guards. Its Opus 5/high verdict is `SHIP_PROOF_LEDGER_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary evidence and the mandatory Fable 5/high slice review remains pending. The still-current local regression evidence is **72/72 PSE, 26/26 codec, 178/178 secure publication foundation, and 43/43 fresh-v12 root**. The separately recorded **46/46 Registry-v7 core** result is historical pre-Decision-#45 evidence: it covered only the then-current `SESSION_TREE_NAVIGATION` vocabulary/binding guard and provides zero final-target Registry credit after #45 changed the required Registry/config/service/assertion graph. The publication foundation covers only secure path handling, eligible-empty classification, and WAL/FULL configured-connection handoff; it installs no schema, seed, or marker and is not `initializeControlPlaneV12`. It assumes unique-initializer/existing-only writer closure and does not guarantee every `O_CREAT`->`fchmod` contender succeeds; production parent-creation ownership and retry/disposition remain open, and `INSECURE_STATE_PATH` is not generically retryable. This slice has no real parent implementations, proof-birth/current-owner/entry-visibility/candidate-`READY` guards, global manifest, marker, trusted writer/reader, initializer, Session-usability, or Stage 04 credit |
| Decision #45 authority-completion contract | **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE SHIP**: exactly one initializer-seeded service principal per database, one-use assertion consumption for mutation and steering, exact provider-event/navigation identity, complete configuration key `C`, canonical binding bytes with derived members, source-versus-target `C`, effect-less M2 refusal, exact route attachment, and recovery-first FAILED admission are now the final semantic target, with no compatibility layer. The current-documentation Claude Fable 5/high review and post-fix pinpoint used session `7fc814f5-48f8-4b2c-98a0-54a5aa071987`: full-review result `e66b8b89-028a-4837-a747-25f92a627fac` returned `SHIP — P0:0 P1:0 P2:0 P3:5`; after all five non-blocking evidence/wording P3s were corrected without changing the accepted semantics, pinpoint result `6cf252b2-0883-44e8-9ab2-ec00d91b529c` returned `P0:0 P1:0 P2:0 P3:0 — SHIP`. This is documentation-semantic evidence only, not final DDL, writer, reopen, initializer, Web usability or Stage 04 credit. The pre-#45 Registry-v7 46/46, deployment-binding-v3 18/18 and its canonical/golden bytes, predecessor mutation-link 41/41/157/157, and affected route/rotate results are historical records with zero final-target implementation or Stage 04 credit. A disposable dual-driver 17-case recovery/FK probe was not checked in and did not use final DDL, so it is explicitly not a `[V]` gate |
| Decision #46 unified mutation-root contract | **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE PINPOINT BLOCKED**: the accepted semantic target is (1) TURN-only deployment-sealed model-profile digest attribution, (2) immutable source `C` plus a complete optional route projection and separate admission deployment epoch, (3) exact TURN first-ingress provider tuple/raw digest/`INGRESS + ACCEPTED` event arm, (4) a shared bidirectionally coupled `next_sequence` allocator for TURN and ADMIN, (5) common database-time lease and deployment fencing with only the two declared recovery takeovers, and (6) parent-first, exactly-one ADMIN purpose authority with the accepted lazy/FAILED recovery orders. Decision #36's existing four-field `scope_claim_*` link remains required for claim-owned roots and is not replaced by the purpose XOR. Fresh v12 has no compatibility path. The current-byte Fable 5/high review used session `332e5ff7-5950-4349-9f05-61bc93e5404f`; full-review result `5fc69789-1945-4c26-80e9-df6b37bf519f` returned `HOLD — P0:0 P1:0 P2:1 P3:1`. Its two documentation-only findings—an old two-field mutation-link SQL excerpt missing an `[R]` label and an identity-freeze sentence missing the TURN route-attachment carveout—were mechanically corrected. A same-session pinpoint read the corrected bytes and reported both fixes plus full cross-reference verification complete, but API/Fable quota ended before a formal P0–P3/SHIP verdict; error result `427b02db-c1fb-4710-865a-054fb4ac459c` therefore cannot be recorded as SHIP. Final DDL, guards, codecs, writers/readers/reopen, initializer and executable gates remain absent; every earlier count provides zero #46 final-target credit, and Stage 04/O12 remain **NOT PASS**. |
| Decision #47 fresh-v12 mutation-root physical-direction package | **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE PENDING**: the selected physical direction is (1) the existing `platform_authority_state(singleton = 1)` row owns the exact sealed `model_profile_digest`, with a direct TURN FK and ADMIN null, (2) the seven closed ordinary ADMIN purposes share one narrow retained parent while navigation, recovery and claim-owned paths retain typed parents, (3) Action closure uses both an Action-scoped first-plan totality seal and one per-(Session, Action, owner mutation) attempt totality seal, with positive plans only, no bare sequence advance, no same-attempt reallocation, and no entry appended after its applicable first-plan/attempt seal, (4) TURN and ADMIN roots use the same `route_id` / `generation` / `sandbox_instance_id` / `route_deployment_epoch` physical names with no `expected_*` aliases, and (5) the non-test Internal Alpha composition fixes mutation leases at 60,000 ms and Runtime renewal attempts at 15,000 ms; callers cannot select either value, the physical timing carrier remains `[U]`, and production-scale timing remains `[U]`. An eligible cross-owner navigation retry still creates its own entries, attempt seal, and range under its accepted predicates. Fresh v12 has no compatibility path. Every new primary or UNIQUE conflict domain must enter the global immutable, retained and no-replace closure and exact global manifest. This accepts only the physical direction: exact final manifest, column/DDL/trigger/index bytes, codecs, writers/readers/reopen, initializer and implementation remain open. Earlier tests provide zero #47 credit; Stage 04/O12 remain **NOT PASS**. |
| Decision #48 exact ordinary-Admin-purpose local slice | **ACCEPTED / LOCAL FIVE-OBJECT SLICE IMPLEMENTED (58/58) / CURRENT-BYTE FABLE PENDING**: `platform_ordinary_admin_mutation_purposes` is the exact `STRICT, WITHOUT ROWID` nineteen-column carrier for the seven ordinary purposes, with the sole key `(org_id, agent_id, session_id, admin_operation_id)`, no secondary UNIQUE/index/default/generated/rowid shape, an explicit all-null/all-present route tuple, and an explicit all-null/all-present target C permitted only for `CONFIG_RELOAD` or `ROUTE_REPLACE` (not required by this slice). Session, source C, present route+C, present target C, and present previous reconciliation are immediate parents; only the same-Session future-root edge is `DEFERRABLE INITIALLY DEFERRED`. Its exact markerless local manifest is the table plus `birth_exact`, `no_replace`, `immutable`, and `retained`: birth requires the post-CAS PSE owner/snapshot/admission/route facts, current singleton deployment epoch, and global `mutations.turn_id` absence before `PSE CAS -> purpose row -> M -> COMMIT`. `[V]` The named `ordinary-admin-mutation-purposes-v12-schema` gate passes **58/58** across Node `DatabaseSync` and `better-sqlite3`; the earlier whole-slice internal review reported P0/P1/P2/P3 all zero for its predecessor bytes. The later database-list hardening against TEMP and main-FTS shadowing was independently reviewed on the changed bytes with P0/P1 zero; this focused review does not relabel the predecessor whole-slice verdict, and mandatory current-byte Fable remains pending. Publication-foundation **178/178**, typecheck, and diff checks also remain green as regression evidence. This is only markerless local-fragment evidence: it does not close root purpose XOR/reverse totality, typed parents, finalizers, global manifest, marker, trusted writer/reader/reopen, initializer, Session/Fleet/Web composition, Stage 04, or O12. Tests and reviews recorded before #48 remain zero-credit historical evidence; Stage 04/O12 remain **NOT PASS**. |
| Decision #49 exact service-principal namespace local slice | **ACCEPTED / LOCAL FOUR-OBJECT SLICE IMPLEMENTED (46/46) / CURRENT-BYTE FABLE PENDING**: `platform_service_principals` is the exact one-column `STRICT, WITHOUT ROWID` deployment-global carrier, with sole `service_principal_id TEXT COLLATE BINARY PRIMARY KEY` identity/conflict domain and no second UNIQUE/index/default/generated/rowid shape. Its exact markerless four-object order is the table, `no_replace`, `immutable`, and `retained`. `no_replace` rejects every insert if any row exists or if the global publication catalog already contains exact `registry:7`, closing different-key second rows, every conflict-write spelling, and marker-first late-seed repair; update/delete guards preserve history. `[V]` The named `service-principal-namespace-v12-schema` gate passes **46/46** across Node `DatabaseSync` and `better-sqlite3`, including exact manifest/DDL, rollback, byte/NUL and malformed-UTF-8 boundary controls, empty/non-Registry/exact-Registry marker states, same/different-key, multi-row and NULL attacks, recursive-trigger ON/OFF conflict/history forms, and schema/TEMP/attached/database-list-shadow tamper. Kernel-owner **110/110**, publication-foundation **178/178**, fresh-root **43/43**, ordinary-purpose **58/58**, typecheck, and diff checks pass as regressions. The earlier whole-slice internal adversarial verdict `SHIP_DECISION_49_LOCAL — P0:0 P1:0 P2:0 P3:0` applies to its predecessor bytes. The later database-list hardening was independently reviewed on the changed bytes with P0/P1 zero; this focused review does not relabel the predecessor verdict, and mandatory current-byte Fable remains pending. This local slice proves only at-most-one pre-marker structure. SQLite SQL-only TEXT/byte/NUL checks do not prove well-formed UTF-8, and the slice contains no seed/writer, consumer FK, trusted codec/reopen, initializer, marker write, or global manifest. Decision #45's completed exact-one namespace and product composition remain unimplemented; Stage 04/O12 remain **NOT PASS**. |
| Decision #50 initializer-owned local service-seed seam | **ACCEPTED / LOCAL ZERO-SCHEMA-OBJECT SEAM IMPLEMENTED (24/24) / CURRENT-BYTE FABLE PENDING**: the future initializer captures only a primitive string before `BEGIN` into an immutable reusable runtime-proven opaque identity backed by module-private exact UTF-8 bytes. It rejects coercion, boxed strings, lone surrogates, zero/over-1,024-byte encodings, and NUL, while preserving whitespace, line breaks, U+FEFF, case, and normalization form. Under the caller-owned transaction its fresh write helper runs one fixed plain parameterized insert and, on success, immediately runs the same unconditional raw-BLOB exact assertion in that transaction; insert SQL failure remains raw and runs no query. Each assertion requires exact cardinality, fatal UTF-8 with `ignoreBOM: true`, codec round-trip/domain checks, and final expected-byte comparison; the token remains reusable. The only seam-owned semantic codes are `INVALID_INPUT`, `CORRUPT_STORED_SEED`, and `SEED_MISMATCH`; SQL/driver errors remain raw. It owns zero schema objects and no transaction, initializer, marker, COMPLETE/unknown-`COMMIT` classifier, global manifest, Registry consumer, service authentication, or product composition. `[V]` The named `service-principal-seed-v1` gate passes **24/24**; kernel owner **110/110**, publication foundation **178/178**, namespace **46/46**, ordinary purpose **58/58**, fresh-v12 root **43/43**, typecheck, and diff checks pass. Independent adversarial review returned `SHIP_DECISION_50_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary and mandatory current-byte Fable remains pending. This gate does not prove capture-before-`BEGIN` initializer integration or any global/product composition; Stage 04/O12 remain **NOT PASS**. |
| Decision #51 exact configuration-C replacement local slice | **ACCEPTED / LOCAL TEN-OBJECT SLICE IMPLEMENTED (55/55) / CURRENT-BYTE FABLE PENDING**: the replacement fragment is exactly two `STRICT, WITHOUT ROWID` tables plus eight guards in child-table → parent-table → child `no_replace`/`immutable`/`retained` → parent `no_replace`/`immutable`/`retained`/`creator_scope`/`references_complete` order. The parent has the frozen thirteen-column C/count/creator shape; the child has the frozen seven-column reference shape. PK/UNIQUE domains, the immediate child-side five-tuple asset and Agent FK interfaces, deferred future-config/assertion FKs, ACTIVE + `next_config_version` + exact existing `CONFIG_PUBLISH` creator scope, per-kind count/contiguous-ordinal completeness, late-child refusal, and every primary/UNIQUE replacement/history domain are implemented. SQLite FK comparison uses the parent key's collations, so byte-exact asset identity remains conditional on the final BINARY five-column parent UNIQUE/global manifest; local unowned BINARY fixtures provide zero asset-parent implementation, retention, collation, or manifest credit. “Before consumers” means row birth, not schema-object creation; this slice selects no publication-kernel phase. It MUST NOT coexist with the historical 76-object Registry core and has no compatibility path. The legacy resolved-config v1 codec/goldens MUST NOT be reused. Decision #52's 19/19 pure-codec gate now implements the v2 codec/goldens; trusted writer/read and completed control-plane reopen remain pending. `[V]` The named `registry-configuration-c-v12-schema` gate passes **55/55** across Node `DatabaseSync` and `better-sqlite3`; typecheck and diff checks pass, with publication foundation **178/178** and fresh-root **43/43** retained as regression evidence. The gate covers exact object/SQL/install/rollback bytes, 13/7-column physical shape and autoindexes, FK tuples/timing, creator scope, zero/nonzero reference completeness, late-child refusal, recursive-trigger ON/OFF conflict/history forms, and schema/TEMP/attached/database-list-shadow tamper. The independent current-byte internal verdict is exact `SHIP_DECISION_51_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary, and mandatory current-byte Fable remains pending. This fragment proves no semantic resolved digest, current pointer/audit, remaining service consumers/Registry, global manifest, marker, initializer, product composition, Stage 04, or O12. |
| Decision #52 Web identity/policy and configuration-v2 contract | **ACCEPTED / LOCAL CAPABILITY + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**: `[V]` Choice A's immediate provenance replacement passes **26/26** and Choice D's pure configuration-v2 codec passes **19/19**. Two independent composition-private issuer/acceptor pairs replace public constructors and module-global provenance, with no alias or fallback; acceptor rejection of a wrong pair precedes selectors, ids, HMAC, and SQL and leaves zero DML. The migration retains the current identity claims and reusable `(application_id, conversation_id)` payload. The pure codec implements the accepted canonical JSON, framing, private-token, byte-exact stored-parse, error, and three-golden contract without SQL. Independent current-byte internal verdicts are `SHIP_DECISION_52_CAPABILITY_LOCAL — P0:0 P1:0 P2:0 P3:0` and `SHIP_DECISION_52_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`; mandatory Fable review remains pending. `platform-registry` **93/93**, publication foundation **185/185**, configuration-C **55/55**, typecheck, and diff checks pass as regression evidence. This credit stops at Choice A and Choice D: Choices B/C identity-policy and OIDC schema/writers, installation-aware payloads, product routes/UI, global manifest, markers, initializer, and completed control-plane reopen remain unimplemented and receive zero product/Stage 04/O12 credit. The separately checked-in markerless Registry-local Web developer harness uses a fixed synthetic identity and current local writers; it is not the Choices B/C product route/UI and earns no product credit. At #52 acceptance the #53 asset packet and #54 identity-ingress packet were `[U]` preparation; Decisions #53 and #54 now separately accept their exact bounded local contracts. |
| Decision #53 exact Agent-asset schema and Tool/Skill-v2 codecs | **ACCEPTED / LOCAL FOURTEEN-OBJECT SCHEMA + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**: the exact local fragment is three `STRICT, WITHOUT ROWID` tables followed by eleven guards, with no application-owned index. It fixes the BINARY Decision-#51 five-column parent interface, parent-last count/byte/completeness sealing, every declared conflict/history domain, exact `ASSET_PUBLISH` creator scope, and fresh Tool/Skill-v2 framed digest domains. The shared pure codec owns one typed `(code, path, reason)` error contract plus disjoint kind-specific private provenance, canonical Tool JSON, closed Skill frontmatter/body/path semantics, bounded-before-allocation inputs, byte-exact stored parsing, and the accepted T1–T5/S1–S7 vectors. `[V]` The named schema and codec gates pass **294/294** and **73/73** respectively; independent current-byte internal verdicts are exact `SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and `SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`. Configuration-v2 **19/19**, `platform-registry` **93/93**, publication foundation **185/185**, typecheck, and diff checks pass as regressions. These verdicts are supplementary; mandatory current-byte Fable remains pending. Markerless Registry-local Tool/Skill writers, content-idempotency, authorization, id/time minting, configuration integration, and existing-only reopen now exist and are exercised by the non-product developer harness. They do not close the still-open global manifest/marker/initializer, final actor-audit reverse and publication graph, Runtime invocation, product Admin API/UI, Stage 04, or O12, all of which receive zero credit. The old preparation packet is `[R]` and superseded; fresh v12 has no legacy migration, alias, dual reader, or fallback. |
| Decision #54 exact identity-ingress schema and pure crypto | **ACCEPTED / LOCAL FOUR-TABLE/EIGHTEEN-OBJECT IDENTITY SCHEMA + PURE CRYPTO SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**: the markerless local fragment is four `STRICT, WITHOUT ROWID` tables followed by fourteen history, scope, and completeness guards. It retains one installation verifier, HMAC-v2 provider-subject lookup, Actor identity and revoke-only state, parent-last GROUP/ROLE snapshots, and product-session token/CSRF digests without storing raw provider subjects or browser secrets. The pure module owns a one-use 32-byte root capture, exact four-domain HKDF/HMAC schedule, six-way private capability split, canonical `was2_`/`csrf2_` credentials, bounded-before-encode inputs, constant-time comparison, scratch clearing, and two independent vectors. `[V]` The schema, crypto, source-owner/replacement, and publication-foundation gates pass **32/32**, **27/27**, **21/21**, and **199/199**; fresh-root **43/43**, service namespace **46/46**, seed **24/24**, configuration-C **55/55**, configuration-v2 **19/19**, assets **294/294 + 73/73**, Web capability **26/26**, `platform-registry` **93/93**, typecheck, and diff checks are green with zero skip/todo. The integrated independent verdict is `SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0`; mandatory current-byte Fable remains pending. Production identity-ingress SQL readers/writers; installation, Actor, or Web-auth-session minting transactions; OIDC/provider/login/callback/routes/cookies; a concrete secret adapter; initializer/reopen/global manifest; product policy/grants/allowlists and Admin UI; CLI/Connections/tokens; Runtime integration; Stage 04; and O12 remain `[U]`, unimplemented, and zero credit. The dev harness's fixed synthetic identity seed and boot bearer are explicitly not production identity minting, login, or product-session authority. The old preparation packet is `[R]`; fresh v12 has no migration, alias, dual read/write, fallback, or repair path. |
| Web authority | **historical 10/10 local + 4/4 daemon**: Stage 02 closed with 6/6 local plus 4/4 daemon tests (10 total). The later dated 2026-08-06 Stage 04 snapshot expanded the local target to 10/10 with bounded abort-wins and finish-first HTTP/SSE schedules while retaining 4/4 named daemon/process schedules. Both are pre-#45 mechanism/schedule evidence and provide zero final-target composition or Stage 04 credit |
| functional-preview Workspace durability | **historical 62/62 local + 11/11 Docker**: the dated 2026-08-06 Stage 04 snapshot covered deterministic generation-owned bundles, immutable local bytes, fenced publication, restore, expiry/GC, backup, Docker quiescence, compute replacement, and covered hard-loss recovery. Stage 03 had closed at 49/49 + 7/7 with an exact Fable 5/high PASS. These remain historical mechanism evidence; affected final-#45 composition and its integrated review are pending |
| local Fleet controller | the dedicated four-window SIGKILL crash matrix and full `fleet-gate` pass; corrected v11 ordering, v12 recovery, predecessor mutation-link, and SQLite connection-invariant slices have historical exact Fable PASS results, with that six-slice structural aggregate at 157/157. Decisions #43–#44 superseded the predecessor mutation-link physical key/phase/trigger, and Decision #45 superseded its remaining service/config/assertion/event/recovery parent interfaces plus affected binding/route/rotate shapes. Those counts provide zero final-target mutation-root/link or route/rotate evidence. Durable explicit rotation application/controller wiring, fresh-v12 publication/Registry cutover, purpose-specific lifecycle APIs, and the final integrated review remain open |
| tool-layer path policy, incl. an end-to-end block through pi's gate | **119/119** |
| the RPC endpoint refuses to serve unauthenticated | `make auth-required` |
| gate 3 — marginal cost per multiplexed session | **244–294 KB** across 5 recorded runs against a 5 MB gate — 17–23× headroom (with `--expose-gc`; the "388 KB" published here earlier was one un-collected run) |
| per-RPC latency p50 | **138 µs** (the earlier estimate implied 33–54 ms) |

A second adversarial pass over the green skeleton produced 45 findings; the ones that changed behaviour are
in [falsified.md](docs/falsified.md) under "attacking the skeleton after it was green" — including a
never-throw violation caused by argument evaluation order, a path policy that refused every relative path
with a false reason, and one of the two harness construction sites having no policy installed at all.

Two more measurements closed an open question and reopened a rejected one:
**a uid-65534 guest-local `AF_VSOCK` probe reaches a standalone `CID_ANY` listener**, so "production uses
vsock" was never a containment argument. This did not run the real daemon listener or final Firecracker
topology; O10 must decide and test that shape. Current local-validation endpoints are authenticated ([#24](docs/decisions.md));
and **`hidepid=2`, rejected in #23 bundled with
`subset=pid`, costs nothing on its own** and turns the tenant's read of the daemon's environ from
"permission denied" into "no such file".

The historical TCP T1/T2 paths are now closed in the walking skeleton by decision
[#29](docs/decisions.md): tenant-created IP sockets enter a fresh Session network namespace with only
loopback, while the management listener is inherited as an fd; Web data/mutation routes require a separate
boot-scoped control token. Decision [#30](docs/decisions.md) now adds a narrow local SQLite route/Turn
authority: random per-generation capabilities, lease-fenced fleet Transcript storage, atomic final
publication and stale-Harness poison. The historical pre-#45 product slice published immutable Tool/Skill
versions and a legacy Agent configuration revision, persisted a binding-v2 document containing the config
version/digest and resolved bundle digest, made Runtime consume those exact immutable records, and made
Docker mount the verified Skill projection derived from the same bundle—without rereading provisioning
sources. Those mechanisms remain evidence for the bytes tested but provide zero final-target configuration,
binding, route, or product-usability credit. The 2026-08-06 historical owner-run suites passed 57/57 for
`make platform-registry` and 64/64 for
`make turn-authority`, including a real
two-process race, an explicit unsafe check/write negative
control that demonstrably commits stale state, a real AgentHarness superseded mid-model, a durably aborted
Harness that cannot commit its cancellation output, crash-idempotent asset publication, stale-config route
refusal and source/cache tamper controls. The 2026-08-10 `turn-authority` rerun was 2/64 because 62 fixtures
failed closed before authority assertions; the real fresh initializer remains absent. Decision #45 further
changes the final config/binding/route/recovery target, so neither historical count supplies final-target
credit. The Stage 02 review recorded ten Web tests over real HTTP/SSE, a
real daemon-backed sandbox RPC, SQLite and Runtime child processes, including slow-body, mid-model/tool,
operator-abort, SSE, SIGTERM and SIGKILL schedules. That is historical slice evidence. The later dated Stage
04 10/10 local Web snapshot added a provider that never settles and proved bounded durable-abort HTTP/SSE/poison, plus a
finish-first barrier that preserves the committed Workspace and Transcript without poisoning the Slot; the
separate 4/4 daemon snapshot covered its named real-process schedules. Both are pre-#45 mechanism/schedule
evidence with zero final-target composition or Stage 04 credit. The checked-in Stage 03 slice added a
deterministic generation-owned
Workspace bundle, immutable local byte store, exact `READY` candidate publication, capture/hydrate,
expiry/whole-object GC, Docker pause/freeze barriers, and maintenance-fenced single-node backup/offline
restore. Its historical close-out passed 38/38 authority, 49/49 local durability and 7/7 Docker durability;
the final exact Fable 5/high read-only review passed with no unresolved P0/P1/P2. The dated Stage 04
owner-run snapshot expanded durability to 62/62 local and 11/11 Docker, and typecheck, the dedicated
four-window Fleet SIGKILL crash matrix and the full `fleet-gate` passed for those bytes. Stage 04 nevertheless remains
`NOT PASS`: Decision #45's final Registry/config/service/assertion/event/binding/mutation/route/recovery DDL,
writers, readers, exact-complete reopen and global manifest are not implemented. Durable explicit rotation
application/controller wiring, full-v12 publication and production Registry cutover, purpose-specific
lifecycle APIs, and the final integrated Fable review are still pending,
so neither release checkpoint has passed. This is deliberately narrower than a production claim.
AF_VSOCK O10, production full-turn lease/drain and generation CAS across persistence and external effects,
Postgres/cross-host authority, production object storage/CAS, brokered effects, quotas, scale and
Firecracker integration remain open.

Four findings changed the design in the process, all recorded with evidence:
[#18](docs/decisions.md) (the resolution root must *be* the namespace root),
[#20](docs/decisions.md) (`unshare(CLONE_NEWNS)` from Go does not isolate the process — **and fails as a
PASS**), [#22](docs/decisions.md) (under `-root /` the RPC layer stops refusing `/etc/passwd`, which is
correct), and [#23](docs/decisions.md) (the guest may hold nothing sensitive in its environment, because
`/proc/<pid>/environ` is the `execve` snapshot and **cannot be scrubbed at run time**).

Not built: the production/HA control plane, egress proxy/broker, production object storage/CAS, the complete
lazy/idle lifecycle and resource controller, or Firecracker itself. The local SQLite
registry/config/route/Transcript plus generation-owned filesystem Workspace/backup slice is single-node
functional-preview evidence, not Postgres, cross-host, production object-store, Firecracker or scale
evidence. Neither release checkpoint has passed. Gate 1
(tool-set port effort) and Gate 2 (`node --permission` + gRPC coexistence) remain untouched.

## Relationship to the sibling repos

`../pi` — the runtime base. We use `packages/agent` only; `packages/coding-agent` is explicitly not
used (decision #2). Some interface extensions are upstream-shaped PRs.

`../hermes-agent`, `../fastclaw` — reference implementations. Both were audited in depth; neither is a
base. Their contribution is mostly negative evidence, recorded in
[falsified.md](docs/falsified.md), plus FastClaw's schema and read-path design.
