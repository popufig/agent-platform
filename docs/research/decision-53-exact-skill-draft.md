# Decision #53 exact Skill-version-v2 validator draft

**Status:** `[U] DRAFT — PENDING BOSS CONFIRMATION — DO NOT IMPLEMENT.` This document narrows only the
Skill-version-v2 codec portion of the unified Decision #53 exact confirmation surface. It is research, not an accepted
decision, buildable specification, production code, test evidence, or permission to edit the main packet,
active decisions, schema, writer, reader, Registry, Runtime, or UI.

## 1. Product invariant and evidence boundary

The immutable control-plane Skill asset must have one byte identity and one deterministic metadata meaning.
The Runtime may describe those exact bytes and the sandbox may receive them read-only, but neither the
sandbox, a mutable source directory, a permissive YAML library, nor a caller-created object may define
authority. The smallest mechanism is therefore:

1. capture a bounded exact plain file tree into owned bytes;
2. validate its root `SKILL.md` with a closed YAML 1.2 subset;
3. derive metadata and body without trimming or rewriting stored bytes;
4. hash the complete sorted tree under the Skill-version-v2 domain; and
5. reconstruct the same result from raw stored BLOB bytes before semantic use.

`[V]` The historical validator already enforces much of the proposed tree envelope: NFC relative POSIX paths,
file and directory bounds, root `SKILL.md`, ignore-control rejection, UTF-8 path sorting, file/prefix collision
rejection, and `0444 | 0555` modes
(`skeleton/runtime/src/platform/registry.ts:941-965,1103-1217`). It does not provide final-v2 evidence.

`[V][R]` The historical metadata path parses general YAML and obtains the body with `.trim()`
(`skeleton/runtime/src/platform/registry.ts:984-1075`), while the installed pi loader independently normalizes
line endings and also calls `.trim()` (`../pi/packages/agent/src/harness/skills.ts:303-313`). Those mechanisms
erase leading/trailing body whitespace and leave parser-library semantics in the authority path. They are
reference evidence only and are not selected here.

`[V]` The current [Agent Skills specification](https://agentskills.io/specification) requires YAML
frontmatter plus Markdown, requires `name` and `description`, and describes `allowed-tools` as a
space-separated string. Its body has no format restriction.
The specification also permits additional fields and more general YAML than this platform needs. This draft's
closed four-key subset is intentionally stricter; it preserves the accepted platform fields rather than
claiming full external-format compatibility.

## 2. Proposed exact public codec boundary

This is the complete proposed Skill-facing TypeScript surface. It shares the error type with the parallel
Tool-v2 codec but has a kind-specific provenance acceptor. No union acceptor, SQL carrier, writer capability,
or legacy type is implied.

```ts
export interface RegistrySkillFileV2Input {
  readonly path: string;
  readonly mode: 0o444 | 0o555;
  readonly content: Uint8Array;
}

export interface RegistryStoredSkillFileV2 {
  readonly fileOrdinal: number;
  readonly filePathBytes: Uint8Array;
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
  readonly path: string;
  constructor(
    code: RegistryAgentAssetV2ErrorCode,
    path: string,
    reason: string,
  );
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

export function canonicalSkillVersionV2(
  files: readonly RegistrySkillFileV2Input[],
): CanonicalSkillVersionV2;

export function acceptCanonicalSkillVersionV2(
  value: unknown,
): CanonicalSkillVersionV2;

export function parseStoredSkillVersionV2(input: Readonly<{
  files: readonly RegistryStoredSkillFileV2[];
  expectedDigest: string;
  expectedFileCount: number;
  expectedByteSize: number;
}>): CanonicalSkillVersionV2;
```

`[R]` The superseded preparation packet spells stored `filePath: string`. That loses the original persisted path bytes
before the pure codec can fatally decode, re-encode, and prove exactness. The stored interface must instead
receive raw `filePathBytes`, matching Tool reopen's already-correct raw `manifestJsonBytes`. This proposed API
change is a Boss-confirmation item, not an implementation made by this draft.

The error constructor sets `name = "RegistryAgentAssetV2Error"` and
`message = path + ": " + reason`. The exported `name`, `code`, and `path` are normative; exact English
`reason`/`message` wording is diagnostic and not a compatibility or authority surface. `path` uses one exact
`#`-prefixed diagnostic JSON Pointer spelling: the entry root is `#`; each child appends `/` plus a segment
formed by replacing every `~` with `~0` and then every `/` with `~1`. All other already-captured JavaScript
UTF-16 code units are retained verbatim, decimal array indices have no leading zero, and no percent encoding
occurs. This diagnostic string is not an RFC 6901 URI-fragment representation and must not be treated as a
URI or URL. The Skill input schema keys contain neither escaped character, but the segment encoder is total.
Codec-emitted paths never address synthetic parsed-YAML nodes: all frontmatter/body errors point to the raw
`SKILL.md` content field.

The exact classification is:

| Entry | Locally classified failure | Code |
|---|---|---|
| `canonicalSkillVersionV2` | caller file/tree/frontmatter/body semantic failure | `INVALID_SKILL_VERSION` |
| `acceptCanonicalSkillVersionV2` | absent, forged, wrong-kind, or foreign-module provenance | `INVALID_ASSET_TOKEN` |
| `parseStoredSkillVersionV2` | stored envelope/byte/tree/frontmatter/body/count/digest failure | `CORRUPT_STORED_ASSET` |

The Skill acceptor first checks object identity in the Skill-private provenance map without reading any
caller-visible property. It returns the already-genuine token; it does not clone, parse, or accept a genuine
Tool token. On failure it emits exact path `#` and reason
`must be a genuine CanonicalSkillVersionV2 token`. A future writer may add a union dispatcher only after its
exact API is accepted.

Programming/runtime failures such as a missing captured intrinsic, bounded allocation failure, crypto
failure, or internally inconsistent genuine record remain raw. The codec imports only `node:crypto`,
`node:util`, and pure module-local helpers; it imports no SQL, driver, Registry, schema, writer, Runtime,
marker, initializer, or historical asset codec.

## 3. Exact caller input and byte-view capture

### 3.1 Outer file array and file records

The `files` argument is an exact, Proxy-free, genuine Array with `Array.prototype`. Validation first uses
captured `isProxy`, `Array.isArray`, `Object.getPrototypeOf`, and `Object.getOwnPropertyDescriptor` operations;
it reads the own non-enumerable, non-configurable data `length` descriptor exactly once without evaluating
`value.length` and requires its integer value to be `1..1,024`. Only after that bound succeeds may it build
the allowed index-name set, call captured `Reflect.ownKeys`, or capture index descriptors. Own keys are exactly
`length,0..length-1`, with an enumerable own data property at every index. `length.writable` may be true or
false so a frozen array remains valid. Holes, symbol keys, extra properties, accessors, inherited items, array
subclasses, cross-realm look-alikes, and coercion reject. Every stored-file array follows this same sequence;
its permitted length is also `1..1,024` before comparison with `expectedFileCount`.

Every **caller** item is an exact, Proxy-free record whose prototype is exactly `Object.prototype` or null.
Its own keys are exactly `path,mode,content`; all three are enumerable own data properties. Reject accessors,
symbols, unknown/missing/inherited fields, arrays, functions, and coercion before reading semantic values.
Capture all descriptors and values first, then validate the captured snapshot. No later caller property read
occurs. A stored item instead has only section 8's exact four-key record shape; it shares this section's array
container sequence and exact-record safety rules, not the caller item's three-key schema.

### 3.2 Byte inputs

Each `content` is a genuine Buffer or plain `Uint8Array` view over an ordinary, fixed, non-shared
`ArrayBuffer`. Reject Proxy, subclass/cross-realm look-alikes, `SharedArrayBuffer`, resizable/growable backing,
detached or out-of-bounds views, and spoofed `buffer`, `byteOffset`, `byteLength`, or `resizable` properties by
using captured intrinsic brand/getter operations. Read intrinsic view length first, enforce the per-file and
running aggregate bounds, and only then allocate/copy; a huge view cannot force an allocation before its
bound fails. A nonzero-offset or Node pooled slice is valid: copy exactly the view's current
`[byteOffset, byteOffset + byteLength)` range into a fresh owned byte array. The caller may mutate or detach
its backing immediately after return without changing the token.

Each file content is `0..1,048,576` bytes. The sum, calculated with checked integer addition over owned copy
lengths, is `1..16,777,216` bytes; the parent proposal therefore does not admit an all-empty Skill. File count
and total byte bounds are checked before any digest work.

### 3.3 Paths, modes, and tree

Each caller path is a primitive well-formed Unicode string. It is NFC, contains no NUL, backslash, U+0000..
U+001F, U+007F, or U+FEFF, and its UTF-8 encoding is `1..1,024` bytes. It is a relative normalized POSIX path with
`1..32` components; each component is `1..255` UTF-8 bytes and is neither `.` nor `..`. No trimming,
normalization, case folding, separator replacement, or percent decoding occurs.

After all individual caller paths pass the rules above in original caller-index order, select a pairwise
topology failure without using a Set/Map iteration order or the later sorted ordinals. For each original index
`i = 0..n-1`, in increasing order:

1. compare with all `k < i`; if any path bytes are exactly equal, reject `i` as a duplicate. If a diagnostic
   implementation selects a counterpart, the greatest matching `k` (nearest earlier declaration) wins;
2. otherwise collect every `k < i` for which either path is a complete slash-delimited file ancestor of the
   other. If nonempty, reject `i` as the ancestor-file collision. Select its counterpart by the tuple
   `(absolute component-count difference, unsigned UTF-8 path bytes, original index)`, ascending. Unsigned
   UTF-8 comparison is lexicographic and a proper byte prefix sorts first.

Thus the lowest offending original `i` wins globally, and exact duplicate precedes ancestor collision for
that `i`. Both failures point to `#/i/path`; counterpart selection cannot change normative `(code,path)` but
is frozen so diagnostics and tests cannot inherit container iteration order.

Only after every pair passes, derive the set of nonempty directory prefixes plus root sentinel `.` and reject
cardinality above 2,048 at `#`. Then check root ignores in the fixed order `.gitignore`, `.ignore`,
`.fdignore`, reject a missing root `SKILL.md`, and finally require that root file's mode to be `0444`; each of
those aggregate/root failures points to `#`. Every other file mode is already exactly `0444` or `0555`.
Requiring `SKILL.md` to be non-executable removes a meaningless executable-bit variant from metadata
authority while retaining executable bundled scripts.

Sort files by unsigned UTF-8 path bytes and assign ordinals `0..n-1`. For a valid tree, input declaration
order has no token or digest effect; only invalid-input diagnostic selection uses original indices. Because
NFC is required, canonically equivalent NFD paths reject rather than aliasing an NFC path.

## 4. Exact `SKILL.md` envelope, line endings, and body

Decode the owned root `SKILL.md` bytes with fatal UTF-8 and `ignoreBOM: true`. This option means a leading
U+FEFF scalar is preserved, not stripped. Require exact re-encoding to the original bytes and reject NUL.
Because the opening delimiter must begin at decoded scalar zero, a leading U+FEFF/BOM rejects. A U+FEFF later
in metadata or body is an ordinary retained scalar subject to the scalar rules below.

For semantic parsing only, replace every CRLF pair with one LF, then every remaining CR with one LF. The
original file bytes remain stored and hashed; normalization never feeds the Skill digest. Delimiters are
recognized only in this normalized semantic text:

```text
normalized text = "---\n" + frontmatter + "---\n" + body
```

The opening delimiter is exactly the first four scalars `---` plus LF. The closing delimiter is the first
line after it whose complete line is exactly `---` plus LF. A closing `---` at EOF without a line terminator,
`...`, indentation, trailing spaces/tabs/comments, or any other suffix is not a delimiter. The frontmatter is
the scalars between the opening terminator and the start of the closing delimiter. The body begins immediately
after the closing delimiter's LF. A later body line exactly equal to `---` is ordinary Markdown body content,
not a second YAML document and not an error.

**Body algorithm:** return the body substring exactly as it occurs in normalized semantic text. Do not trim,
dedent, add, remove, or collapse any scalar. Thus:

- closing delimiter followed by EOF yields `content = ""`;
- `---\n\nbody\n` yields `content = "\nbody\n"`;
- leading/trailing spaces and tabs are preserved;
- a whitespace-only body remains whitespace-only; and
- CRLF and CR are represented as LF in `content`, while the raw CRLF/CR file bytes remain digest inputs.

This removes the historical `.trim()` ambiguity. The normalized `content` is presentation metadata only; it
does not become a second stored/hash authority.

## 5. Closed YAML 1.2 frontmatter subset

This is a line-oriented subset with one root block mapping and scalar values only. It is deliberately small
enough for an independent parser; accepting a general YAML AST and checking it afterwards is not equivalent.

### 5.1 Common lexical rules

- The frontmatter substring ends in LF. Its exact physical-line count is the number of LF scalars in that
  substring and is `1..256`; its normalized UTF-8 encoding is at most 16,384 bytes.
- An empty line, or a line containing only ASCII space and tab, is ignored.
- A comment-only line is zero or more ASCII spaces followed by `#` and then any Unicode scalars except LF
  through the line's LF. Tab before `#` rejects. NUL has already been rejected across `SKILL.md`; tabs,
  U+0085, U+2028, U+2029, and U+FEFF are permitted inside ignored comment text and have no metadata meaning.
- A mapping entry starts at column zero with one of the four exact ASCII keys, then `:`, then exactly one
  ASCII space, then one scalar production and the exact suffix algorithm below. Tabs outside quoted scalar
  contents reject. Empty scalar text rejects.
- Keys are unique and may appear in any declaration order. Exactly `name` and `description` are present;
  `allowed-tools` and `disable-model-invocation` are optional. Unknown or duplicate keys reject.
- YAML directives, extra document markers, sequence markers, flow collections, explicit keys, block scalars,
  anchors, aliases, merge keys, tags, and multi-line scalar continuations reject lexically; no general YAML
  parser fallback exists.

After removing `KEY + ": "` and the terminal LF, let the remaining line be `R`:

1. If `R` begins with `'` or `"`, parse exactly one quoted scalar as section 5.2 defines. The suffix after its
   closing quote is exactly empty, `SP+`, or `SP+ "#" COMMENT`, where `SP` is U+0020 and `COMMENT` is any
   scalar sequence allowed for comment text. Thus `"x"#c` rejects and `"x" #c` succeeds.
2. Otherwise, `R` is plain. If `R` contains `#`, its **first** `#` must be immediately preceded by one or more
   U+0020 spaces. Remove the maximal nonempty space run immediately before that `#`; the prefix is the scalar
   and `#` plus the remainder is comment. If the first `#` is not preceded by space, reject. If `R` has no
   `#`, remove its maximal trailing U+0020 run; the remaining prefix is the scalar. The scalar must be
   nonempty. Therefore `x#c` rejects, `x #c` parses as `x`, and `x  ` parses as `x`.

No other trailing token is accepted. This scanner, rather than a YAML library's implicit schema or comment
heuristic, decides the scalar/comment boundary.

### 5.2 String scalars

The three string-valued fields accept exactly one of:

1. **plain:** after the suffix split above, the scalar matches the complete ASCII regular expression
   `/^[A-Za-z][A-Za-z0-9 _./()+_-]*$/` and its ASCII-lowercased value is not `null`, `true`, or `false`.
   This exact language cannot match `~`, signed/unsigned decimal, octal, hex, float, infinity, NaN, date, or
   timestamp spellings because its first byte is an ASCII letter and its remaining class excludes `:`, while
   the only core-schema words it can match are explicitly rejected. Non-ASCII strings must be quoted.
2. **single quoted:** opening and closing `'` occur on one physical line. Inside, `''` decodes to one
   apostrophe and a lone `'` closes the scalar. Every other raw scalar is literal only when it is U+0009,
   U+0020..U+007E, U+00A0..U+2027, U+202A..U+D7FF, U+E000..U+FFFD, or U+10000..U+10FFFF. Backslash has no
   escape meaning.
3. **double quoted:** opening and closing `"` occur on one physical line. A raw `"` closes the scalar and a
   raw backslash begins exactly one accepted escape: `\a`, `\b`, `\t`, `\n`, `\v`, `\f`, `\r`, `\e`, `\ `,
   `\"`, `\/`, `\\`, `\xHH`, `\uHHHH`, or `\UHHHHHHHH`. `H` is one ASCII hexadecimal digit, with the
   exact stated width. The twelve fixed non-hex escapes decode respectively to U+0007, U+0008, U+0009, U+000A,
   U+000B, U+000C, U+000D, U+001B, U+0020, U+0022, U+002F, and U+005C in the order just listed. Hex escapes
   decode to the single Unicode scalar denoted by their exact-width digits; it must be at most U+10FFFF and
   outside U+D800..U+DFFF. Raw or decoded NUL, U+0085, U+2028, and U+2029 reject. An unescaped raw scalar is
   accepted only when it is U+0009,
   U+0020..U+007E except backslash/quote, U+00A0..U+2027, U+202A..U+D7FF, U+E000..U+FFFD, or
   U+10000..U+10FFFF. Unknown, short, overlong, and physical-line-continuation escapes reject.

All decoded string values must be well-formed Unicode without NUL. No Unicode normalization or trimming is
performed. YAML comments and quote/escape spelling remain in raw file/hash bytes but do not enter decoded
metadata. This is a YAML-1.2-compatible scalar subset, not a claim to accept every YAML 1.2 scalar form.

### 5.3 Boolean scalar

`disable-model-invocation` accepts only unquoted lowercase `true` or `false`. Quoted booleans, uppercase or
mixed case, numeric aliases, and YAML 1.1 `yes/no/on/off` reject. If absent, the semantic value is `false`.
Explicit `false` and absence intentionally have the same metadata value but different raw asset bytes and
therefore different Skill digests.

## 6. Metadata domains and deterministic results

### `name`

Decoded `name` is ASCII, `1..64` characters/bytes, matches
`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`, and is not `node_modules`. This already rejects leading/trailing/consecutive
hyphens. There is no source-directory-name comparison because the immutable asset has no authoritative source
directory name; the configured projection directory is derived from this validated `name`.

### `description`

Decoded `description` is `1..1,024` UTF-8 bytes, well-formed Unicode, has no NUL, and is nonblank. “Blank” means
every scalar belongs to exactly U+0009..U+000D, U+0020, U+0085, U+00A0, U+1680, U+2000..U+200A, U+2028,
U+2029, U+202F, U+205F, or U+3000. Other controls are retained if they survived the scalar grammar. The bound
is bytes, not UTF-16 code units.

### `allowed-tools`

When present, the decoded value is an ASCII string containing `1..128` Tool names separated by exactly one
U+0020 space, with no leading or trailing space. Each name matches `/^[a-z][a-z0-9_]{0,63}$/`. Duplicate
names reject by exact byte equality. Declaration order is preserved in the returned frozen `allowedTools`
array and is semantic: no sorting occurs. An omitted field returns a frozen empty array. An explicit empty
string, repeated whitespace, tab/newline separator, duplicate, or more than 128 names rejects.

This field is approval metadata only. Resolution must still require every listed name to exist in the exact
Agent configuration; it cannot add a Tool or grant authority absent from configuration.

### Result immutability

One shared asset-codec module instance owns a closure-private
`WeakMap<object, InternalSkillRecord>` disjoint from Tool provenance. Both caller-canonicalized and
stored-parsed Skill tokens enter this same map. There is no exported constructor, brand, symbol, pair id,
serialized token, or mutable registry.

- A `CanonicalSkillVersionV2` token is a frozen null-prototype record. Every field documented by its interface
  is an enumerable own data property, inserted in interface order.
- Every `CanonicalSkillFileV2` is a frozen null-prototype owned record with every documented field an
  enumerable own data property in interface order. `copyContent` is a frozen own function stored as that data
  property's value; it returns a fresh ordinary local-realm `Uint8Array` with offset zero and an exact-length
  fixed ordinary `ArrayBuffer` on every call.
- `files` and `allowedTools` are ordinary local-realm owned Arrays, recursively independent of caller input,
  and frozen. No caller object, string-array identity, file record, byte view, or backing buffer survives by
  reference. Scalar strings/numbers/booleans are the captured values already proved by the codec.
- The root token, file records, both arrays, and every exported token-owned function are frozen. Their
  prototypes are respectively null, null, `Array.prototype`, and `Function.prototype`; no class prototype or
  `instanceof` check participates in trust.
- `acceptCanonicalSkillVersionV2` checks object identity in the private map before inspecting any public
  field. A forged object, clone, inherited token, Proxy, wrong-kind token, or token from a separately loaded
  module instance yields `INVALID_ASSET_TOKEN` at `#` without hashing or SQL.

Codec provenance proves only exact Skill bytes and semantics. It is not actor, Agent, service, assertion,
audit, publication, configuration, or writer authority.

## 7. Canonical Skill message and caller validation precedence

The framing proposed by the Decision #53 packet is retained exactly:

```text
skill_message =
  ASCII("agent-platform/skill-version/v2") || 00 || u32be(file_count) || file*

file =
  u32be(ordinal) || u32be(path_utf8.length) || path_utf8 ||
  u32be(mode_decimal) || u32be(content.length) || content

asset_digest = lowercase_hex(SHA256(skill_message))
```

All framed integers are unsigned four-byte big-endian. Paths use their validated NFC UTF-8 bytes. Content is
the exact owned raw file content, including original EOL spelling and every frontmatter comment/quote. Files
are sorted and ordinals assigned before message construction. Hash no parsed metadata, normalized body,
declared aggregate, JSON, source directory, asset id, Agent id, or historical v1 domain.

For `canonicalSkillVersionV2`, the first failing stage wins:

1. outer Proxy/Array/prototype checks and capture of the exact own `length` descriptor, without yet building
   an allowed-key set or calling `Reflect.ownKeys`;
2. captured file-count integer/domain check, then exact outer own-key/index-descriptor shape and capture of
   item values;
3. each captured record shape in original caller-index order;
4. primitive path and integer mode shape in original caller-index order;
5. in original caller-index order, byte-view brand plus captured intrinsic byte length/offset/backing; per-file and
   checked running aggregate maximum bounds before allocation; then exact bounded copy;
6. final aggregate minimum of one byte;
7. individual path semantics in original caller-index order, then the exact pairwise topology, directory-cap,
   ignore-control, root-presence, and root-mode precedence in section 3.3;
8. UTF-8 sort and ordinal assignment;
9. root `SKILL.md` fatal decode, exact re-encode, NUL, envelope, frontmatter bounds/grammar;
10. metadata fields in fixed order `name,description,allowed-tools,disable-model-invocation`;
11. message length framing and digest;
12. frozen token construction.

Every locally classified failure in stages 1..11 is `INVALID_SKILL_VERSION`. Because the function argument is
the file array, its path root is `#`: array/container/count/tree/aggregate failures use `#`; item-record
failures use `#/i`; field failures use `#/i/path`, `#/i/mode`, or `#/i/content`; and all decoded
`SKILL.md` envelope/frontmatter/metadata/body failures use that root file's retained **original caller index**
`#/i/content`, even though later message ordinals use sorted order. Pairwise topology failures point to the
offending original index selected by section 3.3 at `#/i/path`; root-ignore/root-missing/derived-directory
aggregate failures use `#`; final framing/digest failures are raw internal errors rather than caller errors.
Within any shape check, descriptor defect precedes unknown then missing key; unknown keys sort by unsigned
UTF-16 code units and missing keys follow schema order. A Proxy rejection uses no trap-derived diagnostic.
Tests freeze exact `(code,path)` pairs only; diagnostic reason text need not be frozen. Unexpected
intrinsic/runtime failures remain raw.

## 8. Exact stored parser and corruption precedence

`parseStoredSkillVersionV2` accepts one exact Proxy-free plain input record and one exact dense stored-file
array under the same descriptor rules. Its expected own keys, in schema order, are
`files,expectedDigest,expectedFileCount,expectedByteSize`. All four data-property values are captured before
semantic validation. Expected digest is exact lowercase 64-hex; counts are integers in the same parent
domains (`1..1,024`, `1..16,777,216`). Every locally detected stored mismatch is `CORRUPT_STORED_ASSET`;
there is no caller-invalid code inside this entry point.

The first failing stored stage wins:

1. exact outer input record shape/descriptors and capture of its four values;
2. expected digest, expected file count, then expected byte-size scalar domains;
3. exact files-array shape/descriptors, then stored array length equals expected file count;
4. exact stored-file record shapes in array order; expected keys in schema order are
   `fileOrdinal,filePathBytes,fileMode,fileContent`;
5. for each array position `i`, `fileOrdinal` is the exact integer `i` (including rejection of `-0`) and
   `fileMode` is `292 | 365`; for each path/content view, run captured brand plus intrinsic byte
   length/offset/backing checks, require path length `1..1,024`, content length `0..1,048,576`, and checked
   running content sum no greater than both `expectedByteSize` and `16,777,216`, then allocate and copy only
   that bounded view;
6. each copied `filePathBytes` is fatally decoded with `ignoreBOM: true`, exactly re-encoded,
   and validated by the caller path grammar; leading U+FEFF therefore fails the path control rule rather than
   disappearing;
7. checked content sum equals expected byte size (and is therefore at least one);
8. scan stored row positions `i = 0..n-1` without sorting repair. For each `i`, first select an exact duplicate
   against any earlier row (greatest matching row wins), then select an ancestor-file collision against an
   earlier row using section 3.3's `(component-depth difference, unsigned UTF-8 path bytes, row index)` tuple,
   then require `i = 0` or `path[i-1] < path[i]` under strict unsigned-UTF-8 order. The first category present
   for the lowest `i` wins and points to `#/files/i/filePathBytes`. After all rows pass, apply in order the
   derived-directory cap, fixed root-ignore order, root-`SKILL.md` presence, and root mode from section 3.3;
9. parse root `SKILL.md` through the exact fatal UTF-8/envelope/YAML/body/metadata algorithm;
10. reconstruct the exact v2 message from stored raw bytes and require its lowercase digest to equal
   `expectedDigest` using byte-safe comparison;
11. create a fresh canonical Skill token from the reconstructed owned record.

Stored error paths use the outer-record root: outer input-record shape, descriptor, unknown-key, or missing-key
failures point to `#`; expected scalar failures point to `#/expectedDigest`,
`#/expectedFileCount`, or `#/expectedByteSize`; array/count/tree/aggregate failures point to `#/files`;
row-record failures point to `#/files/i`; row scalar/byte/path/content failures point to the corresponding
`#/files/i/fileOrdinal`, `#/files/i/filePathBytes`, `#/files/i/fileMode`, or `#/files/i/fileContent`; stored
`SKILL.md` semantic defects point to `#/files/j/fileContent`; and final digest disagreement points to
`#/expectedDigest`. Array/key diagnostic tie-breaking uses the same descriptor/unknown/missing convention as
the caller path.

No stored field is normalized, reordered, default-filled into stored bytes, repaired, or accepted through a
legacy reader. The returned token's semantic `disableModelInvocation = false` may arise from either absent or
explicit-false YAML, but the raw bytes and resulting digest keep those versions distinct.

## 9. Independent vectors

`[V]` A Python `hashlib`/`struct.pack` encoder and a separate Node `Buffer`/`crypto` encoder independently
reconstructed S1..S7 from literal file inputs on 2026-08-13. Both produced the lengths and digests below.
These are research measurements until checked-in production and independent test encoders agree after Boss
acceptance.

Each vector below is self-contained. File rows are already in unsigned-UTF-8 path order. Empty text after
`content_hex=` denotes zero content bytes. Hex is lowercase and contains no separators.

### S1 — LF and one ordinary document

```text
ordinal=0; path_utf8_hex=534b494c4c2e6d64; mode_decimal=292; content_hex=2d2d2d0a6e616d653a2068656c6c6f0a6465736372697074696f6e3a20536179732068656c6c6f0a2d2d2d0a48656c6c6f0a
```

Message, 110 bytes:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000322d2d2d0a6e616d653a2068656c6c6f0a6465736372697074696f6e3a20536179732068656c6c6f0a2d2d2d0a48656c6c6f0a
```

Digest: `524f338bd24e5680058c7c6e2e28340f41e98dbb5e8a1655120e1021c1672871`.

### S2 — executable bundled script

```text
ordinal=0; path_utf8_hex=534b494c4c2e6d64; mode_decimal=292; content_hex=2d2d2d0a6e616d653a2072756e6e65720a6465736372697074696f6e3a2052756e732068656c6c6f0a2d2d2d0a52756e2069740a
ordinal=1; path_utf8_hex=62696e2f72756e2e7368; mode_decimal=365; content_hex=23212f62696e2f73680a7072696e7466202768695c6e270a
```

Message, 162 bytes:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000020000000000000008534b494c4c2e6d6400000124000000342d2d2d0a6e616d653a2072756e6e65720a6465736372697074696f6e3a2052756e732068656c6c6f0a2d2d2d0a52756e2069740a000000010000000a62696e2f72756e2e73680000016d0000001823212f62696e2f73680a7072696e7466202768695c6e270a
```

Digest: `033026b143c7319f2d959d43f449b92dbd617889cbf5a0151881688d4d303a59`.

### S3 — binary, empty, and non-ASCII path files

```text
ordinal=0; path_utf8_hex=534b494c4c2e6d64; mode_decimal=292; content_hex=2d2d2d0a6e616d653a2062696e6172790a6465736372697074696f6e3a20436172726965732062797465730a616c6c6f7765642d746f6f6c733a20726561640a2d2d2d0a496e73706563740a
ordinal=1; path_utf8_hex=646174612e62696e; mode_decimal=292; content_hex=00ff0a
ordinal=2; path_utf8_hex=e8b584e696992ff09f98802e747874; mode_decimal=292; content_hex=
```

Message, 194 bytes:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000030000000000000008534b494c4c2e6d64000001240000004c2d2d2d0a6e616d653a2062696e6172790a6465736372697074696f6e3a20436172726965732062797465730a616c6c6f7765642d746f6f6c733a20726561640a2d2d2d0a496e73706563740a0000000100000008646174612e62696e000001240000000300ff0a000000020000000fe8b584e696992ff09f98802e7478740000012400000000
```

Digest: `5b1d62956762ab644c9ead7ed8493018bc560a50334cfa5679c8853df1bd0637`.

### S4 — comments, quotes, declaration order, empty body

```text
ordinal=0; path_utf8_hex=534b494c4c2e6d64; mode_decimal=292; content_hex=2d2d2d0a2320636f6d6d656e742072657461696e656420696e207261772062797465730a6465736372697074696f6e3a202251756f7465643a2076616c75652023207374617973220a6e616d653a202771756f7465642d736b696c6c270a2d2d2d0a
```

Semantic result is `name = "quoted-skill"`, `description = "Quoted: value # stays"`,
`allowedTools = []`, `disableModelInvocation = false`, and `content = ""`.

Message, 158 bytes:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000622d2d2d0a2320636f6d6d656e742072657461696e656420696e207261772062797465730a6465736372697074696f6e3a202251756f7465643a2076616c75652023207374617973220a6e616d653a202771756f7465642d736b696c6c270a2d2d2d0a
```

Digest: `beb6015b916dd8c67003a36e9c0f9229b0e516ce43d0e048209433d5cfa69d0c`.

### S5 — CRLF, optional-key order, ordered tools, body whitespace

```text
ordinal=0; path_utf8_hex=534b494c4c2e6d64; mode_decimal=292; content_hex=2d2d2d0d0a6e616d653a206f7264657265642d746f6f6c730d0a6465736372697074696f6e3a202755736573207265616420616e6420626173682e272023206465636c61726174696f6e20636f6d6d656e740d0a64697361626c652d6d6f64656c2d696e766f636174696f6e3a20747275650d0a616c6c6f7765642d746f6f6c733a202262617368207265616420636f756e745f6c696e6573220d0a2d2d2d0d0a0d0a20206669727374200d0a6c61737420200d0a
```

Semantic body is exactly `"\n  first \nlast  \n"`; Tool order is exactly
`["bash","read","count_lines"]`; `disableModelInvocation = true`.

Message, 241 bytes:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000b52d2d2d0d0a6e616d653a206f7264657265642d746f6f6c730d0a6465736372697074696f6e3a202755736573207265616420616e6420626173682e272023206465636c61726174696f6e20636f6d6d656e740d0a64697361626c652d6d6f64656c2d696e766f636174696f6e3a20747275650d0a616c6c6f7765642d746f6f6c733a202262617368207265616420636f756e745f6c696e6573220d0a2d2d2d0d0a0d0a20206669727374200d0a6c61737420200d0a
```

Digest: `f19a81f56744f4478d0b8e7fcca257bec30b895225baa17b47e75d0bfeba5150`.

### S6 — CR-only, explicit false, leading/trailing body whitespace

```text
ordinal=0; path_utf8_hex=534b494c4c2e6d64; mode_decimal=292; content_hex=2d2d2d0d616c6c6f7765642d746f6f6c733a20726561640d6465736372697074696f6e3a204352206f6e6c790d6e616d653a2063722d6f6e6c790d64697361626c652d6d6f64656c2d696e766f636174696f6e3a2066616c73650d2d2d2d0d200d7461696c2020
```

Semantic body is exactly `" \ntail  "`; `disableModelInvocation = false`.

Message, 163 bytes:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000672d2d2d0d616c6c6f7765642d746f6f6c733a20726561640d6465736372697074696f6e3a204352206f6e6c790d6e616d653a2063722d6f6e6c790d64697361626c652d6d6f64656c2d696e766f636174696f6e3a2066616c73650d2d2d2d0d200d7461696c2020
```

Digest: `27d5b8afa416218addd1bb76646d538b43c848e8bba30b0cf70fc27b84d085d7`.

### S7 — whitespace-only body is not empty

```text
ordinal=0; path_utf8_hex=534b494c4c2e6d64; mode_decimal=292; content_hex=2d2d2d0a6e616d653a20776869746573706163652d626f64790a6465736372697074696f6e3a20225768697465737061636520626f6479220a2d2d2d0a2009200a0a
```

Semantic body is exactly `" \t \n\n"`.

Message, 126 bytes:

```text
6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000422d2d2d0a6e616d653a20776869746573706163652d626f64790a6465736372697074696f6e3a20225768697465737061636520626f6479220a2d2d2d0a2009200a0a
```

Digest: `405ec148e24be43c5448ac6d48fb11a66d94a9035c80529f8d9199245b5040d4`.

### Required vector mutations and negatives

The future checked-in independent suite must make every mutation visibly fail or change the exact digest:

- S4: swap key declaration order, remove the comment, change single to double quotes, append one LF after the
  closing delimiter, and insert a body space. Metadata may remain equal; digest must change.
- S5: replace CRLF with LF, reorder `allowed-tools`, omit explicit true, replace one body space, remove final
  CRLF, or sort frontmatter keys. Digest must change; Tool order must remain declared order.
- S6: replace CR with CRLF/LF, omit explicit false, remove the leading body space, or add a final EOL. Semantic
  booleans may be equal; digest must change.
- S7: empty the body, trim only its leading space, trim only its final LF, or change tab to space. `content`
  and digest must reflect each exact change.
- Reject leading UTF-8 BOM/U+FEFF; a U+FEFF inside a quoted description/body is retained. Reject malformed
  UTF-8, NUL, lone surrogate escape, closing `---` at EOF, a spaced/commented delimiter, or a YAML directive/
  `...` line before closing. A later body `---` line is a positive control and remains content.
- Reject duplicate/unknown keys; indentation/tabs; sequence/flow/block scalars; directives; explicit keys;
  anchors, aliases, merges, tags; multi-line quoted values; YAML 1.1 booleans; implicit null/number/date;
  empty/duplicate/over-128/irregularly spaced `allowed-tools`; and description blank/over-bound.
- Reject non-NFC paths, path-order mutation, duplicate/prefix collision, root ignore files, executable
  `SKILL.md`, wrong ordinal including `-0`, wrong mode/count/byte size/digest, shared/resizable/detached/hostile
  byte views, and path bytes whose fatal decode/re-encode is not exact.
- Freeze multi-defect topology precedence: caller paths `SKILL.md,a/b/c,a/b/d,a/b` fail at
  `#/3/path` as an ancestor-file collision, with `a/b/c` selected before `a/b/d` by UTF-8 tie-break. The same
  stored row sequence fails at `#/files/3/filePathBytes` for the collision before its simultaneous sort-order
  defect. Earlier duplicate/collision candidates and the post-pair directory/ignore/root checks must follow
  sections 3.3 and 8 rather than Set/Map iteration order.

## 10. Adversarial review and remaining Boss choices

### P0

0 known contradiction with the core principles or Decisions #25, #34, #45, #51, and #52. Raw Skill bytes
remain immutable Agent-scoped control-plane authority; executable files still run only inside the sandbox;
metadata parsing does not widen Tool authority; no compatibility path is introduced.

### P1

0 Skill-local blockers. One open dependency outside this draft remains: the actor-audit/reverse-completeness
graph and trusted publication writer remain unaccepted. Even an accepted pure Skill codec would authorize no
database writer, route, UI, marker, initializer, or completed reopen.

### P2 — Boss confirmation required

The following ten recommended choices require Boss confirmation as one exact Skill-v2 direction:

1. **Recommended:** replace stored `filePath: string` with raw `filePathBytes: Uint8Array`, then bounded
   copy -> fatal decode with `ignoreBOM: true` -> exact re-encode -> path validation. Keeping a string would
   make raw stored path-byte integrity unprovable.
2. **Recommended:** select the closed scalar-only YAML 1.2 subset in section 5. Full/general YAML would make a
   third-party parser's alias/tag/schema/version behavior part of authority and would require a different
   grammar, threat model, and vectors.
3. **Recommended:** no body trim; strip only the exact frontmatter envelope and preserve the normalized body
   substring byte-for-scalar as section 4 defines. Retaining historical `.trim()` would silently collapse
   distinct instructions.
4. **Recommended:** preserve `allowed-tools` declaration order and reject duplicates; absence maps to an empty
   array, explicit empty rejects. Sorting would erase an authored distinction without reducing authority.
5. **Recommended:** absent `disable-model-invocation` defaults semantically to false; explicit false is the
   same metadata but remains a different asset digest because raw bytes differ.
6. **Recommended:** require root `SKILL.md` mode `0444`. Allowing `0555` adds a content-identity variant that
   has no execution meaning and is unnecessary for the loader.
7. **Recommended:** reject U+FEFF in every file path. `ignoreBOM: true` then preserves it for the explicit path
   rule to reject rather than erasing an invisible leading scalar.
8. **Recommended:** share Tool-v2's typed `(code,path,reason)` error class, exact `#`-prefixed diagnostic JSON
   Pointer spelling (explicitly not a URI-fragment representation), and disjoint exported
   `acceptCanonicalSkillVersionV2`. A shape-only token or absence of an acceptor would leave a later pure
   writer unable to prove codec provenance.
9. **Recommended:** freeze the exact null-prototype root/file token records, enumerable own fields, ordinary
   frozen owned arrays, frozen own copy functions, and fresh plain byte-copy results in section 6. Exposing a
   class/prototype trust surface or mutable nested array would make visible structure compete with provenance.
10. **Recommended:** freeze topology multi-defect selection exactly as sections 3.3 and 8 specify: original
    caller index or stored row position first; duplicate before ancestor collision for that item; nearest
    component depth, then unsigned UTF-8 bytes, then index for the ancestor counterpart; stored order defect
    after pairwise defects for that row; and directory cap, fixed root-ignore order, missing root, then root
    mode only after all row pairs pass. Leaving this to Set/Map or sort implementation order would make
    normative diagnostic paths nondeterministic.

### P3

0 known editorial blockers after checking Markdown fences and exact digest spelling. S1..S7 are self-contained
and were reproduced by two independent scratch encoders, but neither is checked-in evidence. The complete
TypeScript surface and normative error `code/path` behavior are frozen above; English reason text is explicitly
diagnostic rather than an authority or compatibility surface.

**Verdict:** `READY_FOR_BOSS_EXACT_SKILL_CONFIRMATION_ONLY / DO_NOT_IMPLEMENT`.
