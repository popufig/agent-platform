# Decision #53 preparation packet: final Agent asset parent and v2 content codecs

**Status:** `[R] SUPERSEDED DIRECTION PACKET — DO NOT IMPLEMENT.` Boss selected the six recommended
high-level directions in this packet on 2026-08-13. The sole current exact confirmation surface is
[`decision-53-exact-confirmation-packet.md`](decision-53-exact-confirmation-packet.md). The body below is
retained only as historical proposal evidence; its API, vectors, counts, status, and implementation-credit
wording are not current and must not be implemented.

## 1. Confirmation surface

The recommended branch freezes one fresh local authority with three `STRICT, WITHOUT ROWID` tables,
fourteen application-owned schema objects, schema-specific Tool and Skill canonicalization, and explicit
binary v2 digest framing. It carries forward only the accepted semantics of immutable Agent ownership,
bounded validation, exact-content idempotency, service-principal attribution, and Decision #51's BINARY
five-column parent interface. It copies no historical Registry-v7 DDL or digest bytes.

Boss must explicitly confirm these six choices:

1. **Recommended:** the asset parent carries actor id, actor assertion id, and executor service-principal id.
   The alternative stores only the service attribution and leaves actor authority entirely to a later audit
   carrier.
2. **Recommended:** add the exact Agent-scoped assertion action `ASSET_PUBLISH`. Decision #52 did not accept
   that action.
3. **Recommended:** omit the redundant Skill `file_byte_size`; `length(file_content)` is the sole byte-count
   authority. The alternative stores and guards a second size scalar.
4. **Recommended:** use the fresh Tool-manifest-v2 and Skill-version-v2 domains below. The alternative must
   separately re-accept both historical v1 domains; a mixed v1/v2 authority is rejected.
5. **Recommended:** freeze the exact Tool-v2 grammar and bounds below, including strict unspaced `{{name}}`
   placeholders and rejection of unmatched double braces. Preserving historical whitespace-tolerant or
   literal-brace behavior would require a different escape grammar and new vectors.
6. **Recommended:** keep Tool-v2 parameters scalar-only and keep rendered invocation-size/value validation at
   the Runtime request boundary. Adding per-parameter runtime constraints to the asset schema changes the
   canonical JSON domain and every Tool vector.

The actor-audit table and its reverse-completeness graph remain a separate Boss decision. Confirmation of
the six choices would freeze the recommended direction and byte domains only. It would **not** authorize
schema or codec implementation: a subsequent exact-byte packet must first supply complete DDL/CHECK/trigger
SQL plus the complete Tool and Skill semantic-validator grammar. It also does not authorize a trusted
publication writer, product route, marker, initializer, or completed reopen.

## 2. Exact recommended table shapes

Every semantic TEXT key is `COLLATE BINARY`. A bounded TEXT field means genuine SQLite TEXT, the stated
stored UTF-8 byte range, and no NUL. Fixed identifiers use the accepted exact prefix, `_`, and 22 base64url
ASCII bytes. A SHA-256 spelling is exactly 64 lowercase hexadecimal ASCII bytes.

### `platform_tool_manifest_version_content`

Exact column order:

```text
org_id           TEXT COLLATE BINARY NOT NULL
agent_id         TEXT COLLATE BINARY NOT NULL
asset_version_id TEXT COLLATE BINARY NOT NULL
asset_kind       TEXT COLLATE BINARY NOT NULL
manifest_json    TEXT COLLATE BINARY NOT NULL
```

- `org_id`: 1..1,024 bytes; `agent_id`: exact `agt_...`; `asset_version_id`: exact `tmv_...`.
- `asset_kind = 'TOOL_MANIFEST'`.
- `manifest_json`: JSON1-valid, 1..1,048,576 stored bytes, no NUL. SQL validity is only a backstop; the v2
  codec owns canonical UTF-8 bytes.
- Sole key: `PRIMARY KEY(org_id, agent_id, asset_version_id)`.
- Deferred child-to-future-parent FK `(org_id, agent_id, asset_version_id, asset_kind)` to the matching
  four-column key of `platform_agent_asset_versions`.

### `platform_skill_version_files`

Exact column order:

```text
org_id           TEXT COLLATE BINARY NOT NULL
agent_id         TEXT COLLATE BINARY NOT NULL
asset_version_id TEXT COLLATE BINARY NOT NULL
asset_kind       TEXT COLLATE BINARY NOT NULL
file_ordinal     INTEGER NOT NULL
file_path        TEXT COLLATE BINARY NOT NULL
file_mode        INTEGER NOT NULL
file_content     BLOB NOT NULL
```

- `asset_version_id` is exact `skv_...`; `asset_kind = 'SKILL'`; ordinal is `0..1023`.
- Path is 1..1,024 stored bytes. Full NFC/POSIX semantics are codec-enforced.
- Mode is decimal `292` (`0444`) or `365` (`0555`). Content is a genuine BLOB of 0..1,048,576 bytes.
- `PRIMARY KEY(org_id, agent_id, asset_version_id, file_ordinal)` and
  `UNIQUE(org_id, agent_id, asset_version_id, file_path)` are its only conflict domains.
- The four-column FK to the future asset parent is `DEFERRABLE INITIALLY DEFERRED`.
- There is no `file_byte_size` column.

### `platform_agent_asset_versions`

Exact column order:

```text
org_id                           TEXT COLLATE BINARY NOT NULL
agent_id                         TEXT COLLATE BINARY NOT NULL
asset_version_id                 TEXT COLLATE BINARY NOT NULL
asset_kind                       TEXT COLLATE BINARY NOT NULL
asset_digest                     TEXT COLLATE BINARY NOT NULL
file_count                       INTEGER NOT NULL
byte_size                        INTEGER NOT NULL
created_by_actor_id              TEXT COLLATE BINARY NOT NULL
created_by_actor_assertion_id    TEXT COLLATE BINARY NOT NULL
created_by_service_principal_id  TEXT COLLATE BINARY NOT NULL
created_trace_id                 TEXT COLLATE BINARY NOT NULL
created_at_ms                    INTEGER NOT NULL
```

- Tool rows require `tmv_...`, `file_count = 1`, and `byte_size` in `1..1,048,576`.
- Skill rows require `skv_...`, `file_count` in `1..1,024`, and `byte_size` in `1..16,777,216`.
- `created_by_actor_id`, assertion id, and trace use exact `act_...`, `asn_...`, and `trc_...` domains.
- Service principal is bounded TEXT 1..1,024 bytes. `created_at_ms` is a nonnegative INTEGER.

Keys in declaration order:

```text
PRIMARY KEY(org_id, agent_id, asset_version_id)
UNIQUE(asset_version_id)
UNIQUE(created_by_actor_assertion_id)
UNIQUE(org_id, agent_id, asset_version_id, asset_kind)
UNIQUE(org_id, agent_id, asset_version_id, asset_kind, asset_digest)
UNIQUE(org_id, agent_id, asset_kind, asset_digest)
```

The last key is the sole content-idempotency selector. The five-column key is the exact immediate parent
interface required by Decision #51. Immediate FKs target exact Agent identity, the future BINARY assertion-id
key, and `platform_service_principals(service_principal_id)`. This packet does not authorize using the
historical Agent or assertion tables.

## 3. Exact local object inventory and guards

The local manifest contains exactly fourteen application-owned objects in this order:

```text
platform_tool_manifest_version_content
platform_skill_version_files
platform_agent_asset_versions
platform_tool_manifest_version_content_no_replace
platform_tool_manifest_version_content_immutable
platform_tool_manifest_version_content_retained
platform_skill_version_files_no_replace
platform_skill_version_files_immutable
platform_skill_version_files_retained
platform_agent_asset_versions_no_replace
platform_agent_asset_versions_immutable
platform_agent_asset_versions_retained
platform_agent_asset_versions_creator_scope
platform_agent_asset_versions_content_complete
```

There is no application-owned index; table `UNIQUE` clauses create SQLite-owned autoindexes whose exact
columns and BINARY collations remain part of schema assertion and reopen.

- Tool `no_replace` rejects an existing exact child PK or any child insert after its parent exists. Message:
  `Registry Tool-manifest content is sealed or cannot be replaced`.
- Skill `no_replace` rejects a parent-already-exists state, its PK, or its path-UNIQUE conflict. Message:
  `Registry Skill files are sealed or cannot be replaced`.
- Child `immutable` and `retained` guards unconditionally reject all UPDATE and DELETE spellings.
- Parent `no_replace` has one explicit BINARY arm for every six conflict domains listed above. Message:
  `Registry Agent asset versions cannot be replaced`.
- Parent `immutable` and `retained` unconditionally reject all UPDATE and DELETE spellings.
- `creator_scope` requires an ACTIVE exact Agent and an already-existing assertion matching assertion id,
  organization, actor, `ASSET_PUBLISH`, Agent, null Session, null application, null conversation, and trace.
  Message: `Registry Agent asset creator scope mismatch`. The service FK is attribution vocabulary; only a
  factory-owned writer can establish authenticated service context.
- `content_complete` requires one exact Tool child and byte size equal to raw JSON bytes, or a dense Skill
  ordinal interval whose count and sum of `length(file_content)` equal the parent. Message:
  `Registry Agent asset content is incomplete`.

All trigger identity comparisons are explicitly BINARY. Correctness does not depend on trigger execution
order, conflict spelling, or `recursive_triggers`.

## 4. Tool-manifest-v2 codec

After exact plain-data capture and declarative Tool validation, emit schema-specific JSON without whitespace.
Root key order is `name,label,description,parameters,run`. Parameters use `type,properties,required`; omit an
absent/empty `required`, sort required names and property names by UTF-8 bytes. Each property emits
`type,description,enum`, omitting absent optionals and preserving enum order. `run` has exactly one of
`exec|read|write`; exec emits `argv,cwd,timeout`, read `path,maxLines`, and write `path,content`, omitting
absent optionals. Strings and finite numbers use ECMAScript JSON spelling. Reject lone surrogates, nonfinite
numbers, accessors, symbols, sparse/extra arrays, non-plain objects, cycles, and coercion.

### Exact Tool-manifest-v2 semantic grammar

Input is recursively Proxy-free plain data. Records have exactly `Object.prototype` or null; arrays are
genuine dense arrays with only `length` and enumerable own index data properties; every field is an
enumerable own data property. Reject accessors, symbols, functions, `undefined`, bigint, cycles, inherited
fields, holes/side properties, coercion, and unknown keys before reading semantic values. Take owned snapshots
and perform no normalization.

Every string is well-formed Unicode, has no NUL, and is UTF-8-byte bounded. “Nonblank” means it contains a
scalar outside exactly `U+0009..000D,U+0020,U+0085,U+00A0,U+1680,U+2000..200A,U+2028,U+2029,U+202F,U+205F,U+3000`.
Other controls and non-NFC spellings are retained.

- Root is exactly `name,label,description,parameters,run`.
- `name` matches `/^[a-z][a-z0-9_]{0,63}$/`; label is nonblank and 1..256 bytes; description is nonblank and
  1..16,384 bytes.
- Parameters are exactly `type,properties` plus optional `required`; type is literal `object`.
- Properties contain 0..256 own entries. Names match `/^[A-Za-z_][A-Za-z0-9_]{0,63}$/`, including own
  `__proto__` and `constructor`. Each value is exact required `type` plus optional `description,enum`.
- Type is `string|number|integer|boolean`. A present description is nonblank and 1..4,096 bytes.
- Enum, when present, is a dense 1..256 declaration-ordered array. String values are 0..4,096 bytes; booleans
  are exact; numbers are finite binary64 values other than negative zero; integers are safe integers in
  `[-9007199254740991,9007199254740991]` other than negative zero. Values match the declared type; integer-valued
  numbers are valid for `number`. Reject duplicates by exact canonical scalar spelling.
- Required, when present, is a dense 0..256 array of unique exact property names. Absent and empty have one
  semantic value and canonical emission omits both.
- Run has exactly one `exec|read|write` arm. Exec has required `argv`, optional `cwd,timeout`; argv has 1..256
  strings, element zero nonblank 1..4,096 bytes, later elements 0..4,096 bytes, and total template bytes at
  most 65,536. Cwd is nonblank 1..4,096 bytes; timeout is integer seconds `1..4294967295`.
- Read has required nonblank path 1..4,096 bytes and optional integer `maxLines` `1..4294967295`.
- Write has exact required path/content; path is nonblank 1..4,096 bytes and content is 0..1,048,576 bytes.
- Final canonical `manifest_json` is 1..1,048,576 bytes even if every individual field is valid.

A placeholder is exactly `{{` plus one parameter name plus `}}`, with no whitespace or escape form. Every
occurrence of either delimiter belongs to exactly one non-overlapping placeholder; reject malformed, nested,
unmatched, or empty forms. Placeholders may repeat in argv, cwd, read path, write path, or write content. Each
referenced name is an exact own property in required; a required property need not be interpolated. Runtime
separately rejects missing/null/object/nonfinite/NUL values and empty rendered executable/path authority under
its accepted request-size contract.

Validation order is root safety/shape, root scalars, parameter shape/count, properties in UTF-8-name order,
required, run arm, placeholder scan, then canonical emission/final bound. Caller failures map to
`INVALID_TOOL_MANIFEST` with a stable path; stored decode/JSON/semantic/canonical/digest disagreement maps to
`CORRUPT_STORED_ASSET`; token provenance failure maps to `INVALID_ASSET_TOKEN`.

Canonical JSON ignores input member order. It uses the fixed key order already stated, sorts property and
required names by unsigned UTF-8 bytes, and retains argv/enum order. Emit no BOM, whitespace, or final newline.
Escape quote/backslash; use `\b|\t|\n|\f|\r`; use lowercase `\u00xx` for other C0; emit other scalars literally,
including U+2028/U+2029 and `/`. Booleans are literal; numbers use ECMAScript `JSON.stringify` binary64
spelling. Negative zero is rejected, not canonicalized.

T4/T5 number and bound vectors remain proposal candidates pending independent byte verification:

```text
T4 JSON 403 bytes; message 439 bytes;
d459df47c34c9a5f14b2f6954030bdbfe4d9c5141141ae81620c03c52fab492c
T5 JSON 225 bytes; message 261 bytes;
81eb462de7f95d63759dff9200e1df1eb365933f5c9fd4c8146bd7a78366b25b
```

```text
tool_message =
  ASCII("agent-platform/tool-manifest/v2") || 00 ||
  u32be(json_utf8.length) || json_utf8
asset_digest = lowercase_hex(SHA256(tool_message))
```

Normative candidate vectors after confirmation and checked-in independent reproduction:

### T1

JSON (146 bytes):

```json
{"name":"readme","label":"Read me","description":"Read a file","parameters":{"type":"object","properties":{}},"run":{"read":{"path":"README.md"}}}
```

Message hex:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000000927b226e616d65223a22726561646d65222c226c6162656c223a2252656164206d65222c226465736372697074696f6e223a225265616420612066696c65222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b7d7d2c2272756e223a7b2272656164223a7b2270617468223a22524541444d452e6d64227d7d7d
```

Digest: `8f9dce2b26b6d95ecbf8fe4ae072b1f03ced073ec79c4080e170c267deff9a70`.

### T2

JSON (333 bytes):

```json
{"name":"count_lines","label":"Count\nlines 😀","description":"Counts \"lines\"\tabc","parameters":{"type":"object","properties":{"mode":{"type":"string","enum":["fast","safe"]},"path":{"type":"string","description":"File path"}},"required":["mode","path"]},"run":{"exec":{"argv":["wc","-l","{{path}}"],"cwd":"work","timeout":30}}}
```

Message hex:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f7632000000014d7b226e616d65223a22636f756e745f6c696e6573222c226c6162656c223a22436f756e745c6e6c696e657320f09f9880222c226465736372697074696f6e223a22436f756e7473205c226c696e65735c225c74616263222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b226d6f6465223a7b2274797065223a22737472696e67222c22656e756d223a5b2266617374222c2273616665225d7d2c2270617468223a7b2274797065223a22737472696e67222c226465736372697074696f6e223a2246696c652070617468227d7d2c227265717569726564223a5b226d6f6465222c2270617468225d7d2c2272756e223a7b2265786563223a7b2261726776223a5b227763222c222d6c222c227b7b706174687d7d225d2c22637764223a22776f726b222c2274696d656f7574223a33307d7d7d
```

Digest: `bf75dd7a77d5260388491a0a13861362327d302ed3d5427076db2d65b52ff22a`.

### T3

JSON (221 bytes):

```json
{"name":"write_note","label":"Write","description":"Write a note","parameters":{"type":"object","properties":{"text":{"type":"string"}},"required":["text"]},"run":{"write":{"path":"notes/out.txt","content":"{{text}}\n"}}}
```

Message hex:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000000dd7b226e616d65223a2277726974655f6e6f7465222c226c6162656c223a225772697465222c226465736372697074696f6e223a2257726974652061206e6f7465222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b2274657874223a7b2274797065223a22737472696e67227d7d2c227265717569726564223a5b2274657874225d7d2c2272756e223a7b227772697465223a7b2270617468223a226e6f7465732f6f75742e747874222c22636f6e74656e74223a227b7b746578747d7d5c6e227d7d7d
```

Digest: `c9ac656fc70b8b264e3d7d082752e0e79c514f0176dc7c3cca73abc9b7e05d96`.

## 5. Skill-version-v2 codec

Capture 1..1,024 exact plain file objects with genuine fixed, non-shared owned bytes. Each file is at most
1 MiB and the total at most 16 MiB. Paths are well-formed NFC Unicode, relative normalized POSIX, contain no
NUL, backslash, control, empty, dot, or dot-dot component, use at most 32 components of at most 255 bytes,
and are at most 1,024 bytes. Reject duplicate and file/directory-prefix collisions, more than 2,048 derived
directories, and root `.gitignore`, `.ignore`, or `.fdignore`. Require root `SKILL.md`; mode is exactly 0444
or 0555. Sort files by raw UTF-8 path bytes and assign ordinals `0..n-1`.

`SKILL.md` is fatal UTF-8 with no BOM or NUL. CRLF/CR normalization is semantic parsing only and never changes
stored/hash bytes. YAML is a 1.2 mapping with unique string keys, no alias, anchor, merge, or custom tag,
exact required `name,description`, and optional `allowed-tools,disable-model-invocation`, under the accepted
name/description/tool constraints.

`[U]` Before implementation, the exact Skill validator must still freeze frontmatter delimiters, scalar and
collection grammar, every name/description/tool bound, `allowed-tools` ordering and duplicate policy,
`disable-model-invocation` defaulting, and the precise derived `content` newline/trim algorithm. Historical
Skill parsing code is not selected by this preparation packet.

```text
skill_message =
  ASCII("agent-platform/skill-version/v2") || 00 || u32be(file_count) || file*
file =
  u32be(ordinal) || u32be(path_utf8.length) || path_utf8 ||
  u32be(mode_decimal) || u32be(content.length) || content
asset_digest = lowercase_hex(SHA256(skill_message))
```

### S1

Input: `0:"SKILL.md":292:2d2d2d0a6e616d653a2068656c6c6f0a6465736372697074696f6e3a20536179732068656c6c6f0a2d2d2d0a48656c6c6f0a`.

Message length 110; message hex:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000322d2d2d0a6e616d653a2068656c6c6f0a6465736372697074696f6e3a20536179732068656c6c6f0a2d2d2d0a48656c6c6f0a
```

Digest: `524f338bd24e5680058c7c6e2e28340f41e98dbb5e8a1655120e1021c1672871`.

### S2

Input:

```text
0:"SKILL.md":292:2d2d2d0a6e616d653a2072756e6e65720a6465736372697074696f6e3a2052756e732068656c6c6f0a2d2d2d0a52756e2069740a
1:"bin/run.sh":365:23212f62696e2f73680a7072696e7466202768695c6e270a
```

Message length 162; message hex:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000020000000000000008534b494c4c2e6d6400000124000000342d2d2d0a6e616d653a2072756e6e65720a6465736372697074696f6e3a2052756e732068656c6c6f0a2d2d2d0a52756e2069740a000000010000000a62696e2f72756e2e73680000016d0000001823212f62696e2f73680a7072696e7466202768695c6e270a
```

Digest: `033026b143c7319f2d959d43f449b92dbd617889cbf5a0151881688d4d303a59`.

### S3

Input:

```text
0:"SKILL.md":292:2d2d2d0a6e616d653a2062696e6172790a6465736372697074696f6e3a20436172726965732062797465730a616c6c6f7765642d746f6f6c733a20726561640a2d2d2d0a496e73706563740a
1:"data.bin":292:00ff0a
2:"资料/😀.txt":292:
```

Message length 194; message hex:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000030000000000000008534b494c4c2e6d64000001240000004c2d2d2d0a6e616d653a2062696e6172790a6465736372697074696f6e3a20436172726965732062797465730a616c6c6f7765642d746f6f6c733a20726561640a2d2d2d0a496e73706563740a0000000100000008646174612e62696e000001240000000300ff0a000000020000000fe8b584e696992ff09f98802e7478740000012400000000
```

Digest: `5b1d62956762ab644c9ead7ed8493018bc560a50334cfa5679c8853df1bd0637`.

These six values are measured proposal evidence only until Boss confirms and production plus an independent
checked-in encoder agree byte-for-byte.

## 6. Pure-codec API and error boundary

```ts
export interface RegistrySkillFileV2Input {
  readonly path: string;
  readonly mode: 0o444 | 0o555;
  readonly content: Uint8Array;
}
export interface RegistryStoredSkillFileV2 {
  readonly fileOrdinal: number;
  readonly filePath: string;
  readonly fileMode: number;
  readonly fileContent: Uint8Array;
}
export type RegistryAgentAssetV2ErrorCode =
  | "INVALID_TOOL_MANIFEST"
  | "INVALID_SKILL_VERSION"
  | "INVALID_ASSET_TOKEN"
  | "CORRUPT_STORED_ASSET";
export class RegistryAgentAssetV2Error extends Error {
  readonly code: RegistryAgentAssetV2ErrorCode;
  constructor(code: RegistryAgentAssetV2ErrorCode, message: string);
}
export interface CanonicalToolManifestV2 {
  readonly kind: "TOOL_MANIFEST";
  readonly manifest: ToolManifest;
  readonly manifestJson: string;
  readonly assetDigest: string;
  readonly fileCount: 1;
  readonly byteSize: number;
  copyManifestJsonBytes(): Uint8Array;
}
export interface CanonicalSkillFileV2 {
  readonly fileOrdinal: number;
  readonly filePath: string;
  readonly fileMode: 0o444 | 0o555;
  readonly byteSize: number;
  copyContent(): Uint8Array;
}
export interface CanonicalSkillVersionV2 {
  readonly kind: "SKILL";
  readonly files: readonly CanonicalSkillFileV2[];
  readonly assetDigest: string;
  readonly fileCount: number;
  readonly byteSize: number;
  readonly name: string;
  readonly description: string;
  readonly content: string;
  readonly allowedTools: readonly string[];
  readonly disableModelInvocation: boolean;
}
export type CanonicalAgentAssetV2 = CanonicalToolManifestV2 | CanonicalSkillVersionV2;
export function canonicalToolManifestV2(input: unknown): CanonicalToolManifestV2;
export function canonicalSkillVersionV2(files: readonly RegistrySkillFileV2Input[]): CanonicalSkillVersionV2;
export function parseStoredToolManifestV2(input: Readonly<{
  manifestJsonBytes: Uint8Array;
  expectedDigest: string;
  expectedByteSize: number;
}>): CanonicalToolManifestV2;
export function parseStoredSkillVersionV2(input: Readonly<{
  files: readonly RegistryStoredSkillFileV2[];
  expectedDigest: string;
  expectedFileCount: number;
  expectedByteSize: number;
}>): CanonicalSkillVersionV2;
```

One module instance owns closure-private provenance sets for both token kinds. Outputs are recursively frozen,
owned snapshots with copy-only byte accessors. Inputs are exact plain data/dense arrays and genuine fixed,
non-shared byte views; no coercion or accessor runs. Caller semantic failures map only to the two `INVALID_*`
entry codes, forged/foreign tokens to `INVALID_ASSET_TOKEN`, and any stored byte, canonicality, scalar, or
digest disagreement to `CORRUPT_STORED_ASSET`. Runtime/programming failures remain raw. The module imports no
SQL, driver, Registry, legacy codec, marker, or publication code.

## 7. Future writer, idempotency, audit, and reopen boundary

There is no public attribution-bearing writer API. A future Administration composition owns private
authorization and authenticated-service capabilities. Callers never supply ids, digests, aggregate counts,
JSON, assertion, audit projection, service id, trace, or time.

1. Capture and canonicalize all caller bytes before `BEGIN`.
2. Under `BEGIN IMMEDIATE`, revalidate identity/session currency, exact Agent-admin grant, ACTIVE Agent,
   Agent scope, and authenticated service context in one snapshot.
3. Query `(org,agent,kind,digest)` first. If present, reconstruct all raw child bytes and exact-compare the
   entire canonical content. Exact equality returns the retained id with zero DML, assertion, and audit.
   Same digest with different bytes is fatal corruption/collision.
4. Only when absent, mint a random kind-specific id and exact `ASSET_PUBLISH` assertion. Each candidate-id
   attempt owns a savepoint; insert sorted children, parent last, and exactly one action-specific actor audit.
   A global-id collision rolls back to that savepoint before choosing another id, so retained child rows from
   the failed candidate cannot leak into the next attempt.
5. Any child, parent, assertion, audit, or commit failure rolls back all rows. A global-id collision may retry
   a fresh random id within the same authorized operation; assertion/content conflicts are not rewritten.

This packet does not freeze the audit table. Its later packet must choose action and keys, enforce exact
`(org,agent,asset id,kind,digest,actor,assertion,service,trace)` agreement, and close both directions without
rewriting these three tables: the audit fact is born first with a deferred FK to the future asset parent; the
future global parent-birth guard requires that exact audit fact; COMMIT therefore rejects an audit without an
asset and parent birth rejects an asset without its audit. Until that carrier and guard are accepted and
installed, no publication writer or product route is authorized.

A fixed reader uses explicit columns and raw BLOB reads for every semantic TEXT/JSON value, fatal UTF-8,
exact re-encoding, codec reconstruction, ordinal-order validation, and exact parent scalar comparison. Local
schema assertion owns only the fourteen named objects. Completed global reopen additionally proves the
Agent/assertion/service/audit graph and every Decision #51 reference to the exact five-column parent.

## 8. Required post-confirmation gates

- Exact object order, SQL, `STRICT/WITHOUT ROWID`, `table_xinfo`, every autoindex/collation, FK tuple/timing,
  prefix rollback, and TEMP/attached/case/extra-object attacks across both SQLite drivers.
- Every field bound and storage class; every six parent and all child conflict domains; all INSERT conflict
  spellings plus UPDATE/DELETE under `recursive_triggers` ON/OFF; late children; completeness and creator
  field mutations; absent service and deferred-orphan COMMIT failure.
- All six hard-coded vectors plus additional Tool negative-zero/number/boolean/integer-enum controls and Skill
  UTF-8 path-order/NFC-NFD/empty-file/prefix-collision controls through production and independently written
  encoders; mutation of every domain,
  length, count, ordinal, id, mode, and content byte; canonical JSON/YAML and hostile-object/byte-view tests.
- Writer first publish, sequential/concurrent/lost-response idempotency, same-digest/different-bytes fatality,
  denial zero SQL/DML, and fault injection at every child/parent/assertion/audit/commit boundary.
- Raw fixed reader and full reopen tamper corpus; Decision #51 zero/nonzero reference integration; property
  corpus agreement with independent hashers; no legacy import/domain/reader/co-installation.

## 9. Evidence, credit, and adversarial disposition

Historical Registry-v7 asset bytes are feasibility evidence only. Their rowid tables, non-BINARY keys,
`created_by_service_id`, explicit index, redundant file size, guards, and v1 digests are not selected.

After the separate exact-byte confirmation and successful local implementation, credit is limited to three
tables plus eleven triggers, the pure Tool/Skill v2 codecs, and a local fixed reader. It grants zero trusted writer, actor audit,
authorization, initializer, global manifest, marker, completed reopen, configuration writer, Session, UI,
Stage 04, or O12 credit.

Adversarial status of this proposal:

- P0: 0 known contradiction with Decisions #34, #45, or #51.
- P1: `ASSET_PUBLISH` and its later actor-audit carrier were not accepted by Decision #52. No writer/product
  claim is allowed until both are confirmed. Complete SQL bytes and complete Tool/Skill validator grammars
  are also explicitly deferred, so this preparation does not claim implementation readiness.
- P2: the six Boss choices in section 1 are deliberately open; no branch is selected by this proposal.
- P3: 0 known editorial defects. Six scratch vectors were independently reproduced, but checked-in independent
  emitters remain mandatory evidence after confirmation.

Verdict: `READY_FOR_BOSS_DIRECTION_ONLY / DO_NOT_IMPLEMENT`.
