# Decision #54 conditional implementation blueprint

**Status:** `[U] RESEARCH-ONLY IMPLEMENTATION BLUEPRINT — BLOCKED ON A FUTURE EXACT BOSS CONFIRMATION.` This
document defines work order and evidence gates only. It is not an accepted Decision #54 branch, schema,
cryptographic contract, implementation result, product specification, or authorization to edit production
code or living documentation.

## 1. Authority barrier: confirm immutable bytes before RED

The current
[`decision-54-identity-ingress-preparation-packet.md`](decision-54-identity-ingress-preparation-packet.md)
is direction-setting research. Its candidate SQL, object count, cryptographic values, and status wording are
not stable implementation inputs. In particular, the reproduced HMAC outputs lack the required complete
message hex, and the packet deliberately leaves seven physical/security choices to Boss.

No work package below may begin until a later sole confirmation surface:

1. resolves every open Boss choice, including the root-key adapter boundary, rotation rule,
   provider-subject lookup, GROUP/ROLE representation, child issuer layout, CSRF semantics, and slice width;
2. hash-pins a complete exact crypto draft and a complete exact schema draft by SHA-256;
3. freezes the implementation filenames, literal import allowlists, complete public/error surface, validation
   precedence, complete independent vectors, SQL object tuple/order, every SQL byte, all columns and
   constraints, trigger predicates/messages, assertion API, and expected conflict classifications; and
4. is explicitly accepted by Boss and recorded in `docs/decisions.md` with the confirmation-packet and input
   draft hashes.

Suggested research filenames are `decision-54-exact-confirmation-packet.md`,
`decision-54-exact-crypto-draft.md`, and `decision-54-exact-schema-draft.md`. Their names and bytes become
authoritative only if the future confirmation packet pins them. A byte change after confirmation requires a
new hash, review, and Boss confirmation before implementation continues. Tests and code must be derived from
the accepted hashes, never from a floating research draft or this blueprint.

The proposed landing slots below are likewise conditional. The future packet must either pin them exactly or
replace them explicitly:

```text
skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts
skeleton/runtime/src/platform/identity-ingress-crypto-v2.test.ts
skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts
skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.test.ts
skeleton/runtime/src/platform/registry-identity-ingress-v12-schema-cross-driver.test.ts
```

## 2. Current evidence and its planning consequence

| Inspected surface | What is proven now | Constraint on later implementation |
| --- | --- | --- |
| `control-plane-publication-kernel.ts` | The fragment contract is markerless, caller-transaction-owned, and verified against an exact final inventory. | A local schema fragment may expose only the accepted descriptor/assertion surface; it must not begin, commit, roll back, publish a marker, or adopt a connection. |
| `control-plane-publication-catalog-v12.ts` | The current global catalog is a closed four-object catalog and owns no Decision #54 schema. | Do not add the new fragment to the catalog in this slice. Global publication is a later packet. |
| `registry-agent-assets-v12-schema.ts` and its tests | A local final-v12 schema module freezes a tuple inventory, fixed SQL bytes, narrow imports, prefix rollback, exact physical shape, and hostile local assertion checks. | Reuse the proof pattern, not its schema bytes or semantic choices. |
| The Agent-asset cross-driver gate | Both `node:sqlite` and `better-sqlite3` are exercised with caller-owned transactions and explicit PRAGMA state. | Decision #54 needs the same two-driver proof and both recursive-trigger settings. |
| `registry-v7-replacement-exclusion.test.ts` | It supplies esbuild parser/bundle, device/inode, alias/symlink/hardlink, and opposite-order rollback primitives for its current direct and directly rooted cases; its current direct-import prefilter does **not** prove every upstream transitive entry. | Reuse the proven primitives but replace that prefilter with the every-entry closure in work package C; do not trust filename matching, a regex-only scan, or the current partial transitive claim. |
| `control-plane-publication-kernel.test.ts` | Every `better-sqlite3` source user is on a closed allowlist. | Adding the new cross-driver test must update that exact allowlist; the production schema module must not become a driver user. |
| `registry-configuration-v2.ts` and `registry-agent-assets-v2.ts` | Pure codecs use narrow standard-library imports, defensive capture, owned bytes, exact validation, private provenance, and independent-vector tests. | Reuse those proof conventions where the accepted crypto draft requires them; do not reuse their domains, framing, tokens, or error semantics. |

Historical `registry-v7-core-schema.ts`, `registry.ts`, and `control-plane-authority.ts` are inspected only as
refuted evidence. Their identity/session rows omit the proposed installation namespace, exact v2 verifier
contract, and complete subject seal, and their live readers/writers belong to a historical Registry owner.
They must not be copied, imported by the new production modules, migrated, aliased, dual-read, adapted for
compatibility, or co-installed in one successful database. No historical production file is edited by this
slice.

## 3. Work package A — one exact pure crypto module

### Boundary

The future accepted crypto draft is the sole byte/API authority. The implementation goes in the one pinned
module and the independent tests in its adjacent pinned test. The source is pure: it owns no SQL, Registry,
database driver, publication fragment, marker, initializer, reopen flow, OIDC route, HTTP handler, policy,
or UI behavior.

The concrete root-key adapter remains outside this module. The module may consume only the key carrier or
captured bytes that the future Boss-confirmed draft specifies; it must not choose among vault/KMS, inherited
file descriptor, protected file, or environment injection, and it must not read `process.env`, a file,
network service, or deployment configuration itself. Its literal import set is exactly the set pinned by
the accepted draft. Raw root and derived key material must not be exported or projected through an ordinary
object unless the accepted API explicitly says otherwise.

### RED-first test construction

Before implementation, the adjacent test must fail on missing exports and carry a reference implementation
that is independent of production framing, derivation, encoding, and comparison helpers. The accepted draft
must supply enough bytes for the test to hard-code, for every accepted vector:

- all semantic inputs and exact UTF-8/raw input hex;
- salt, info, domain, separator, length-prefix, and complete framed-message hex;
- all intermediate derived-key bytes that are intended as test evidence;
- output HMAC bytes and canonical browser-credential bytes; and
- exact error code/path/precedence expectations for every invalid case.

The independent test computes its own HKDF/HMAC reference result and first proves the hard-coded complete
messages reproduce the pinned outputs. It must never call a production encoder or copy a production constant
to generate an expected value. A second implementation language or separately reviewed standalone script
may corroborate the vectors, but its output is supplemental; the checked-in test remains self-contained.

The minimum negative matrix is generated from the accepted draft, not guessed here. It must cover each
pinned domain/info/salt/message field independently, cross-domain substitution, cross-namespace and
cross-credential substitution, primitive/scalar/NUL/Unicode distinctions, exact root/key length, malformed
and noncanonical credential spellings, padding and aliases, wrong raw-token length, changed/missing key
material, and any current/previous-key behavior that the accepted rotation branch requires. Where the draft
pins hostile-object or byte-view behavior, also cover Proxy, accessor, symbol, shared/resizable/detached,
offset/pooled view, caller post-capture mutation, duplicated-module provenance, and copied/forged token
attacks.

Source tests freeze the exact export names, property descriptors, literal imports, domain bytes, and absence
of forbidden dependency strings. If the accepted contract requires constant-time equality, the review proves
use of the pinned primitive plus functional equal/unequal/length cases; it must not claim timing resistance
from wall-clock measurements.

The adjacent test imports the production module only through the exact `./identity-ingress-crypto-v2.ts`
specifier (a query suffix is allowed solely for the fresh-module cases below). It does not rewrite production
source, compile a data-URL surrogate, add a production dependency-injection parameter, or expose a test hook.
Deterministic random values, bounded-before-encode observation, and native-failure passthrough use one exact
test-only pre-import mechanism: the test imports `createRequire` and `syncBuiltinESMExports` from
`node:module`, obtains the CommonJS `node:crypto` or `node:util` namespace, saves the complete own property
descriptors for only the exact imported primitive under test, installs a counting/deterministic/throwing
replacement, calls `syncBuiltinESMExports()`, imports a fresh query-keyed copy of the production `.ts` module,
then restores the original descriptor and calls `syncBuiltinESMExports()` in `finally`. The production module
must have captured the binding during that fresh evaluation. These mutation cases run serially and restore the
builtin before exercising the captured fresh-module capability, so no concurrent or neighboring test observes
the replacement. The exact `node:module`-importer allowlist gains this adjacent test and no production file.

The deterministic CSPRNG replacement returns Vector A's raw token and raw CSRF on exactly two separate
32-byte calls, making issuance a public-API proof of both full credential/digest vectors and call separation.
Parallel black-box controls also prove all four HMACs without injection: `keyVerifier`, accepted provider
lookup material, accepted selector material for the supplied `was2_` credential, and successful `assertCsrf`
against the supplied retained digest. Throwing/counting replacements cover TextEncoder, CSPRNG, HKDF, HMAC,
and constant-time comparison only where the accepted draft requires observable dispatch/failure; they are
test evidence, not a supported pre-load hostile-runtime defence.

Only after the complete independent gate is RED may the implementation be written. GREEN means only that the
pure cryptographic contract is locally implemented. It supplies no secret-source adapter, stored row,
session issuance writer, browser authentication route, reopen proof, or product authority.

## 4. Work package B — the exact four-table local schema, under two drivers

This work package is available only if the future confirmation accepts the currently proposed four-table
slice and hash-pins exact SQL for:

```text
web_application_installations
platform_actor_identities
web_auth_session_subjects
web_auth_sessions
```

The blueprint does not promote the preparation packet's candidate eighteen-object count, child issuer
branch, GROUP/ROLE representation, CSRF conflict domain, column list, object order, or trigger set into a
decision. The exact accepted schema draft must settle and hash-pin each of them before tests are authored.

### Module and local Node gate

The schema module follows the existing markerless fragment convention. Its only literal imports are the
exact structure normalizer and publication-kernel types/functions named by the accepted draft. It imports no
driver, historical Registry owner, crypto module, writer, reader, marker, initializer, or global catalog.
The fragment executes fixed DDL in pinned order and owns no transaction statement.

Both adjacent schema tests import the production module through exactly
`./registry-identity-ingress-v12-schema.ts`; neither uses a `.js` alias, query duplicate, barrel, or test-only
production hook. The pure crypto test likewise uses the `.ts` spelling fixed in work package A. Esbuild parser
controls still prove that `.js`/`.ts` and URL aliases cannot create an unlisted owner elsewhere.

The adjacent `node:sqlite` test freezes:

1. the complete public surface and descriptors;
2. the ordered `(type, name, tableName)` object tuple;
3. every SQL payload's byte length and SHA-256, plus normalized SQLite SQL;
4. the exact literal-import allowlist and the absence of `BEGIN`, `COMMIT`, `ROLLBACK`, and `SAVEPOINT`;
5. every install prefix under an outer transaction, with rollback returning to the exact pre-install bytes;
6. every table's column order/type/affinity/nullability/PK position/collation, every UNIQUE/FK tuple and FK
   timing, `STRICT`, `WITHOUT ROWID`, and the absence of defaults, generated columns, explicit indexes, TEMP
   objects, and attached-schema objects; and
7. the local assertion's rejection of missing, altered, extra, case-folded, TEMP, attached, and
   `pragma_database_list` shadow objects.

Semantic RED tests then instantiate only the external parent interfaces required by the accepted SQL. They
exercise the pinned child/parent birth order and completeness seal, missing-parent COMMIT behavior, late or
wrong subject rows, every declared count boundary, Actor scope/status/issuer/organization boundaries,
provider/effective/database-time expiry boundaries, revocation CAS/replay/stale-version behavior, immutable
field attacks, and service-principal attribution spelling. Tests must not infer authentication authority from
a service-principal FK.

### Cross-driver parity gate

The cross-driver test runs the same table-driven corpus against both `node:sqlite` and `better-sqlite3`.
Each fixture explicitly sets `foreign_keys=ON`, `ignore_check_constraints=OFF`,
`defer_foreign_keys=OFF`, and `trusted_schema=OFF`, selects the requested recursive-trigger setting, and uses
a caller-owned outer transaction. Fragment code itself never opens a transaction or savepoint.

For each driver and for both `recursive_triggers=ON` and `OFF`, the corpus covers every accepted PK and UNIQUE
conflict domain with plain `INSERT`, `INSERT OR IGNORE`, `INSERT OR REPLACE`, conflict-target and targetless
UPSERT `DO NOTHING`/`DO UPDATE`, same-value `UPDATE`, `UPDATE OR REPLACE`, and `DELETE`. It records the pinned
error classification and exact before/after database bytes for every rejection. It also exercises deferred
child FK COMMIT failure, immediate external-parent failure, and the accepted trigger/error precedence.

The same two-driver gate repeats the complete physical inventory and local-assertion shadow attacks. It is
not sufficient for one driver to test semantics and the other merely to install the DDL.

No table count, SQL hash, error string, expected object order, or behavioral result may be filled in from the
current preparation packet. Those expectations come only from the future accepted schema hash.

## 5. Work package C — exclusive source ownership and historical replacement failure

Extend `registry-v7-replacement-exclusion.test.ts` rather than creating a regex-only parallel scanner, but do
not retain its current direct-import-prefilter blind spot. The successor test uses the existing esbuild parser
controls plus one multi-entry esbuild build over **every** TS/JS source entry under `src`. For every output it
maps `entryPoint` to the complete resolved local `inputs` set. The **proper dependency closure** is that set
minus the entry point's own `(dev, ino)` identity; the **ownership closure** is the proper dependency closure
plus that entry identity. “Imported only” rules use the proper dependency closure, while mixed-generation
rules use the ownership closure. The gate evaluates both for every entry even when neither owner is a direct
dependency. The measured current graph is about 132 entries and remains a bounded test operation, not a
production scanner. Positive controls prove that each new owner is allowed as its own entry but not as a
dependency of any unlisted entry.

File identity is `(stat.dev, stat.ino)` after `realpath`, never path spelling. Static imports, exports,
side-effect imports, literal dynamic imports, CommonJS `require`, and TypeScript import-assignment literals are
all extracted by the esbuild parser control. Relative `.js`/`.jsx`/`.mjs`/`.cjs` aliases, percent-encoded and
absolute file URLs, case-insensitive filesystem aliases, symlinks, and hardlinks must resolve to the same
identity. Each literal bare or `#` specifier is additionally resolved from its actual importer with the
two-argument `import.meta.resolve(specifier, importerUrl)` while Node is launched with the exact
`--experimental-import-meta-resolve` flag; the gate includes a two-package positive control proving that the
supplied importer, rather than the test module, selects the result. Calling the two-argument form without that
flag or replacing it with a test-module-relative resolution is forbidden. Resolution to a source/repository
file or a symlink whose real identity escapes its ordinary installed `node_modules` package is rejected rather
than left external. Root and nested non-
`node_modules` `package.json` `imports`/`exports` and `tsconfig.json`/`jsconfig.json` `baseUrl`/`paths` are
required absent. The exact `node:module` importer list is frozen to the current test-only users plus the new
crypto test; bare `module`, `process.getBuiltinModule`, or a new production `createRequire` owner is rejected.
Every production literal `import()`/`require()` remains subject to the parser graph, and nonliteral forms are
forbidden. Production `eval`, `AsyncFunction`/`GeneratorFunction` constructors, and new `Function` are also
forbidden except the existing non-product escaping diagnostic identified by the unique source anchor
`const esc = new Function(\`${escSrc} return esc;\`)()` in `src/manifest-check.ts`; the gate pins that anchor's
unique occurrence and the exact extracted `ui.html` ESC/esc expression at 149 UTF-8 bytes and SHA-256
`13b2b7911c81246e6fa9e4994402beaac1025ad16c8de12a69c5737228446140`. Both are asserted not to contain an
import/require/module-loader token and the diagnostic's resolved closure must reach neither identity owner.
Tests may use dynamic import or `createRequire` only on the exact frozen test-owner/importer lists; they do not
become production loader exceptions. A second dynamic-code site or a changed loader-capable diagnostic is a
gate failure rather than an unscanned escape hatch.

The static import graph is not treated as proof against a non-import loader. For this gate, production source
means every TS/JS source file under `src` that is not an exact `*.test.*` entry or one of the three separately
closed non-product files below. The gate parses every source file with the repository-pinned TypeScript AST
API and closes the loader-capable surface before it
evaluates identity ownership. In production source it rejects `node:worker_threads`, `node:vm`, and
`node:module`; programmatic `node:test` runners; `node:cluster`; `node:repl`; `node:inspector` and
`node:inspector/promises`; all `tsx` programmatic API imports (including `tsx/esm/api` and `tsx/cjs/api`);
global or aliased `Worker`; CommonJS `module.require`, `Module._load`/`runMain`, and
`process.mainModule.require`; `process.getBuiltinModule`, `process.dlopen`,
`process.binding`/`process._linkedBinding`, `process.execve`, `process.chdir`, `process.loadEnvFile`, module
`register`/`registerHooks`; VM code/module constructors or runners; `eval` and every reachable Function
constructor spelling; and `data:` or other synthetic executable-module URLs. `node:child_process` is rejected
outside the exact current production loader TCB below. A lexical spelling check alone is not sufficient: the
AST gate resolves import bindings and aliases and checks every call/new target. The only production dynamic-
code exception remains the separately byte-pinned `manifest-check.ts` ESC diagnostic above.

The production loader TCB is closed by exact current file bytes. These files are not modified by Decision
#54; any later byte change requires an explicit owner-gate decision rather than silently inheriting loader
authority:

| Production file | SHA-256 | Sole permitted execution target class |
|---|---|---|
| `src/docker-workspace-controller.ts` | `5aecf6a0e9625a9a773cb6798bef451e622bddcf34fbb391f9a36fb7ae73bed7` | external `docker` only |
| `src/fleet.ts` | `92b1178e24b7fca58fd2bca9fe2821a94424e917ee47272acfb5304ad8a415f2` | external `docker` only |
| `src/fleet-crash-matrix.ts` | `3f1d424c31455e8db25d1928178dc0c20e3955525a134480f011550ae6246b45` | external `docker` or exact local `src/fleet.ts` under the pinned Node/tsx argv |
| `src/fleet-isolation.ts` | `a0d4404202007a9c5f3c06f5897d8c15678583013a53ea54ad796a182db9472f` | external `docker`; guest Python remains sandbox input, not a host module target |
| `src/fleet-lifecycle-check.ts` | `0180c7f79e291014777991d851c91cf428786036255de60b2082076e783c77c2` | external `docker` or exact local `src/fleet.ts` under the pinned Node/tsx argv |
| `src/fleet-route-rotation.ts` | `12137abd9dbecbac1bb85661f863e717a1de92026e6487f7c4542157d7298e08` | external `docker` or exact local `src/fleet.ts` under the pinned Node/tsx argv |
| `src/manifest-check.ts` | `5e0e2834eb5be554a52a8ecf7d2b4f9b963b7350a998b759c19aa72b749ad68a` | the already byte-pinned non-product ESC diagnostic only |

The exact non-`*.test.*` non-product set is closed to:

| Non-product file | SHA-256 | Reachability constraint |
|---|---|---|
| `src/fleet-server-http-test-support.ts` | `85a3b74497a901146fd263dbb08e75eec9719e5c56de9a3911361a10373888f5` | reachable only from test entries and the two child fixtures below; its sole Node target is exact local `src/fleet.ts` |
| `src/fleet-server-shutdown-child.ts` | `3243f92a51cd634135bbc88be3dedf83ff65d3d454503e5c7738bc796bb5c38c` | reachable only from `fleet-server-shutdown.test.ts` and may reach the helper above |
| `src/fleet-hard-loss-runtime-child.ts` | `ad5d05ecb6992933d5bac637b165203bf5ff70fb4d3c6a411a979bd432492d17` | reachable only from `docker-workspace-controller.test.ts` and may reach the helper above |

No production entry may reach any of those three files. Other test-only loader users remain test code only,
and their complete closures and loader targets must reach neither **new Decision #54 owner**; a permitted
`fleet.ts` target may retain its historical Registry closure and does not thereby authorize the successor.
The new
crypto test is the sole test allowed to load the crypto owner through the exact query-keyed fresh-module
harness in work package A. A test helper becoming reachable from production, a loader target resolving to an
unlisted Decision #54 owner, a synthetic payload containing a new-owner signature, or a nonliteral loader
target outside an already pinned test control is a gate failure. Relative Node targets in the production TCB
are resolved from the exact named-script working directory `skeleton/runtime`; every named gate asserts that
directory before evaluating the frozen target. Invocation from another working directory is rejected rather
than interpreted as authority for a different file. Before any owner analysis, the owner gate itself requires
the trusted parent environment to omit exactly `NODE_OPTIONS`, `NODE_PATH`, `NODE_PRESERVE_SYMLINKS`,
`NODE_REPL_EXTERNAL_MODULE`, and `TSX_TSCONFIG_PATH`; presence, including an empty value, fails closed. No
other environment key is part of this Decision #54 precondition. Under that asserted precondition, the exact current TCB
may inherit `process.env`. This evidence does not claim those existing TCB files sanitize their own environment,
or defend a host process that was itself started with hostile preloads. Production source is additionally
forbidden from assigning, deleting, defining, or bulk-copying any of those five `process.env` keys; a permitted
TCB call must observe the same absent-key precondition immediately before spawn. Table-driven RED controls
supply or mutate each key and prove rejection before the gate evaluates or launches any child target.

This owner gate is a structural regression boundary over reviewed repository source and the pinned dependency
graph. It is not a sandbox for deliberately obfuscated malicious source, a compromised dependency, or an
already-compromised host, and it does not claim semantic-equivalence detection for a separately reimplemented
cryptographic algorithm. Within that trust boundary it proves exact owner inodes, exact authority signatures,
resolved entry closures, the closed loader APIs above, and mixed-install failure. Code review and dependency
integrity remain prerequisites rather than properties inferred from this test.

Production source may import only the currently resolved bare-package surface already present in the measured
graph: `@earendil-works/pi-agent-core`, `@earendil-works/pi-ai`,
`@earendil-works/pi-ai/api/openai-responses.lazy`, `@grpc/grpc-js`, `@grpc/proto-loader`, `better-sqlite3`,
and `yaml`; standard `node:` modules remain governed by the loader rules above. The host-capable
`@earendil-works/pi-agent-core/node` export, its `NodeExecutionEnv` symbol, any direct/deep alias of its
`harness/env/nodejs` implementation, and every new bare-package production specifier are rejected. Exact
test-only uses of `NodeExecutionEnv` remain outside the production allowlist and must not become reachable from
production. A RED control imports the public Node export from a production entry and proves rejection.

SQLite is not an unlisted native-loader escape. Every production `node:sqlite` construction must either omit
`allowExtension` (using Node's pinned default `false`) or set it to the literal `false`; literal `true`, a
nonliteral value, and an object spread or computed key that could override it are rejected. Production source
may not call or alias `DatabaseSync.loadExtension`,
`enableLoadExtension`, the `better-sqlite3` `loadExtension` method, or SQL `load_extension(...)`. RED controls
cover both drivers and the SQL function spelling. The `better-sqlite3` constructor option `nativeBinding` is
also forbidden in production, including computed/aliased construction within the stated AST trust boundary.
This is a source-owner gate only; it does not add a new database opener or claim global reopen credit.

The historical identity DDL owner set contains both `platform/registry-v7-core-schema.ts` and the monolithic
`platform/registry.ts`; the latter is not silently reduced to a consumer. `control-plane-authority.ts` is a
historical identity consumer and is forbidden from any successor-owner closure. The successor DDL owner is
only `platform/registry-identity-ingress-v12-schema.ts`. A source scan freezes those exact three files as the
only production sources containing the literal `CREATE TABLE platform_actor_identities`; a copied third owner
is a gate failure. Physical mixed-install tests use the composable historical core fragment as the historical
representative, while source reachability still treats both historical DDL owners as owners.

The crypto authority has the same copied-owner control. In production source, each of the exact literals
`agent-platform/identity-ingress-key-schedule/v2`,
`agent-platform/identity-ingress-key-verifier-key/v2`,
`agent-platform/provider-subject-lookup-key/v2`,
`agent-platform/web-auth-session-token-key/v2`, and
`agent-platform/web-auth-session-csrf-key/v2`, plus the public factory spelling
`createIdentityIngressCryptoV2`, may occur only in
`platform/identity-ingress-crypto-v2.ts`. The adjacent independent test is explicitly outside this production-
only signature scan. Copying the module, embedding its authority bytes in a worker/VM/data payload, splitting
it behind a forwarding production file, or adding a second production signature owner is a gate failure; an
executable RED control copies the proposed crypto source to a different production inode and proves rejection.
Signature uniqueness is evaluated over all **production-reachable source**, defined as the union of every
production entry's ownership closure, regardless of filename suffix. In addition, a production entry may not
have any `*.test.*` file in its proper dependency closure. Thus a copied owner hidden under a test filename and
then imported by production is rejected; executable RED controls prove that case for both schema and crypto.
The same signature scan reads every regular file under the deployable `skeleton/runtime/src` tree as raw bytes,
not only TS/JS parser inputs; symlinks and hardlinks are resolved by `(dev, ino)`, directories and
`node_modules` are excluded, and a read failure rejects the gate. Therefore a copied DDL, crypto domain, or
factory spelling in `.sql`, `.json`, Web/Worker text, or another asset cannot become an unscanned source. RED
controls add copied `.sql` and synthetic-module assets and prove rejection.

Until a later global-publication decision, the allowed ownership is closed:

- the crypto module is imported only by its adjacent pure test;
- the schema module is imported only by its adjacent Node test, its adjacent cross-driver test, and the
  replacement-exclusion test;
- no production barrel, package alias/export, `registry.ts`, `control-plane-authority.ts`, bootstrap,
  publication catalog, initializer, route, or UI module imports either new module; and
- no entry's complete resolved closure contains either historical Registry-v7 identity owner together with
  the successor identity
  schema owner, except the negative replacement-exclusion test itself.

“Imported only” is evaluated on each entry's **proper dependency closure**, not on its direct specifiers and
not on the entry's unavoidable self input. If a proper dependency closure contains the crypto owner, that
entry's inode must be exactly the adjacent crypto-test inode. If a proper dependency closure contains the
successor schema owner, that entry's inode must be exactly one of the Node test, cross-
driver test, or replacement-test inodes. Thus one forbidden upstream entry reaching only one new owner through
one or more intermediates fails even when no historical owner is present; mixed-generation rejection is an
additional ownership-closure rule, not the only transitive rule. Direct-importer sets are separately frozen to
the same owners so a helper cannot become an unlisted forwarding layer.

The closed scan also freezes package `imports`/`exports`, TypeScript `baseUrl`/`paths`, literal dynamic and
static import resolution, and resolved transitive bundle inputs so an alias cannot evade the owner list.

The replacement gate installs historical then successor and successor then historical under both SQLite
drivers and both `recursive_triggers=ON` and `OFF`. For each case it freezes the complete application-object
tuple before the second install, the complete tuple remaining at the exact failing statement, and the exact
duplicate `platform_actor_identities` error—not merely a count or regex substring. It proves the caller
transaction remains active after failure and outer rollback leaves the exact empty tuple. A successful mixed-
generation install, a different first duplicate, a vanished transaction, any hidden object loss/addition, or
nonempty rollback is a test failure. This is rejection evidence only; no migration or backward-compatibility
path is added.

Executable RED controls must fail the gate for: an upstream entry reaching the two owners only through two
different intermediates; a forbidden entry reaching **only crypto** or **only successor schema** through two
intermediates; a relative extension alias, percent/file URL, symlink, hardlink, bare-package symlink, or nested
package/tsconfig alias; literal dynamic/require/import-assignment owner loading; a production barrel, Registry/
control-plane/bootstrap/catalog/initializer/route/UI importer; crypto↔schema imports; copied identity DDL and
copied crypto owners; a Worker URL, child-process fork or Node `--import`/entry target, VM
`SourceTextModule`/`runInThisContext`, module registration hook, `process.getBuiltinModule`/`dlopen`, and
`node:cluster` fork, programmatic `node:test` file runner, `data:` synthetic module aimed at either owner, or
`tsx/esm/api` or `tsx/cjs/api`, REPL/inspector evaluation, CommonJS `module.require`/`Module._load`/`runMain`,
`process.binding`/`process._linkedBinding`, `process.execve`, each of the five forbidden environment keys, a
test-support loader newly reachable from production, the host-capable `@earendil-works/pi-agent-core/node`
export, SQLite extension loading, `process.chdir`/`process.loadEnvFile`, a production entry importing a copied owner through a
`*.test.*` filename, or copied owner bytes in a non-TS asset.
Positive controls mutate a copied historical schema with an earlier/different collision and prove the exact
tuple/error assertions are load-bearing. A control also proves every production loader-TCB hash and permitted
target class above is load-bearing rather than documentary.

Adding the cross-driver test also requires an exact update to the closed `better-sqlite3` source allowlist in
`control-plane-publication-kernel.test.ts`. The production crypto and schema modules remain absent from that
allowlist.

## 6. Work package D — named and adjacent regression gates

After confirmation, add exactly two scripts to `skeleton/runtime/package.json` unless the accepted packet
pins different names:

```json
"identity-ingress-crypto-v2": "node --import tsx --test src/platform/identity-ingress-crypto-v2.test.ts",
"registry-identity-ingress-v12-schema": "node --import tsx --test src/platform/registry-identity-ingress-v12-schema.test.ts src/platform/registry-identity-ingress-v12-schema-cross-driver.test.ts"
```

The same key-only patch also replaces exactly these two existing script values so importer-relative package
resolution is real under Node 24:

```json
"registry-v7-replacement-exclusion": "node --experimental-import-meta-resolve --import tsx --test src/platform/registry-v7-replacement-exclusion.test.ts",
"sqlite-publication-foundation": "node --experimental-import-meta-resolve --import tsx --test src/platform/control-plane-publication-bootstrap.test.ts src/platform/control-plane-publication-kernel.test.ts src/platform/registry-v7-replacement-exclusion.test.ts src/platform/sqlite-driver-conformance.test.ts src/platform/sqlite-publication-handoff.test.ts src/platform/sqlite-control-plane-roles.test.ts"
```

No other script, dependency, or lockfile byte changes. The replacement test asserts at startup that its two-
package control resolves differently by supplied importer, so an ignored flag/parent argument fails loudly.

From `skeleton/runtime`, run work-package gates first, then the source-owner and adjacent suites:

```sh
npm run --silent identity-ingress-crypto-v2
npm run --silent registry-identity-ingress-v12-schema
npm run --silent registry-v7-replacement-exclusion
npm run --silent sqlite-publication-foundation
npm run --silent fresh-v12-schema-root
npm run --silent service-principal-namespace-v12-schema
npm run --silent service-principal-seed-v1
npm run --silent registry-configuration-c-v12-schema
npm run --silent registry-configuration-v2
npm run --silent registry-agent-assets-v12-schema
npm run --silent registry-agent-assets-v2
npm run --silent verified-web-boundaries
npm run --silent platform-registry
npm run --silent typecheck
```

The runner records command, exit code, and exact pass/skip/todo counts from current bytes. A pre-existing or
new skip/todo is not silently treated as proof. Run `git diff --check` over the complete scoped diff and
re-extract every production SQL/constant length and SHA-256 from disk rather than from copied review text.

Adjacent historical tests may be updated only where a closed source allowlist must acknowledge a new test
file. A failing historical behavior test is not authorization to wire compatibility code, readers, writers,
or product consumers into this slice.

## 7. Work package E — independent review and documentation landing

After all implementation and regression gates are green, an independent reviewer who did not author the
change reviews the exact current bytes. The reviewer receives the accepted confirmation/draft hashes, the
scoped file list, gate transcripts, and a clean re-extraction of exports, imports, crypto constants/vectors,
SQL inventory, and SQL hashes. Review must attack at least:

1. a draft/hash mismatch or an expectation derived from production code;
2. a secret-source, SQL, driver, Registry, route, or global-publication boundary leak;
3. a cryptographic framing/domain/credential alias or cross-context acceptance;
4. a REPLACE/UPSERT/recursive-trigger/FK-timing path that bypasses history or completeness; and
5. a direct, transitive, alias, symlink, hardlink, or mixed-generation source-owner escape.

Every P0–P3 finding is fixed and the complete gate/review cycle rerun before a local verdict is recorded.
The repository-required current-byte Fable review remains a separate mandatory gate; an internal review must
not be relabeled as that evidence.

Documentation lands in two evidence-ordered steps:

1. only after explicit Boss confirmation, add Decision #54's accepted hash-pinned semantic/physical contract
   to `docs/decisions.md` and mark the older preparation packet as superseded research without deleting it;
2. only after implementation and independent review, append exact local gate counts/verdicts to that decision,
   update `docs/falsified.md` only with claims actually falsified by executable evidence, and synchronize any
   living-spec status line without claiming product integration.

This blueprint itself is the only deliverable in the current research task. It does not authorize edits to
`docs/decisions.md`, `docs/falsified.md`, living specs, package scripts, or source files now.

## 8. Explicit exclusions and definition of local completion

Even after all future work packages pass, the implementation credit is limited to one pure crypto module and
one exact local four-table schema fragment with local assertion, dual-driver, ownership, and replacement
evidence. It explicitly excludes:

- SQL readers and writers, identifier/randomness issuance, idempotency, and mutation capabilities;
- OIDC transaction persistence, callback/login/logout/refresh HTTP routes, cookies, and provider adapters;
- key-source adapters, online rotation, initializer, reopen, global manifest/catalog, marker, and publisher;
- conversation state, Agent allowlists/white lists, interaction/admin grants, actor assertions and assertion
  consumption, Agent/configuration, Session/binding, policy/action audit, and reverse-totality carriers;
- Admin API, CLI wiring, connection/token configuration UI, Agent/Skill administration UI, Runtime
  invocation, Stage 04, and O12 completion credit; and
- migration, fallback, aliases, dual read/write, or any backward-compatibility surface.

Local completion requires all accepted hashes to match, both new TDD gates and all listed adjacent gates to
pass, mixed-generation ownership to fail closed, independent review to report zero unresolved P0–P3, and the
bounded documentation evidence to land. None of those facts alone proves an end-to-end login or a user-visible
Web feature.

## 9. Adversarial review of this plan

The plan was attacked before delivery. The highest-risk failure modes and the controls retained are:

- **Floating-draft implementation:** current proposal bytes could silently become expected values. Work is
  blocked on later Boss-accepted SHA-256 pins, and every expectation is re-extracted from those pins.
- **Fake independent crypto goldens:** production framing could generate both actual and expected values.
  The test carries complete hard-coded messages and a separate reference implementation.
- **A local fragment becoming a second live Registry owner:** an innocent import could bundle historical and
  successor schemas. Every source entry is checked without a direct-import prefilter against both historical
  DDL owners; esbuild resolution, bare-specifier resolution, inode identity, loader/config closure, copied-DDL
  ownership, and exact opposite-order rollback evidence fail it.
- **One-driver or recursive-trigger blind spots:** a green Node-only install could hide SQLite conflict
  behavior. The full corpus runs under both drivers and both recursive-trigger settings.
- **Accidental product-credit inflation:** local schema/crypto proof could be described as login, policy, or UI
  completion. The landing sequence and exclusion list preserve zero product, Stage 04, and O12 credit.
- **Closed-allowlist regression:** the new `better-sqlite3` test could fail the publication foundation or tempt
  a production driver import. The exact test-only allowlist update and adjacent publication gate are mandatory.

Disposition: `HOLD_FOR_FUTURE_EXACT_BOSS_CONFIRMATION — ZERO PRODUCTION OR LIVE-DOC CHANGES AUTHORIZED`.
