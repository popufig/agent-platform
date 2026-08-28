# Decision #53 unified exact confirmation packet: Agent asset schema and v2 codecs

**Status:** `[U] EXACT CONFIRMATION REQUIRED — DO NOT IMPLEMENT.` This is the sole current confirmation
surface for Decision #53. It is not an accepted decision, production specification, implementation result,
or permission to edit schema/codec code. Accepted text belongs in `docs/decisions.md` only after Boss
confirms the exact branch below.

This packet supersedes the status, API, vectors, counts, and implementation-credit wording in
[`decision-53-asset-parent-confirmation-packet.md`](decision-53-asset-parent-confirmation-packet.md). That
older packet is retained only as `[R]` direction-setting evidence. The three exact drafts named here are
normative inputs to this confirmation packet at their stated SHA-256 values; any byte change requires a new
hash and review before confirmation.

## 1. What has already been selected

Boss directed work along all six recommended high-level branches on 2026-08-13. This packet does not reopen
them:

1. the asset parent records actor id, actor assertion id, and executor service-principal id;
2. the assertion vocabulary gains exact Agent-scoped action `ASSET_PUBLISH`;
3. Skill rows omit redundant `file_byte_size`; `length(file_content)` is the sole byte-size authority;
4. Tool and Skill use fresh v2 digest domains, never historical v1 or a mixed v1/v2 authority;
5. Tool placeholders are strict unspaced `{{name}}`, with unmatched/overlapping double braces rejected; and
6. Tool parameters remain scalar-only while rendered-value/request validation stays at the later Runtime
   invocation boundary.

The remaining confirmation is deliberately narrow: exact schema bytes, exact pure-codec contracts, and one
source-layout choice. It does not authorize the later publication writer or product route.

## 2. Exact physical schema branch

**Recommended:** accept the exact contents of
[`decision-53-exact-schema-draft.md`](decision-53-exact-schema-draft.md), SHA-256
`36e8ff1b13adbdfe4453bd5b87f91c94840d5127a5ff31207319da7ba797449a`.

The accepted local physical surface would be exactly three `STRICT, WITHOUT ROWID` tables followed by
eleven triggers, with no application-owned index:

1. `platform_tool_manifest_version_content`
2. `platform_skill_version_files`
3. `platform_agent_asset_versions`
4. `platform_tool_manifest_version_content_no_replace`
5. `platform_tool_manifest_version_content_immutable`
6. `platform_tool_manifest_version_content_retained`
7. `platform_skill_version_files_no_replace`
8. `platform_skill_version_files_immutable`
9. `platform_skill_version_files_retained`
10. `platform_agent_asset_versions_no_replace`
11. `platform_agent_asset_versions_immutable`
12. `platform_agent_asset_versions_retained`
13. `platform_agent_asset_versions_creator_scope`
14. `platform_agent_asset_versions_content_complete`

The draft freezes every column, CHECK, PK/UNIQUE domain, FK tuple/timing, trigger predicate/message, SQL byte,
object order, fragment/assertion API, and test-only external-parent interface. Its implementation module is
exactly `skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts`; its named two-driver gate is
`registry-agent-assets-v12-schema`.

The fixture Agent/assertion/service parents remain unowned interfaces. In particular, namespace membership
does not authenticate a service, a child-side BINARY declaration cannot repair a future NOCASE parent key,
and the local `creator_scope` guard is not an actor-audit reverse edge.

## 3. Exact Tool-v2 branch

**Recommended:** accept the exact contents of
[`decision-53-exact-tool-draft.md`](decision-53-exact-tool-draft.md), SHA-256
`b9048204f55b7bbe323984db37d87c32a2ae9c316fa65deba20f62be3fd4995c`, including these eight currently
unaccepted implementation-visible branches:

1. export the kind-specific `acceptCanonicalToolManifestV2(value: unknown)` provenance acceptor;
2. expose typed `(code,path,reason)` errors with the exact non-URI `#` diagnostic JSON Pointer spelling;
3. accept only tree-shaped plain data and reject repeated composite identity as well as cycles;
4. retain lone braces as data while rejecting unmatched, nested, whitespace, overlapping, or triple-close
   double-brace forms;
5. use the versioned `RegistryToolManifestV2` semantic surface rather than historical `ToolManifest`;
6. freeze the exact multi-defect diagnostic precedence in the draft;
7. freeze its null-prototype/frozen-array/fresh-byte-copy output shape; and
8. perform exact escaped-byte preflight under the 1,048,576-byte aggregate cap before allocating aggregate
   or final JSON/message output. A fixed 1..32-byte captured intrinsic number-spelling scratch may exist only
   for one scalar and is immediately discarded; no cross-element spelling or aggregate fragment is retained.

This branch includes T1–T5 in full: canonical JSON, complete framed-message hex, lengths, and SHA-256. It
also includes the exact caller/stored error split, private provenance, bounded raw stored-byte capture,
canonical re-emission, and stored parser. It does not include rendered Tool invocation semantics.

## 4. Exact Skill-v2 branch

**Recommended:** accept the exact contents of
[`decision-53-exact-skill-draft.md`](decision-53-exact-skill-draft.md), SHA-256
`881fb0aa964d25c1a7ffcd6ed8a2398f3527c4059414d7da3abad43816d6c327`, including these ten currently
unaccepted implementation-visible branches:

1. stored rows pass raw `filePathBytes: Uint8Array`, never driver-decoded `filePath: string`;
2. parse only the draft's closed scalar YAML-1.2-compatible frontmatter subset;
3. strip only the exact frontmatter envelope and never trim the Markdown body;
4. preserve `allowed-tools` declaration order and reject duplicates;
5. treat absent `disable-model-invocation` as semantic false while retaining different raw asset identity
   from explicit false;
6. require root `SKILL.md` mode `0444`;
7. reject U+FEFF in every file path;
8. share Tool-v2's typed error/path contract while exporting disjoint
   `acceptCanonicalSkillVersionV2(value: unknown)` provenance;
9. freeze the exact null-prototype token/file records, frozen arrays/functions, and fresh byte-copy shape; and
10. freeze caller-original-index and stored-row multi-defect topology precedence exactly as the draft states.

This branch includes S1–S7 in full: exact input rows/content hex, complete framed-message hex, lengths, and
SHA-256. It includes bounded-before-copy byte views, deterministic UTF-8 path sorting, exact metadata/body
semantics, and the raw stored parser. It does not grant a sandbox loader or Runtime execution contract.

## 5. Exact shared codec layout

**Recommended:** implement both codec branches in one new module,
`skeleton/runtime/src/platform/registry-agent-assets-v2.ts`, with its independent test at
`skeleton/runtime/src/platform/registry-agent-assets-v2.test.ts` and named gate
`registry-agent-assets-v2`.

The module owns the single exported error class and two disjoint closure-private provenance maps. Tool and
Skill acceptors never accept the other kind. There is no union acceptor, legacy alias, v1 parser, SQL import,
driver import, writer capability, Runtime Tool import, or compatibility fallback. Splitting the module or
adding a union dispatcher would change the provenance/import contract and therefore requires a later Boss
decision rather than an implementation convenience.

## 6. Explicitly excluded work and credit

Confirmation would authorize landing Decision #53 in active documentation and then TDD implementation of
only:

- the exact fourteen-object local schema fragment and local schema assertion;
- the shared pure Tool/Skill v2 codec, kind-specific acceptors, and pure stored parsers; and
- their named local, independent-hasher, hostile-input, two-driver, import-owner, typecheck, and adjacent
  regression gates.

It does **not** freeze or authorize a fixed SQL asset reader/query, trusted publication writer, content-key
idempotency transaction, actor-audit carrier/reverse totality, authorization capability, identifier minting,
database-time capture, global manifest, marker, initializer, completed reopen, configuration writer,
Session/Runtime invocation, Admin API/UI, Stage 04, or O12 credit. The earlier preparation packet's “local
fixed reader” wording is superseded: `parseStoredToolManifestV2` and `parseStoredSkillVersionV2` are pure
byte/row parsers, not SQL readers.

No historical Registry asset table, v1 digest, old `ToolManifest`, `filePath: string` stored seam, redundant
Skill size, migration, alias, dual reader, or fallback may be added. Fresh final-v12 publication remains the
only target.

## 7. Measured proposal evidence

The following is disposable research evidence, not current-byte implementation evidence:

- all fourteen schema SQL fence payload lengths and SHA-256 values were re-extracted exactly;
- all fourteen objects installed under Node SQLite 3.51.3 and better-sqlite3/SQLite 3.53.4, with positive
  Tool/Skill parent-last commits and selected replacement/history/deferred-FK attacks;
- Tool T1–T5 independently reproduced 5/5 in Node and Python, including complete message bytes and digests;
- Skill S1–S7 independently reproduced 7/7 in Node and Python, including complete message bytes and digests;
- the drafts reject implementation credit, compatibility, SQL-reader inference, writer/audit inference, and
  global/product inference.

After confirmation, checked-in production code and genuinely independent test encoders must reproduce every
byte; these scratch calculations cannot substitute for those gates.

## 8. Adversarial review and confirmation request

The most likely failure modes attacked before presenting this packet were:

1. **Competing authority documents:** the old preparation packet contained obsolete API/vectors/counts. It
   is now explicitly `[R]` and superseded by this single hash-pinned surface.
2. **False reader credit:** pure stored parsers were being conflated with an unfrozen fixed SQL reader. That
   reader and all reopen credit are now excluded.
3. **Aggregate allocation amplification:** individually valid Tool enum strings could total hundreds of MiB
   before a final 1 MiB check. Exact no-aggregate-output preflight now rejects before aggregate allocation.
4. **Lossy stored paths/body semantics:** Skill now receives raw path bytes, fatally round-trips them, and
   preserves the body without trim under a closed frontmatter grammar.
5. **Replacement/provenance bypass:** all schema conflict domains have explicit guards, all three tables are
   `WITHOUT ROWID`, and structural/frozen look-alikes do not satisfy kind-specific private provenance.

Current proposal disposition, before Boss confirmation:

- P0: 0 known contradiction;
- P1: 0 hidden blocker after the corrections above;
- P2: 20 deliberate confirmation items: exact schema bytes, eight Tool branches, ten Skill branches, and the
  shared-module layout are presented together as one recommended exact contract rather than silently chosen;
- P3: 0 known current editorial/golden defect, subject to final independent current-hash review.

The Tool draft labels its unaccepted public provenance acceptor as P1 because omitting it would block a
future consumer boundary. In this confirmation packet it is the first of eight explicit Tool choices and is
therefore counted among the 20 deliberate confirmation items; it is not being downgraded or omitted.

**Verdict:** `READY_FOR_BOSS_EXACT_CONFIRMATION / DO_NOT IMPLEMENT`.

The one requested decision is: confirm the complete recommended exact branch in sections 2–5 as Decision
#53, and authorize the bounded landing sequence in section 6.
