# Decision #53 exact Tool-manifest-v2 draft

**Status:** `[U] DRAFT — RESEARCH ONLY — DO NOT IMPLEMENT.` Boss has selected the high-level recommended
Decision #53 Tool direction, but the unified exact confirmation packet still forbids implementation until
this exact-byte contract is accepted. This document narrows only the pure Tool-manifest-v2 validator, canonical codec, token,
and stored parser. It changes no production code, accepted decision, live specification, schema, writer,
Runtime request boundary, initializer, marker, or UI.

## 1. Invariant and evidence boundary

The product invariant is smaller than “accept JSON Schema.” A Tool manifest is immutable Agent-owned
control-plane **data** that names one trusted `ExecutionEnv` operation. It is never a JavaScript module,
extension, handler, or other Runtime-executed tenant code. The control-plane codec owns the exact bytes and
digest; a later Runtime adapter may interpret only the validated declarative projection and must bind a fresh
Tool closure to one Session's `ExecutionEnv`.

- `[V]` Decision #25 establishes the declarative `exec | read | write` shape and records why tenant code must
  not execute in the shared Runtime.
- `[V]` Decision #34 makes immutable Tool versions part of one exact Agent configuration rather than live
  source files.
- `[V]` Decision #45 makes complete configuration identity `C` indivisible.
- `[V]` Decision #51 requires a BINARY five-column asset-parent interface for configuration references.
- `[V]` Decision #52 accepts fresh v2 asset domains only as a dependency direction; it does not accept the
  asset schema or codec bytes.
- `[R]` `skeleton/runtime/src/manifest-tools.ts` is historical feasibility evidence only. Its whitespace-
  tolerant placeholder regex, error strings, public `ToolManifest` surface, normalization behavior, direct
  loader, and Runtime substitution are not imported, aliased, or accepted as Tool-v2 authority.
- `[R]` A JSON parse result, TypeScript interface, digest string, or frozen look-alike is not codec provenance.
  Exact semantic validation plus module-private object identity is required.

No legacy manifest, v1 digest, compatibility reader, fallback placeholder grammar, alias, migration, or dual
hash is in scope.

## 2. Exact choices still requiring Boss acceptance

The preparation packet fixed the recommended semantic direction but left eight implementation-visible details
unstated. This draft recommends the following exact branch; none is silently selected by writing it here.

1. **Recommended — export one provenance acceptor.** Add
   `acceptCanonicalToolManifestV2(value: unknown)`. Without it, a future pure-codec consumer in another module
   cannot verify the private token provenance that the packet requires. It returns the same genuine frozen
   token and grants no publication or authorization power.
2. **Recommended — make diagnostic location a typed public field.** `RegistryAgentAssetV2Error` gains an exact
   `path` string using the `#`-prefixed diagnostic JSON Pointer spelling below. This is not a URI-fragment
   representation. A message alone is not a stable machine-readable authoring interface. Section 9's stored
   envelope/semantic/digest path catalog is part of this same choice, not an additional path convention.
3. **Recommended — accept only a data tree.** Reject a repeated composite object/array identity as well as a
   cycle. JSON has tree semantics, stored `JSON.parse` can never produce an alias, and rejecting aliases makes
   caller and stored input domains identical. The alternative is to allow an acyclic DAG and independently
   snapshot each occurrence; it adds no product capability.
4. **Recommended — single braces remain literal.** Only the two-byte delimiters `{{` and `}}` have grammar
   meaning. A lone `{` or `}` is data except that a `}` immediately following a consumed closing `}}` forms
   an overlapping `}}` and rejects. An unmatched double delimiter, whitespace form, nested form, empty token,
   or triple/longer closing-brace run rejects. Rejecting all literal braces would require an escape grammar
   and different vectors.
5. **Recommended — own a versioned semantic TypeScript surface.** Return `RegistryToolManifestV2` from the
   pure codec and do not import the historical mutable, broad `ToolManifest` type. Reusing that name/type would
   make the old `type: string`, mutable arrays, and unversioned Runtime contract appear authoritative even
   though runtime validation rejects those shapes.
6. **Recommended — freeze multi-defect diagnostic precedence.** For records, container proxy/type/prototype/
   symbol failures use the container path; then own string descriptor defects use the smallest unsigned-UTF-16
   key; then unknown keys use that order; then missing keys use schema order. Arrays use container/proxy/type/
   prototype, captured own intrinsic `length` descriptor and field-specific bound, then symbol keys, first
   missing ordinal, smallest extra string key, and index descriptor defects in ascending ordinal order. The
   bound is checked before `Reflect.ownKeys`, any allowed-key set, or value capture. This makes exact
   `(code,path)` tests independent of insertion order. It is a draft proposal, not an accepted choice.
7. **Recommended — freeze the exact output shape.** Use null-prototype root/nested records with documented
   enumerable own fields in interface/canonical schema order; owned ordinary local-realm frozen arrays; and a
   frozen own copy function returning a fresh offset-zero exact-length `Uint8Array` on a fixed ordinary
   `ArrayBuffer`. Visible structure is immutable data, while private-map identity remains the only provenance.
8. **Recommended — preflight the aggregate canonical byte count.** Walk the validated snapshot in exact
   canonical order and incrementally count the exact escaped UTF-8 output under a `1,048,576`-byte cap before
   allocating the final JSON string/bytes or message. The first segment that would cross the cap fails at its
   exact owner path as `INVALID_TOOL_MANIFEST` for caller input or `CORRUPT_STORED_ASSET` for stored input.
   Only a successful preflight permits one exact-size final emission. Per-field bounds alone otherwise admit
   hundreds of MiB across valid-looking property enums. This is a draft proposal, not an accepted choice.

Unsafe-integer-valued binary64 values for declared `number` are **not** another open choice. The preparation
packet explicitly accepts every finite non-negative-zero binary64 value for `number` and separately applies
the safe-integer bound only to declared `integer`. For example, the exactly representable binary64 value
`9007199254740992` in T4 is valid `number` data; it is invalid for `integer`. Tightening `number` to the safe
integer range would contradict that confirmed recommended grammar and require different vectors.

Separately, the accepted direction places rendered-value and rendered-request bounds at the Runtime request
boundary. Their exact scalar validation, byte limits, and empty rendered executable/path rules remain `[U]`
and must be accepted before a Tool-v2 asset can be executed. That later decision does not change the pure
codec bytes below.

## 3. Versioned TypeScript surface

Tool-v2 owns a versioned semantic type. It does not import or return the historical `ToolManifest` interface.
Every runtime record returned through these interfaces has a null prototype, every array is an owned frozen
ordinary array, and the entire result is recursively frozen.

```ts
export type RegistryToolScalarTypeV2 =
  | "string"
  | "number"
  | "integer"
  | "boolean";

export interface RegistryToolStringParameterV2 {
  readonly type: "string";
  readonly description?: string;
  readonly enum?: readonly string[];
}

export interface RegistryToolNumberParameterV2 {
  readonly type: "number";
  readonly description?: string;
  readonly enum?: readonly number[];
}

export interface RegistryToolIntegerParameterV2 {
  readonly type: "integer";
  readonly description?: string;
  readonly enum?: readonly number[];
}

export interface RegistryToolBooleanParameterV2 {
  readonly type: "boolean";
  readonly description?: string;
  readonly enum?: readonly boolean[];
}

export type RegistryToolParameterV2 =
  | RegistryToolStringParameterV2
  | RegistryToolNumberParameterV2
  | RegistryToolIntegerParameterV2
  | RegistryToolBooleanParameterV2;

export interface RegistryToolParametersV2 {
  readonly type: "object";
  readonly properties: Readonly<Record<string, RegistryToolParameterV2>>;
  readonly required?: readonly string[];
}

export interface RegistryToolExecV2 {
  readonly argv: readonly string[];
  readonly cwd?: string;
  readonly timeout?: number;
}

export interface RegistryToolReadV2 {
  readonly path: string;
  readonly maxLines?: number;
}

export interface RegistryToolWriteV2 {
  readonly path: string;
  readonly content: string;
}

export type RegistryToolRunV2 =
  | Readonly<{ readonly exec: RegistryToolExecV2 }>
  | Readonly<{ readonly read: RegistryToolReadV2 }>
  | Readonly<{ readonly write: RegistryToolWriteV2 }>;

export interface RegistryToolManifestV2 {
  readonly name: string;
  readonly label: string;
  readonly description: string;
  readonly parameters: RegistryToolParametersV2;
  readonly run: RegistryToolRunV2;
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

export interface CanonicalToolManifestV2 {
  readonly kind: "TOOL_MANIFEST";
  readonly manifest: RegistryToolManifestV2;
  readonly manifestJson: string;
  readonly assetDigest: string;
  readonly fileCount: 1;
  readonly byteSize: number;
  copyManifestJsonBytes(): Uint8Array;
}

export function canonicalToolManifestV2(
  input: unknown,
): CanonicalToolManifestV2;

export function acceptCanonicalToolManifestV2(
  value: unknown,
): CanonicalToolManifestV2;

export function parseStoredToolManifestV2(input: Readonly<{
  manifestJsonBytes: Uint8Array;
  expectedDigest: string;
  expectedByteSize: number;
}>): CanonicalToolManifestV2;
```

The error constructor sets `name = "RegistryAgentAssetV2Error"` and
`message = path + ": " + reason`. The exported `name`, `code`, and `path` are normative; exact English
`reason`/`message` wording is diagnostic and not an authority or compatibility surface. `path` uses one exact
`#`-prefixed diagnostic JSON Pointer spelling: the root is `#`; each child appends `/` plus a segment in which
`~` becomes `~0` and `/` becomes `~1`. Every other captured JavaScript UTF-16 code unit is retained literally,
including a lone surrogate in an already-invalid unknown key; no percent encoding or Unicode normalization
occurs. This diagnostic string is not an RFC 6901 URI-fragment representation and must not be treated as a
URL. For example: `#/parameters/properties/__proto__/enum/0`.

The shared future asset module may also implement Skill-v2, which is why the error vocabulary includes
`INVALID_SKILL_VERSION`. The three Tool functions above emit only `INVALID_TOOL_MANIFEST`,
`INVALID_ASSET_TOKEN`, or `CORRUPT_STORED_ASSET` as specified below.

The parallel exact Skill draft uses the same `RegistryAgentAssetV2Error(code, path, reason)` and exact non-URI
diagnostic Pointer spelling, including `#` for root and stored-envelope paths such as `#/expectedDigest`. It
exposes its own `acceptCanonicalSkillVersionV2`; neither kind-specific acceptor accepts the other asset kind.
A future writer may add a union dispatcher only when its exact API is accepted; Tool-v2 does not guess it here.

## 4. Exact input-container contract

Validation uses captured platform intrinsics and never invokes caller conversion, iteration, getters,
setters, `toJSON`, `toString`, or a custom comparator.

### 4.1 Records

A record is accepted only when all of these are true:

1. it is non-null with `typeof value === "object"`;
2. Node's captured `util.types.isProxy(value)` is false;
3. it is not an array;
4. its prototype is exactly this realm's captured `Object.prototype` or `null`;
5. it has no symbol own keys;
6. every own string key is an enumerable data property; and
7. its own string-key set is exactly the schema's required keys plus an allowed subset of optional keys.

Before any field value is read, the validator obtains all own keys and descriptors. The recommended exact
multi-defect order is container proxy/type/prototype/symbol at the container path; the smallest own string key
with a descriptor defect by unsigned UTF-16 code-unit order; the smallest unknown key by that order; then the
first missing key in the schema order written in this document. Unsigned UTF-16 ordering is used only for
deterministic diagnostics over already-invalid keys; canonical semantic names use unsigned UTF-8 ordering.

Valid snapshots are rebuilt into `Object.create(null)` records. This is load-bearing for own keys named
`__proto__` and `constructor`; assignment to an ordinary `{}` is forbidden. A repeated composite input
identity is rejected at its second path under the recommended tree-only choice in section 2.

### 4.2 Dictionaries

`parameters.properties` is the sole dictionary. It obeys the record safety rules except that its string keys
are semantic entries rather than a fixed schema. The validator captures every descriptor, checks the 256-key
bound, validates names, sorts names by unsigned UTF-8 bytes, and only then validates property values in that
order. Input insertion order is not semantic.

Because every valid property name is ASCII, unsigned UTF-8 order equals unsigned ASCII byte order. The
contract still names UTF-8 ordering so the emitter and independent tests do not accidentally depend on
JavaScript's integer-key or insertion-order rules.

### 4.3 Arrays

An array is accepted only when it is a non-Proxy genuine local array with prototype exactly the captured
`Array.prototype`. It has the intrinsic non-enumerable `length` property, no symbols, and exactly the own
enumerable data properties `0..length-1`; it has no hole, accessor index, or side property. The recommended
multi-defect order is container proxy/type/prototype at the container path; use captured
`Object.getOwnPropertyDescriptor` to obtain the own intrinsic non-enumerable, non-configurable data `length`
exactly once without evaluating `value.length`; require its integer value to satisfy the field's known bound
(`1..256` for enum and `argv`, `0..256` for `required`); only then construct the allowed index-name set and
call captured `Reflect.ownKeys`; reject symbols at the container path; then first missing ordinal; smallest
extra string key by unsigned UTF-16 order; and index descriptor defects in ascending ordinal order. Only after
these bounded checks are index values captured. Array subclasses and cross-realm arrays reject.

## 5. Exact semantic grammar and bounds

Every string first passes a linear UTF-16 scan that rejects lone surrogates and U+0000. A code-unit length
greater than the field's byte limit rejects immediately; the same scalar walk then counts its exact UTF-8
length without allocating or retaining a per-field byte buffer and applies the byte bound. Valid property and
required names are ASCII, so their later byte-order comparison also needs no encoded buffer. Actual string
encoding occurs only in section 7's one bounded final emission after aggregate preflight succeeds. No string
is trimmed, normalized, case-folded, or BOM-stripped.

“Nonblank” means at least one Unicode scalar is outside exactly this set:

```text
U+0009..U+000D, U+0020, U+0085, U+00A0, U+1680,
U+2000..U+200A, U+2028, U+2029, U+202F, U+205F, U+3000
```

Other controls are retained. U+FEFF is not in the blank set and is retained.

| Path | Exact semantic domain |
|---|---|
| `#` | exact required keys `name,label,description,parameters,run` |
| `#/name` | string matching `/^[a-z][a-z0-9_]{0,63}$/` |
| `#/label` | nonblank string, 1..256 UTF-8 bytes |
| `#/description` | nonblank string, 1..16,384 UTF-8 bytes |
| `#/parameters` | exact required `type,properties`; optional `required` |
| `#/parameters/type` | exact string literal `object` |
| `#/parameters/properties` | 0..256 exact own entries |
| property name | `/^[A-Za-z_][A-Za-z0-9_]{0,63}$/`; own `__proto__` and `constructor` are valid |
| property record | exact required `type`; optional `description,enum` |
| property `type` | exact `string | number | integer | boolean` |
| property `description` | when present, nonblank string, 1..4,096 UTF-8 bytes |
| property `enum` | when present, dense 1..256 declaration-ordered values |
| string enum value | string, 0..4,096 UTF-8 bytes; still well-formed and NUL-free |
| boolean enum value | primitive `true` or `false` |
| number enum value | primitive finite binary64 number other than negative zero |
| integer enum value | primitive safe integer in `[-9007199254740991,9007199254740991]`, not negative zero |
| `required` | when present, dense 0..256 array of unique exact own property names |
| `run` | exact record with exactly one own key `exec | read | write` |
| `run.exec` | exact required `argv`; optional `cwd,timeout` |
| `argv` | dense 1..256 strings; sum of element UTF-8 bytes at most 65,536 |
| `argv[0]` | nonblank, 1..4,096 UTF-8 bytes |
| `argv[1..]` | 0..4,096 UTF-8 bytes each |
| `cwd` | when present, nonblank, 1..4,096 UTF-8 bytes |
| `timeout` | when present, primitive integer in `1..4294967295` |
| `run.read` | exact required `path`; optional `maxLines` |
| read `path` | nonblank, 1..4,096 UTF-8 bytes |
| `maxLines` | when present, primitive integer in `1..4294967295` |
| `run.write` | exact required `path,content` |
| write `path` | nonblank, 1..4,096 UTF-8 bytes |
| write `content` | string, 0..1,048,576 UTF-8 bytes |
| final `manifest_json` | 1..1,048,576 UTF-8 bytes |

An absent optional field is different from a present `undefined`; the latter rejects. The one exception in
canonical semantics is `required`: absent and a present empty array both emit an absent `required` field in
the canonical snapshot and JSON.

### 5.1 Enum scalar identity and ECMAScript number spelling

Enum order is semantic and is never sorted. Each accepted value has one canonical JSON scalar spelling:

- strings use the string emitter in section 7;
- booleans use `true` or `false`; and
- numbers use the result of the captured ECMAScript `%JSON.stringify%` applied only after the domain checks.
  Each call receives one primitive number and yields one `1..32`-byte ASCII scratch spelling; the scratch is
  consumed immediately for length counting or bounded final emission and is never retained across elements.
  A non-string, non-ASCII, or over-32 result from the captured intrinsic is an internal runtime failure.

Negative zero is tested with `Object.is(value, -0)` and rejected **before** number serialization. `NaN` and
both infinities reject. `integer` additionally requires `Number.isSafeInteger`; `number` deliberately accepts
integer-valued and unsafe-integer-valued finite binary64 values because it describes the binary64 value, not
an arbitrary-precision decimal.

Duplicate detection allocates no canonical spelling. Within one already-declared scalar type it uses primitive
`===`: exact string code units for `string`, primitive equality for `boolean`, and binary64 equality for
`number | integer`. After rejecting negative zero, NaN, and infinities, numeric `===` is equivalent to equality
of ECMAScript's canonical JSON spelling: one spelling parses to only one accepted binary64 value. Thus caller
values `1`, `1.0`, and `1e0` are already the same JavaScript value and collide; NFC and NFD strings remain
different; `true` never shares a type domain with `1`. The captured spelling rules include:

```text
1e20  -> 100000000000000000000
1e21  -> 1e+21
1e-6  -> 0.000001
1e-7  -> 1e-7
5e-324 -> 5e-324
```

A stored spelling such as `1.0`, `1E+0`, or `1e0` may parse to a valid semantic value, but exact canonical
re-emission differs and therefore classifies the stored row as corruption.

### 5.2 Required set

`required` is validated in declaration order. Each entry must be a primitive well-formed NUL-free string,
must byte-equal an exact own property name, and must not have occurred earlier. Membership failure precedes a
later duplicate. Canonical emission sorts the captured set by unsigned UTF-8 bytes. A property may be required
without being interpolated; interpolation may never reference a non-required property.

## 6. Exact placeholder scanner

A general regular expression is forbidden because a successful substring match does not prove that every
delimiter belongs to the grammar. Each template is scanned left-to-right by Unicode code-unit index; ASCII
delimiters cannot split a surrogate pair.

```text
i = 0
while i < template.length:
  if template starts "{{" at i:
    find the next occurrence after i+2 of either "{{" or "}}"
    if absent: reject unmatched opening delimiter at i
    if the next delimiter is "{{": reject nested opening delimiter at its index
    let body be the exact code units between the opening and the next "}}"
    require body to match /^[A-Za-z_][A-Za-z0-9_]{0,63}$/
    require body to be an exact own property name
    require body to be in required
    if the code unit immediately after the closing "}}" is "}":
      reject the overlapping closing delimiter at the second code unit of the consumed "}}"
    record body; set i immediately after the closing "}}"
  else if template starts "}}" at i:
    reject unmatched closing delimiter at i
  else:
    i += 1
```

This accepts repeated `{{name}}` tokens and literal single braces that do not overlap a consumed delimiter.
It rejects `{{ name }}`, `{{}}`, `{{{name}}}`, `{{{{name}}}}`, `{{name}}}`, `{{name}}}}`, `{{name`,
`name}}`, an undeclared name, and a declared-but-optional name. In `{{name}}}`, the final two braces are an
overlapping closing delimiter; treating the last brace as unrelated literal data is forbidden.

Template scan order is exact:

1. `exec.argv[0..n-1]`, then present `exec.cwd`;
2. read `path`; or
3. write `path`, then write `content`.

## 7. Canonical JSON and digest bytes

Canonical member order is exact:

```text
root                 name, label, description, parameters, run
parameters           type, properties, required
each property        type, description, enum
exec                  argv, cwd, timeout
read                  path, maxLines
write                 path, content
```

Absent optionals are omitted. Empty `required` is omitted. Property names and required names are sorted by
unsigned UTF-8 bytes. Enum and `argv` arrays retain declaration order. Input record member order has no
effect.

String emission is schema-owned rather than generic `JSON.stringify`: emit U+0022 as ASCII `\"` and U+005C
as ASCII `\\`; emit U+0008 as `\b`,
U+0009 as `\t`, U+000A as `\n`, U+000C as `\f`, and U+000D as `\r`; emit every other U+0000..U+001F value
as lowercase `\u00xx`. Emit every other scalar directly as UTF-8, including `/`, U+2028, U+2029, and U+FEFF.
There is no BOM, insignificant whitespace, or final newline.

Before allocating or concatenating any aggregate canonical JSON fragment collection, final JSON string, final
JSON byte buffer, or framed message, run one no-aggregate-output preflight over the fully validated captured
tree in the canonical order above. It maintains `total = 0` and processes exact
`(ownerPath, segmentByteLength)` events. For each event it performs the overflow-safe check
`segmentByteLength <= 1_048_576 - total`; failure stops immediately at `ownerPath`, otherwise the length is
added. String lengths are calculated by the exact scalar/escape walk above without materializing the escaped
string; member names use that same calculation; boolean lengths are fixed; each number length comes from the
single bounded `%JSON.stringify%` scratch defined in section 5.1 and that scratch is discarded immediately
after its event. No generic object/array serializer, escaped-string scratch, retained numeric-spelling list,
chunk array, or unbounded join participates in preflight.

Event ownership and therefore cap-error paths are exact:

- root/record/array opening and closing delimiters belong to that composite path;
- a comma before a record member or array element belongs to the following member or element path;
- a quoted member name and its colon belong to that member's path;
- a scalar spelling, including string quotes and escapes, belongs to that scalar's retained input path; and
- omitted optionals and omitted empty `required` produce no events. For both caller and stored entry points,
  every captured `required` entry retains its source-array index solely for diagnostic ownership when entries
  are sorted for emission. Enum and `argv` indices already retain source-array order.

Thus the first event that would make the total exceed `1,048,576` deterministically selects one path even when
the crossing byte is punctuation. Caller preflight failure is `INVALID_TOOL_MANIFEST`; the same walk during
stored canonical re-emission is `CORRUPT_STORED_ASSET`. Only after a successful `1..1,048,576` total may the
codec allocate one exact-length UTF-8 buffer, fill it with the same emitter, derive the bounded
`manifestJson`, allocate or stream the bounded framed message, and hash it. Final emission likewise holds at
most one bounded numeric scratch at a time and discards it immediately after writing. A cursor/length
disagreement after successful preflight is an internal programming failure, not tenant or stored corruption.

The message and digest are exact:

```text
tool_message =
  ASCII("agent-platform/tool-manifest/v2") || 0x00 ||
  u32be(manifest_json_utf8.length) || manifest_json_utf8

asset_digest = lowercase_hex(SHA256(tool_message))
```

The domain has no terminator beyond the shown NUL and no schema-version integer. The four-byte length is
unsigned big-endian and must equal the following canonical JSON byte count. `byteSize` is exactly that JSON
byte count, `fileCount` is exactly `1`, and neither aggregate enters the message a second time.

## 8. Provenance and immutable output

One module instance owns a closure-private `WeakMap<object, InternalToolRecord>`. Both caller-canonicalized and
stored-parsed tokens enter this same map. There is no exported constructor, brand, symbol, pair id, serialized
token, or mutable registry.

- A `CanonicalToolManifestV2` token is a frozen null-prototype record. Every field documented by its interface
  is an enumerable own data property inserted in interface order.
- Its `manifest` and every nested manifest record are frozen null-prototype owned snapshots. Every documented
  field is an enumerable own data property inserted in the canonical schema order in section 7; absent
  optionals have no property.
- Every manifest array is an ordinary local-realm owned Array, recursively independent of caller input, and
  frozen. No caller record, array, byte view, or backing buffer survives by reference. Scalar strings,
  numbers, and booleans are the captured values already proved by the codec.
- `copyManifestJsonBytes` is a frozen own function stored as that data property's value. Every call returns a
  fresh ordinary local-realm `Uint8Array` with offset zero and an exact-length fixed ordinary `ArrayBuffer`.
- The root token, nested manifest records, all arrays, and the copy function are frozen. Their prototypes are
  respectively null, null, `Array.prototype`, and `Function.prototype`; no class prototype or `instanceof`
  check participates in trust.
- `acceptCanonicalToolManifestV2` checks object identity in the private map before inspecting any public
  field. A forged object, clone, inherited token, Proxy, or token from a separately loaded module instance
  produces `INVALID_ASSET_TOKEN` at path `#` with no hashing or SQL.
- Codec provenance is only proof of exact bytes. It is not actor, Agent, service, assertion, audit,
  publication, or configuration authority.

## 9. Stored parser and exact failure precedence

`parseStoredToolManifestV2` accepts only an exact plain-data root with the three named enumerable data fields.
Its fixed order is:

1. capture the root shape without executing accessors;
2. require `expectedDigest` to be exactly 64 lowercase ASCII hexadecimal characters;
3. require `expectedByteSize` to be an integer in `1..1,048,576`, rejecting negative zero;
4. validate the `manifestJsonBytes` view with captured intrinsic brand/backing/offset/visible-length getters,
   then require that visible length to be at most `1,048,576` and exactly `expectedByteSize` before allocation;
5. copy exactly that bounded visible view into fresh owned bytes;
6. fatal UTF-8 decode with `new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })`;
7. exact UTF-8 re-encode and byte-compare;
8. parse with the captured intrinsic `JSON.parse`, mapping only its syntax failure;
9. run the complete Tool semantic validator under stored-error classification;
10. run section 7's no-aggregate-output exact canonical-byte preflight under stored-error classification;
11. only after that cap succeeds, emit one exact-size canonical byte buffer and require exact equality with the
    copied stored view;
12. derive the exact v2 message/digest and require equality with `expectedDigest`; and
13. return a fresh genuine frozen token.

`ignoreBOM: true` deliberately preserves a leading BOM as U+FEFF. It is not valid leading JSON whitespace,
so it rejects rather than disappearing. Semantically equivalent whitespace, member reordering, alternate
escapes, duplicate object keys, or number spelling is stored corruption.

The accepted byte view is exactly a genuine local `Uint8Array` or Node `Buffer` whose prototype is the
captured corresponding prototype and whose backing is a fixed ordinary `ArrayBuffer`. Pooled Buffers,
non-zero offsets, and bounded subviews are positive cases; only visible bytes are copied. Reject Proxy,
subclass, `Uint8ClampedArray`, `DataView`, `SharedArrayBuffer` backing, resizable backing, detached backing,
and any view whose captured intrinsic byte-length/buffer getter fails. Caller-defined `buffer`, `byteLength`,
or `resizable` accessors are never invoked. The captured visible length is bounded and compared with
`expectedByteSize` before allocating or copying, so a hostile huge view cannot force an unbounded allocation.

Stored diagnostic paths are one exact closed catalog. Every locally classified row below has code
`CORRUPT_STORED_ASSET`; English reason/message text remains diagnostic only. The fixed stage order above still
selects which row wins before its path is assigned.

| Stored failure | Exact `path` |
|---|---|
| outer input record type/proxy/prototype, descriptor, symbol, unknown-key, or missing-key shape failure | `#` |
| invalid `expectedDigest` scalar domain | `#/expectedDigest` |
| invalid `expectedByteSize` scalar domain | `#/expectedByteSize` |
| `manifestJsonBytes` view brand/backing/offset/visible-length failure, visible-length disagreement with valid `expectedByteSize`, fatal UTF-8 decode, exact re-encode disagreement, or JSON syntax failure | `#/manifestJsonBytes` |
| parsed manifest semantic failure | the same semantic `#/...` path that the caller validator assigns to that manifest node |
| section 7 canonical-byte preflight cap failure | the exact semantic owner path of the first crossing event |
| emitted canonical bytes disagree with the copied raw JSON bytes | `#/manifestJsonBytes` |
| final computed digest disagrees with valid `expectedDigest` | `#/expectedDigest` |

Outer shape failures always use `#`, including a missing expected field; a field path is used only after the
outer exact shape has succeeded. Parsed root semantic shape failures may also use `#`, but they occur only at
semantic stage 9 and are therefore distinguishable by precedence/reason rather than a second path vocabulary.
Stored array indices in semantic paths are source-array indices as section 7 specifies. Allocation failure
after the finite gates, impossible emitter cursor disagreement, or crypto failure remains a raw runtime error
and therefore has no catalog path.

Error classification is exact:

| Entry | Locally classified failure | Code |
|---|---|---|
| `canonicalToolManifestV2` | any caller shape, scalar, bound, placeholder, or final JSON bound failure | `INVALID_TOOL_MANIFEST` |
| `acceptCanonicalToolManifestV2` | absent, forged, or foreign-module provenance | `INVALID_ASSET_TOKEN` |
| `parseStoredToolManifestV2` | envelope, expected metadata, byte view, UTF-8, JSON, semantic, canonicality, size, or digest disagreement | `CORRUPT_STORED_ASSET` |

Programming/runtime failures—missing captured intrinsics, allocation failure after finite prechecks, crypto
failure, or an internally inconsistent genuine provenance record—remain raw errors. They are not mislabeled
as tenant input or stored corruption. The codec imports only `node:crypto`, `node:util`, and its own pure
module-local helpers; it imports no SQL, driver, Registry, schema, writer, marker, initializer, Runtime Tool,
historical manifest codec, or publication code.

### 9.1 Semantic error precedence

After the container rules in section 4, caller and stored semantic validation share this fixed sequence:

1. root `name`, `label`, `description` in that order;
2. parameters record, then `type`;
3. properties dictionary count and names;
4. properties in unsigned UTF-8 name order, each `type`, present `description`, present enum shape, then enum
   values in declaration order with type/domain before duplicate detection;
5. present `required` shape, then entries in declaration order with string/domain, membership, and duplicate
   checks in that order;
6. run arm exact-one selection, then selected arm fields in canonical field order and array ordinals;
7. placeholder scan in section 6 order;
8. section 7's incremental exact escaped-byte preflight in canonical event order; and
9. only after preflight succeeds, one exact-size canonical emission, framing, and digest.

This prevents attacker-controlled insertion order from choosing which property error an administrator sees.
Tests assert the exact `(code,path)` pair for multi-fault inputs; they do not rely only on “throws.”

## 10. Independently reproduced T1–T5 vectors

`[V]` On 2026-08-13, two independent scratch paths reproduced every value below: a Node semantic-object
emitter constructed canonical member order and framed SHA-256 messages, while a separate Python program took
the exact JSON literals, independently encoded UTF-8, framed `u32be`, and hashed. Both agreed on JSON length,
message length, full message hex, and digest. These are measured draft evidence, not checked-in production or
acceptance evidence.

`[R]` The preparation packet's earlier T4/T5 candidates supplied only `length + digest`, without semantic
input, canonical JSON, or message hex. They were therefore not independently reproducible and cannot be
normative. The complete T4/T5 below replace those proposal candidates in this draft; no accepted bytes are
being migrated. The rejected digest-only candidates were
`d459df47c34c9a5f14b2f6954030bdbfe4d9c5141141ae81620c03c52fab492c` and
`81eb462de7f95d63759dff9200e1df1eb365933f5c9fd4c8146bd7a78366b25b`.

### T1 — empty properties, read arm

Canonical JSON, 146 UTF-8 bytes:

```json
{"name":"readme","label":"Read me","description":"Read a file","parameters":{"type":"object","properties":{}},"run":{"read":{"path":"README.md"}}}
```

Message, 182 bytes:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000000927b226e616d65223a22726561646d65222c226c6162656c223a2252656164206d65222c226465736372697074696f6e223a225265616420612066696c65222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b7d7d2c2272756e223a7b2272656164223a7b2270617468223a22524541444d452e6d64227d7d7d
```

Digest:
`8f9dce2b26b6d95ecbf8fe4ae072b1f03ced073ec79c4080e170c267deff9a70`.

### T2 — string escaping, UTF-8, sorted properties/required, exec arm

The semantic input may declare properties and required names in the opposite order; canonical output is
unsigned-UTF-8 order. Canonical JSON, 333 UTF-8 bytes:

```json
{"name":"count_lines","label":"Count\nlines 😀","description":"Counts \"lines\"\tabc","parameters":{"type":"object","properties":{"mode":{"type":"string","enum":["fast","safe"]},"path":{"type":"string","description":"File path"}},"required":["mode","path"]},"run":{"exec":{"argv":["wc","-l","{{path}}"],"cwd":"work","timeout":30}}}
```

Message, 369 bytes:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f7632000000014d7b226e616d65223a22636f756e745f6c696e6573222c226c6162656c223a22436f756e745c6e6c696e657320f09f9880222c226465736372697074696f6e223a22436f756e7473205c226c696e65735c225c74616263222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b226d6f6465223a7b2274797065223a22737472696e67222c22656e756d223a5b2266617374222c2273616665225d7d2c2270617468223a7b2274797065223a22737472696e67222c226465736372697074696f6e223a2246696c652070617468227d7d2c227265717569726564223a5b226d6f6465222c2270617468225d7d2c2272756e223a7b2265786563223a7b2261726776223a5b227763222c222d6c222c227b7b706174687d7d225d2c22637764223a22776f726b222c2274696d656f7574223a33307d7d7d
```

Digest:
`bf75dd7a77d5260388491a0a13861362327d302ed3d5427076db2d65b52ff22a`.

### T3 — write arm and repeated-data newline

Canonical JSON, 221 UTF-8 bytes:

```json
{"name":"write_note","label":"Write","description":"Write a note","parameters":{"type":"object","properties":{"text":{"type":"string"}},"required":["text"]},"run":{"write":{"path":"notes/out.txt","content":"{{text}}\n"}}}
```

Message, 257 bytes:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000000dd7b226e616d65223a2277726974655f6e6f7465222c226c6162656c223a225772697465222c226465736372697074696f6e223a2257726974652061206e6f7465222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b2274657874223a7b2274797065223a22737472696e67227d7d2c227265717569726564223a5b2274657874225d7d2c2272756e223a7b227772697465223a7b2270617468223a226e6f7465732f6f75742e747874222c22636f6e74656e74223a227b7b746578747d7d5c6e227d7d7d
```

Digest:
`c9ac656fc70b8b264e3d7d082752e0e79c514f0176dc7c3cca73abc9b7e05d96`.

### T4 — exact binary64 spellings and uint32 maximum

The semantic input declares properties and required names in reverse order. `big` is `number` with enum
`[1e21, 1e20, 9007199254740992]`; `frac` is `[1e-7, 1e-6]`; `tiny` is `[5e-324]`; `int` contains both safe
integer endpoints; `bool` is `[true,false]`. Canonical JSON, 583 UTF-8 bytes:

```json
{"name":"scalar_spellings","label":"Scalar spellings","description":"ECMAScript binary64 spellings","parameters":{"type":"object","properties":{"big":{"type":"number","enum":[1e+21,100000000000000000000,9007199254740992]},"bool":{"type":"boolean","enum":[true,false]},"frac":{"type":"number","enum":[1e-7,0.000001]},"int":{"type":"integer","enum":[-9007199254740991,9007199254740991]},"tiny":{"type":"number","enum":[5e-324]}},"required":["big","bool","frac","int","tiny"]},"run":{"exec":{"argv":["scalar","{{big}}","{{frac}}","{{tiny}}","{{int}}","{{bool}}"],"timeout":4294967295}}}
```

Message, 619 bytes:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000002477b226e616d65223a227363616c61725f7370656c6c696e6773222c226c6162656c223a225363616c6172207370656c6c696e6773222c226465736372697074696f6e223a2245434d415363726970742062696e6172793634207370656c6c696e6773222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b22626967223a7b2274797065223a226e756d626572222c22656e756d223a5b31652b32312c3130303030303030303030303030303030303030302c393030373139393235343734303939325d7d2c22626f6f6c223a7b2274797065223a22626f6f6c65616e222c22656e756d223a5b747275652c66616c73655d7d2c2266726163223a7b2274797065223a226e756d626572222c22656e756d223a5b31652d372c302e3030303030315d7d2c22696e74223a7b2274797065223a22696e7465676572222c22656e756d223a5b2d393030373139393235343734303939312c393030373139393235343734303939315d7d2c2274696e79223a7b2274797065223a226e756d626572222c22656e756d223a5b35652d3332345d7d7d2c227265717569726564223a5b22626967222c22626f6f6c222c2266726163222c22696e74222c2274696e79225d7d2c2272756e223a7b2265786563223a7b2261726776223a5b227363616c6172222c227b7b6269677d7d222c227b7b667261637d7d222c227b7b74696e797d7d222c227b7b696e747d7d222c227b7b626f6f6c7d7d225d2c2274696d656f7574223a343239343936373239357d7d7d
```

Digest:
`3ee0c15517a091860ede55f4d640e1ec63250961b616880d0d33bebf71f9af7e`.

### T5 — own `__proto__`/`constructor`, UTF-8 sorting, controls, direct Unicode, and literal braces

The semantic properties are inserted in the order `constructor,a,_x,__proto__,Z` into a null-prototype input;
required is supplied in that same reverse order. The label ends with literal U+2028 then U+2029, and the
description contains a literal U+FEFF between the spaces after `shaped` and before `names`. The `Z` enum's
one semantic string is U+0008, U+0009, U+000A, U+000C, U+000D, U+0001, then `/`. Canonical JSON below
contains those three non-ASCII scalars literally and the C0 values as escapes. It is 450 UTF-8 bytes:

```json
{"name":"own_keys","label":"Own keys   ","description":"Prototype-shaped ﻿ names remain data","parameters":{"type":"object","properties":{"Z":{"type":"string","enum":["\b\t\n\f\r\u0001/"]},"__proto__":{"type":"string"},"_x":{"type":"string"},"a":{"type":"string"},"constructor":{"type":"string"}},"required":["Z","__proto__","_x","a","constructor"]},"run":{"read":{"path":"{{__proto__}}/{{constructor}}/{literal}/{{Z}}","maxLines":4294967295}}}
```

Message, 486 bytes:

```text
6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000001c27b226e616d65223a226f776e5f6b657973222c226c6162656c223a224f776e206b65797320e280a8e280a9222c226465736372697074696f6e223a2250726f746f747970652d73686170656420efbbbf206e616d65732072656d61696e2064617461222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b225a223a7b2274797065223a22737472696e67222c22656e756d223a5b225c625c745c6e5c665c725c75303030312f225d7d2c225f5f70726f746f5f5f223a7b2274797065223a22737472696e67227d2c225f78223a7b2274797065223a22737472696e67227d2c2261223a7b2274797065223a22737472696e67227d2c22636f6e7374727563746f72223a7b2274797065223a22737472696e67227d7d2c227265717569726564223a5b225a222c225f5f70726f746f5f5f222c225f78222c2261222c22636f6e7374727563746f72225d7d2c2272756e223a7b2272656164223a7b2270617468223a227b7b5f5f70726f746f5f5f7d7d2f7b7b636f6e7374727563746f727d7d2f7b6c69746572616c7d2f7b7b5a7d7d222c226d61784c696e6573223a343239343936373239357d7d7d
```

Digest:
`7372c2f7e7b583093342273b85540956286d2f2f8299922c47fadaa79fa3fe86`.

## 11. Required executable test contract

Implementation is unauthorized until Boss accepts the open choices. Once authorized, the smallest credible
pure-codec gate must cover all of the following; assertion counts are deliberately not guessed in advance.

### 11.1 Golden and independent framing tests

- Hard-code all five canonical JSON strings, JSON lengths, full message hex strings, message lengths, and
  digests above. Production output and an independently written test encoder must both match every byte.
- Mutate every domain byte, the NUL, each of the four length bytes, first/middle/last JSON byte, and append or
  truncate one byte; the independent digest must change.
- Reorder input root/parameter/property/run members and reverse property/required declaration order; canonical
  bytes remain exact. Reorder enum or `argv`; bytes and digest change.
- Assert the old v1 domain and the ungrounded former T4/T5 digests never appear in the production module.

### 11.2 Every bound, type, and omission rule

- Exercise each string at its minimum, maximum UTF-8 byte bound, one byte over, lone-surrogate, NUL, NFC/NFD,
  multi-byte boundary, all-blank set, and blank-plus-one-nonblank cases.
- Exercise 0/256/257 properties; 1/256/257 enum entries; absent/0/256/257 required entries; 1/256/257 argv
  entries; per-element and 65,536/65,537 total argv bytes; write content at 0/1,048,576/1,048,577; and exact
  final JSON totals of 1,048,576 (accept) and 1,048,577 (reject).
- Build an aggregate over-cap manifest from individually in-bound enum strings across many properties. Assert
  the no-aggregate-output preflight stops on the first crossing event with its exact
  `INVALID_TOOL_MANIFEST` path and that per-field UTF-8 encoding plus final JSON/string/message allocation,
  emission, and hashing hooks remain untouched. Cover crossings in an escaped scalar, a member prefix, an
  array/record delimiter, and a sorted `required` entry whose diagnostic path retains its source-array index.
- For ASCII, every C0 escape class, quote, backslash, two/three/four-byte UTF-8 scalars, numbers at exponent
  thresholds, and mixed property/array nesting, prove an independent event counter equals actual emitted byte
  length exactly at the cap. A one-byte event mutation must select the predicted crossing owner path.
- Exercise `1`, `4294967295`, zero, negative, fraction, negative zero, and `4294967296` for timeout/maxLines.
- For `number`, cover zero, subnormal endpoints, exponent thresholds, unsafe integer-valued binary64, NaN,
  infinities, and negative zero. For `integer`, cover both safe endpoints and one beyond each.
- Assert absent optionals omit, present `undefined` rejects, and absent versus empty `required` produce the
  same manifest bytes and the same recursively frozen snapshot.

### 11.3 Own-key and hostile-object tests

- Construct `properties.__proto__` via `Object.defineProperty`, `JSON.parse`, and a null-prototype record;
  prove it and own `constructor` survive as ordinary frozen data and appear in T5 byte order.
- Put inherited look-alikes on prototypes and prove they never satisfy required membership or placeholders.
- At every composite path, reject Proxy before any trap, accessor, symbol, non-enumerable data field, unknown
  key, missing key, null/foreign/custom prototype, Map/Date/boxed primitive/function, repeated alias, and cycle.
  Getter/trap counters must remain zero.
- Reject sparse, accessor-indexed, side-property, symbol-property, subclass, Proxy, and cross-realm arrays;
  accept only dense exact local arrays and prove input mutation after return has no effect.
- Multi-fault cases must prove deterministic property-name and phase precedence by exact `(code,path)`.

### 11.4 Scalar spelling and duplicate tests

- Assert every T4 number spelling plus `1`, `1.0`, and `1e0` caller equivalence; reject duplicate canonical
  spellings for each declared type.
- Prove duplicate detection uses primitive equality without invoking the number stringifier. Instrument
  preflight and final emission to show each accepted number creates only one `1..32`-byte ASCII scratch at a
  time, consumes it immediately, and never enters a retained spelling/chunk collection.
- Prove `number` accepts an integer-valued finite binary64 while `integer` rejects unsafe values.
- Prove negative zero rejects before duplicate detection and never silently becomes `0`.
- Prove enum order remains semantic, while NFC/NFD and case-distinct strings remain distinct.
- Stored JSON spellings `1.0`, `1E+0`, `1e0`, escaped `/`, escaped U+2028/U+2029, uppercase hex such as
  `\u000B`, or an
  alternate valid control escape classify as noncanonical stored corruption whenever they differ from the
  exact emitter.

### 11.5 Placeholder state-machine tests

- Positive: every template field, repeated tokens, adjacent tokens, own `__proto__`/`constructor`, required
  but uninterpolated properties, empty non-authority argv items, and literal single braces.
- Negative: empty, whitespace, malformed name, nested, `{{name}}}` and longer closing-brace runs, other
  overlapping delimiters, unmatched opening/closing, undeclared, declared-but-optional, and double delimiters
  following an otherwise valid token.
- A negative control implements the historical permissive regex and proves it accepts at least whitespace and
  unmatched-delimiter inputs that Tool-v2 rejects.

### 11.6 Stored bytes, canonicality, and provenance tests

- Accept exact plain Uint8Array, real pooled Buffer, non-zero-offset Buffer, and bounded subview; prove only
  visible bytes are copied and every getter returns a fresh copy.
- Reject Proxy, subclass, SharedArrayBuffer, resizable ArrayBuffer, detached view, DataView, clamped array,
  spoofed `buffer`/`byteLength`/`resizable`, oversized view, and mutation races after the owned copy.
- Reject empty, malformed UTF-8, leading BOM, invalid JSON, duplicate keys, whitespace/newline, member/order
  drift, alternate escape/number spelling, semantic drift, expected-size drift, and expected-digest drift as
  exact `CORRUPT_STORED_ASSET` paths.
- Freeze section 9's complete path catalog with exact `(code,path)` assertions: outer descriptor/unknown/missing
  shape at `#`; invalid expected scalars at `#/expectedDigest` or `#/expectedByteSize`; every byte-view,
  visible-size disagreement, UTF-8, re-encode, and JSON syntax failure at `#/manifestJsonBytes`; representative
  root/nested semantic failures at their caller-equivalent semantic paths; raw canonical-byte disagreement at
  `#/manifestJsonBytes`; and digest disagreement at `#/expectedDigest`.
- Multi-fault stored cases must prove the fixed stage order independently of path reuse: outer shape before
  expected scalars; digest scalar before byte-size scalar; valid expected scalars before byte-view/decode/JSON;
  raw parsing before semantic/preflight; raw canonical-byte disagreement before digest disagreement. Tests
  freeze only normative `(code,path)`, not English reason/message text.
- Construct a raw stored JSON view within 1 MiB whose noncanonical finite-number spellings would expand past
  1 MiB under canonical spelling. Require the shared no-aggregate-output preflight to stop as
  `CORRUPT_STORED_ASSET` at the exact crossing semantic path before any canonical output/message allocation.
- Reorder a stored `required` array and force a later preflight crossing; the crossing path must retain that
  entry's stored source-array index even though canonical emission order sorts the entries.
- Accept genuine caller and stored tokens through the provenance acceptor. Reject structural clone, inherited
  token, Proxy, forged byte getter, and a token produced by an independently loaded copy of the module before
  public-field access, hashing, or SQL.
- Freeze token, byte getter, manifest records, property records, arrays, and null prototypes; attack prototype
  pollution and verify the private record remains the sole accepted content.

### 11.7 Property/corpus and import-boundary tests

- Generate a deterministic corpus of valid manifests spanning arms, fields, bounds, Unicode, prototype keys,
  scalar types, and number thresholds. Compare production canonical JSON/message/digest to a structurally
  independent reference emitter.
- Permute every record insertion order for a bounded corpus and require one canonical result. Mutate one
  semantic scalar/order and require a different byte sequence; invalid mutations must agree on code/path.
- Inspect the resolved import graph and reject SQL, SQLite drivers, Registry, legacy manifest codec, Runtime
  Tool binding, schema publication, marker, initializer, or network/filesystem dependencies.

## 12. Adversarial review and disposition

The draft was attacked against the seven most likely failure modes before handoff:

1. **Partial regex acceptance.** `[R]` A regex can match valid tokens while ignoring unmatched or nested
   delimiters. Section 6 replaces it with a delimiter-total state machine and a negative control.
2. **Prototype-key corruption.** `[R]` Copying `__proto__` into `{}` can mutate a prototype and `in` can accept
   inherited names. Null-prototype snapshots plus exact-own membership and T5 close both routes.
3. **Number aliasing.** `[R]` Generic serialization maps negative zero to `0`, and source spellings such as
   `1.0` disappear after parse. The codec rejects negative zero before spelling, deduplicates by primitive
   equality proven equivalent to accepted canonical-spelling equality, and exact stored-byte comparison rejects
   alternate source forms.
4. **Unverifiable goldens.** `[R]` Digest-only T4/T5 claims cannot be independently reproduced. Section 10
   supplies semantic distinctions, full JSON, full message hex, lengths, and two independent recalculations.
5. **Structural token trust and lossy reopen.** `[R]` A frozen interface or parsed JSON is forgeable and can
   hide BOM, malformed UTF-8, alternate bytes, or mutable backing. Sections 8–9 require private object
   provenance, fixed owned byte copies, fatal decode/re-encode, canonical re-emission, and exact digest match.
6. **Aggregate emission amplification.** `[R]` Per-field bounds still permit hundreds of MiB across many valid
   enum strings. Section 7's no-aggregate-output exact escaped-byte preflight fails at the first over-cap event
   before an aggregate/final JSON fragment collection, final string, message, or unbounded chunk collection can
   be allocated; only one fixed-small numeric scratch may exist at a time.
7. **Stored diagnostic drift.** `[R]` A generic corruption code without exact location makes authoring UI and
   multi-fault tests depend on English text or implementation phase. Section 9 freezes one closed envelope,
   semantic/preflight, raw-canonicality, and digest path catalog while leaving reason text non-authoritative.

Current severity disposition:

- **P0: 0** known conflict with the core principles or Decisions #25/#34/#45/#51/#52.
- **P1: 1** open exact API choice: without Boss accepting the exported provenance acceptor, a future separate
  writer cannot enforce `INVALID_ASSET_TOKEN` at its boundary.
- **P2: 7** open exact semantic/API choices from section 2: public diagnostic path including the stored catalog,
  tree-only alias rejection, literal single-brace behavior, the versioned TypeScript surface, multi-defect
  diagnostic precedence, the exact immutable output shape, and aggregate canonical-byte preflight. The later
  Runtime rendered-request contract is also `[U]`, but is outside this pure-codec implementation slice.
- **P3: 0** known editorial or golden-byte defects after the two independent recalculations.

Shared-module cross-check: the Tool and Skill drafts agree on the error constructor, exact non-URI diagnostic
Pointer spelling, kind-specific provenance acceptors, and stored-envelope path vocabulary. Schema cross-check: Tool `byteSize`
equals `length(CAST(manifest_json AS BLOB))`, `fileCount = 1`, and the bare lowercase digest is the exact v2
message digest. No cross-draft mismatch is known.

Verdict: `READY_FOR_BOSS_EXACT_TOOL_CHOICES / DO_NOT_IMPLEMENT`.
