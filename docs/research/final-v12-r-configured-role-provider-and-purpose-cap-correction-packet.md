# Final-v12 R configured-role provider and purpose-cap correction packet

**Status:** `[U] BOSS-SELECTED ATOMIC LIFECYCLE SEMANTICS / COMPLETE PROVIDER-AND-LIFETIME API SPELLING
SET HELD FOR EXPLICIT CONFIRMATION / RESEARCH ONLY / DO NOT IMPLEMENT / DO NOT PIN OR CROSS-PIN`.

This packet corrects one construction/lifetime contradiction and one mechanical purpose-envelope error in
the accepted final-v12 Registry/Admin branch. The correction is atomic:

1. R, asset operations, and configuration operations receive lazy one-shot configured-writer openers rather
   than eagerly opened writer connections;
2. each of those three owners exposes its own non-interchangeable lifetime capability with exactly
   `activateConfiguredWriter(): void` and `close(): void`;
3. every provider starts `DORMANT`, completed reopen uses only fresh `better-sqlite3` read-only connections,
   and the exact root opens the three operational `node:sqlite` writers only after reopen succeeds and every
   Better handle is closed;
4. provider and root shutdown are terminal, admission-fenced, drain-before-close, reverse-order, attempt-all,
   and failure-stable; and
5. routes `04`, `05`, and `06` use the already-selected opaque-purpose inner envelope maxima and their exact
   complete outer request maxima.

The selected lifecycle semantics are fixed below. No accepted input fixes the new R configured-provider
input/result/factory identifiers, the lazy configured-opener property identifier, the three owner-specific
lifetime interface identifiers, the common result-carrier property identifier, or their complete declaration
order. Section 3 displays one mechanically recommended exact surface, but the complete spelling/signature set
remains a Boss-confirmation HOLD. Until Boss confirms it, this file is not a stable review candidate and must
not receive a receipt.

This packet adds no backward-compatibility path. The eager property spelling is removed rather than
deprecated or aliased. No overload, optional legacy field, fallback opener, dual writer, migration adapter,
hot replacement, or generic shared lifetime type is permitted.

## 1. Current-byte authority, precedence, and correction boundary

Snapshot date: 2026-08-21, intentionally dirty shared worktree.

| Input | Exact SHA-256 | Authority role |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Confirmation, no-compatibility, first-principles, and adversarial-review rules. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Normative control-plane ownership and fail-closed trust placement. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Latest accepted decisions, including Decision #38's closed sequential dual-driver handoff. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejected raw-handle, adoption, cleanup, proxy, compatibility, and provenance mechanisms. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Non-conflicting live route/Registry authority. |
| prerequisite semantic packet | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | Accepted U11/U16 purpose-SQL, private-role, opener, and publication/reopen cutlines. |
| prerequisite semantic receipt | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | Acceptance evidence for that semantic branch. |
| shared-interface/source-owner draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | Accepted conditional 15-group/71-slot grammar and source-owner gates. |
| successor Registry/Admin exact predecessor | `5151d8424c58849d4a02e61e4a19e1ecc8eff60f4a0b5b570d799fdd5249db01` | Selected route framing and role semantics before literal completion. |
| #51-#53 operational exact predecessor | `2b98e0e0eecce3eaff1817f8a66ed29f8ac645f15b7b26ae3de29bb720d3a226` | Conditional purpose SQL, reader/classifier/reopen, and transaction-state predecessor. |
| accepted literal-completion packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | Current accepted C1-C9 source, factory, issue/accept, and aggregate-reopen overlay. |
| literal-completion receipt | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | Ordered continuation and material-fork confirmation boundary. |
| joint/source-owner completion preparation | `08f1fe6ae9e498c0d4e6f7386f34767f8e4fa751856229c0bfcd1227c1df269f` | Current seven-path owner vector, six operation slots, root/catalog dependencies, and remaining-byte ledger. |
| non-R crossguard/operations working annex | `a35ab340c54b60c18c8bc2dfb045ecd7844700e62eb066efffcca9327cd8fd45` | Current conditional asset/config surfaces and aggregate-reopen order; not an accepted source postimage. |
| R literal working annex | `82af22928bf741551a9c62edf92420994b6e94e57e6c86203860489a9337f5c5` | Current incomplete R source candidate after the purpose-cap/preflight and freeze-gate repair; not frozen or accepted. |
| configuration-v2 codec | `d091a658ede0822d2685912572f3d042c424f9390cdca3c0f763942de187b017` | Configuration JSON envelope evidence. |
| Tool/Skill-v2 codec | `5bc76abac187115ea553b97d24f149606a53c4e65a3f1672ccba3cbb8a56c924` | Tool/Skill domains, framing, and independent envelope maxima. |
| Tool/Skill-v2 tests | `fa587e66edefb04baccbd1ecc9b43dd6b2dca503b08162bb0fe89ed85ff0f49f` | Boundary reachability evidence. |

Precedence remains core principles -> latest accepted decision -> non-conflicting live spec -> falsified
exclusions -> latest Boss-accepted research branch -> separately accepted exact source postimage. A working
annex cannot override an accepted packet. A changed load-bearing byte requires a semantic diff, new pins,
independent current-byte review, and a new exact-postimage confirmation.

This packet changes only:

- the configured-writer ingress and lifetime boundary of the R API, asset operations, and configuration
  operations owners;
- provider lifecycle, exact-root startup/shutdown order, and the proof split between runtime same-provider
  capability checks and exact-source concrete-driver provenance;
- the raw-target adoption ordering required before any driver method/descriptor observation; and
- route `04`/`05`/`06` inner and complete outer byte maxima.

It changes no SQL statement, bind order, row projection, table, index, trigger, route tag, request field,
result/error vocabulary, purpose codec, aggregate-reopen call order, seven-path owner vector, 71-slot identity,
main R seven-field factory shape, or driver assignment. It does not select the still-missing final root path,
root API, or repository-wide operational-opener inventory.

## 2. First-principles contradiction and selected minimum

### 2.1 The invariant to preserve

Decision #38 and U16 require this temporal fact:

```text
publisher Better connection and completed-reopen Better connections are all closed
before any operational node:sqlite opener is allowed to run
```

The accepted C3 and current purpose factory candidates instead take an already-open
`configuredWriterConnection`. Constructing the dormant R/asset/config graph would therefore open operational
Node writers before completed reopen. Delaying factory construction would not work either: aggregate reopen
needs the R local port, R stored-fact verifier, asset reopen/resolver, and configuration reopen produced by
those factories. An eager connection and a pre-writer reopen graph cannot both be true.

The root problem is temporal authority, not type shape. The exact root must be able to construct genuine
read-only reopen capabilities while withholding every normal writer connection and every outward-facing
surface.

### 2.2 Rejected repairs

1. `[R]` Opening Node writers before reopen and promising not to call them violates Decision #38. Constructor
   side effects and retained raw aliases already exist even if no SQL method is invoked.
2. `[R]` Constructing R/asset/config after reopen is circular because their reopen/verifier/resolver ports are
   inputs to the aggregate reopen.
3. `[R]` A generic shared `ConfiguredWriterLifetime`, database manager, repository, or keyed owner map widens
   authority and makes three independent owner lifetimes structurally interchangeable.
4. `[R]` A `REOPEN_VERIFIED` provider state turns one successful read of one closed snapshot into a durable
   capability claim. Reopen success is an exact-root sequencing fact, not provider authority.
5. `[R]` Reopening or replacing a failed writer in-process creates a hot failover branch with no accepted
   recovery, fencing, or root evidence.
6. `[R]` Letting a provider infer driver provenance from a JavaScript shape, marker, descriptor, or method set
   accepts attacker-written lookalikes. Concrete provenance belongs to exact-root source/dataflow evidence.
7. `[R]` Keeping the eager property as an optional/deprecated alias creates backward compatibility that Boss
   did not request.

### 2.3 Selected atomic correction

Each owner factory captures, but does not invoke, one synchronous configured-writer opener. The recommended
property spelling is `openConfiguredWriterConnection`. Its provider result contains the owner's existing
roles plus one owner-specific lifetime capability. The recommended capability methods are exactly these two
synchronous methods, in this order:

```ts
activateConfiguredWriter(): void;
close(): void;
```

Factory return leaves the provider `DORMANT`. Only the exact root retains the lifetime capability. The root
performs all Better reopen work, proves all Better handles closed, activates R then asset then configuration,
and publishes no surface until all three activations return successfully.

In the recommended `RegistryAdminPolicyConfiguredRolesV12`, "ConfiguredRoles" means that the provider owns the fixed
connection-policy/role family; it does not mean that the configured writer connection is already open. The
result is initially `DORMANT`.

The three lifetime capabilities have distinct owner-specific TypeScript interfaces and distinct runtime
private maps. No common base interface, alias, union, generic, adapter, shared acceptor, or 71-slot record is
added. Every new identifier and declaration in section 3 remains one atomic API-spelling HOLD.

## 3. Recommended exact owner API delta; complete spelling/signature HOLD

### 3.1 R configured-role provider

The recommended R configured-role provider input order is:

```ts
export interface RegistryAdminPolicyConfiguredRolesFactoryInputV12 {
  readonly openConfiguredWriterConnection: () => unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshLiveReaderConnection: () => unknown;
  readonly openFreshReopenConnection: () => unknown;
}
```

The input identifier, `openConfiguredWriterConnection` property identifier, and their complete declaration
bytes are recommendations pending Boss confirmation. The semantic requirements—one synchronous zero-argument
lazy opener followed by the three existing fresh-role openers—do not depend on those spellings.

The old first property `configuredWriterConnection: unknown` is absent. The configured opener is captured
without invocation at factory construction and may be invoked exactly once, only from the owner-specific
`activateConfiguredWriter()` method while transitioning `DORMANT -> ACTIVATING`.

The recommended provider result retains, in order, the four already-selected R role properties and appends
the owner-specific lifetime capability:

```ts
export interface RegistryAdminPolicyConfiguredRolesLifetimeV12 {
  activateConfiguredWriter(): void;
  close(): void;
}

export interface RegistryAdminPolicyConfiguredRolesV12 {
  readonly configuredWriteRole: RegistryAdminPolicyConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryAdminPolicyFreshClassifierRoleFactoryV12;
  readonly openFreshLiveReaderRole: RegistryAdminPolicyFreshLiveReaderRoleFactoryV12;
  readonly openFreshReopenRole: RegistryAdminPolicyFreshReopenRoleFactoryV12;
  readonly lifetime: RegistryAdminPolicyConfiguredRolesLifetimeV12;
}

export function createRegistryAdminPolicyConfiguredRolesV12(
  input: RegistryAdminPolicyConfiguredRolesFactoryInputV12,
): RegistryAdminPolicyConfiguredRolesV12;
```

All three declaration identifiers, both lifetime method identifiers, the `lifetime` property identifier, and
the displayed factory signature remain recommended postimage bytes pending Boss confirmation. No other
property or export is proposed.

The existing main input remains exactly seven fields and in exactly this order:

```ts
export interface RegistryAdminPolicyV12FactoryInput {
  readonly configuredWriteRole: RegistryAdminPolicyConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryAdminPolicyFreshClassifierRoleFactoryV12;
  readonly openFreshLiveReaderRole: RegistryAdminPolicyFreshLiveReaderRoleFactoryV12;
  readonly openFreshReopenRole: RegistryAdminPolicyFreshReopenRoleFactoryV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}
```

The lifetime capability is not an eighth main input, a main-assembly output, or a Web/Admin/purpose surface.
Exact composition explicitly passes only the four role identities into
`createRegistryAdminPolicyV12Assembly` and separately retains the lifetime capability for root orchestration.
`createRegistryAdminPolicyV12Assembly`, `RegistryAdminPolicyV12Assembly`, completion, local writer/reader, and
reopen surfaces otherwise retain their accepted shapes.

### 3.2 Asset operations

`RegistryAgentAssetOperationsFactoryInputV12` changes only its first property:

```ts
readonly openConfiguredWriterConnection: () => unknown;
```

The former `configuredWriterConnection: unknown` is absent. The remaining properties keep their current
order: fresh classifier opener, fresh reopen opener, request/service acceptors, Tool issuer, Skill issuer,
write-handle acceptor, actor-fact integrity port, and stored-actor-fact integrity port.

The recommended asset delta is exactly:

```ts
export interface RegistryAgentAssetOperationsLifetimeV12 {
  activateConfiguredWriter(): void;
  close(): void;
}

export interface RegistryAgentAssetOperationsV12 {
  readonly writer: RegistryAgentAssetWriterV12;
  readonly resolver: RegistryAgentAssetResolverPortV12;
  readonly reopen: RegistryAgentAssetReopenPortV12;
  readonly lifetime: RegistryAgentAssetOperationsLifetimeV12;
}
```

The existing result identifier and first three properties remain accepted owner bytes; only the appended
lifetime interface/property and the lazy first input property are recommended HOLD bytes. No writer pair,
resolver method, reopen method, purpose codec, SQL payload, or result/error changes.

### 3.3 Configuration operations

`RegistryAgentConfigurationOperationsFactoryInputV12` changes only its first property:

```ts
readonly openConfiguredWriterConnection: () => unknown;
```

The former `configuredWriterConnection: unknown` is absent. The remaining properties keep their current
order: fresh classifier opener, fresh reopen opener, request/service acceptors, configuration issuer,
write-handle acceptor, actor-fact integrity port, stored-actor-fact integrity port, and asset resolver port.

The recommended configuration delta is exactly:

```ts
export interface RegistryAgentConfigurationOperationsLifetimeV12 {
  activateConfiguredWriter(): void;
  close(): void;
}

export interface RegistryAgentConfigurationOperationsV12 {
  readonly writer: RegistryAgentConfigurationWriterV12;
  readonly reopen: RegistryAgentConfigurationReopenPortV12;
  readonly lifetime: RegistryAgentConfigurationOperationsLifetimeV12;
}
```

The existing result identifier and first two properties remain accepted owner bytes; only the appended
lifetime interface/property and the lazy first input property are recommended HOLD bytes. No writer pair,
reopen method, configuration codec, asset-resolver dependency, SQL payload, or result/error changes.

### 3.4 Closed surface rules

For all three owners:

- the configured opener is synchronous, required, closure-private, and zero-argument;
- there is no overload, optional field, eager connection alternative, driver tag/union, path, PRAGMA option,
  SQL argument, generic statement callback, caller-supplied disposer, or async activation;
- the owner-specific lifetime object is a frozen null-prototype record with exactly two enumerable,
  non-writable, non-configurable own data methods in the displayed order;
- both methods require the exact branded receiver and reject detached, copied, proxied, wrong-owner,
  wrong-provider, and reconstructed receivers before protected work;
- the result carrier is a frozen null-prototype record and is not itself a capability; and
- the exact root consumes each role/capability by object identity. It never spreads, clones, serializes,
  wraps, proxies, aliases, or reconstructs a carrier.

The three TypeScript interfaces will be structurally identical after their identifiers are selected. Their
distinct names do not create nominal security. The root must keep three explicit object identities and three
explicit calls; it may not erase them into a common array, generic helper, loop, union, or structural base.

## 4. Provider lifecycle and exact state machine

### 4.1 States and transitions

The only provider states are:

```text
DORMANT | ACTIVATING | ACTIVE | CLOSING | DISCARDED
```

There is no `REOPEN_VERIFIED`, `READY`, `REOPENED`, `FAILED_RETRYABLE`, or replacement state.

| From | Trigger | To | Required behavior |
|---|---|---|---|
| construction | factory returns | `DORMANT` | Capture openers/roles/capability; open no configured Node writer. |
| `DORMANT` | allowed read-only reopen work | `DORMANT` | Open one fresh Better read connection per role invocation, verify, close, and retain no success bit. |
| `DORMANT` | allowed read-only work fails; all safely owned cleanup succeeds | `DORMANT` | Preserve primary failure; exact root aborts and never retries; retain no success bit. |
| `DORMANT` | allowed read-only work fails; any required cleanup fails | `DISCARDED` | Preserve primary failure, cache exact cleanup failure, and permit only close replay. |
| `DORMANT` | `activateConfiguredWriter()` | `ACTIVATING` | Mark before opener dispatch; invoke configured opener at most once. |
| `ACTIVATING` | open, raw adoption, connection checks, and fixed preparation all succeed | `ACTIVE` | Admit normal owner operations. |
| `ACTIVATING` | any failure | `DISCARDED` | Attempt owned cleanup; cache cleanup failure; never retry or replace. |
| `ACTIVE` | terminal writer/connection failure or ambiguous COMMIT | `DISCARDED` | Fence all later calls; only the same-stack classifier carve-out below may finish. |
| `DORMANT` or `ACTIVE` | root invokes `close()` after drain | `CLOSING` | Fence admission before any native close. |
| `CLOSING` | all owned close attempts finish | `DISCARDED` | Cache success or exact failure object; never reopen. |

Reentry into activation or close while `ACTIVATING` or `CLOSING` rejects. Activation from `ACTIVE`,
`CLOSING`, or `DISCARDED` rejects without invoking the opener. No state transition authorizes a second
configured opener call.

### 4.2 Exact `DORMANT` read-only graph

`DORMANT` permits only the database-reaching operations required by completed reopen:

```text
R-local exact reopen
R stored-actor-fact verification reached by asset/configuration reopen
asset exact reopen
asset resolver reads reached by configuration reopen
configuration exact reopen
```

Every such path uses a fresh existing-only, query-only `better-sqlite3` connection from its fixed reopen
closure, validates the same canonical path and connection policy, performs zero DML/PRAGMA mutation, and
closes before returning. In `DORMANT`, R stored-fact verification dispatches to the Better reopen role rather
than the Node live-reader role. Asset resolver calls reached from configuration reopen likewise dispatch to a
fresh Better reopen connection rather than a configured Node writer.

Normal writers, current-handle classification/admission, operational live reads, and all other DB-reaching
methods are `ACTIVE`-only. A caller cannot select a driver or mode. Exact-root dataflow proves the only
pre-activation calls are the displayed aggregate-reopen graph; runtime state checks enforce the broad
read-only-versus-active boundary.

Reopen success leaves every provider `DORMANT`. The root continues only because the aggregate call returned
on that stack; no provider stores or exports a reopen token/boolean/state.

A failed allowed `DORMANT` invocation records no success bit, preserves its verification/open/adoption error
as primary, and attempts all safely owned fresh-handle cleanup in `finally`. Exact root never retries the
aggregate or that role invocation. If every required cleanup succeeds, the provider remains `DORMANT` only so
root startup cleanup can close it through the normal lifetime capability. If any required cleanup fails, the
provider becomes `DISCARDED`, caches the exact single failure or one owner-local ordered `AggregateError`, and
later `close()` rethrows that same object without native retry. A value whose raw reservation never succeeded
is not owned and is not closed.

### 4.3 Activation

For each owner, activation is one synchronous critical section:

1. require exact lifetime receiver and state `DORMANT`;
2. set `ACTIVATING` before any opener-controlled execution;
3. require the owner module's synchronous adoption critical flag to be clear, then set it without touching
   caller-controlled data;
4. consume the configured opener exactly once;
5. receive the exact direct `node:sqlite` constructor result from the root closure;
6. define and record the raw-target reservation exactly as section 6 requires, then clear the critical flag
   in `finally` before any later observation;
7. validate existing-only path identity, main-only attachment set, WAL, FULL, foreign keys, recursive triggers,
   trusted-schema/query policy, TEMP emptiness, bigint behavior, and the owner's fixed driver arm;
8. prepare/capture only the owner's closed fixed statements and methods; and
9. set `ACTIVE` only after all checks and captures succeed.

Any failure attempts cleanup of every handle whose ownership transferred, sets `DISCARDED`, preserves the
primary operation classification, and records cleanup failures as subordinate evidence. The opener is never
called again. The root treats any activation failure as terminal startup failure, performs reverse-order
attempt-all close on every constructed owner, exposes nothing, and never hot-replaces a provider.

### 4.4 Unknown-COMMIT carve-out after discard

`DISCARDED` rejects every ordinary database-reaching role/capability invocation. Apart from idempotent or
failure-replaying administrative `close()` calls that perform no new native work, the sole exception is a
closure-local branch inside the same synchronous writer call whose native COMMIT dispatch returned an
ambiguous outcome:

```text
mark provider DISCARDED
-> without ROLLBACK, attempt every still-required safely owned no-SQL writer-resource finalizer
   in the complete source's fixed cleanup order, then attempt the ambiguous configured-writer
   connection's final close exactly once and cache cleanup failures in that order
-> regardless of that close result, consume that invocation's fresh classifier opener exactly once
-> classify exact clean absence / exact completion / collision / corruption
-> in finally, attempt the classifier connection's close exactly once
   and cache any close failure
-> finalize the accepted durable-outcome classification with cleanup failures as subordinate evidence;
   return no success if either required close failed
-> finish the original call
```

This is not a public method and not a state transition. Its authority is an unforgeable lexical token held by
the current invocation after native COMMIT dispatch and before that call returns or throws. It cannot cross a
Promise turn, microtask, timer, callback, queue, retry, later API call, detached method, or root shutdown.
After the original stack exits, the carve-out is unreachable forever.

The writer close and classifier path are attempt-all: a writer-close failure does not suppress fresh
classification, and a classifier/query failure does not suppress closing every safely adopted classifier
target. The classifier opens one fresh existing-only `node:sqlite` connection and performs auth-free,
non-disclosing fixed classification. Present-authority/disclosure checks remain separate and occur only where
the accepted outcome semantics require them.

No rollback is attempted on the ambiguous writer connection; no driver error text is evidence; no writer
close or classifier open/close is retried. The exact writer/classifier close failures are retained in attempt
order, multiple failures use one cached cleanup `AggregateError`, and later owner `close()` rethrows that same
cached failure object without native work. If classifier open, adoption, or query fails before a complete
verdict exists, the durable-outcome primary remains `COMMIT_OUTCOME_UNKNOWN`; classifier failure and cleanup
failure are subordinate diagnostic evidence and cannot replace it. Only a successfully completed exact
classifier verdict replaces unknown as the durable-outcome primary. Even then, exact committed/absent
classification cannot return `REPLAYED`, retry authority, or any other success when a required close failed.

### 4.5 Close semantics and stable failure identity

Each owner-specific `close()` is synchronous because all owner database handles are synchronous. Root-level
draining happens before it invokes these methods.

On the first `close()` invoked from `DORMANT` or `ACTIVE`, the owner fences new work, enters `CLOSING`, and
attempts every owned close that is still required. It does not stop after the first close error. The provider
then becomes terminal `DISCARDED` whether close succeeds or fails. There is no reopen, reset, writer swap,
retry, pool return, or hot replacement.

Closing from `DORMANT` never invokes the configured opener. It closes only a safely owned residual resource,
if one exists; the normal successful reopen path has already closed every fresh handle.

If every close succeeds, later `close()` calls return `void` without native work. If any close fails, the
provider caches the exact thrown failure object (an owner-local `AggregateError` when multiple owned closes
fail) and every later `close()` rethrows that same object by identity. A later call must never silently report
success after a failed close. Activation and protected operations remain rejected in both cases.

If an earlier operation already discarded the provider, including ambiguous COMMIT, its current stack must
have attempted all safely owned cleanup exactly once. A later root close is then either an idempotent `void`
or the exact cached cleanup-failure rethrow; it cannot perform native work or create a recovery attempt.

## 5. Exact-root startup, shutdown, and global opener HOLD

### 5.1 Sole startup order

The final exact root is the sole global ordering TCB. Its required order is:

```text
1. secure bootstrap and publish/validate through the one pinned Better publisher
2. run publication final assertions and close that Better connection
3. construct R configured roles in DORMANT state
4. construct asset operations in DORMANT state
5. construct configuration operations in DORMANT state
6. complete the R-local graph and construct aggregate reopen
7. call aggregate reopen exactly once:
     asset -> configuration -> R common
8. prove every Better publisher/reopen/resolver/verifier handle is closed
9. activate the R configured Node writer
10. activate the asset configured Node writer
11. activate the configuration configured Node writer
12. only after all three succeed, enable admission and expose selected surfaces
```

Steps 3-6 may create closures and branded roles but invoke zero configured Node openers, zero Better openers,
and zero `DORMANT` database-reaching roles. After the publisher closes, the first Better dispatch is inside
step 7. Step 7 preserves the accepted aggregate order: asset scans first, configuration/reference scans
second (including asset resolver checks), and R common reverse-totality last. No further Better dispatch
occurs between its return and step 9. Any failure before step 12 exposes no surface.

No provider-side `REOPEN_VERIFIED` state is needed. The exact root's straight-line control flow and the fact
that step 7 returned are the sequencing proof; step 8 is closed by exact-source control-flow/ownership
evidence and instrumented tests before the first Node constructor dispatch. This packet does not invent a
production handle-ledger API.

### 5.2 Root shutdown

Root shutdown has this exact behavior:

```text
first caller synchronously changes root OPEN -> DRAINING and stores one shutdown completion
-> fence new admission in that same no-caller-code critical section
-> wait for the exact in-flight token set to become empty
-> close configuration
-> close asset
-> close R
-> attempt all three regardless of earlier close failure
-> settle and retain that one shutdown completion
```

Admission and operation tracking have one gap-free linearization rule. Every exposed operation, before any
provider/caller-controlled work, synchronously checks root state `OPEN` and inserts one unique in-flight token.
A synchronous result/throw removes that token in `finally`. If the exact method contract returns a built-in
Promise, the same token remains registered across the synchronous return and is removed only by the already-
attached settlement `finally`; there is no decrement/reincrement or zero-count window. The wrapper attaches
that settlement path before returning the Promise. Shutdown flips `OPEN -> DRAINING` before observing the
token set, so an operation is wholly before the fence and registered, or wholly after it and rejected before
provider work. Exact wrappers do not inspect caller-controlled thenables.

Only after the token set is empty may owner close begin. Race tests must place shutdown at every boundary:
before/after admission check, token insertion, provider dispatch, synchronous return/throw, Promise creation,
settlement-handler attachment, resolve/reject, and token deletion. None may produce a transient empty set or
close beneath an operation.

The reverse order is load-bearing: configuration consumes the asset resolver, and both purpose owners consume
R integrity roles. The root retains no public close callback supplied by a caller; it invokes the three exact
owner-specific capabilities by identity.

If one or more owner closes fail, the root throws one `AggregateError` whose `.errors` entries preserve
configuration -> asset -> R attempt order and preserve each underlying owner error object. Even one owner
failure is reported through this root aggregate form. The root caches that exact `AggregateError`; every
later root shutdown rethrows the same object by identity after performing no native close work. With zero
failure, later shutdown is idempotent `void`/resolved completion according to the still-unselected root API.

Shutdown is single-flight. A second or later call while the first is draining or closing joins the exact
stored in-progress completion; it does not call an owner, observe `CLOSING` as a new error, or construct a
second aggregate. After settlement, every later call observes that same retained success or exact cached
failure object.

The root admission/shutdown API identifier and outward carrier remain a later exact-root choice. Internally,
draining and shutdown have exactly one stored Promise completion because Promise-returning operations must
settle before synchronous owner close. Any later selected entry must join or await that internal completion
without duplicating owner work or changing the retained failure object. This packet fixes no outward Promise
identity and does not invent the production surface spelling.

### 5.3 Required source/AST/dataflow proof

Runtime private maps prove only same-provider capability origin. Concrete production provenance and global
ordering require an exact hash-pinned root source plus independent AST/resolution/dataflow gates that prove:

1. the root directly imports the real pinned `better-sqlite3` and `node:sqlite` constructors;
2. every production connection is a direct constructor result in that source, never a `Proxy`, wrapper,
   structural adapter, dependency-injected database, generic connection factory, barrel, dynamic loader, or
   caller value;
3. each lazy closure captures the one already-verified canonical database path and the fixed driver options;
4. R, asset, and configuration receive three distinct Node writer objects, not aliases or wrappers over one
   target; the root/source negative rejects any edited closure/dataflow that returns the same raw identity to
   two owners, because owner-private runtime markers cannot establish cross-owner uniqueness;
5. every Better reopen call uses that same path, is existing-only/query-only, and is closed before return;
6. no configured Node opener is invoked during provider construction or aggregate reopen;
7. provider construction and closed-graph wiring invoke zero Better openers and zero `DORMANT`
   database-reaching roles; after the publisher Better connection closes, the first such dispatch occurs
   only inside the single step-7 aggregate call, and none occurs between that call's return and R activation;
8. before all three activation calls return, no Node writer, Admin/Web/purpose facade, callback, root result,
   or role/capability escapes the closed exact-composition lexical scope; only the fixed object-identical
   provider-to-consumer injections required to construct that internal graph may occur;
9. activation is exactly R -> asset -> configuration and shutdown close is exactly configuration -> asset
   -> R;
10. activation failure takes only the terminal cleanup branch and cannot loop, reconstruct, retry, or replace;
11. no eager `configuredWriterConnection`, compatibility alias, generic lifetime type, or alternate root path
    remains; and
12. the observed imports, importer sets, roots, native closure, and hashes equal the later canonical catalog
    in both directions.

### 5.4 Repository-wide opener inventory remains mandatory

This correction can prove only the R/asset/config writer closures it owns. It cannot by itself establish the
global Decision-#38 statement that *no* operational Node opener runs before completed reopen. Before final
root acceptance, repository-wide discovery must inventory and classify every Node/Better opener reachable
from B1, B2, B3, B4, route, binding, browser/Web/Admin, backup, restore, Runtime, CLI, tests, Workers,
child-processes, dynamic/programmatic loaders, generated siblings, native helpers, and package scripts.

That later inventory must prove every production Node opener is either included in the same post-reopen
activation barrier or is unreachable before it. No hand-authored list, current-directory grep, sampled test,
or three-owner inference closes this HOLD. The canonical root path, raw root hash, observed importer graph,
and repository-wide opener inventory remain `[A]`; placeholder values are forbidden.

## 6. Raw adoption and provider provenance

### 6.1 Module-level adoption critical section precedes every trap and observation

A symbol marker alone is too late. `Object.defineProperty(proxy, ...)` can dispatch a caller-controlled
`defineProperty` trap before the marker exists; that trap could otherwise create and activate a second
same-owner provider. Each of the R, asset, and configuration modules therefore owns one lexical synchronous
adoption-critical flag. Reading, testing, setting, and clearing that flag uses no caller value, property,
method, iterator, coercion, descriptor, or Proxy operation.

Every raw ingress adoption in that owner—configured writer, fresh classifier, fresh live reader where
applicable, and fresh reopen reader—uses this exact algorithm:

```text
require the role/capability receiver and either its normal allowed provider state
  or the exact same-stack unknown-COMMIT classifier token from section 4.4
-> for configured activation, set provider state ACTIVATING
-> if the owner-module adoption critical flag is already set:
     reject immediately;
     if this is configured activation, set only that nested provider DISCARDED;
     otherwise apply the already-selected terminal failure to only that fresh-role invocation;
     invoke no opener, inspect no target, and close no target
-> set the owner-module adoption critical flag
-> invoke the one fixed opener exactly once
-> receive its raw value
-> using the captured intrinsic Object.defineProperty, define exactly once on that value
     the owner-module private symbol with a fresh per-adoption value,
     non-configurable and non-writable
-> only after successful definition, record that exact raw identity as owned
-> in finally, clear the owner-module adoption critical flag
-> only after the flag is clear may code read a property/getter/descriptor/prototype,
     detect a driver arm, call a driver method, prepare a statement, or execute a PRAGMA
```

The flag is set before opener dispatch, which is stronger than merely setting it before descriptor reads:
same-owner reentry from the opener itself and from a later `defineProperty` trap both fail before the nested
opener runs. Same-provider reentry also fails the already-set provider state. The root's accepted order is
synchronous, so no legitimate parallel activation requires weakening this exclusion.

If marker definition throws, the `finally` clears the flag, the provider/invocation fails terminally as
required, and the unreserved value is not closed: ownership was never safely established, so closing it could
close another owner's target. If definition succeeds, later validation failure may close only the recorded
owned identity. A nested rejection never closes the outer adoption's target. Existing reservation, failed
definition, second adoption, or reentry rejects before R/purpose SQL.

The critical flag and raw marker have separate jobs. The flag closes pre-marker synchronous reentry. The
marker closes later raw-target reuse after successful reservation. Neither is a public brand or proof of
driver provenance.

A JavaScript `Proxy` can still trap the marker definition itself. Runtime *same-owner reentrant-adoption*
behavior is fail-closed because every same-owner adoption attempted by that trap sees the critical flag before
invoking an opener; the flag is cleared in `finally` even when the trap throws. A forwarding Proxy can still
complete one adoption, and owner-private symbols cannot detect cross-owner aliasing. The exact-root proof in
section 5.3 therefore excludes Proxy/wrapper creation, proves production receives the direct genuine
constructor result, and proves writer identities are distinct across owners. Runtime critical-section
evidence and exact-source provenance are both mandatory and have deliberately different claims.

### 6.2 Same-provider capability identity

Each successful provider call creates one fresh unexposed token. Each owner module maintains distinct private
`WeakMap`s for every role and for its owner-specific lifetime capability. Map entries bind exact capability
object identity to that provider token.

For R, `createRegistryAdminPolicyV12Assembly` checks the four configured-role inputs in their four distinct
maps, recovers their tokens, and requires exact token identity before reading request/service/root inputs or
performing entropy, hashing, opening, or SQL. The lifetime capability is not passed to the main factory but is
bound to the same token in the configured-provider result.

For asset and configuration, the returned writer/resolver/reopen/lifetime identities are bound to their own
provider token. Every protected method rechecks its exact receiver. Wrong-role substitution, copied methods,
detached calls, proxy wrappers, reconstructed objects, mixed provider calls, or cross-owner capabilities
reject before protected work.

These maps prove only that an object came from the same owner/provider call. They do not authenticate a role
received from another owner. Cross-owner transfers—R roles into purpose factories, asset resolver into
configuration, purpose/R reopen ports into aggregate glue, and all lifetime capabilities into root—are
proved by the exact-root object-identity dataflow gate. No new paired acceptor, shared slot, visible brand,
serialized token, symbol brand, generic registry, or TypeScript-only brand is added.

## 7. Purpose-owner byte-cap correction

### 7.1 Ownership cutline

Routes `04`, `05`, and `06` respectively frame opaque purpose-owner bytes for canonical configuration JSON,
the complete Tool-manifest-v2 message, and the complete Skill-version-v2 message. R validates only its outer
domain, field order, length framing, applicable byte cap, exact re-encoding, and absence of trailing bytes.
It does not import or reproduce purpose JSON, path, YAML, reference, ordering, or root-file semantics.

Therefore the R constants are public purpose envelope maxima, not tighter current semantic maxima.

### 7.2 Exact inner maxima

Route `04` directly frames configuration JSON:

```text
MAX_ROUTE_04_OPAQUE_INNER_BYTES = 1,048,576
```

Route `05` frames the complete Tool message, with 31-byte domain, NUL, U32 length, and JSON:

```text
MAX_ROUTE_05_OPAQUE_INNER_BYTES
= 31 + 1 + 4 + 1,048,576
= 1,048,612
```

Route `06` frames the complete Skill message. Its envelope admits 1,024 files, each with ordinal, path length,
up to 1,024 path bytes, mode, content length, and aggregate content up to 16,777,216 bytes:

```text
MAX_ROUTE_06_OPAQUE_INNER_BYTES
= 31 + 1 + 4
  + 1,024 * (4 + 4 + 1,024 + 4 + 4)
  + 16,777,216
= 17,842,212
```

The route-04 configuration digest preimage is not the route payload. Tighter semantic witnesses such as the
current maximum valid configuration or the mandatory Skill root-path saving remain purpose-codec evidence,
not R constants.

### 7.3 Exact complete outer maxima

Each request domain is 56 bytes. `F(agent_id)` is `4 + 26 = 30` bytes. `B(inner)` is `4 + inner`; route `04`
also carries one eight-byte U64.

| Route | Exact formula | Exact maximum bytes |
|---|---:|---:|
| `04` | `56 + 1 + 30 + 8 + 4 + 1,048,576` | `1,048,675` |
| `05` | `56 + 1 + 30 + 4 + 1,048,612` | `1,048,703` |
| `06` | `56 + 1 + 30 + 4 + 17,842,212` | `17,842,303` |

The scanner rejects a declared inner length or complete outer length above its route maximum before copy,
decode, base64 work, size-proportional allocation, hashing, signing, or SQL. Exact maximum accepts; plus one,
overflow, truncation, wrong domain, malformed prefix, and trailing bytes reject.

The current R working annex at SHA `82af2292...f5c5` now has route-05 and route-06 `addBytes` values
`1_048_612` and `17_842_212` at lines 9790 and 9793; route `04` remains `1_048_576`. Its route-framing
preflight validates all three byte-view caps and the closure-fixed route before the sole owned-byte copier is
called. Exact `04/05/06` maxima reach the three copies; each inner/outer plus-one rejects with zero copies.
This closes the mechanical cap defect only; the incomplete API source and this correction remain working
research bytes and no working-annex hash may be promoted as a final owner-source hash.

## 8. Owner, source, slot, and hash consequences

### 8.1 Paths and owner identities stay fixed

The selected seven-path vector and its order do not change:

```text
skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts
skeleton/runtime/src/platform/registry-admin-policy-v12.ts
skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts
skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts
skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts
skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts
skeleton/runtime/final-v12-deployable-root-inventory-v1.json
```

The affected path-derived owner ids remain:

| Source path | Owner id | Lifecycle effect |
|---|---|---|
| `registry-admin-policy-v12.ts` | `owner-aa3d32509d77c8ffeb013873` | Lazy R opener, configured-role lifetime capability, lifecycle gates, route caps, and provider brands change future raw source. |
| `registry-agent-assets-v12-operations.ts` | `owner-2736a07059e18398ff2a2fd7` | Lazy asset opener, owner lifetime capability, state dispatch, and close logic change future raw source. |
| `registry-agent-configuration-v12-operations.ts` | `owner-04ddfb64f7f30d9ab55ca325` | Lazy configuration opener, owner lifetime capability, state gates, and close logic change future raw source. |
| future exact composition/root source | `[A] path/owner unselected` | Startup barrier, activation/close order, direct constructors, drain, and opener inventory become load-bearing bytes. |

`owner-249e1c9dabec42d0e232cadb` (R schema), `owner-19d86312165f26d26c3dbf98`
(aggregate-reopen glue), and `owner-a69bf36de46bd6bfc912912b` (crossguards) keep their ownership boundaries.
This packet does not assert that their eventual raw hashes remain unchanged: a source hash is published only
from a complete final preimage and exact import set, never from semantic expectation.

### 8.2 Shared records and slots

No group, annex, slot, record, or cardinality is added, removed, aliased, or reordered. In particular:

- the R main factory and the owner-specific construction/lifetime carriers are not shared-interface slots;
- the six `R_OPERATIONS/R_OPERATIONS_V1` slots remain exactly
  `R_OP_ASSET_READ`, `R_OP_ASSET_REOPEN`, `R_OP_ASSET_WRITE`, `R_OP_CONFIG_READ`,
  `R_OP_CONFIG_REOPEN`, and `R_OP_CONFIG_WRITE`;
- the three `R_OPERATIONS_CROSS_GUARDS` slots remain unchanged;
- the four R-owned Session-genesis shared records remain unchanged semantically;
- `RegistryStoredActorFactAggregateReopenPortV12` and its existing B4 slot remain unchanged; and
- total shared cardinality remains 15 groups / 71 slots.

B4 receives only the accepted aggregate reopen port. It never imports, accepts, retains, activates, or closes
an R, asset, or configuration lifetime capability.

The lifecycle/source changes nevertheless invalidate payload/record bytes wherever exact owner-source hashes,
role signatures, factory/result signatures, reader/writer/reopen behavior, or root hashes are encoded. The
three asset-operation and three configuration-operation records must be regenerated from their complete
owner sources. Every R API-sourced record must carry the new R API raw source hash even where its semantic
surface did not change. A slot that does not encode a lifetime interface still cannot retain a stale owner
source hash.

### 8.3 Import and hash invalidation

The R API still imports no driver, opener, purpose module, B1/B2/B3/B4, route, barrel, UI, or CLI. Asset and
configuration preserve their accepted owner DAG and direct purpose-codec/R imports. Concrete driver imports
and constructors remain solely in the future exact root.

After exact identifiers are selected and complete sources exist, the following must be regenerated in
dependency order:

1. raw UTF-8 source byte counts, LF counts, and SHA-256 for R API, asset operations, configuration operations,
   exact composition/root, and every importer whose raw bytes change;
2. all affected SQL/role/factory/export inventories and payload hashes;
3. every affected `owner_source_sha256`, observed/allowed direct-importer vector, production-root reachability
   vector, owner group, and record hash;
4. the canonical root inventory and raw root-inventory hash;
5. all 71 records with the same new root hash and every changed owner-source hash;
6. two independent reproductions of `FINAL_V12_SHARED_INTERFACE_DIGEST_V1`;
7. the derived digest source and six post-digest support hashes; and
8. the directional closure receipt after the final byte.

No predecessor R/purpose/root hash, empty digest, prose-derived digest, partial source hash, or placeholder
may survive. The current R and crossguard working hashes remain evidence only and cannot be cross-pinned.

## 9. Mandatory later RED and closure gates

The later exact source/test postimages must close all of the following before implementation credit:

1. **API RED:** old eager first fields fail type/source gates; exact lazy first fields pass; missing, extra,
   reordered, optional, overloaded, driver-tagged, generic, and compatibility variants fail. The R main
   seven-field input remains byte-for-byte semantically unchanged.
2. **Owner-capability RED:** each of the three owner-specific capabilities has exactly two own data methods in
   order, exact receiver checks, no common interface/alias/union/base, no cross-owner substitution, and no
   shared slot. Held identifiers must first receive separate exact Boss confirmation.
3. **Construction RED:** factories call configured and Better openers zero times, dispatch zero `DORMANT`
   database-reaching roles, and return `DORMANT`; graph wiring does the same. Malicious getter, descriptor,
   opener, reentry, proxy, and wrong-carrier schedules perform no premature open. The first post-publisher
   Better dispatch is inside the sole aggregate call, and no Better dispatch occurs after it returns and
   before R activation.
4. **Dormant matrix:** only R local reopen, R stored-fact verification, asset reopen/resolver, and configuration
   reopen reach the database; all use Better, all are query-only/zero-change, and writer/current-handle/live
   paths reject before configured opener, entropy, hashing, or SQL.
5. **Aggregate order:** one call executes asset -> configuration -> R common, including configuration's asset
   resolution, and returns only with zero live Better handles. Failure is fail-fast for verification but still
   closes every safely adopted handle opened by the failing invocation. With successful cleanup providers
   retain `DORMANT` only for root abort cleanup; with cleanup failure the affected provider is `DISCARDED` and
   later close rethrows the exact cached cleanup failure. Root performs no aggregate retry.
6. **Activation matrix:** each owner proves `DORMANT -> ACTIVATING -> ACTIVE`, exactly one Node constructor,
   raw reservation before observation, connection-policy recheck, no second activation, and terminal cleanup
   for failure at every open/adopt/check/prepare boundary.
7. **Adoption attacks:** same-owner target reuse, two transparent wrappers, opener reentry, a `defineProperty` trap that
   creates/activates a nested same-owner provider, fresh-role adoption from that trap, reentry during later
   driver observation, existing marker, definition failure, descriptor/prototype traps, configured/fresh
   alias all fail closed within that owner. Nested rejection invokes no opener and never closes the outer
   target; `finally` clears the flag. Cross-owner reuse is a separate exact-root negative: an edited root that
   sends one raw identity to two owners fails source/dataflow/distinct-constructor gates before acceptance.
8. **Active matrix:** normal writer/current-handle/live paths pass only in `ACTIVE`; all protected methods
   reject in `ACTIVATING`, `CLOSING`, and `DISCARDED`; no state exposes a driver or raw handle.
9. **Unknown COMMIT:** fault injection before dispatch, during native dispatch, after trustworthy return, and
   during cleanup distinguishes rollback, unknown, and known commit. Ambiguous dispatch performs no rollback,
   attempts its writer close exactly once, independently runs one same-stack fresh classifier, attempts its
   close, caches ordered cleanup failures, and returns no success on required-close failure;
   async/later/double classification and native close retry reject.
10. **Owner close:** attempt-all owned cleanup, terminal state, successful idempotence, multiple-close
    aggregation, and exact cached failure-object rethrow are proven for all three owners. No hot replacement
    or pool return occurs.
11. **Root shutdown:** gap-free admission/token linearization spans synchronous and Promise operations; the
    first call creates one completion and every concurrent/later call joins it; close begins only at zero
    tokens, in configuration -> asset -> R order; all three are attempted; one/many failures produce one
    ordered `AggregateError`; later shutdown observes the same completion and error identity.
12. **Root TCB:** independent AST/resolution/dataflow gates prove direct pinned constructors, same path,
    distinct writer objects, no Proxy/wrapper/generic factory, zero Node opens before reopen, zero Better
    handles before activation, no pre-activation exposure, exact activation/close order, and no failure loop.
13. **Global opener inventory:** repository-wide production/nonproduction discovery closes every B1/B2/B3/B4,
    route, binding, backup/restore, Web/Admin/Runtime/CLI, Worker/child/native/dynamic opener before Decision
    #38 receives global credit.
14. **Purpose caps:** exact inner maxima `1,048,576 / 1,048,612 / 17,842,212` and complete outer maxima
    `1,048,675 / 1,048,703 / 17,842,303` accept; plus-one, prefix overflow, truncation, wrong domain, and tail
    reject before copy/allocation/hash/SQL in both driver test matrices where applicable.
15. **Artifact closure:** seven paths, 15/71 cardinality, owner ids, changed owner-source hashes, slot payloads,
    importer/root sets, shared digest, derived source, native closure, and final receipt independently
    reproduce after the last byte, with zero skip/todo.

No local green slice earns initializer, opener, marker, B4, root, shared-digest, Stage 04, O12, or product
credit.

## 10. Adversarial pre-delivery review

The selected correction was attacked at its five most likely failure points:

| Likely failure | Attack | Required closure |
|---|---|---|
| Temporal ordering is only cosmetic. | A factory eagerly invokes the renamed closure, stores `REOPEN_VERIFIED`, exposes a role early, or an unlisted B1/B2/B3/B4/route/binding/backup opener runs Node before reopen. | Five-state providers remain `DORMANT`; exact root proves all Better handles closed, explicit R -> asset -> configuration activation, no outward escape, and the repository-wide opener HOLD. |
| Adoption/provenance is forged. | An opener/`defineProperty` trap activates a nested provider; two same-owner wrappers reuse one target; a fake/cross-owner role or one raw writer reaches two owners. | Owner critical flag closes pre-marker same-owner reentry, marker closes later same-owner reuse, private WeakMaps prove same-provider roles, and exact-root direct-constructor/distinct-identity dataflow closes Proxy and cross-owner provenance. |
| Ambiguous COMMIT leaks or rewrites outcome. | Provider marks `DISCARDED` but never closes the ambiguous writer, suppresses classifier after close failure, retries native close, or returns success despite classifier-close failure. | Same stack performs no rollback, attempts writer close then classifier plus classifier close independently, caches ordered cleanup failure, preserves durable classification as primary, and returns no success on required-close failure. |
| Shutdown races or silently heals. | Fence observes a transient zero count, concurrent shutdown calls double-close, config failure suppresses asset/R close, or a later call hides the first close failure/hot-replaces a writer. | Gap-free admission token spans Promise settlement; one stored single-flight completion closes configuration -> asset -> R attempt-all; terminal providers and root rethrow exact cached failure identities. |
| Cap/source closure drifts. | R freezes tighter purpose semantics or undercounts Tool/Skill framing, while stale R/purpose/root hashes remain in unchanged-looking slots. | Exact inner `1,048,576 / 1,048,612 / 17,842,212` and outer `1,048,675 / 1,048,703 / 17,842,303` gates precede copy; every dependent source/record/root/digest/receipt hash regenerates after final bytes. |

Current author disposition for this non-stable research postimage:

```text
P0: 0
P1: 0
P2: 1  the complete recommended provider/lazy-opener/lifetime identifier and signature set awaits Boss confirmation
P3: 1  final repository-wide operational-opener inventory remains a later exact-root closure gate
```

The P2 is intentionally not guessed. It blocks pinning and independent final-byte review, but it does not
alter the selected lifecycle semantics. The P3 is a downstream evidence dependency and cannot be closed by
this three-owner correction packet.

## 11. HOLD resolution and later exact confirmation

After Boss selects the complete section-3 API spelling/signature set, this same file must be patched once to
remove the HOLD markers, rehashed, mechanically counted, and independently reviewed on current bytes. Only
then may it ask Boss to confirm one exact SHA-256/LF/byte postimage.

That later confirmation will authorize only the research correction described here. It will not itself
authorize editing accepted historical packets, writing a receipt, implementing product/test sources,
promoting the working R annex, cross-pinning crossguards, inventing a final root path/API, claiming the global
opener inventory, computing the 71-record digest, or declaring product completion.

Until the spelling HOLD is resolved and the exact postimage is independently accepted, every source, hash,
slot payload, importer/root record, test, and implementation consequence in this packet remains `[U]`.
