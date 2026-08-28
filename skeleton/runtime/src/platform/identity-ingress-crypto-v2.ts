import { Buffer } from "node:buffer";
import { createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import { TextEncoder, types as utilTypes } from "node:util";

const OBJECT = Object;
const OBJECT_PROTOTYPE = Object.prototype;
const OBJECT_CREATE = Object.create;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTOR = Object.getOwnPropertyDescriptor;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const OBJECT_HAS_OWN_PROPERTY = Object.prototype.hasOwnProperty;
const REFLECT_APPLY = Reflect.apply;
const REFLECT_CONSTRUCT = Reflect.construct;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const IS_PROXY = utilTypes.isProxy;

const WEAK_MAP = WeakMap;
const WEAK_MAP_GET = WeakMap.prototype.get;
const WEAK_MAP_SET = WeakMap.prototype.set;
const WEAK_MAP_DELETE = WeakMap.prototype.delete;
const WEAK_SET = WeakSet;
const WEAK_SET_HAS = WeakSet.prototype.has;
const WEAK_SET_ADD = WeakSet.prototype.add;

const UINT8_ARRAY = Uint8Array;
const UINT8_ARRAY_PROTOTYPE = Uint8Array.prototype;
const ARRAY_BUFFER_PROTOTYPE = ArrayBuffer.prototype;
const TYPED_ARRAY_PROTOTYPE = OBJECT_GET_PROTOTYPE_OF(UINT8_ARRAY_PROTOTYPE);
const TYPED_ARRAY_BUFFER_GETTER = requiredGetter(TYPED_ARRAY_PROTOTYPE, "buffer");
const TYPED_ARRAY_BYTE_OFFSET_GETTER = requiredGetter(TYPED_ARRAY_PROTOTYPE, "byteOffset");
const TYPED_ARRAY_BYTE_LENGTH_GETTER = requiredGetter(TYPED_ARRAY_PROTOTYPE, "byteLength");
const ARRAY_BUFFER_BYTE_LENGTH_GETTER = requiredGetter(ARRAY_BUFFER_PROTOTYPE, "byteLength");
const ARRAY_BUFFER_RESIZABLE_GETTER = requiredGetter(ARRAY_BUFFER_PROTOTYPE, "resizable");
const TYPED_ARRAY_SET = Uint8Array.prototype.set;
const TYPED_ARRAY_FILL = Uint8Array.prototype.fill;

const BUFFER = Buffer;
const BUFFER_PROTOTYPE = Buffer.prototype;
const BUFFER_FROM = Buffer.from;
const BUFFER_TO_STRING = Buffer.prototype.toString;

const STRING_CHAR_CODE_AT = String.prototype.charCodeAt;
const STRING_FROM_CHAR_CODE = String.fromCharCode;
const TEXT_ENCODER = TextEncoder;
const TEXT_ENCODER_ENCODE = TextEncoder.prototype.encode;
const UTF8_ENCODER = REFLECT_CONSTRUCT(TEXT_ENCODER, []) as TextEncoder;

const CREATE_HMAC = createHmac;
const HKDF_SYNC = hkdfSync;
const RANDOM_BYTES = randomBytes;
const TIMING_SAFE_EQUAL = timingSafeEqual;

const HMAC_PROBE = CREATE_HMAC("sha256", new UINT8_ARRAY(0));
const HMAC_UPDATE = HMAC_PROBE.update;
const HMAC_DIGEST = HMAC_PROBE.digest;
clearBytes(REFLECT_APPLY(HMAC_DIGEST, HMAC_PROBE, []) as Uint8Array);

const SCHEDULE_SALT = encodeConstant("agent-platform/identity-ingress-key-schedule/v2");
const VERIFIER_INFO = encodeConstant("agent-platform/identity-ingress-key-verifier-key/v2");
const PROVIDER_INFO = encodeConstant("agent-platform/provider-subject-lookup-key/v2");
const TOKEN_INFO = encodeConstant("agent-platform/web-auth-session-token-key/v2");
const CSRF_INFO = encodeConstant("agent-platform/web-auth-session-csrf-key/v2");
const VERIFIER_DOMAIN = encodeConstant("agent-platform/identity-ingress-root-key-verifier/v2");
const PROVIDER_DOMAIN = encodeConstant("agent-platform/provider-subject-lookup/v2");
const TOKEN_DOMAIN = encodeConstant("agent-platform/web-auth-session-token-digest/v2");
const CSRF_DOMAIN = encodeConstant("agent-platform/web-auth-session-csrf-digest/v2");
const ZERO_BYTE = new UINT8_ARRAY(1);

declare const capturedIdentityIngressRootKeyV2Brand: unique symbol;
declare const providerSubjectLookupV2Brand: unique symbol;
declare const issuedWebAuthSessionSecretsV2Brand: unique symbol;
declare const webAuthSessionTokenSelectorV2Brand: unique symbol;

export interface CapturedIdentityIngressRootKeyV2 {
  readonly [capturedIdentityIngressRootKeyV2Brand]: true;
}

export interface ProviderSubjectLookupV2 {
  readonly [providerSubjectLookupV2Brand]: true;
}

export interface IssuedWebAuthSessionSecretsV2 {
  readonly sessionCredential: string;
  readonly csrfCredential: string;
  readonly [issuedWebAuthSessionSecretsV2Brand]: true;
}

export interface WebAuthSessionTokenSelectorV2 {
  readonly [webAuthSessionTokenSelectorV2Brand]: true;
}

export interface AcceptedProviderSubjectLookupV2 {
  readonly orgId: string;
  readonly issuer: string;
  copyLookupBytes(): Uint8Array;
}

export interface AcceptedWebAuthSessionSecretsV2 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  copyTokenDigestBytes(): Uint8Array;
  copyCsrfDigestBytes(): Uint8Array;
}

export interface AcceptedWebAuthSessionTokenSelectorV2 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  copyTokenDigestBytes(): Uint8Array;
}

export interface IdentityIngressInstallationPublisherCryptoV2 {
  keyVerifier(input: unknown): Uint8Array;
}

export interface IdentityIngressInstallationVerifierCryptoV2 {
  assertKeyVerifier(input: unknown): void;
}

export interface IdentityIngressCallbackCryptoV2 {
  providerSubjectLookup(input: unknown): ProviderSubjectLookupV2;
  issueWebAuthSession(input: unknown): IssuedWebAuthSessionSecretsV2;
}

export interface IdentityIngressCallbackMaterialV2 {
  acceptProviderSubjectLookup(input: unknown): AcceptedProviderSubjectLookupV2;
  acceptIssuedWebAuthSession(input: unknown): AcceptedWebAuthSessionSecretsV2;
}

export interface IdentityIngressRequestCryptoV2 {
  sessionTokenSelector(input: unknown): WebAuthSessionTokenSelectorV2;
  assertCsrf(input: unknown): void;
}

export interface IdentityIngressRequestMaterialV2 {
  acceptSessionTokenSelector(input: unknown): AcceptedWebAuthSessionTokenSelectorV2;
}

export type IdentityIngressCryptoV2ErrorCode =
  | "INVALID_ROOT_KEY"
  | "INVALID_ROOT_KEY_TOKEN"
  | "INVALID_INPUT"
  | "INVALID_CRYPTO_TOKEN"
  | "INVALID_SESSION_CREDENTIAL"
  | "INVALID_CSRF_CREDENTIAL"
  | "CORRUPT_STORED_CRYPTO"
  | "KEY_VERIFIER_MISMATCH"
  | "CSRF_MISMATCH";

export class IdentityIngressCryptoV2Error extends Error {
  declare readonly code: IdentityIngressCryptoV2ErrorCode;
  declare readonly path: string;

  constructor(
    code: IdentityIngressCryptoV2ErrorCode,
    path: string,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    OBJECT_DEFINE_PROPERTY(this, "name", {
      value: "IdentityIngressCryptoV2Error",
      enumerable: false,
      writable: true,
      configurable: true,
    });
    OBJECT_DEFINE_PROPERTY(this, "code", {
      value: code,
      enumerable: true,
      writable: true,
      configurable: true,
    });
    OBJECT_DEFINE_PROPERTY(this, "path", {
      value: path,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
}

interface EncodedText {
  readonly value: string;
  readonly bytes: Uint8Array;
}

interface ProviderRecord {
  readonly orgId: string;
  readonly issuer: string;
  readonly lookupBytes: Uint8Array;
}

interface IssuedRecord {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly tokenDigestBytes: Uint8Array;
  readonly csrfDigestBytes: Uint8Array;
}

interface SelectorRecord {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly tokenDigestBytes: Uint8Array;
}

const capturedRoots = new WEAK_MAP<object, Uint8Array>();
const consumedRoots = new WEAK_SET<object>();

function requiredGetter(owner: object, key: string): (this: unknown) => unknown {
  const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(owner, key);
  if (descriptor?.get === undefined) throw new Error(`required intrinsic getter is unavailable: ${key}`);
  return descriptor.get;
}

function weakMapGet<K extends object, V>(map: WeakMap<K, V>, key: K): V | undefined {
  return REFLECT_APPLY(WEAK_MAP_GET, map, [key]) as V | undefined;
}

function weakMapSet<K extends object, V>(map: WeakMap<K, V>, key: K, value: V): void {
  REFLECT_APPLY(WEAK_MAP_SET, map, [key, value]);
}

function weakMapDelete<K extends object, V>(map: WeakMap<K, V>, key: K): void {
  REFLECT_APPLY(WEAK_MAP_DELETE, map, [key]);
}

function weakSetHas<K extends object>(set: WeakSet<K>, key: K): boolean {
  return REFLECT_APPLY(WEAK_SET_HAS, set, [key]) as boolean;
}

function weakSetAdd<K extends object>(set: WeakSet<K>, key: K): void {
  REFLECT_APPLY(WEAK_SET_ADD, set, [key]);
}

function invalid(code: IdentityIngressCryptoV2ErrorCode, path: string, message: string): IdentityIngressCryptoV2Error {
  return new IdentityIngressCryptoV2Error(code, path, message);
}

function encodeConstant(value: string): Uint8Array {
  return REFLECT_APPLY(TEXT_ENCODER_ENCODE, UTF8_ENCODER, [value]) as Uint8Array;
}

function clearBytes(value: Uint8Array | undefined): void {
  if (value !== undefined) REFLECT_APPLY(TYPED_ARRAY_FILL, value, [0]);
}

function byteLength(value: Uint8Array): number {
  return REFLECT_APPLY(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
}

function copyBytes(value: Uint8Array): Uint8Array {
  const output = new UINT8_ARRAY(byteLength(value));
  REFLECT_APPLY(TYPED_ARRAY_SET, output, [value]);
  return output;
}

function validatedByteView(value: unknown, exactLength: number): Uint8Array | undefined {
  try {
    if (value === null || typeof value !== "object" || IS_PROXY(value)) return undefined;
    const prototype = OBJECT_GET_PROTOTYPE_OF(value);
    if (prototype !== BUFFER_PROTOTYPE && prototype !== UINT8_ARRAY_PROTOTYPE) return undefined;
    const buffer = REFLECT_APPLY(TYPED_ARRAY_BUFFER_GETTER, value, []) as ArrayBuffer;
    const byteOffset = REFLECT_APPLY(TYPED_ARRAY_BYTE_OFFSET_GETTER, value, []) as number;
    const byteLength = REFLECT_APPLY(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
    if (byteLength !== exactLength || OBJECT_GET_PROTOTYPE_OF(buffer) !== ARRAY_BUFFER_PROTOTYPE) return undefined;
    if ((REFLECT_APPLY(ARRAY_BUFFER_RESIZABLE_GETTER, buffer, []) as boolean) !== false) return undefined;
    const backingByteLength = REFLECT_APPLY(ARRAY_BUFFER_BYTE_LENGTH_GETTER, buffer, []) as number;
    if (byteOffset < 0 || byteOffset + byteLength > backingByteLength) return undefined;
    return value as Uint8Array;
  } catch {
    return undefined;
  }
}

function incomingBytes(
  value: unknown,
  code: "INVALID_ROOT_KEY" | "CORRUPT_STORED_CRYPTO",
  path: string,
): Uint8Array {
  const view = validatedByteView(value, 32);
  if (view === undefined) throw invalid(code, path, "expected one exact fixed 32-byte view");
  return copyBytes(view);
}

function frozenRecord<T extends object>(entries: readonly (readonly [string, unknown])[]): T {
  const output = OBJECT_CREATE(null) as Record<string, unknown>;
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    OBJECT_DEFINE_PROPERTY(output, entry[0], {
      value: entry[1],
      enumerable: true,
      writable: false,
      configurable: false,
    });
  }
  return OBJECT_FREEZE(output) as T;
}

function frozenMethod<T extends (...args: never[]) => unknown>(method: T): T {
  return OBJECT_FREEZE(method);
}

function exactRecord(value: unknown, expectedKeys: readonly string[]): Record<string, unknown> {
  if (value === null || typeof value !== "object" || IS_PROXY(value)) {
    throw invalid("INVALID_INPUT", "#", "input must be an exact plain-data object");
  }
  const prototype = OBJECT_GET_PROTOTYPE_OF(value);
  if (prototype !== OBJECT_PROTOTYPE && prototype !== null) {
    throw invalid("INVALID_INPUT", "#", "input must be an exact plain-data object");
  }
  const keys = REFLECT_OWN_KEYS(value);
  if (keys.length !== expectedKeys.length) {
    throw invalid("INVALID_INPUT", "#", "input has the wrong fields");
  }
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index];
    if (typeof key !== "string") throw invalid("INVALID_INPUT", "#", "input has the wrong fields");
    let found = false;
    for (let expectedIndex = 0; expectedIndex < expectedKeys.length; expectedIndex += 1) {
      if (key === expectedKeys[expectedIndex]) {
        found = true;
        break;
      }
    }
    if (!found) throw invalid("INVALID_INPUT", "#", "input has the wrong fields");
  }
  const captured = OBJECT_CREATE(null) as Record<string, unknown>;
  for (let index = 0; index < expectedKeys.length; index += 1) {
    const key = expectedKeys[index]!;
    const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, key);
    if (descriptor === undefined ||
        !(REFLECT_APPLY(OBJECT_HAS_OWN_PROPERTY, descriptor, ["value"]) as boolean) ||
        descriptor.enumerable !== true) {
      throw invalid("INVALID_INPUT", "#", "input fields must be enumerable data properties");
    }
    captured[key] = descriptor.value;
  }
  return captured;
}

function charCode(value: string, index: number): number {
  return REFLECT_APPLY(STRING_CHAR_CODE_AT, value, [index]) as number;
}

function boundedText(value: unknown, path: string): EncodedText {
  if (typeof value !== "string") throw invalid("INVALID_INPUT", path, "field must be bounded scalar text");
  const codeUnitLength = value.length;
  if (codeUnitLength === 0 || codeUnitLength > 1024) {
    throw invalid("INVALID_INPUT", path, "field must be bounded scalar text");
  }
  let utf8Length = 0;
  for (let index = 0; index < codeUnitLength; index += 1) {
    const first = charCode(value, index);
    if (first === 0) throw invalid("INVALID_INPUT", path, "field must be bounded scalar text");
    if (first >= 0xd800 && first <= 0xdbff) {
      if (index + 1 >= codeUnitLength) throw invalid("INVALID_INPUT", path, "field must be bounded scalar text");
      const second = charCode(value, index + 1);
      if (second < 0xdc00 || second > 0xdfff) throw invalid("INVALID_INPUT", path, "field must be bounded scalar text");
      utf8Length += 4;
      index += 1;
    } else if (first >= 0xdc00 && first <= 0xdfff) {
      throw invalid("INVALID_INPUT", path, "field must be bounded scalar text");
    } else if (first <= 0x7f) {
      utf8Length += 1;
    } else if (first <= 0x7ff) {
      utf8Length += 2;
    } else {
      utf8Length += 3;
    }
    if (utf8Length > 1024) throw invalid("INVALID_INPUT", path, "field must be bounded scalar text");
  }
  const bytes = REFLECT_APPLY(TEXT_ENCODER_ENCODE, UTF8_ENCODER, [value]) as Uint8Array;
  if (byteLength(bytes) !== utf8Length) throw new Error("UTF-8 encoder length invariant failed");
  return { value, bytes };
}

function isBase64UrlCode(code: number): boolean {
  return (code >= 0x41 && code <= 0x5a) ||
    (code >= 0x61 && code <= 0x7a) ||
    (code >= 0x30 && code <= 0x39) || code === 0x5f || code === 0x2d;
}

function fixedId(value: unknown, prefix: "ins_" | "was_", path: string): EncodedText {
  if (typeof value !== "string" || value.length !== 26) {
    throw invalid("INVALID_INPUT", path, "identifier has the wrong form");
  }
  for (let index = 0; index < prefix.length; index += 1) {
    if (charCode(value, index) !== charCode(prefix, index)) throw invalid("INVALID_INPUT", path, "identifier has the wrong form");
  }
  for (let index = 4; index < 26; index += 1) {
    if (!isBase64UrlCode(charCode(value, index))) throw invalid("INVALID_INPUT", path, "identifier has the wrong form");
  }
  const bytes = REFLECT_APPLY(TEXT_ENCODER_ENCODE, UTF8_ENCODER, [value]) as Uint8Array;
  if (byteLength(bytes) !== 26) throw new Error("identifier encoding invariant failed");
  return { value, bytes };
}

function updateHmac(hmac: object, bytes: Uint8Array): void {
  REFLECT_APPLY(HMAC_UPDATE, hmac, [bytes]);
}

function updateLength(hmac: object, length: number): void {
  const bytes = new UINT8_ARRAY(4);
  bytes[0] = length >>> 24;
  bytes[1] = length >>> 16;
  bytes[2] = length >>> 8;
  bytes[3] = length;
  updateHmac(hmac, bytes);
}

function hmacFields(
  key: Uint8Array,
  domain: Uint8Array,
  fields: readonly Uint8Array[],
  maximumLength: number,
): Uint8Array {
  let messageLength = byteLength(domain) + 1;
  for (let index = 0; index < fields.length; index += 1) messageLength += 4 + byteLength(fields[index]!);
  if (messageLength > maximumLength) throw new Error("framing bound invariant failed");
  const hmac = CREATE_HMAC("sha256", key);
  updateHmac(hmac, domain);
  updateHmac(hmac, ZERO_BYTE);
  for (let index = 0; index < fields.length; index += 1) {
    const field = fields[index]!;
    updateLength(hmac, byteLength(field));
    updateHmac(hmac, field);
  }
  const nativeDigest = REFLECT_APPLY(HMAC_DIGEST, hmac, []) as Uint8Array;
  try {
    const digest = validatedByteView(nativeDigest, 32);
    if (digest === undefined) throw new Error("HMAC digest invariant failed");
    return copyBytes(digest);
  } finally {
    clearBytes(nativeDigest);
  }
}

function parseCredential(
  value: unknown,
  prefix: "was2_" | "csrf2_",
  code: "INVALID_SESSION_CREDENTIAL" | "INVALID_CSRF_CREDENTIAL",
  path: "#/sessionCredential" | "#/csrfCredential",
): Buffer {
  const totalLength = prefix === "was2_" ? 48 : 49;
  if (typeof value !== "string" || value.length !== totalLength) {
    throw invalid(code, path, "credential has the wrong form");
  }
  for (let index = 0; index < prefix.length; index += 1) {
    if (charCode(value, index) !== charCode(prefix, index)) throw invalid(code, path, "credential has the wrong form");
  }
  let body = "";
  for (let index = prefix.length; index < totalLength; index += 1) {
    const unit = charCode(value, index);
    if (!isBase64UrlCode(unit)) throw invalid(code, path, "credential has the wrong form");
    body += REFLECT_APPLY(STRING_FROM_CHAR_CODE, STRING_FROM_CHAR_CODE, [unit]) as string;
  }
  const decoded = REFLECT_APPLY(BUFFER_FROM, BUFFER, [body, "base64url"]) as Buffer;
  let accepted = false;
  try {
    if (validatedByteView(decoded, 32) === undefined) throw invalid(code, path, "credential has the wrong form");
    const canonical = REFLECT_APPLY(BUFFER_TO_STRING, decoded, ["base64url"]) as string;
    if (canonical !== body) throw invalid(code, path, "credential has the wrong form");
    accepted = true;
    return decoded;
  } finally {
    if (!accepted) clearBytes(decoded);
  }
}

function randomScratch(): Buffer {
  const value = RANDOM_BYTES(32);
  if (validatedByteView(value, 32) === undefined || OBJECT_GET_PROTOTYPE_OF(value) !== BUFFER_PROTOTYPE) {
    clearBytes(value);
    throw new Error("CSPRNG result invariant failed");
  }
  return value;
}

function encodeCredential(prefix: "was2_" | "csrf2_", raw: Buffer): string {
  return `${prefix}${REFLECT_APPLY(BUFFER_TO_STRING, raw, ["base64url"]) as string}`;
}

function deriveKey(root: Uint8Array, info: Uint8Array): Uint8Array {
  const output = HKDF_SYNC("sha256", root, SCHEDULE_SALT, info, 32);
  try {
    if (OBJECT_GET_PROTOTYPE_OF(output) !== ARRAY_BUFFER_PROTOTYPE ||
        (REFLECT_APPLY(ARRAY_BUFFER_RESIZABLE_GETTER, output, []) as boolean) !== false ||
        (REFLECT_APPLY(ARRAY_BUFFER_BYTE_LENGTH_GETTER, output, []) as number) !== 32) {
      throw new Error("HKDF result invariant failed");
    }
    return new UINT8_ARRAY(output);
  } catch (error) {
    try {
      if (OBJECT_GET_PROTOTYPE_OF(output) === ARRAY_BUFFER_PROTOTYPE) {
        const length = REFLECT_APPLY(ARRAY_BUFFER_BYTE_LENGTH_GETTER, output, []) as number;
        clearBytes(new UINT8_ARRAY(output, 0, length));
      }
    } catch {
      // Nothing more can be reached safely from a malformed native result.
    }
    throw error;
  }
}

function consumeRootToken(value: unknown): Uint8Array {
  if (value === null || typeof value !== "object" || IS_PROXY(value)) {
    throw invalid("INVALID_ROOT_KEY_TOKEN", "#", "root-key token is invalid");
  }
  const token = value as object;
  const root = weakMapGet(capturedRoots, token);
  if (root === undefined || weakSetHas(consumedRoots, token)) {
    throw invalid("INVALID_ROOT_KEY_TOKEN", "#", "root-key token is invalid");
  }
  weakSetAdd(consumedRoots, token);
  weakMapDelete(capturedRoots, token);
  return root;
}

function opaqueToken<T>(): T {
  return frozenRecord<T & object>([]) as T;
}

function acceptedTokenRecord<T>(map: WeakMap<object, T>, value: unknown): T {
  if (value === null || typeof value !== "object" || IS_PROXY(value)) {
    throw invalid("INVALID_CRYPTO_TOKEN", "#", "crypto token is invalid");
  }
  const record = weakMapGet(map, value as object);
  if (record === undefined) throw invalid("INVALID_CRYPTO_TOKEN", "#", "crypto token is invalid");
  return record;
}

export function captureIdentityIngressRootKeyV2(rootKeyBytes: unknown): CapturedIdentityIngressRootKeyV2 {
  const root = incomingBytes(rootKeyBytes, "INVALID_ROOT_KEY", "#");
  let retained = false;
  try {
    const token = opaqueToken<CapturedIdentityIngressRootKeyV2>();
    weakMapSet(capturedRoots, token as object, root);
    retained = true;
    return token;
  } finally {
    if (!retained) clearBytes(root);
  }
}

export function createIdentityIngressCryptoV2(
  rootKey: unknown,
): Readonly<{
  readonly installationPublisher: IdentityIngressInstallationPublisherCryptoV2;
  readonly installationVerifier: IdentityIngressInstallationVerifierCryptoV2;
  readonly identityCallback: IdentityIngressCallbackCryptoV2;
  readonly callbackMaterial: IdentityIngressCallbackMaterialV2;
  readonly request: IdentityIngressRequestCryptoV2;
  readonly requestMaterial: IdentityIngressRequestMaterialV2;
}> {
  const root = consumeRootToken(rootKey);
  let verifierKey: Uint8Array | undefined;
  let providerKey: Uint8Array | undefined;
  let tokenKey: Uint8Array | undefined;
  let csrfKey: Uint8Array | undefined;
  try {
    verifierKey = deriveKey(root, VERIFIER_INFO);
    providerKey = deriveKey(root, PROVIDER_INFO);
    tokenKey = deriveKey(root, TOKEN_INFO);
    csrfKey = deriveKey(root, CSRF_INFO);

    const providerRecords = new WEAK_MAP<object, ProviderRecord>();
    const issuedRecords = new WEAK_MAP<object, IssuedRecord>();
    const selectorRecords = new WEAK_MAP<object, SelectorRecord>();
    const retainedVerifierKey = verifierKey;
    const retainedProviderKey = providerKey;
    const retainedTokenKey = tokenKey;
    const retainedCsrfKey = csrfKey;

    const keyVerifier = frozenMethod((input: unknown): Uint8Array => {
      const record = exactRecord(input, ["orgId", "applicationId", "installationId"]);
      const org = boundedText(record.orgId, "#/orgId");
      const application = boundedText(record.applicationId, "#/applicationId");
      const installation = fixedId(record.installationId, "ins_", "#/installationId");
      const digest = hmacFields(retainedVerifierKey, VERIFIER_DOMAIN, [org.bytes, application.bytes, installation.bytes], 2139);
      try {
        return copyBytes(digest);
      } finally {
        clearBytes(digest);
      }
    });

    const assertKeyVerifier = frozenMethod((input: unknown): void => {
      const record = exactRecord(input, ["orgId", "applicationId", "installationId", "storedVerifierBytes"]);
      const org = boundedText(record.orgId, "#/orgId");
      const application = boundedText(record.applicationId, "#/applicationId");
      const installation = fixedId(record.installationId, "ins_", "#/installationId");
      const stored = incomingBytes(record.storedVerifierBytes, "CORRUPT_STORED_CRYPTO", "#/storedVerifierBytes");
      let computed: Uint8Array | undefined;
      try {
        computed = hmacFields(retainedVerifierKey, VERIFIER_DOMAIN, [org.bytes, application.bytes, installation.bytes], 2139);
        if (!TIMING_SAFE_EQUAL(stored, computed)) {
          throw invalid("KEY_VERIFIER_MISMATCH", "#/storedVerifierBytes", "retained verifier does not match");
        }
      } finally {
        clearBytes(stored);
        clearBytes(computed);
      }
    });

    const providerSubjectLookup = frozenMethod((input: unknown): ProviderSubjectLookupV2 => {
      const record = exactRecord(input, ["orgId", "issuer", "providerSubject"]);
      const org = boundedText(record.orgId, "#/orgId");
      const issuer = boundedText(record.issuer, "#/issuer");
      const subject = boundedText(record.providerSubject, "#/providerSubject");
      const digest = hmacFields(retainedProviderKey, PROVIDER_DOMAIN, [org.bytes, issuer.bytes, subject.bytes], 3126);
      let retained = false;
      try {
        const token = opaqueToken<ProviderSubjectLookupV2>();
        weakMapSet(providerRecords, token as object, { orgId: org.value, issuer: issuer.value, lookupBytes: digest });
        retained = true;
        return token;
      } finally {
        if (!retained) clearBytes(digest);
      }
    });

    const issueWebAuthSession = frozenMethod((input: unknown): IssuedWebAuthSessionSecretsV2 => {
      const record = exactRecord(input, ["orgId", "applicationId", "installationId", "authSessionId"]);
      const org = boundedText(record.orgId, "#/orgId");
      const application = boundedText(record.applicationId, "#/applicationId");
      const installation = fixedId(record.installationId, "ins_", "#/installationId");
      const authSession = fixedId(record.authSessionId, "was_", "#/authSessionId");
      let rawToken: Buffer | undefined;
      let rawCsrf: Buffer | undefined;
      let tokenDigest: Uint8Array | undefined;
      let csrfDigest: Uint8Array | undefined;
      let retained = false;
      try {
        rawToken = randomScratch();
        rawCsrf = randomScratch();
        const sessionCredential = encodeCredential("was2_", rawToken);
        const csrfCredential = encodeCredential("csrf2_", rawCsrf);
        tokenDigest = hmacFields(retainedTokenKey, TOKEN_DOMAIN, [org.bytes, application.bytes, installation.bytes, rawToken], 2170);
        csrfDigest = hmacFields(retainedCsrfKey, CSRF_DOMAIN, [org.bytes, application.bytes, installation.bytes, authSession.bytes, rawCsrf], 2199);
        const token = frozenRecord<IssuedWebAuthSessionSecretsV2>([
          ["sessionCredential", sessionCredential],
          ["csrfCredential", csrfCredential],
        ]);
        weakMapSet(issuedRecords, token as object, {
          orgId: org.value,
          applicationId: application.value,
          installationId: installation.value,
          authSessionId: authSession.value,
          tokenDigestBytes: tokenDigest,
          csrfDigestBytes: csrfDigest,
        });
        retained = true;
        return token;
      } finally {
        clearBytes(rawToken);
        clearBytes(rawCsrf);
        if (!retained) {
          clearBytes(tokenDigest);
          clearBytes(csrfDigest);
        }
      }
    });

    const acceptProviderSubjectLookup = frozenMethod((input: unknown): AcceptedProviderSubjectLookupV2 => {
      const record = acceptedTokenRecord(providerRecords, input);
      const copyLookupBytes = frozenMethod((): Uint8Array => copyBytes(record.lookupBytes));
      return frozenRecord<AcceptedProviderSubjectLookupV2>([
        ["orgId", record.orgId],
        ["issuer", record.issuer],
        ["copyLookupBytes", copyLookupBytes],
      ]);
    });

    const acceptIssuedWebAuthSession = frozenMethod((input: unknown): AcceptedWebAuthSessionSecretsV2 => {
      const record = acceptedTokenRecord(issuedRecords, input);
      const copyTokenDigestBytes = frozenMethod((): Uint8Array => copyBytes(record.tokenDigestBytes));
      const copyCsrfDigestBytes = frozenMethod((): Uint8Array => copyBytes(record.csrfDigestBytes));
      return frozenRecord<AcceptedWebAuthSessionSecretsV2>([
        ["orgId", record.orgId],
        ["applicationId", record.applicationId],
        ["installationId", record.installationId],
        ["authSessionId", record.authSessionId],
        ["copyTokenDigestBytes", copyTokenDigestBytes],
        ["copyCsrfDigestBytes", copyCsrfDigestBytes],
      ]);
    });

    const sessionTokenSelector = frozenMethod((input: unknown): WebAuthSessionTokenSelectorV2 => {
      const record = exactRecord(input, ["orgId", "applicationId", "installationId", "sessionCredential"]);
      const org = boundedText(record.orgId, "#/orgId");
      const application = boundedText(record.applicationId, "#/applicationId");
      const installation = fixedId(record.installationId, "ins_", "#/installationId");
      const raw = parseCredential(record.sessionCredential, "was2_", "INVALID_SESSION_CREDENTIAL", "#/sessionCredential");
      let digest: Uint8Array | undefined;
      let retained = false;
      try {
        digest = hmacFields(retainedTokenKey, TOKEN_DOMAIN, [org.bytes, application.bytes, installation.bytes, raw], 2170);
        const token = opaqueToken<WebAuthSessionTokenSelectorV2>();
        weakMapSet(selectorRecords, token as object, {
          orgId: org.value,
          applicationId: application.value,
          installationId: installation.value,
          tokenDigestBytes: digest,
        });
        retained = true;
        return token;
      } finally {
        clearBytes(raw);
        if (!retained) clearBytes(digest);
      }
    });

    const assertCsrf = frozenMethod((input: unknown): void => {
      const record = exactRecord(input, ["orgId", "applicationId", "installationId", "authSessionId", "csrfCredential", "storedCsrfDigestBytes"]);
      const org = boundedText(record.orgId, "#/orgId");
      const application = boundedText(record.applicationId, "#/applicationId");
      const installation = fixedId(record.installationId, "ins_", "#/installationId");
      const authSession = fixedId(record.authSessionId, "was_", "#/authSessionId");
      const stored = incomingBytes(record.storedCsrfDigestBytes, "CORRUPT_STORED_CRYPTO", "#/storedCsrfDigestBytes");
      let raw: Buffer | undefined;
      let computed: Uint8Array | undefined;
      try {
        raw = parseCredential(record.csrfCredential, "csrf2_", "INVALID_CSRF_CREDENTIAL", "#/csrfCredential");
        computed = hmacFields(retainedCsrfKey, CSRF_DOMAIN, [org.bytes, application.bytes, installation.bytes, authSession.bytes, raw], 2199);
        if (!TIMING_SAFE_EQUAL(stored, computed)) {
          throw invalid("CSRF_MISMATCH", "#/csrfCredential", "CSRF credential does not match");
        }
      } finally {
        clearBytes(stored);
        clearBytes(raw);
        clearBytes(computed);
      }
    });

    const acceptSessionTokenSelector = frozenMethod((input: unknown): AcceptedWebAuthSessionTokenSelectorV2 => {
      const record = acceptedTokenRecord(selectorRecords, input);
      const copyTokenDigestBytes = frozenMethod((): Uint8Array => copyBytes(record.tokenDigestBytes));
      return frozenRecord<AcceptedWebAuthSessionTokenSelectorV2>([
        ["orgId", record.orgId],
        ["applicationId", record.applicationId],
        ["installationId", record.installationId],
        ["copyTokenDigestBytes", copyTokenDigestBytes],
      ]);
    });

    const installationPublisher = frozenRecord<IdentityIngressInstallationPublisherCryptoV2>([["keyVerifier", keyVerifier]]);
    const installationVerifier = frozenRecord<IdentityIngressInstallationVerifierCryptoV2>([["assertKeyVerifier", assertKeyVerifier]]);
    const identityCallback = frozenRecord<IdentityIngressCallbackCryptoV2>([
      ["providerSubjectLookup", providerSubjectLookup],
      ["issueWebAuthSession", issueWebAuthSession],
    ]);
    const callbackMaterial = frozenRecord<IdentityIngressCallbackMaterialV2>([
      ["acceptProviderSubjectLookup", acceptProviderSubjectLookup],
      ["acceptIssuedWebAuthSession", acceptIssuedWebAuthSession],
    ]);
    const request = frozenRecord<IdentityIngressRequestCryptoV2>([
      ["sessionTokenSelector", sessionTokenSelector],
      ["assertCsrf", assertCsrf],
    ]);
    const requestMaterial = frozenRecord<IdentityIngressRequestMaterialV2>([["acceptSessionTokenSelector", acceptSessionTokenSelector]]);

    return frozenRecord([
      ["installationPublisher", installationPublisher],
      ["installationVerifier", installationVerifier],
      ["identityCallback", identityCallback],
      ["callbackMaterial", callbackMaterial],
      ["request", request],
      ["requestMaterial", requestMaterial],
    ]);
  } catch (error) {
    clearBytes(verifierKey);
    clearBytes(providerKey);
    clearBytes(tokenKey);
    clearBytes(csrfKey);
    throw error;
  } finally {
    clearBytes(root);
  }
}
