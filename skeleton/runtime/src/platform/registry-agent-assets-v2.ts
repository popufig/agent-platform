/**
 * Pure Decision #53 Tool-manifest-v2 and Skill-version-v2 codecs.
 *
 * This module owns only exact validation, canonical bytes, digests, immutable
 * projections, and module-local codec provenance. It imports no Registry,
 * storage driver, SQL, publication, Runtime Tool, or historical asset codec.
 */
import { createHash } from "node:crypto";
import { TextDecoder, TextEncoder, types as utilTypes } from "node:util";

const TOOL_DOMAIN = Buffer.from("agent-platform/tool-manifest/v2", "ascii");
const SKILL_DOMAIN = Buffer.from("agent-platform/skill-version/v2", "ascii");
const MAX_TOOL_JSON_BYTES = 1_048_576;
const MAX_SKILL_FILES = 1_024;
const MAX_SKILL_FILE_BYTES = 1_048_576;
const MAX_SKILL_BYTES = 16_777_216;
const OBJECT_PROTOTYPE = Object.prototype;
const ARRAY_PROTOTYPE = Array.prototype;
const ARRAY_BUFFER_PROTOTYPE = ArrayBuffer.prototype;
const UINT8_ARRAY_PROTOTYPE = Uint8Array.prototype;
const UINT8_ARRAY_CONSTRUCTOR = Uint8Array;
const BUFFER_PROTOTYPE = Buffer.prototype;
const SYNTAX_ERROR_PROTOTYPE = SyntaxError.prototype;
const TYPE_ERROR_PROTOTYPE = TypeError.prototype;
const OBJECT_CREATE = Object.create;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTOR = Object.getOwnPropertyDescriptor;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_HAS_OWN = Object.hasOwn;
const OBJECT_IS = Object.is;
const ARRAY_IS_ARRAY = Array.isArray;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const REFLECT_APPLY = Reflect.apply;
const NUMBER_IS_FINITE = Number.isFinite;
const NUMBER_IS_INTEGER = Number.isInteger;
const NUMBER_IS_SAFE_INTEGER = Number.isSafeInteger;
const JSON_PARSE = JSON.parse;
const JSON_STRINGIFY = JSON.stringify;
const STRING_CONSTRUCTOR = String;
const NUMBER_PARSE_INT = Number.parseInt;
const STRING_FROM_CODE_POINT = String.fromCodePoint;
const MATH_MIN = Math.min;
const MATH_ABS = Math.abs;
const MAP_CONSTRUCTOR = Map;
const SET_CONSTRUCTOR = Set;
const WEAK_SET_CONSTRUCTOR = WeakSet;
const IS_PROXY = utilTypes.isProxy;
const STRING_NORMALIZE = String.prototype.normalize;
const TEXT_ENCODER = new TextEncoder();
const TEXT_ENCODER_ENCODE = TextEncoder.prototype.encode;
const TEXT_DECODER = new TextDecoder("utf-8", {
  fatal: true,
  ignoreBOM: true,
});
const TEXT_DECODER_DECODE = TextDecoder.prototype.decode;
const TYPED_ARRAY_PROTOTYPE = OBJECT_GET_PROTOTYPE_OF(
  UINT8_ARRAY_PROTOTYPE,
) as object;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = (() => {
  const getter = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(
    TYPED_ARRAY_PROTOTYPE,
    "byteLength",
  )?.get;
  if (getter === undefined) throw new Error("missing typed-array byteLength intrinsic");
  return getter;
})();
const TYPED_ARRAY_BYTE_OFFSET_GETTER = (() => {
  const getter = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(
    TYPED_ARRAY_PROTOTYPE,
    "byteOffset",
  )?.get;
  if (getter === undefined) throw new Error("missing typed-array byteOffset intrinsic");
  return getter;
})();
const TYPED_ARRAY_BUFFER_GETTER = (() => {
  const getter = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(
    TYPED_ARRAY_PROTOTYPE,
    "buffer",
  )?.get;
  if (getter === undefined) throw new Error("missing typed-array buffer intrinsic");
  return getter;
})();
const ARRAY_BUFFER_BYTE_LENGTH_GETTER = (() => {
  const getter = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(
    ArrayBuffer.prototype,
    "byteLength",
  )?.get;
  if (getter === undefined) throw new Error("missing ArrayBuffer byteLength intrinsic");
  return getter;
})();
const ARRAY_BUFFER_RESIZABLE_GETTER = (() => {
  const getter = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(
    ArrayBuffer.prototype,
    "resizable",
  )?.get;
  if (getter === undefined) throw new Error("missing ArrayBuffer resizable intrinsic");
  return getter;
})();
const TYPED_ARRAY_SET = Uint8Array.prototype.set;
const STRING_STARTS_WITH_INTRINSIC = String.prototype.startsWith;
const STRING_INDEX_OF_INTRINSIC = String.prototype.indexOf;
const STRING_SLICE_INTRINSIC = String.prototype.slice;
const STRING_INCLUDES_INTRINSIC = String.prototype.includes;
const STRING_CHAR_CODE_AT_INTRINSIC = String.prototype.charCodeAt;
const STRING_PAD_START_INTRINSIC = String.prototype.padStart;
const NUMBER_TO_STRING_INTRINSIC = Number.prototype.toString;
const MAP_HAS_INTRINSIC = Map.prototype.has;
const MAP_GET_INTRINSIC = Map.prototype.get;
const MAP_SET_INTRINSIC = Map.prototype.set;
const SET_HAS_INTRINSIC = Set.prototype.has;
const SET_ADD_INTRINSIC = Set.prototype.add;
const WEAK_SET_HAS_INTRINSIC = WeakSet.prototype.has;
const WEAK_SET_ADD_INTRINSIC = WeakSet.prototype.add;
const WEAK_MAP_HAS_INTRINSIC = WeakMap.prototype.has;
const WEAK_MAP_SET_INTRINSIC = WeakMap.prototype.set;
const HASH_PROTOTYPE = OBJECT_GET_PROTOTYPE_OF(createHash("sha256")) as {
  update: (data: Uint8Array) => unknown;
  digest: (encoding: "hex") => string;
};
const HASH_UPDATE_INTRINSIC = HASH_PROTOTYPE.update;
const HASH_DIGEST_INTRINSIC = HASH_PROTOTYPE.digest;

function hashUpdate(hash: ReturnType<typeof createHash>, bytes: Uint8Array): void {
  REFLECT_APPLY(HASH_UPDATE_INTRINSIC, hash, [bytes]);
}

function hashDigestHex(hash: ReturnType<typeof createHash>): string {
  return REFLECT_APPLY(HASH_DIGEST_INTRINSIC, hash, ["hex"]) as string;
}

function dataPropertyDescriptor(
  value: unknown,
  enumerable: boolean,
  writable: boolean,
  configurable: boolean,
): PropertyDescriptor {
  const descriptor = OBJECT_CREATE(null) as PropertyDescriptor;
  descriptor.value = value;
  descriptor.enumerable = enumerable;
  descriptor.writable = writable;
  descriptor.configurable = configurable;
  return descriptor;
}

function arrayPush<T>(array: T[], value: T): void {
  OBJECT_DEFINE_PROPERTY(
    array,
    array.length,
    dataPropertyDescriptor(value, true, true, true),
  );
}

function arraySlice<T>(array: readonly T[], start?: number, end?: number): T[] {
  const from = start ?? 0;
  const to = end ?? array.length;
  const output: T[] = [];
  for (let index = from; index < to; index += 1) arrayPush(output, array[index]!);
  return output;
}

function arraySort<T>(array: T[], compare: (left: T, right: T) => number): T[] {
  for (let index = 1; index < array.length; index += 1) {
    const value = array[index]!;
    let cursor = index;
    while (cursor > 0 && compare(array[cursor - 1]!, value) > 0) {
      array[cursor] = array[cursor - 1]!;
      cursor -= 1;
    }
    array[cursor] = value;
  }
  return array;
}

function arrayIncludes<T>(array: readonly T[], value: T): boolean {
  for (let index = 0; index < array.length; index += 1) {
    if (array[index] === value) return true;
  }
  return false;
}

function arraySome<T>(array: readonly T[], predicate: (value: T, index: number) => boolean): boolean {
  for (let index = 0; index < array.length; index += 1) {
    if (predicate(array[index]!, index)) return true;
  }
  return false;
}

function arrayFind<T>(array: readonly T[], predicate: (value: T, index: number) => boolean): T | undefined {
  for (let index = 0; index < array.length; index += 1) {
    if (predicate(array[index]!, index)) return array[index];
  }
  return undefined;
}

function arrayFindIndex<T>(array: readonly T[], predicate: (value: T, index: number) => boolean): number {
  for (let index = 0; index < array.length; index += 1) {
    if (predicate(array[index]!, index)) return index;
  }
  return -1;
}

function arrayFilter<T>(array: readonly T[], predicate: (value: T, index: number) => boolean): T[] {
  const output: T[] = [];
  for (let index = 0; index < array.length; index += 1) {
    const value = array[index]!;
    if (predicate(value, index)) arrayPush(output, value);
  }
  return output;
}

function arrayMap<T, U>(array: readonly T[], mapper: (value: T, index: number) => U): U[] {
  const output: U[] = [];
  for (let index = 0; index < array.length; index += 1) arrayPush(output, mapper(array[index]!, index));
  return output;
}

function arrayForEach<T>(array: readonly T[], callback: (value: T, index: number) => void): void {
  for (let index = 0; index < array.length; index += 1) callback(array[index]!, index);
}

function stringReplaceAll(value: string, search: string, replacement: string): string {
  if (search.length === 0) throw new Error("internal empty string replacement search");
  let output = "";
  let start = 0;
  while (start < value.length) {
    const found = stringIndexOf(value, search, start);
    if (found < 0) return output + stringSlice(value, start);
    output += stringSlice(value, start, found) + replacement;
    start = found + search.length;
  }
  return output;
}

function stringStartsWith(value: string, search: string, position?: number): boolean {
  return REFLECT_APPLY(STRING_STARTS_WITH_INTRINSIC, value, [search, position]) as boolean;
}

function stringIndexOf(value: string, search: string, position?: number): number {
  return REFLECT_APPLY(STRING_INDEX_OF_INTRINSIC, value, [search, position]) as number;
}

function stringSlice(value: string, start?: number, end?: number): string {
  return REFLECT_APPLY(STRING_SLICE_INTRINSIC, value, [start, end]) as string;
}

function stringSplit(value: string, separator: string): string[] {
  if (separator.length === 0) throw new Error("internal empty string split separator");
  const output: string[] = [];
  let start = 0;
  while (true) {
    const found = stringIndexOf(value, separator, start);
    if (found < 0) {
      arrayPush(output, stringSlice(value, start));
      return output;
    }
    arrayPush(output, stringSlice(value, start, found));
    start = found + separator.length;
  }
}

function stringIncludes(value: string, search: string): boolean {
  return REFLECT_APPLY(STRING_INCLUDES_INTRINSIC, value, [search]) as boolean;
}

function stringCharCodeAt(value: string, index: number): number {
  return REFLECT_APPLY(STRING_CHAR_CODE_AT_INTRINSIC, value, [index]) as number;
}

function stringPadStart(value: string, length: number, fill: string): string {
  return REFLECT_APPLY(STRING_PAD_START_INTRINSIC, value, [length, fill]) as string;
}

function numberToString(value: number, radix: number): string {
  return REFLECT_APPLY(NUMBER_TO_STRING_INTRINSIC, value, [radix]) as string;
}

function isAsciiLower(code: number): boolean {
  return code >= 0x61 && code <= 0x7a;
}

function isAsciiUpper(code: number): boolean {
  return code >= 0x41 && code <= 0x5a;
}

function isAsciiDigit(code: number): boolean {
  return code >= 0x30 && code <= 0x39;
}

function isAsciiLetter(code: number): boolean {
  return isAsciiLower(code) || isAsciiUpper(code);
}

function isAsciiHex(code: number): boolean {
  return isAsciiDigit(code) || (code >= 0x41 && code <= 0x46) || (code >= 0x61 && code <= 0x66);
}

function isLowercaseSha256(value: string): boolean {
  if (value.length !== 64) return false;
  for (let index = 0; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    if (!isAsciiDigit(code) && !(code >= 0x61 && code <= 0x66)) return false;
  }
  return true;
}

function isToolName(value: string): boolean {
  if (value.length < 1 || value.length > 64 || !isAsciiLower(stringCharCodeAt(value, 0))) return false;
  for (let index = 1; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    if (!isAsciiLower(code) && !isAsciiDigit(code) && code !== 0x5f) return false;
  }
  return true;
}

function isPropertyName(value: string): boolean {
  if (value.length < 1 || value.length > 64) return false;
  const first = stringCharCodeAt(value, 0);
  if (!isAsciiLetter(first) && first !== 0x5f) return false;
  for (let index = 1; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    if (!isAsciiLetter(code) && !isAsciiDigit(code) && code !== 0x5f) return false;
  }
  return true;
}

function isSkillName(value: string): boolean {
  if (value.length < 1 || value.length > 64) return false;
  let priorHyphen = true;
  for (let index = 0; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    if (code === 0x2d) {
      if (priorHyphen || index === value.length - 1) return false;
      priorHyphen = true;
    } else {
      if (!isAsciiLower(code) && !isAsciiDigit(code)) return false;
      priorHyphen = false;
    }
  }
  return true;
}

function isPlainYamlString(value: string): boolean {
  if (value.length < 1 || !isAsciiLetter(stringCharCodeAt(value, 0))) return false;
  for (let index = 1; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    if (
      !isAsciiLetter(code) &&
      !isAsciiDigit(code) &&
      code !== 0x20 &&
      code !== 0x5f &&
      code !== 0x2e &&
      code !== 0x2f &&
      code !== 0x28 &&
      code !== 0x29 &&
      code !== 0x2b &&
      code !== 0x2d
    ) return false;
  }
  let lower = "";
  for (let index = 0; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    lower += STRING_FROM_CODE_POINT(isAsciiUpper(code) ? code + 0x20 : code);
  }
  return lower !== "null" && lower !== "true" && lower !== "false";
}

function isPrintableAscii(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    if (code < 0x20 || code > 0x7e) return false;
  }
  return true;
}

function isHexText(value: string): boolean {
  if (value.length === 0) return false;
  for (let index = 0; index < value.length; index += 1) {
    if (!isAsciiHex(stringCharCodeAt(value, index))) return false;
  }
  return true;
}

function isAsciiSpaceTabLine(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = stringCharCodeAt(value, index);
    if (code !== 0x20 && code !== 0x09) return false;
  }
  return true;
}

function isCommentOnlyLine(value: string): boolean {
  let index = 0;
  while (index < value.length && stringCharCodeAt(value, index) === 0x20) index += 1;
  return index < value.length && stringCharCodeAt(value, index) === 0x23;
}

function mapHas<K, V>(map: Map<K, V>, key: K): boolean {
  return REFLECT_APPLY(MAP_HAS_INTRINSIC, map, [key]) as boolean;
}

function mapGet<K, V>(map: Map<K, V>, key: K): V | undefined {
  return REFLECT_APPLY(MAP_GET_INTRINSIC, map, [key]) as V | undefined;
}

function mapSet<K, V>(map: Map<K, V>, key: K, value: V): void {
  REFLECT_APPLY(MAP_SET_INTRINSIC, map, [key, value]);
}

function setHas<T>(set: Set<T>, value: T): boolean {
  return REFLECT_APPLY(SET_HAS_INTRINSIC, set, [value]) as boolean;
}

function setAdd<T>(set: Set<T>, value: T): void {
  REFLECT_APPLY(SET_ADD_INTRINSIC, set, [value]);
}

function weakSetHas<T extends object>(set: WeakSet<T>, value: T): boolean {
  return REFLECT_APPLY(WEAK_SET_HAS_INTRINSIC, set, [value]) as boolean;
}

function weakSetAdd<T extends object>(set: WeakSet<T>, value: T): void {
  REFLECT_APPLY(WEAK_SET_ADD_INTRINSIC, set, [value]);
}

function weakMapHas<K extends object, V>(map: WeakMap<K, V>, key: K): boolean {
  return REFLECT_APPLY(WEAK_MAP_HAS_INTRINSIC, map, [key]) as boolean;
}

function weakMapSet<K extends object, V>(map: WeakMap<K, V>, key: K, value: V): void {
  REFLECT_APPLY(WEAK_MAP_SET_INTRINSIC, map, [key, value]);
}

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
  declare readonly name: "RegistryAgentAssetV2Error";
  declare readonly code: RegistryAgentAssetV2ErrorCode;
  declare readonly path: string;

  constructor(
    code: RegistryAgentAssetV2ErrorCode,
    path: string,
    reason: string,
  ) {
    super(`${path}: ${reason}`);
    OBJECT_DEFINE_PROPERTY(
      this,
      "name",
      dataPropertyDescriptor("RegistryAgentAssetV2Error", false, false, false),
    );
    OBJECT_DEFINE_PROPERTY(
      this,
      "code",
      dataPropertyDescriptor(code, true, false, false),
    );
    OBJECT_DEFINE_PROPERTY(
      this,
      "path",
      dataPropertyDescriptor(path, true, false, false),
    );
  }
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

type LocalRecord = Record<string, unknown>;
type FailureCode = "INVALID_TOOL_MANIFEST" | "INVALID_SKILL_VERSION" | "CORRUPT_STORED_ASSET";

interface FailureContext {
  readonly code: FailureCode;
  readonly seen: WeakSet<object> | undefined;
}

function fail(code: RegistryAgentAssetV2ErrorCode, path: string, reason: string): never {
  throw new RegistryAgentAssetV2Error(code, path, reason);
}

function segment(value: string): string {
  return stringReplaceAll(stringReplaceAll(value, "~", "~0"), "/", "~1");
}

function child(path: string, key: string | number): string {
  return `${path}/${segment(STRING_CONSTRUCTOR(key))}`;
}

function compareUtf16(left: string, right: string): number {
  const limit = MATH_MIN(left.length, right.length);
  for (let index = 0; index < limit; index += 1) {
    const difference = stringCharCodeAt(left, index) - stringCharCodeAt(right, index);
    if (difference !== 0) return difference;
  }
  return left.length - right.length;
}

function byteViewLength(value: Uint8Array): number {
  return REFLECT_APPLY(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
}

function compareBytes(left: Uint8Array, right: Uint8Array): number {
  const leftLength = byteViewLength(left);
  const rightLength = byteViewLength(right);
  const limit = MATH_MIN(leftLength, rightLength);
  for (let index = 0; index < limit; index += 1) {
    const difference = left[index]! - right[index]!;
    if (difference !== 0) return difference;
  }
  return leftLength - rightLength;
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  return compareBytes(left, right) === 0;
}

function nullRecord<T extends object>(entries: readonly (readonly [string, unknown])[]): T {
  const output = OBJECT_CREATE(null) as LocalRecord;
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    output[entry[0]] = entry[1];
  }
  return OBJECT_FREEZE(output) as T;
}

function markTree(value: object, path: string, context: FailureContext): void {
  if (context.seen === undefined) return;
  if (weakSetHas(context.seen, value)) fail(context.code, path, "must be a data tree without aliases or cycles");
  weakSetAdd(context.seen, value);
}

function captureRecord(
  value: unknown,
  required: readonly string[],
  optional: readonly string[],
  path: string,
  context: FailureContext,
  shapePath = path,
): LocalRecord {
  if (value === null || typeof value !== "object" || IS_PROXY(value) || ARRAY_IS_ARRAY(value)) {
    fail(context.code, shapePath, "must be an exact plain-data record");
  }
  const prototype = OBJECT_GET_PROTOTYPE_OF(value);
  if (prototype !== OBJECT_PROTOTYPE && prototype !== null) {
    fail(context.code, shapePath, "must have Object.prototype or null prototype");
  }
  markTree(value, path, context);
  const keys = REFLECT_OWN_KEYS(value);
  if (arraySome(keys, (key) => typeof key === "symbol")) {
    fail(context.code, shapePath, "must not contain symbol keys");
  }
  const stringKeys = arraySort(arraySlice(keys as string[]), compareUtf16);
  const descriptors = new MAP_CONSTRUCTOR<string, PropertyDescriptor>();
  for (let index = 0; index < stringKeys.length; index += 1) {
    const key = stringKeys[index]!;
    const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, key);
    if (descriptor === undefined || !OBJECT_HAS_OWN(descriptor, "value") || !descriptor.enumerable) {
      fail(context.code, shapePath, `field ${key} must be an enumerable own data property`);
    }
    mapSet(descriptors, key, descriptor);
  }
  const allowed = new SET_CONSTRUCTOR<string>();
  for (let index = 0; index < required.length; index += 1) setAdd(allowed, required[index]!);
  for (let index = 0; index < optional.length; index += 1) setAdd(allowed, optional[index]!);
  const unknown = arrayFind(stringKeys, (key) => !setHas(allowed, key));
  if (unknown !== undefined) fail(context.code, shapePath, `contains unknown field ${unknown}`);
  for (let index = 0; index < required.length; index += 1) {
    const key = required[index]!;
    if (!mapHas(descriptors, key)) fail(context.code, shapePath, `is missing required field ${key}`);
  }
  const snapshot = OBJECT_CREATE(null) as LocalRecord;
  const schemaKeys = required.length + optional.length;
  for (let index = 0; index < schemaKeys; index += 1) {
    const key = index < required.length ? required[index]! : optional[index - required.length]!;
    const descriptor = mapGet(descriptors, key);
    if (descriptor !== undefined) snapshot[key] = descriptor.value;
  }
  return snapshot;
}

interface CapturedArray {
  readonly values: readonly unknown[];
  readonly length: number;
}

function captureDenseArray(
  value: unknown,
  minimum: number,
  maximum: number,
  path: string,
  context: FailureContext,
): CapturedArray {
  if (
    value === null ||
    typeof value !== "object" ||
    IS_PROXY(value) ||
    !ARRAY_IS_ARRAY(value) ||
    OBJECT_GET_PROTOTYPE_OF(value) !== ARRAY_PROTOTYPE
  ) {
    fail(context.code, path, "must be an exact local dense array");
  }
  markTree(value, path, context);
  const lengthDescriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, "length");
  if (
    lengthDescriptor === undefined ||
    !OBJECT_HAS_OWN(lengthDescriptor, "value") ||
    lengthDescriptor.enumerable ||
    lengthDescriptor.configurable ||
    !NUMBER_IS_INTEGER(lengthDescriptor.value) ||
    lengthDescriptor.value < minimum ||
    lengthDescriptor.value > maximum
  ) {
    fail(context.code, path, `must contain ${minimum}..${maximum} items`);
  }
  const length = lengthDescriptor.value as number;
  const keys = REFLECT_OWN_KEYS(value);
  if (arraySome(keys, (key) => typeof key === "symbol")) {
    fail(context.code, path, "must not contain symbol keys");
  }
  const stringKeys = keys as string[];
  for (let index = 0; index < length; index += 1) {
    if (!arrayIncludes(stringKeys, STRING_CONSTRUCTOR(index))) fail(context.code, path, `is missing item ${index}`);
  }
  const allowed = new SET_CONSTRUCTOR<string>();
  setAdd(allowed, "length");
  for (let index = 0; index < length; index += 1) setAdd(allowed, STRING_CONSTRUCTOR(index));
  const extras = arraySort(
    arrayFilter(stringKeys, (key) => !setHas(allowed, key)),
    compareUtf16,
  );
  const extra = extras.length > 0 ? extras[0] : undefined;
  if (extra !== undefined) fail(context.code, path, `contains extra field ${extra}`);
  const values: unknown[] = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, STRING_CONSTRUCTOR(index));
    if (descriptor === undefined || !OBJECT_HAS_OWN(descriptor, "value") || !descriptor.enumerable) {
      fail(context.code, path, `item ${index} must be an enumerable own data property`);
    }
    arrayPush(values, descriptor.value);
  }
  return { values, length };
}

function scanString(
  value: unknown,
  path: string,
  code: FailureCode,
  minimumBytes: number,
  maximumBytes: number,
  nonblank = false,
): { readonly value: string; readonly byteLength: number } {
  if (typeof value !== "string" || value.length > maximumBytes) {
    fail(code, path, `must be a string of ${minimumBytes}..${maximumBytes} UTF-8 bytes`);
  }
  let bytes = 0;
  let hasNonblank = false;
  for (let index = 0; index < value.length; index += 1) {
    const first = stringCharCodeAt(value, index);
    if (first === 0) fail(code, path, "must not contain NUL");
    let scalar = first;
    if (first >= 0xd800 && first <= 0xdbff) {
      const second = stringCharCodeAt(value, index + 1);
      if (!(second >= 0xdc00 && second <= 0xdfff)) fail(code, path, "must be well-formed Unicode");
      scalar = 0x1_0000 + ((first - 0xd800) << 10) + (second - 0xdc00);
      index += 1;
      bytes += 4;
    } else if (first >= 0xdc00 && first <= 0xdfff) {
      fail(code, path, "must be well-formed Unicode");
    } else if (first <= 0x7f) {
      bytes += 1;
    } else if (first <= 0x7ff) {
      bytes += 2;
    } else {
      bytes += 3;
    }
    if (!isBlankScalar(scalar)) hasNonblank = true;
    if (bytes > maximumBytes) fail(code, path, `must contain at most ${maximumBytes} UTF-8 bytes`);
  }
  if (bytes < minimumBytes) fail(code, path, `must contain at least ${minimumBytes} UTF-8 bytes`);
  if (nonblank && !hasNonblank) fail(code, path, "must not be blank");
  return { value, byteLength: bytes };
}

function isBlankScalar(value: number): boolean {
  return (
    (value >= 0x09 && value <= 0x0d) ||
    value === 0x20 ||
    value === 0x85 ||
    value === 0xa0 ||
    value === 0x1680 ||
    (value >= 0x2000 && value <= 0x200a) ||
    value === 0x2028 ||
    value === 0x2029 ||
    value === 0x202f ||
    value === 0x205f ||
    value === 0x3000
  );
}

interface ValidByteView {
  readonly byteLength: number;
  copy(): Uint8Array;
}

function validateByteView(
  value: unknown,
  path: string,
  code: FailureCode,
  minimum: number,
  maximum: number,
): ValidByteView {
  if (value === null || typeof value !== "object" || IS_PROXY(value)) {
    fail(code, path, "must be a plain Uint8Array or Buffer view");
  }
  const prototype = OBJECT_GET_PROTOTYPE_OF(value);
  if (prototype !== UINT8_ARRAY_PROTOTYPE && prototype !== BUFFER_PROTOTYPE) {
    fail(code, path, "must be a plain local Uint8Array or Buffer view");
  }
  const spoofedKeys = ["buffer", "byteOffset", "byteLength", "resizable"];
  for (let index = 0; index < spoofedKeys.length; index += 1) {
    const key = spoofedKeys[index]!;
    if (OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, key) !== undefined) {
      fail(code, path, `must not spoof intrinsic ${key}`);
    }
  }
  let byteLength: number;
  let byteOffset: number;
  let buffer: ArrayBuffer;
  try {
    byteLength = REFLECT_APPLY(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
    byteOffset = REFLECT_APPLY(TYPED_ARRAY_BYTE_OFFSET_GETTER, value, []) as number;
    buffer = REFLECT_APPLY(TYPED_ARRAY_BUFFER_GETTER, value, []) as ArrayBuffer;
  } catch {
    fail(code, path, "must be an attached view over a fixed ordinary ArrayBuffer");
  }
  if (OBJECT_GET_PROTOTYPE_OF(buffer) !== ARRAY_BUFFER_PROTOTYPE) {
    fail(code, path, "must have an exact local ordinary ArrayBuffer backing");
  }
  let backingLength: number;
  let resizable: boolean;
  try {
    backingLength = REFLECT_APPLY(ARRAY_BUFFER_BYTE_LENGTH_GETTER, buffer, []) as number;
    resizable = REFLECT_APPLY(ARRAY_BUFFER_RESIZABLE_GETTER, buffer, []) as boolean;
  } catch {
    fail(code, path, "must have an attached fixed ordinary ArrayBuffer backing");
  }
  if (resizable || byteOffset > backingLength || byteLength > backingLength - byteOffset) {
    fail(code, path, "must have a fixed ordinary in-bounds ArrayBuffer backing");
  }
  if (byteLength < minimum || byteLength > maximum) {
    fail(code, path, `must expose ${minimum}..${maximum} bytes`);
  }
  return {
    byteLength,
    copy(): Uint8Array {
      let source: Uint8Array;
      try {
        source = new UINT8_ARRAY_CONSTRUCTOR(buffer, byteOffset, byteLength);
      } catch {
        fail(code, path, "view became detached or out of bounds before bounded copy");
      }
      const output = new UINT8_ARRAY_CONSTRUCTOR(byteLength);
      try {
        REFLECT_APPLY(TYPED_ARRAY_SET, output, [source]);
      } catch {
        fail(code, path, "view became detached or out of bounds during bounded copy");
      }
      return output;
    },
  };
}

function encodeUtf8(value: string): Uint8Array {
  return REFLECT_APPLY(TEXT_ENCODER_ENCODE, TEXT_ENCODER, [value]) as Uint8Array;
}

function decodeUtf8(bytes: Uint8Array, path: string, code: FailureCode): string {
  let value: string;
  try {
    value = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;
  } catch (error) {
    if (
      error === null ||
      typeof error !== "object" ||
      OBJECT_GET_PROTOTYPE_OF(error) !== TYPE_ERROR_PROTOTYPE
    ) {
      throw error;
    }
    fail(code, path, "must be fatal well-formed UTF-8");
  }
  if (!equalBytes(encodeUtf8(value), bytes)) fail(code, path, "must round-trip through exact UTF-8");
  return value;
}

function u32be(value: number): Uint8Array {
  if (!NUMBER_IS_INTEGER(value) || value < 0 || value > 0xffff_ffff) {
    throw new RangeError("value is outside the u32 domain");
  }
  const bytes = new UINT8_ARRAY_CONSTRUCTOR(4);
  bytes[0] = (value >>> 24) & 0xff;
  bytes[1] = (value >>> 16) & 0xff;
  bytes[2] = (value >>> 8) & 0xff;
  bytes[3] = value & 0xff;
  return bytes;
}

function nulByte(): Uint8Array {
  const bytes = new UINT8_ARRAY_CONSTRUCTOR(1);
  bytes[0] = 0;
  return bytes;
}

function sha256Hex(parts: readonly Uint8Array[]): string {
  const hash = createHash("sha256");
  for (let index = 0; index < parts.length; index += 1) hashUpdate(hash, parts[index]!);
  return hashDigestHex(hash);
}

interface ToolValidation {
  readonly manifest: RegistryToolManifestV2;
  readonly propertyNames: readonly string[];
  readonly requiredOwners: ReadonlyMap<string, number>;
}

function captureProperties(
  value: unknown,
  path: string,
  context: FailureContext,
): { readonly names: readonly string[]; readonly values: ReadonlyMap<string, unknown> } {
  if (value === null || typeof value !== "object" || IS_PROXY(value) || ARRAY_IS_ARRAY(value)) {
    fail(context.code, path, "must be an exact plain-data property dictionary");
  }
  const prototype = OBJECT_GET_PROTOTYPE_OF(value);
  if (prototype !== OBJECT_PROTOTYPE && prototype !== null) {
    fail(context.code, path, "must have Object.prototype or null prototype");
  }
  markTree(value, path, context);
  const keys = REFLECT_OWN_KEYS(value);
  if (arraySome(keys, (key) => typeof key === "symbol")) fail(context.code, path, "must not contain symbol keys");
  const names = arraySlice(keys as string[]);
  if (names.length > 256) fail(context.code, path, "must contain at most 256 properties");
  const descriptors = new MAP_CONSTRUCTOR<string, PropertyDescriptor>();
  const descriptorNames = arraySort(arraySlice(names), compareUtf16);
  for (let index = 0; index < descriptorNames.length; index += 1) {
    const name = descriptorNames[index]!;
    const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, name);
    if (descriptor === undefined || !OBJECT_HAS_OWN(descriptor, "value") || !descriptor.enumerable) {
      fail(context.code, path, `property ${name} must be an enumerable own data property`);
    }
    mapSet(descriptors, name, descriptor);
  }
  for (let index = 0; index < descriptorNames.length; index += 1) {
    const name = descriptorNames[index]!;
    scanString(name, child(path, name), context.code, 1, 64);
    if (!isPropertyName(name)) fail(context.code, child(path, name), "has an invalid property name");
  }
  arraySort(names, compareUtf16);
  const values = new MAP_CONSTRUCTOR<string, unknown>();
  for (let index = 0; index < names.length; index += 1) {
    const name = names[index]!;
    mapSet(values, name, mapGet(descriptors, name)!.value);
  }
  return { names: OBJECT_FREEZE(names), values };
}

function uint32(value: unknown, path: string, code: FailureCode): number {
  if (
    typeof value !== "number" ||
    !NUMBER_IS_INTEGER(value) ||
    OBJECT_IS(value, -0) ||
    value < 1 ||
    value > 0xffff_ffff
  ) {
    fail(code, path, "must be an integer in 1..4294967295");
  }
  return value;
}

function validateToolManifest(input: unknown, code: FailureCode): ToolValidation {
  const context: FailureContext = { code, seen: new WEAK_SET_CONSTRUCTOR<object>() };
  const root = captureRecord(
    input,
    ["name", "label", "description", "parameters", "run"],
    [],
    "#",
    context,
  );

  const name = scanString(root.name, "#/name", code, 1, 64).value;
  if (!isToolName(name)) fail(code, "#/name", "must match the Tool-v2 name grammar");
  const label = scanString(root.label, "#/label", code, 1, 256, true).value;
  const description = scanString(root.description, "#/description", code, 1, 16_384, true).value;

  const parameterInput = captureRecord(
    root.parameters,
    ["type", "properties"],
    ["required"],
    "#/parameters",
    context,
  );
  if (parameterInput.type !== "object") fail(code, "#/parameters/type", "must equal object");
  const propertyInput = captureProperties(
    parameterInput.properties,
    "#/parameters/properties",
    context,
  );

  const propertyEntries: Array<readonly [string, RegistryToolParameterV2]> = [];
  for (let propertyIndex = 0; propertyIndex < propertyInput.names.length; propertyIndex += 1) {
    const propertyName = propertyInput.names[propertyIndex]!;
    const propertyPath = child("#/parameters/properties", propertyName);
    const property = captureRecord(
      mapGet(propertyInput.values as Map<string, unknown>, propertyName),
      ["type"],
      ["description", "enum"],
      propertyPath,
      context,
    );
    const type = property.type;
    if (type !== "string" && type !== "number" && type !== "integer" && type !== "boolean") {
      fail(code, child(propertyPath, "type"), "must be string, number, integer, or boolean");
    }
    const output: Array<readonly [string, unknown]> = [["type", type]];
    if (OBJECT_HAS_OWN(property, "description")) {
      arrayPush(output, [
        "description",
        scanString(property.description, child(propertyPath, "description"), code, 1, 4_096, true).value,
      ]);
    }
    if (OBJECT_HAS_OWN(property, "enum")) {
      const enumPath = child(propertyPath, "enum");
      const captured = captureDenseArray(property.enum, 1, 256, enumPath, context);
      const values: Array<string | number | boolean> = [];
      for (let index = 0; index < captured.length; index += 1) {
        const itemPath = child(enumPath, index);
        const value = captured.values[index];
        if (type === "string") {
          arrayPush(values, scanString(value, itemPath, code, 0, 4_096).value);
        } else if (type === "boolean") {
          if (typeof value !== "boolean") fail(code, itemPath, "must be a primitive boolean");
          arrayPush(values, value);
        } else if (type === "number") {
          if (
            typeof value !== "number" ||
            !NUMBER_IS_FINITE(value) ||
            OBJECT_IS(value, -0)
          ) {
            fail(code, itemPath, "must be a finite non-negative-zero binary64 number");
          }
          arrayPush(values, value);
        } else {
          if (
            typeof value !== "number" ||
            !NUMBER_IS_SAFE_INTEGER(value) ||
            OBJECT_IS(value, -0)
          ) {
            fail(code, itemPath, "must be a non-negative-zero safe integer");
          }
          arrayPush(values, value);
        }
        for (let prior = 0; prior < values.length - 1; prior += 1) {
          if (values[prior] === values[values.length - 1]) fail(code, itemPath, "must not duplicate an earlier enum value");
        }
      }
      arrayPush(output, ["enum", OBJECT_FREEZE(arraySlice(values))]);
    }
    arrayPush(propertyEntries, [propertyName, nullRecord<RegistryToolParameterV2>(output)]);
  }
  const properties = nullRecord<Readonly<Record<string, RegistryToolParameterV2>>>(propertyEntries);

  const parameterEntries: Array<readonly [string, unknown]> = [
    ["type", "object"],
    ["properties", properties],
  ];
  const requiredOwners = new MAP_CONSTRUCTOR<string, number>();
  let requiredNames: string[] = [];
  if (OBJECT_HAS_OWN(parameterInput, "required")) {
    const required = captureDenseArray(
      parameterInput.required,
      0,
      256,
      "#/parameters/required",
      context,
    );
    const declared: string[] = [];
    for (let index = 0; index < required.length; index += 1) {
      const itemPath = child("#/parameters/required", index);
      const value = scanString(required.values[index], itemPath, code, 1, 64).value;
      if (!isPropertyName(value)) fail(code, itemPath, "must be an exact Tool property name");
      if (!mapHas(propertyInput.values as Map<string, unknown>, value)) fail(code, itemPath, "must name an own declared property");
      if (arrayIncludes(declared, value)) fail(code, itemPath, "must not duplicate an earlier required name");
      arrayPush(declared, value);
      mapSet(requiredOwners, value, index);
    }
    requiredNames = arraySort(arraySlice(declared), compareUtf16);
    if (requiredNames.length > 0) arrayPush(parameterEntries, ["required", OBJECT_FREEZE(requiredNames)]);
  }
  const parameters = nullRecord<RegistryToolParametersV2>(parameterEntries);

  const runInput = captureRecord(root.run, [], ["exec", "read", "write"], "#/run", context);
  const arms = arrayFilter(["exec", "read", "write"] as const, (arm) => OBJECT_HAS_OWN(runInput, arm));
  if (arms.length !== 1) fail(code, "#/run", "must contain exactly one of exec, read, or write");
  const arm = arms[0]! as "exec" | "read" | "write";
  let run: RegistryToolRunV2;
  if (arm === "exec") {
    const execPath = "#/run/exec";
    const exec = captureRecord(runInput.exec, ["argv"], ["cwd", "timeout"], execPath, context);
    const argvInput = captureDenseArray(exec.argv, 1, 256, `${execPath}/argv`, context);
    const argv: string[] = [];
    let argvBytes = 0;
    for (let index = 0; index < argvInput.length; index += 1) {
      const scanned = scanString(
        argvInput.values[index],
        `${execPath}/argv/${index}`,
        code,
        index === 0 ? 1 : 0,
        4_096,
        index === 0,
      );
      argvBytes += scanned.byteLength;
      if (argvBytes > 65_536) fail(code, `${execPath}/argv/${index}`, "argv exceeds 65536 UTF-8 bytes");
      arrayPush(argv, scanned.value);
    }
    const fields: Array<readonly [string, unknown]> = [["argv", OBJECT_FREEZE(argv)]];
    if (OBJECT_HAS_OWN(exec, "cwd")) {
      arrayPush(fields, ["cwd", scanString(exec.cwd, `${execPath}/cwd`, code, 1, 4_096, true).value]);
    }
    if (OBJECT_HAS_OWN(exec, "timeout")) arrayPush(fields, ["timeout", uint32(exec.timeout, `${execPath}/timeout`, code)]);
    run = nullRecord<RegistryToolRunV2>([["exec", nullRecord<RegistryToolExecV2>(fields)]]);
  } else if (arm === "read") {
    const readPath = "#/run/read";
    const read = captureRecord(runInput.read, ["path"], ["maxLines"], readPath, context);
    const fields: Array<readonly [string, unknown]> = [
      ["path", scanString(read.path, `${readPath}/path`, code, 1, 4_096, true).value],
    ];
    if (OBJECT_HAS_OWN(read, "maxLines")) arrayPush(fields, ["maxLines", uint32(read.maxLines, `${readPath}/maxLines`, code)]);
    run = nullRecord<RegistryToolRunV2>([["read", nullRecord<RegistryToolReadV2>(fields)]]);
  } else {
    const writePath = "#/run/write";
    const write = captureRecord(runInput.write, ["path", "content"], [], writePath, context);
    run = nullRecord<RegistryToolRunV2>([[
      "write",
      nullRecord<RegistryToolWriteV2>([
        ["path", scanString(write.path, `${writePath}/path`, code, 1, 4_096, true).value],
        ["content", scanString(write.content, `${writePath}/content`, code, 0, 1_048_576).value],
      ]),
    ]]);
  }

  const manifest = nullRecord<RegistryToolManifestV2>([
    ["name", name],
    ["label", label],
    ["description", description],
    ["parameters", parameters],
    ["run", run],
  ]);
  const requiredSet = new SET_CONSTRUCTOR<string>();
  for (let index = 0; index < requiredNames.length; index += 1) setAdd(requiredSet, requiredNames[index]!);
  const propertySet = new SET_CONSTRUCTOR<string>();
  for (let index = 0; index < propertyInput.names.length; index += 1) setAdd(propertySet, propertyInput.names[index]!);
  validatePlaceholders(manifest, requiredSet, propertySet, code);
  return {
    manifest,
    propertyNames: propertyInput.names,
    requiredOwners,
  };
}

function validatePlaceholders(
  manifest: RegistryToolManifestV2,
  required: Set<string>,
  properties: Set<string>,
  code: FailureCode,
): void {
  const templates: Array<readonly [string, string]> = [];
  if ("exec" in manifest.run) {
    for (let index = 0; index < manifest.run.exec.argv.length; index += 1) {
      arrayPush(templates, [`#/run/exec/argv/${index}`, manifest.run.exec.argv[index]!]);
    }
    if (manifest.run.exec.cwd !== undefined) arrayPush(templates, ["#/run/exec/cwd", manifest.run.exec.cwd]);
  } else if ("read" in manifest.run) {
    arrayPush(templates, ["#/run/read/path", manifest.run.read.path]);
  } else {
    arrayPush(templates, ["#/run/write/path", manifest.run.write.path]);
    arrayPush(templates, ["#/run/write/content", manifest.run.write.content]);
  }
  for (let templateIndex = 0; templateIndex < templates.length; templateIndex += 1) {
    const entry = templates[templateIndex]!;
    const path = entry[0];
    const template = entry[1];
    let index = 0;
    while (index < template.length) {
      if (stringStartsWith(template, "{{", index)) {
        const opener = stringIndexOf(template, "{{", index + 2);
        const closer = stringIndexOf(template, "}}", index + 2);
        if (closer < 0) fail(code, path, "contains an unmatched opening placeholder delimiter");
        if (opener >= 0 && opener < closer) fail(code, path, "contains a nested opening placeholder delimiter");
        const body = stringSlice(template, index + 2, closer);
        if (!isPropertyName(body)) fail(code, path, "contains an invalid placeholder name");
        if (!setHas(properties, body)) fail(code, path, "placeholder must name an own declared property");
        if (!setHas(required, body)) fail(code, path, "placeholder must name a required property");
        if (
          closer + 2 < template.length &&
          stringCharCodeAt(template, closer + 2) === 0x7d
        ) {
          fail(code, path, "contains an overlapping closing delimiter");
        }
        index = closer + 2;
      } else if (stringStartsWith(template, "}}", index)) {
        fail(code, path, "contains an unmatched closing placeholder delimiter");
      } else {
        index += 1;
      }
    }
  }
}

function jsonStringByteLength(value: string): number {
  let length = 2;
  for (let index = 0; index < value.length; index += 1) {
    const first = stringCharCodeAt(value, index);
    if (first === 0x22 || first === 0x5c || first === 0x08 || first === 0x09 || first === 0x0a || first === 0x0c || first === 0x0d) {
      length += 2;
    } else if (first <= 0x1f) {
      length += 6;
    } else if (first <= 0x7f) {
      length += 1;
    } else if (first <= 0x7ff) {
      length += 2;
    } else if (first >= 0xd800 && first <= 0xdbff) {
      length += 4;
      index += 1;
    } else {
      length += 3;
    }
  }
  return length;
}

function numberJson(value: number): string {
  const output = JSON_STRINGIFY(value);
  if (typeof output !== "string" || output.length < 1 || output.length > 32 || !isPrintableAscii(output)) {
    throw new Error("JSON number intrinsic produced an invalid bounded spelling");
  }
  return output;
}

interface ToolJsonSink {
  raw(path: string, text: string): void;
  string(path: string, value: string): void;
  number(path: string, value: number): void;
}

class CountingToolJsonSink implements ToolJsonSink {
  total = 0;
  constructor(private readonly code: FailureCode) {}
  private add(path: string, length: number): void {
    if (length > MAX_TOOL_JSON_BYTES - this.total) fail(this.code, path, "canonical JSON exceeds 1048576 bytes");
    this.total += length;
  }
  raw(path: string, text: string): void { this.add(path, text.length); }
  string(path: string, value: string): void { this.add(path, jsonStringByteLength(value)); }
  number(path: string, value: number): void { this.add(path, numberJson(value).length); }
}

class EmittingToolJsonSink implements ToolJsonSink {
  private cursor = 0;
  constructor(readonly bytes: Uint8Array) {}
  private writeAscii(text: string): void {
    for (let index = 0; index < text.length; index += 1) this.bytes[this.cursor++] = stringCharCodeAt(text, index);
  }
  raw(_path: string, text: string): void { this.writeAscii(text); }
  string(_path: string, value: string): void {
    this.bytes[this.cursor++] = 0x22;
    for (let index = 0; index < value.length; index += 1) {
      const first = stringCharCodeAt(value, index);
      if (first === 0x22) this.writeAscii('\\"');
      else if (first === 0x5c) this.writeAscii("\\\\");
      else if (first === 0x08) this.writeAscii("\\b");
      else if (first === 0x09) this.writeAscii("\\t");
      else if (first === 0x0a) this.writeAscii("\\n");
      else if (first === 0x0c) this.writeAscii("\\f");
      else if (first === 0x0d) this.writeAscii("\\r");
      else if (first <= 0x1f) this.writeAscii(`\\u00${stringPadStart(numberToString(first, 16), 2, "0")}`);
      else {
        let scalar = first;
        if (first >= 0xd800 && first <= 0xdbff) {
          const second = stringCharCodeAt(value, ++index);
          scalar = 0x1_0000 + ((first - 0xd800) << 10) + second - 0xdc00;
        }
        if (scalar <= 0x7f) this.bytes[this.cursor++] = scalar;
        else if (scalar <= 0x7ff) {
          this.bytes[this.cursor++] = 0xc0 | (scalar >>> 6);
          this.bytes[this.cursor++] = 0x80 | (scalar & 0x3f);
        } else if (scalar <= 0xffff) {
          this.bytes[this.cursor++] = 0xe0 | (scalar >>> 12);
          this.bytes[this.cursor++] = 0x80 | ((scalar >>> 6) & 0x3f);
          this.bytes[this.cursor++] = 0x80 | (scalar & 0x3f);
        } else {
          this.bytes[this.cursor++] = 0xf0 | (scalar >>> 18);
          this.bytes[this.cursor++] = 0x80 | ((scalar >>> 12) & 0x3f);
          this.bytes[this.cursor++] = 0x80 | ((scalar >>> 6) & 0x3f);
          this.bytes[this.cursor++] = 0x80 | (scalar & 0x3f);
        }
      }
    }
    this.bytes[this.cursor++] = 0x22;
  }
  number(_path: string, value: number): void { this.writeAscii(numberJson(value)); }
  assertComplete(): void {
    if (this.cursor !== byteViewLength(this.bytes)) throw new Error("Tool canonical JSON preflight/emission length disagreement");
  }
}

function writeToolRecord(sink: ToolJsonSink, path: string, body: () => void): void {
  sink.raw(path, "{");
  body();
  sink.raw(path, "}");
}

function writeToolArray(
  sink: ToolJsonSink,
  path: string,
  values: readonly unknown[],
  write: (value: unknown, index: number) => void,
): void {
  sink.raw(path, "[");
  arrayForEach(values, (value, index) => {
    const itemPath = child(path, index);
    if (index > 0) sink.raw(itemPath, ",");
    write(value, index);
  });
  sink.raw(path, "]");
}

function writeToolMember(
  sink: ToolJsonSink,
  state: { count: number },
  key: string,
  path: string,
  write: () => void,
): void {
  if (state.count > 0) sink.raw(path, ",");
  sink.string(path, key);
  sink.raw(path, ":");
  state.count += 1;
  write();
}

function writeToolScalar(
  sink: ToolJsonSink,
  path: string,
  value: string | number | boolean,
): void {
  if (typeof value === "string") sink.string(path, value);
  else if (typeof value === "number") sink.number(path, value);
  else sink.raw(path, value ? "true" : "false");
}

function writeToolJson(validation: ToolValidation, sink: ToolJsonSink): void {
  const { manifest } = validation;

  writeToolRecord(sink, "#", () => {
    const root = { count: 0 };
    writeToolMember(sink, root, "name", "#/name", () => sink.string("#/name", manifest.name));
    writeToolMember(sink, root, "label", "#/label", () => sink.string("#/label", manifest.label));
    writeToolMember(sink, root, "description", "#/description", () => sink.string("#/description", manifest.description));
    writeToolMember(sink, root, "parameters", "#/parameters", () => {
      writeToolRecord(sink, "#/parameters", () => {
        const parameters = { count: 0 };
        writeToolMember(sink, parameters, "type", "#/parameters/type", () => sink.string("#/parameters/type", "object"));
        writeToolMember(sink, parameters, "properties", "#/parameters/properties", () => {
          writeToolRecord(sink, "#/parameters/properties", () => {
            const propertiesState = { count: 0 };
            for (let propertyIndex = 0; propertyIndex < validation.propertyNames.length; propertyIndex += 1) {
              const propertyName = validation.propertyNames[propertyIndex]!;
              const propertyPath = child("#/parameters/properties", propertyName);
              const property = manifest.parameters.properties[propertyName]!;
              writeToolMember(sink, propertiesState, propertyName, propertyPath, () => {
                writeToolRecord(sink, propertyPath, () => {
                  const propertyState = { count: 0 };
                  writeToolMember(sink, propertyState, "type", `${propertyPath}/type`, () => sink.string(`${propertyPath}/type`, property.type));
                  if (property.description !== undefined) {
                    writeToolMember(sink, propertyState, "description", `${propertyPath}/description`, () => sink.string(`${propertyPath}/description`, property.description!));
                  }
                  if (property.enum !== undefined) {
                    writeToolMember(sink, propertyState, "enum", `${propertyPath}/enum`, () => {
                      writeToolArray(sink, `${propertyPath}/enum`, property.enum!, (value, index) => writeToolScalar(sink, `${propertyPath}/enum/${index}`, value as string | number | boolean));
                    });
                  }
                });
              });
            }
          });
        });
        if (manifest.parameters.required !== undefined) {
          writeToolMember(sink, parameters, "required", "#/parameters/required", () => {
            const required = manifest.parameters.required!;
            sink.raw("#/parameters/required", "[");
            arrayForEach(required, (value, index) => {
              const sourceIndex = mapGet(validation.requiredOwners as Map<string, number>, value);
              if (sourceIndex === undefined) throw new Error("required owner provenance is missing");
              const owner = `#/parameters/required/${sourceIndex}`;
              if (index > 0) sink.raw(owner, ",");
              sink.string(owner, value);
            });
            sink.raw("#/parameters/required", "]");
          });
        }
      });
    });
    writeToolMember(sink, root, "run", "#/run", () => {
      writeToolRecord(sink, "#/run", () => {
        const runState = { count: 0 };
        if ("exec" in manifest.run) {
          const exec = manifest.run.exec;
          writeToolMember(sink, runState, "exec", "#/run/exec", () => {
            writeToolRecord(sink, "#/run/exec", () => {
              const execState = { count: 0 };
              writeToolMember(sink, execState, "argv", "#/run/exec/argv", () => {
                writeToolArray(sink, "#/run/exec/argv", exec.argv, (value, index) => sink.string(`#/run/exec/argv/${index}`, value as string));
              });
              if (exec.cwd !== undefined) writeToolMember(sink, execState, "cwd", "#/run/exec/cwd", () => sink.string("#/run/exec/cwd", exec.cwd!));
              if (exec.timeout !== undefined) writeToolMember(sink, execState, "timeout", "#/run/exec/timeout", () => sink.number("#/run/exec/timeout", exec.timeout!));
            });
          });
        } else if ("read" in manifest.run) {
          const read = manifest.run.read;
          writeToolMember(sink, runState, "read", "#/run/read", () => {
            writeToolRecord(sink, "#/run/read", () => {
              const readState = { count: 0 };
              writeToolMember(sink, readState, "path", "#/run/read/path", () => sink.string("#/run/read/path", read.path));
              if (read.maxLines !== undefined) writeToolMember(sink, readState, "maxLines", "#/run/read/maxLines", () => sink.number("#/run/read/maxLines", read.maxLines!));
            });
          });
        } else {
          const write = manifest.run.write;
          writeToolMember(sink, runState, "write", "#/run/write", () => {
            writeToolRecord(sink, "#/run/write", () => {
              const writeState = { count: 0 };
              writeToolMember(sink, writeState, "path", "#/run/write/path", () => sink.string("#/run/write/path", write.path));
              writeToolMember(sink, writeState, "content", "#/run/write/content", () => sink.string("#/run/write/content", write.content));
            });
          });
        }
      });
    });
  });
}

function canonicalToolBytes(validation: ToolValidation, code: FailureCode): { readonly text: string; readonly bytes: Uint8Array } {
  const count = new CountingToolJsonSink(code);
  writeToolJson(validation, count);
  if (count.total < 1) fail(code, "#", "canonical JSON must not be empty");
  const bytes = new UINT8_ARRAY_CONSTRUCTOR(count.total);
  const emitter = new EmittingToolJsonSink(bytes);
  writeToolJson(validation, emitter);
  emitter.assertComplete();
  const text = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;
  return { text, bytes };
}

interface InternalToolRecord {
  readonly validation: ToolValidation;
  readonly manifestJson: string;
  readonly manifestJsonBytes: Uint8Array;
  readonly assetDigest: string;
}

const toolRecords = new WeakMap<object, InternalToolRecord>();

function toolDigest(bytes: Uint8Array): string {
  return sha256Hex([TOOL_DOMAIN, nulByte(), u32be(byteViewLength(bytes)), bytes]);
}

function toolToken(record: InternalToolRecord): CanonicalToolManifestV2 {
  const copyManifestJsonBytes = OBJECT_FREEZE((): Uint8Array => new UINT8_ARRAY_CONSTRUCTOR(record.manifestJsonBytes));
  const token = nullRecord<CanonicalToolManifestV2>([
    ["kind", "TOOL_MANIFEST"],
    ["manifest", record.validation.manifest],
    ["manifestJson", record.manifestJson],
    ["assetDigest", record.assetDigest],
    ["fileCount", 1],
    ["byteSize", byteViewLength(record.manifestJsonBytes)],
    ["copyManifestJsonBytes", copyManifestJsonBytes],
  ]);
  weakMapSet(toolRecords, token, record);
  return token;
}

export function canonicalToolManifestV2(input: unknown): CanonicalToolManifestV2 {
  const validation = validateToolManifest(input, "INVALID_TOOL_MANIFEST");
  const canonical = canonicalToolBytes(validation, "INVALID_TOOL_MANIFEST");
  const owned = new UINT8_ARRAY_CONSTRUCTOR(canonical.bytes);
  return toolToken(OBJECT_FREEZE({
    validation,
    manifestJson: canonical.text,
    manifestJsonBytes: owned,
    assetDigest: toolDigest(owned),
  }));
}

export function acceptCanonicalToolManifestV2(value: unknown): CanonicalToolManifestV2 {
  if (value === null || typeof value !== "object" || !weakMapHas(toolRecords, value)) {
    fail("INVALID_ASSET_TOKEN", "#", "must be a genuine CanonicalToolManifestV2 token");
  }
  return value as CanonicalToolManifestV2;
}

export function parseStoredToolManifestV2(input: Readonly<{
  manifestJsonBytes: Uint8Array;
  expectedDigest: string;
  expectedByteSize: number;
}>): CanonicalToolManifestV2 {
  const context: FailureContext = {
    code: "CORRUPT_STORED_ASSET",
    seen: undefined,
  };
  const root = captureRecord(
    input,
    ["manifestJsonBytes", "expectedDigest", "expectedByteSize"],
    [],
    "#",
    context,
    "#",
  );
  if (typeof root.expectedDigest !== "string" || !isLowercaseSha256(root.expectedDigest)) {
    fail("CORRUPT_STORED_ASSET", "#/expectedDigest", "must be a lowercase SHA-256 digest");
  }
  if (
    typeof root.expectedByteSize !== "number" ||
    !NUMBER_IS_INTEGER(root.expectedByteSize) ||
    OBJECT_IS(root.expectedByteSize, -0) ||
    root.expectedByteSize < 1 ||
    root.expectedByteSize > MAX_TOOL_JSON_BYTES
  ) {
    fail("CORRUPT_STORED_ASSET", "#/expectedByteSize", "must be an integer in 1..1048576");
  }
  const view = validateByteView(
    root.manifestJsonBytes,
    "#/manifestJsonBytes",
    "CORRUPT_STORED_ASSET",
    1,
    MAX_TOOL_JSON_BYTES,
  );
  if (view.byteLength !== root.expectedByteSize) {
    fail("CORRUPT_STORED_ASSET", "#/manifestJsonBytes", "visible length must equal expectedByteSize");
  }
  const bytes = view.copy();
  const text = decodeUtf8(bytes, "#/manifestJsonBytes", "CORRUPT_STORED_ASSET");
  let parsed: unknown;
  try {
    parsed = JSON_PARSE(text);
  } catch (error) {
    if (error !== null && typeof error === "object" && OBJECT_GET_PROTOTYPE_OF(error) === SYNTAX_ERROR_PROTOTYPE) {
      fail("CORRUPT_STORED_ASSET", "#/manifestJsonBytes", "must contain syntactically valid JSON");
    }
    throw error;
  }
  const validation = validateToolManifest(parsed, "CORRUPT_STORED_ASSET");
  const canonical = canonicalToolBytes(validation, "CORRUPT_STORED_ASSET");
  if (!equalBytes(canonical.bytes, bytes)) {
    fail("CORRUPT_STORED_ASSET", "#/manifestJsonBytes", "must be the exact canonical Tool-v2 JSON encoding");
  }
  const digest = toolDigest(bytes);
  if (digest !== root.expectedDigest) fail("CORRUPT_STORED_ASSET", "#/expectedDigest", "does not match the reconstructed Tool-v2 digest");
  return toolToken(OBJECT_FREEZE({
    validation,
    manifestJson: canonical.text,
    manifestJsonBytes: new UINT8_ARRAY_CONSTRUCTOR(bytes),
    assetDigest: digest,
  }));
}

interface OwnedSkillFile {
  readonly originalIndex: number;
  readonly path: string;
  readonly pathBytes: Uint8Array;
  readonly mode: 0o444 | 0o555;
  readonly content: Uint8Array;
}

interface SkillMetadata {
  readonly name: string;
  readonly description: string;
  readonly content: string;
  readonly allowedTools: readonly string[];
  readonly disableModelInvocation: boolean;
}

interface InternalSkillRecord {
  readonly files: readonly OwnedSkillFile[];
  readonly assetDigest: string;
  readonly byteSize: number;
  readonly metadata: SkillMetadata;
}

function validateMode(value: unknown, path: string, code: FailureCode): 0o444 | 0o555 {
  if (
    typeof value !== "number" ||
    !NUMBER_IS_INTEGER(value) ||
    OBJECT_IS(value, -0) ||
    (value !== 0o444 && value !== 0o555)
  ) {
    fail(code, path, "must equal mode 0444 or 0555");
  }
  return value;
}

function validateSkillPath(value: unknown, path: string, code: FailureCode): { readonly value: string; readonly bytes: Uint8Array } {
  const scanned = scanString(value, path, code, 1, 1_024);
  const text = scanned.value;
  if (REFLECT_APPLY(STRING_NORMALIZE, text, ["NFC"]) !== text) fail(code, path, "must be NFC");
  for (let index = 0; index < text.length; index += 1) {
    const unit = stringCharCodeAt(text, index);
    if (unit === 0x5c || unit <= 0x1f || unit === 0x7f || unit === 0xfeff) {
      fail(code, path, "contains a forbidden path scalar");
    }
  }
  const components = stringSplit(text, "/");
  if (components.length < 1 || components.length > 32) fail(code, path, "must contain 1..32 path components");
  for (let index = 0; index < components.length; index += 1) {
    const component = components[index]!;
    if (component === "" || component === "." || component === "..") {
      fail(code, path, "must be a normalized relative POSIX path");
    }
    const componentLength = byteViewLength(encodeUtf8(component));
    if (componentLength < 1 || componentLength > 255) fail(code, path, "each component must contain 1..255 UTF-8 bytes");
  }
  return { value: text, bytes: encodeUtf8(text) };
}

function componentCount(path: string): number {
  let count = 1;
  for (let index = 0; index < path.length; index += 1) {
    if (stringCharCodeAt(path, index) === 0x2f) count += 1;
  }
  return count;
}

function isFileAncestor(left: string, right: string): boolean {
  return stringStartsWith(right, `${left}/`);
}

function validateSkillTree(
  files: readonly OwnedSkillFile[],
  code: FailureCode,
  rootPath: string,
  filePath: (index: number) => string,
  requireStoredOrder: boolean,
): void {
  for (let index = 0; index < files.length; index += 1) {
    const current = files[index]!;
    for (let prior = index - 1; prior >= 0; prior -= 1) {
      if (equalBytes(current.pathBytes, files[prior]!.pathBytes)) {
        fail(code, filePath(index), "duplicates an earlier file path");
      }
    }
    let collision: OwnedSkillFile | undefined;
    const currentDepth = componentCount(current.path);
    for (let prior = 0; prior < index; prior += 1) {
      const candidate = files[prior]!;
      if (!isFileAncestor(current.path, candidate.path) && !isFileAncestor(candidate.path, current.path)) continue;
      if (collision === undefined) {
        collision = candidate;
        continue;
      }
      const candidateDepth = MATH_ABS(componentCount(candidate.path) - currentDepth);
      const collisionDepth = MATH_ABS(componentCount(collision.path) - currentDepth);
      const order = candidateDepth - collisionDepth ||
        compareBytes(candidate.pathBytes, collision.pathBytes) ||
        candidate.originalIndex - collision.originalIndex;
      if (order < 0) collision = candidate;
    }
    if (collision !== undefined) fail(code, filePath(index), "collides with an earlier ancestor file path");
    if (
      requireStoredOrder &&
      index > 0 &&
      compareBytes(files[index - 1]!.pathBytes, files[index]!.pathBytes) >= 0
    ) {
      fail(code, filePath(index), "must be in strict unsigned-UTF-8 path order");
    }
  }
  const directories = new SET_CONSTRUCTOR<string>();
  setAdd(directories, ".");
  let directoryCount = 1;
  for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
    const file = files[fileIndex]!;
    let slash = stringIndexOf(file.path, "/");
    while (slash >= 0) {
      const directory = stringSlice(file.path, 0, slash);
      if (!setHas(directories, directory)) {
        setAdd(directories, directory);
        directoryCount += 1;
        if (directoryCount > 2_048) fail(code, rootPath, "derived directory count exceeds 2048");
      }
      slash = stringIndexOf(file.path, "/", slash + 1);
    }
  }
  const ignoredNames = [".gitignore", ".ignore", ".fdignore"];
  for (let ignoredIndex = 0; ignoredIndex < ignoredNames.length; ignoredIndex += 1) {
    const ignored = ignoredNames[ignoredIndex]!;
    if (arraySome(files, (file) => file.path === ignored)) fail(code, rootPath, `root ${ignored} is forbidden`);
  }
  const skill = arrayFind(files, (file) => file.path === "SKILL.md");
  if (skill === undefined) fail(code, rootPath, "must contain root SKILL.md");
  if (skill.mode !== 0o444) fail(code, rootPath, "root SKILL.md mode must be 0444");
}

interface ParsedYamlScalar {
  readonly value: string;
  readonly quoted: boolean;
}

function validSingleQuotedRaw(scalar: number): boolean {
  return scalar === 0x09 ||
    (scalar >= 0x20 && scalar <= 0x7e) ||
    (scalar >= 0xa0 && scalar <= 0x2027) ||
    (scalar >= 0x202a && scalar <= 0xd7ff) ||
    (scalar >= 0xe000 && scalar <= 0xfffd) ||
    (scalar >= 0x1_0000 && scalar <= 0x10_ffff);
}

function validDoubleQuotedRaw(scalar: number): boolean {
  return scalar === 0x09 ||
    (scalar >= 0x20 && scalar <= 0x7e && scalar !== 0x22 && scalar !== 0x5c) ||
    (scalar >= 0xa0 && scalar <= 0x2027) ||
    (scalar >= 0x202a && scalar <= 0xd7ff) ||
    (scalar >= 0xe000 && scalar <= 0xfffd) ||
    (scalar >= 0x1_0000 && scalar <= 0x10_ffff);
}

function validateQuotedSuffix(suffix: string, path: string, code: FailureCode): void {
  if (suffix === "") return;
  let index = 0;
  while (index < suffix.length && stringCharCodeAt(suffix, index) === 0x20) index += 1;
  if (index === 0) fail(code, path, "contains tokens after a quoted scalar");
  if (index === suffix.length) return;
  if (stringCharCodeAt(suffix, index) !== 0x23) fail(code, path, "contains tokens after a quoted scalar");
  for (let cursor = index + 1; cursor < suffix.length; cursor += 1) {
    if (stringCharCodeAt(suffix, cursor) === 0x0a) fail(code, path, "quoted-scalar comment must not contain LF");
  }
  return;
}

function parseSingleQuoted(value: string, path: string, code: FailureCode): ParsedYamlScalar {
  let output = "";
  let index = 1;
  while (index < value.length) {
    const first = stringCharCodeAt(value, index);
    if (first === 0x27) {
      if (stringCharCodeAt(value, index + 1) === 0x27) {
        output += "'";
        index += 2;
        continue;
      }
      validateQuotedSuffix(stringSlice(value, index + 1), path, code);
      return { value: output, quoted: true };
    }
    let scalar = first;
    let width = 1;
    if (first >= 0xd800 && first <= 0xdbff) {
      const second = stringCharCodeAt(value, index + 1);
      if (!(second >= 0xdc00 && second <= 0xdfff)) fail(code, path, "single-quoted scalar must be well-formed Unicode");
      scalar = 0x1_0000 + ((first - 0xd800) << 10) + second - 0xdc00;
      width = 2;
    } else if (first >= 0xdc00 && first <= 0xdfff) {
      fail(code, path, "single-quoted scalar must be well-formed Unicode");
    }
    if (!validSingleQuotedRaw(scalar)) fail(code, path, "contains a forbidden single-quoted scalar");
    output += stringSlice(value, index, index + width);
    index += width;
  }
  fail(code, path, "contains an unterminated single-quoted scalar");
}

function fixedDoubleEscape(kind: string): string | undefined {
  if (kind === "a") return "\u0007";
  if (kind === "b") return "\b";
  if (kind === "t") return "\t";
  if (kind === "n") return "\n";
  if (kind === "v") return "\u000b";
  if (kind === "f") return "\f";
  if (kind === "r") return "\r";
  if (kind === "e") return "\u001b";
  if (kind === " ") return " ";
  if (kind === '"') return '"';
  if (kind === "/") return "/";
  if (kind === "\\") return "\\";
  return undefined;
}

function parseDoubleQuoted(value: string, path: string, code: FailureCode): ParsedYamlScalar {
  let output = "";
  let index = 1;
  while (index < value.length) {
    const first = stringCharCodeAt(value, index);
    if (first === 0x22) {
      validateQuotedSuffix(stringSlice(value, index + 1), path, code);
      return { value: output, quoted: true };
    }
    if (first === 0x5c) {
      if (index + 1 >= value.length) fail(code, path, "contains an incomplete double-quoted escape");
      const kind = stringSlice(value, index + 1, index + 2);
      const fixed = fixedDoubleEscape(kind);
      if (fixed !== undefined) {
        output += fixed;
        index += 2;
        continue;
      }
      let width: number;
      if (kind === "x") width = 2;
      else if (kind === "u") width = 4;
      else if (kind === "U") width = 8;
      else fail(code, path, "contains an unknown double-quoted escape");
      const digits = stringSlice(value, index + 2, index + 2 + width);
      if (digits.length !== width || !isHexText(digits)) fail(code, path, "contains an invalid fixed-width hexadecimal escape");
      const followingIndex = index + 2 + width;
      if (
        followingIndex < value.length &&
        isAsciiHex(stringCharCodeAt(value, followingIndex))
      ) {
        fail(code, path, "contains an overlong hexadecimal escape");
      }
      const scalar = NUMBER_PARSE_INT(digits, 16);
      if (scalar > 0x10_ffff || (scalar >= 0xd800 && scalar <= 0xdfff)) fail(code, path, "hex escape must denote a Unicode scalar");
      if (scalar === 0 || scalar === 0x85 || scalar === 0x2028 || scalar === 0x2029) fail(code, path, "contains a forbidden decoded scalar");
      output += STRING_FROM_CODE_POINT(scalar);
      index += 2 + width;
      continue;
    }
    let scalar = first;
    let width = 1;
    if (first >= 0xd800 && first <= 0xdbff) {
      const second = stringCharCodeAt(value, index + 1);
      if (!(second >= 0xdc00 && second <= 0xdfff)) fail(code, path, "double-quoted scalar must be well-formed Unicode");
      scalar = 0x1_0000 + ((first - 0xd800) << 10) + second - 0xdc00;
      width = 2;
    } else if (first >= 0xdc00 && first <= 0xdfff) {
      fail(code, path, "double-quoted scalar must be well-formed Unicode");
    }
    if (!validDoubleQuotedRaw(scalar)) fail(code, path, "contains a forbidden raw double-quoted scalar");
    output += stringSlice(value, index, index + width);
    index += width;
  }
  fail(code, path, "contains an unterminated double-quoted scalar");
}

function parseYamlScalar(value: string, path: string, code: FailureCode): ParsedYamlScalar {
  if (stringStartsWith(value, "'")) return parseSingleQuoted(value, path, code);
  if (stringStartsWith(value, '"')) return parseDoubleQuoted(value, path, code);
  let scalar = value;
  const comment = stringIndexOf(scalar, "#");
  if (comment >= 0) {
    if (comment === 0 || stringCharCodeAt(scalar, comment - 1) !== 0x20) {
      fail(code, path, "plain-scalar comment must be preceded by ASCII space");
    }
    let end = comment;
    while (end > 0 && stringCharCodeAt(scalar, end - 1) === 0x20) end -= 1;
    scalar = stringSlice(scalar, 0, end);
  } else {
    let end = scalar.length;
    while (end > 0 && stringCharCodeAt(scalar, end - 1) === 0x20) end -= 1;
    scalar = stringSlice(scalar, 0, end);
  }
  if (scalar.length === 0 || stringIncludes(scalar, "\t")) fail(code, path, "contains an invalid plain scalar");
  return { value: scalar, quoted: false };
}

function validateSkillStringScalar(
  field: ParsedYamlScalar,
  fieldName: string,
  path: string,
  code: FailureCode,
): string {
  if (!field.quoted && !isPlainYamlString(field.value)) {
    fail(code, path, `${fieldName} uses an invalid plain YAML string scalar`);
  }
  scanString(field.value, path, code, 0, 16_384);
  return field.value;
}

function parseSkillDocument(bytes: Uint8Array, path: string, code: FailureCode): SkillMetadata {
  const raw = decodeUtf8(bytes, path, code);
  if (stringIncludes(raw, "\0")) fail(code, path, "SKILL.md must not contain NUL");
  const normalized = stringReplaceAll(stringReplaceAll(raw, "\r\n", "\n"), "\r", "\n");
  if (!stringStartsWith(normalized, "---\n")) fail(code, path, "must begin with the exact frontmatter delimiter");
  let lineStart = 4;
  let closingStart = -1;
  let closingEnd = -1;
  while (lineStart < normalized.length) {
    const lineEnd = stringIndexOf(normalized, "\n", lineStart);
    if (lineEnd < 0) break;
    if (stringSlice(normalized, lineStart, lineEnd) === "---") {
      closingStart = lineStart;
      closingEnd = lineEnd + 1;
      break;
    }
    lineStart = lineEnd + 1;
  }
  if (closingStart < 0) fail(code, path, "must contain an exact closing frontmatter delimiter line");
  const frontmatter = stringSlice(normalized, 4, closingStart);
  let lineCount = 0;
  for (let index = 0; index < frontmatter.length; index += 1) {
    if (stringCharCodeAt(frontmatter, index) === 0x0a) lineCount += 1;
  }
  if (lineCount < 1 || lineCount > 256) fail(code, path, "frontmatter must contain 1..256 physical lines");
  if (byteViewLength(encodeUtf8(frontmatter)) > 16_384) fail(code, path, "frontmatter exceeds 16384 normalized UTF-8 bytes");
  const fields = new MAP_CONSTRUCTOR<string, ParsedYamlScalar>();
  const keys = ["name", "description", "allowed-tools", "disable-model-invocation"] as const;
  let start = 0;
  while (start < frontmatter.length) {
    const end = stringIndexOf(frontmatter, "\n", start);
    if (end < 0) throw new Error("frontmatter line accounting is inconsistent");
    const line = stringSlice(frontmatter, start, end);
    start = end + 1;
    if (isAsciiSpaceTabLine(line) || isCommentOnlyLine(line)) continue;
    const key = arrayFind(keys, (candidate) => stringStartsWith(line, `${candidate}: `));
    if (key === undefined) fail(code, path, "frontmatter contains an unknown or malformed mapping entry");
    if (mapHas(fields, key)) fail(code, path, `frontmatter duplicates ${key}`);
    mapSet(fields, key, parseYamlScalar(stringSlice(line, key.length + 2), path, code));
  }
  const nameField = mapGet(fields, "name");
  const descriptionField = mapGet(fields, "description");
  if (nameField === undefined || descriptionField === undefined) fail(code, path, "frontmatter requires name and description");

  const name = validateSkillStringScalar(nameField, "name", path, code);
  if (!isSkillName(name) || name === "node_modules") {
    fail(code, path, "name must match the Skill-v2 name grammar");
  }
  const description = validateSkillStringScalar(descriptionField, "description", path, code);
  scanString(description, path, code, 1, 1_024, true);

  let allowedTools: string[] = [];
  const allowedField = mapGet(fields, "allowed-tools");
  if (allowedField !== undefined) {
    const allowed = validateSkillStringScalar(allowedField, "allowed-tools", path, code);
    if (
      allowed.length < 1 ||
      stringCharCodeAt(allowed, 0) === 0x20 ||
      stringCharCodeAt(allowed, allowed.length - 1) === 0x20
    ) {
      fail(code, path, "allowed-tools must be 1..128 Tool names separated by one space");
    }
    allowedTools = stringSplit(allowed, " ");
    if (allowedTools.length < 1 || allowedTools.length > 128) fail(code, path, "allowed-tools must contain 1..128 Tool names");
    for (let index = 0; index < allowedTools.length; index += 1) {
      if (!isToolName(allowedTools[index]!)) fail(code, path, "allowed-tools contains an invalid Tool name");
      for (let prior = 0; prior < index; prior += 1) {
        if (allowedTools[prior] === allowedTools[index]) fail(code, path, "allowed-tools must not contain duplicates");
      }
    }
  }
  let disableModelInvocation = false;
  const disableField = mapGet(fields, "disable-model-invocation");
  if (disableField !== undefined) {
    if (disableField.quoted || (disableField.value !== "true" && disableField.value !== "false")) {
      fail(code, path, "disable-model-invocation must be unquoted lowercase true or false");
    }
    disableModelInvocation = disableField.value === "true";
  }
  return OBJECT_FREEZE({
    name,
    description,
    content: stringSlice(normalized, closingEnd),
    allowedTools: OBJECT_FREEZE(arraySlice(allowedTools)),
    disableModelInvocation,
  });
}

function skillDigest(files: readonly OwnedSkillFile[]): string {
  const hash = createHash("sha256");
  hashUpdate(hash, SKILL_DOMAIN);
  hashUpdate(hash, nulByte());
  hashUpdate(hash, u32be(files.length));
  for (let ordinal = 0; ordinal < files.length; ordinal += 1) {
    const file = files[ordinal]!;
    hashUpdate(hash, u32be(ordinal));
    hashUpdate(hash, u32be(byteViewLength(file.pathBytes)));
    hashUpdate(hash, file.pathBytes);
    hashUpdate(hash, u32be(file.mode));
    hashUpdate(hash, u32be(byteViewLength(file.content)));
    hashUpdate(hash, file.content);
  }
  return hashDigestHex(hash);
}

const skillRecords = new WeakMap<object, InternalSkillRecord>();

function skillToken(record: InternalSkillRecord): CanonicalSkillVersionV2 {
  const fileTokens = arrayMap(record.files, (file, fileOrdinal): CanonicalSkillFileV2 => {
    const copyContent = OBJECT_FREEZE((): Uint8Array => new UINT8_ARRAY_CONSTRUCTOR(file.content));
    return nullRecord<CanonicalSkillFileV2>([
      ["fileOrdinal", fileOrdinal],
      ["filePath", file.path],
      ["fileMode", file.mode],
      ["byteSize", byteViewLength(file.content)],
      ["copyContent", copyContent],
    ]);
  });
  const token = nullRecord<CanonicalSkillVersionV2>([
    ["kind", "SKILL"],
    ["files", OBJECT_FREEZE(fileTokens)],
    ["assetDigest", record.assetDigest],
    ["fileCount", record.files.length],
    ["byteSize", record.byteSize],
    ["name", record.metadata.name],
    ["description", record.metadata.description],
    ["content", record.metadata.content],
    ["allowedTools", record.metadata.allowedTools],
    ["disableModelInvocation", record.metadata.disableModelInvocation],
  ]);
  weakMapSet(skillRecords, token, record);
  return token;
}

function finalizedSkillRecord(
  files: readonly OwnedSkillFile[],
  byteSize: number,
  rootContentPath: string,
  code: FailureCode,
): InternalSkillRecord {
  const root = arrayFind(files, (file) => file.path === "SKILL.md");
  if (root === undefined) throw new Error("validated Skill tree has no SKILL.md");
  const metadata = parseSkillDocument(root.content, rootContentPath, code);
  return OBJECT_FREEZE({
    files: OBJECT_FREEZE(arraySlice(files)),
    assetDigest: skillDigest(files),
    byteSize,
    metadata,
  });
}

export function canonicalSkillVersionV2(
  files: readonly RegistrySkillFileV2Input[],
): CanonicalSkillVersionV2 {
  const code: FailureCode = "INVALID_SKILL_VERSION";
  const context: FailureContext = { code, seen: undefined };
  const outer = captureDenseArray(files, 1, MAX_SKILL_FILES, "#", context);

  const rows: LocalRecord[] = [];
  for (let index = 0; index < outer.length; index += 1) {
    arrayPush(rows, captureRecord(outer.values[index], ["path", "mode", "content"], [], `#/${index}`, context));
  }

  const primitivePaths: string[] = [];
  const modes: Array<0o444 | 0o555> = [];
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index]!;
    if (typeof row.path !== "string") fail(code, `#/${index}/path`, "must be a primitive string");
    arrayPush(primitivePaths, row.path);
    arrayPush(modes, validateMode(row.mode, `#/${index}/mode`, code));
  }

  const contents: Uint8Array[] = [];
  let byteSize = 0;
  for (let index = 0; index < rows.length; index += 1) {
    const view = validateByteView(rows[index]!.content, `#/${index}/content`, code, 0, MAX_SKILL_FILE_BYTES);
    if (view.byteLength > MAX_SKILL_BYTES - byteSize) fail(code, `#/${index}/content`, "aggregate Skill content exceeds 16777216 bytes");
    byteSize += view.byteLength;
    arrayPush(contents, view.copy());
  }
  if (byteSize < 1) fail(code, "#", "aggregate Skill content must contain at least one byte");

  const owned: OwnedSkillFile[] = [];
  for (let index = 0; index < rows.length; index += 1) {
    const validated = validateSkillPath(primitivePaths[index], `#/${index}/path`, code);
    arrayPush(owned, OBJECT_FREEZE({
      originalIndex: index,
      path: validated.value,
      pathBytes: new UINT8_ARRAY_CONSTRUCTOR(validated.bytes),
      mode: modes[index]!,
      content: contents[index]!,
    }));
  }
  validateSkillTree(owned, code, "#", (index) => `#/${index}/path`, false);
  const sorted = arraySort(arraySlice(owned), (left, right) => compareBytes(left.pathBytes, right.pathBytes));
  const root = arrayFind(sorted, (file) => file.path === "SKILL.md")!;
  return skillToken(finalizedSkillRecord(sorted, byteSize, `#/${root.originalIndex}/content`, code));
}

export function acceptCanonicalSkillVersionV2(value: unknown): CanonicalSkillVersionV2 {
  if (value === null || typeof value !== "object" || !weakMapHas(skillRecords, value)) {
    fail("INVALID_ASSET_TOKEN", "#", "must be a genuine CanonicalSkillVersionV2 token");
  }
  return value as CanonicalSkillVersionV2;
}

export function parseStoredSkillVersionV2(input: Readonly<{
  files: readonly RegistryStoredSkillFileV2[];
  expectedDigest: string;
  expectedFileCount: number;
  expectedByteSize: number;
}>): CanonicalSkillVersionV2 {
  const code: FailureCode = "CORRUPT_STORED_ASSET";
  const context: FailureContext = { code, seen: undefined };
  const root = captureRecord(
    input,
    ["files", "expectedDigest", "expectedFileCount", "expectedByteSize"],
    [],
    "#",
    context,
    "#",
  );
  if (typeof root.expectedDigest !== "string" || !isLowercaseSha256(root.expectedDigest)) {
    fail(code, "#/expectedDigest", "must be a lowercase SHA-256 digest");
  }
  if (
    typeof root.expectedFileCount !== "number" ||
    !NUMBER_IS_INTEGER(root.expectedFileCount) ||
    OBJECT_IS(root.expectedFileCount, -0) ||
    root.expectedFileCount < 1 ||
    root.expectedFileCount > MAX_SKILL_FILES
  ) {
    fail(code, "#/expectedFileCount", "must be an integer in 1..1024");
  }
  if (
    typeof root.expectedByteSize !== "number" ||
    !NUMBER_IS_INTEGER(root.expectedByteSize) ||
    OBJECT_IS(root.expectedByteSize, -0) ||
    root.expectedByteSize < 1 ||
    root.expectedByteSize > MAX_SKILL_BYTES
  ) {
    fail(code, "#/expectedByteSize", "must be an integer in 1..16777216");
  }
  const outer = captureDenseArray(root.files, 1, MAX_SKILL_FILES, "#/files", context);
  if (outer.length !== root.expectedFileCount) fail(code, "#/files", "file count does not equal expectedFileCount");

  const rows: LocalRecord[] = [];
  for (let index = 0; index < outer.length; index += 1) {
    arrayPush(rows, captureRecord(
      outer.values[index],
      ["fileOrdinal", "filePathBytes", "fileMode", "fileContent"],
      [],
      `#/files/${index}`,
      context,
    ));
  }

  const pathBytes: Uint8Array[] = [];
  const contents: Uint8Array[] = [];
  const modes: Array<0o444 | 0o555> = [];
  let byteSize = 0;
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index]!;
    if (
      typeof row.fileOrdinal !== "number" ||
      !NUMBER_IS_INTEGER(row.fileOrdinal) ||
      OBJECT_IS(row.fileOrdinal, -0) ||
      row.fileOrdinal !== index
    ) {
      fail(code, `#/files/${index}/fileOrdinal`, "must equal its zero-based stored row position");
    }
    arrayPush(modes, validateMode(row.fileMode, `#/files/${index}/fileMode`, code));
    const pathView = validateByteView(row.filePathBytes, `#/files/${index}/filePathBytes`, code, 1, 1_024);
    const contentView = validateByteView(row.fileContent, `#/files/${index}/fileContent`, code, 0, MAX_SKILL_FILE_BYTES);
    if (contentView.byteLength > MAX_SKILL_BYTES - byteSize || contentView.byteLength > (root.expectedByteSize as number) - byteSize) {
      fail(code, `#/files/${index}/fileContent`, "running content sum exceeds the declared or maximum byte size");
    }
    byteSize += contentView.byteLength;
    arrayPush(pathBytes, pathView.copy());
    arrayPush(contents, contentView.copy());
  }

  const owned: OwnedSkillFile[] = [];
  for (let index = 0; index < rows.length; index += 1) {
    const pathLocation = `#/files/${index}/filePathBytes`;
    const decoded = decodeUtf8(pathBytes[index]!, pathLocation, code);
    const validated = validateSkillPath(decoded, pathLocation, code);
    if (!equalBytes(validated.bytes, pathBytes[index]!)) fail(code, pathLocation, "must be the exact UTF-8 path spelling");
    arrayPush(owned, OBJECT_FREEZE({
      originalIndex: index,
      path: validated.value,
      pathBytes: pathBytes[index]!,
      mode: modes[index]!,
      content: contents[index]!,
    }));
  }
  if (byteSize !== root.expectedByteSize) fail(code, "#/files", "content sum does not equal expectedByteSize");
  validateSkillTree(owned, code, "#/files", (index) => `#/files/${index}/filePathBytes`, true);
  const rootIndex = arrayFindIndex(owned, (file) => file.path === "SKILL.md");
  const record = finalizedSkillRecord(owned, byteSize, `#/files/${rootIndex}/fileContent`, code);
  if (record.assetDigest !== root.expectedDigest) fail(code, "#/expectedDigest", "does not match the reconstructed Skill-v2 digest");
  return skillToken(record);
}
