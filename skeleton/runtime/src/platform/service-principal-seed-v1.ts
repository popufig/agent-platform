/**
 * Trusted initializer-only service-principal-seed-v1 seam.
 *
 * This module creates no schema object and owns no transaction, marker,
 * completion classifier, or initializer plan. It captures one exact primitive
 * string before publication begins, keeps its canonical UTF-8 bytes private,
 * performs the one fixed fresh INSERT, and immediately verifies the retained
 * raw bytes. Future initializer assertions and completed reopen may reuse the
 * same immutable token and exact assertion.
 */
import { TextDecoder, TextEncoder, types as utilTypes } from "node:util";

import type {
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

const MAX_SERVICE_PRINCIPAL_ID_BYTES = 1_024;
const STORED_BYTES_FIELD = "service_principal_id_bytes";
const INSERT_SQL =
  "INSERT INTO main.platform_service_principals(service_principal_id) VALUES (?)";
const ASSERT_SQL = `SELECT CAST(service_principal_id AS BLOB) AS service_principal_id_bytes
FROM main.platform_service_principals`;

const TYPED_ARRAY_PROTOTYPE = Object.getPrototypeOf(Uint8Array.prototype) as object;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(
    TYPED_ARRAY_PROTOTYPE,
    "byteLength",
  )?.get;
  if (getter === undefined) {
    throw new Error("Uint8Array intrinsic byteLength getter is unavailable");
  }
  return getter;
})();
const TYPED_ARRAY_BUFFER_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(
    TYPED_ARRAY_PROTOTYPE,
    "buffer",
  )?.get;
  if (getter === undefined) {
    throw new Error("Uint8Array intrinsic buffer getter is unavailable");
  }
  return getter;
})();
const ARRAY_BUFFER_RESIZABLE_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(
    ArrayBuffer.prototype,
    "resizable",
  )?.get;
  if (getter === undefined) {
    throw new Error("ArrayBuffer intrinsic resizable getter is unavailable");
  }
  return getter;
})();
const TYPED_ARRAY_SET = Uint8Array.prototype.set;
const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder("utf-8", {
  fatal: true,
  ignoreBOM: true,
});

declare const platformServicePrincipalSeedBrand: unique symbol;

/**
 * Runtime-opaque, immutable, and reusable seed value. Only the primitive id is
 * public; module-private WeakMap membership and bytes establish provenance.
 */
export interface PlatformServicePrincipalSeed {
  readonly servicePrincipalId: string;
  readonly [platformServicePrincipalSeedBrand]: true;
}

export type PlatformServicePrincipalSeedErrorCode =
  | "INVALID_INPUT"
  | "CORRUPT_STORED_SEED"
  | "SEED_MISMATCH";

export class PlatformServicePrincipalSeedError extends Error {
  constructor(
    readonly code: PlatformServicePrincipalSeedErrorCode,
    message: string,
    options: ErrorOptions = {},
  ) {
    super(`${code}: ${message}`, options);
    this.name = "PlatformServicePrincipalSeedError";
  }
}

interface CapturedSeedRecord {
  readonly servicePrincipalId: string;
  readonly bytes: Uint8Array;
}

const capturedSeedRecords = new WeakMap<object, CapturedSeedRecord>();

function invalidInput(message: string): PlatformServicePrincipalSeedError {
  return new PlatformServicePrincipalSeedError("INVALID_INPUT", message);
}

function corruptStoredSeed(
  message: string,
  cause?: unknown,
): PlatformServicePrincipalSeedError {
  return new PlatformServicePrincipalSeedError(
    "CORRUPT_STORED_SEED",
    message,
    cause === undefined ? {} : { cause },
  );
}

function seedMismatch(): PlatformServicePrincipalSeedError {
  return new PlatformServicePrincipalSeedError(
    "SEED_MISMATCH",
    "stored service-principal seed does not match the captured seed",
  );
}

function hasOnlyUnicodeScalars(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index);
    if (codeUnit >= 0xd800 && codeUnit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (codeUnit >= 0xdc00 && codeUnit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.byteLength !== right.byteLength) return false;
  for (let index = 0; index < left.byteLength; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function capturedSeedRecord(seed: unknown): CapturedSeedRecord {
  if (
    seed === null ||
    typeof seed !== "object" ||
    utilTypes.isProxy(seed)
  ) {
    throw invalidInput("seed must be an opaque token captured by this module");
  }
  const record = capturedSeedRecords.get(seed);
  if (record === undefined) {
    throw invalidInput("seed must be an opaque token captured by this module");
  }
  return record;
}

function copyGenuineStoredBytes(value: unknown): Uint8Array {
  if (
    value === null ||
    typeof value !== "object" ||
    utilTypes.isProxy(value) ||
    !utilTypes.isUint8Array(value)
  ) {
    throw corruptStoredSeed(
      "stored seed must be a genuine Buffer or plain Uint8Array view",
    );
  }

  let prototype: object | null;
  try {
    prototype = Object.getPrototypeOf(value);
  } catch (cause) {
    throw corruptStoredSeed("stored seed byte-view prototype is unreadable", cause);
  }
  if (prototype !== Uint8Array.prototype && prototype !== Buffer.prototype) {
    throw corruptStoredSeed(
      "stored seed must be a genuine Buffer or plain Uint8Array view",
    );
  }

  let backing: unknown;
  let resizable: boolean;
  let byteLength: number;
  try {
    backing = Reflect.apply(TYPED_ARRAY_BUFFER_GETTER, value, []);
    resizable = utilTypes.isArrayBuffer(backing) &&
      Reflect.apply(ARRAY_BUFFER_RESIZABLE_GETTER, backing, []) === true;
    byteLength = Reflect.apply(
      TYPED_ARRAY_BYTE_LENGTH_GETTER,
      value,
      [],
    ) as number;
  } catch (cause) {
    throw corruptStoredSeed(
      "stored seed must have an intact fixed-length byte view",
      cause,
    );
  }
  if (!utilTypes.isArrayBuffer(backing) || resizable) {
    throw corruptStoredSeed(
      "stored seed must have fixed-length, non-shared ArrayBuffer backing",
    );
  }
  if (byteLength < 1 || byteLength > MAX_SERVICE_PRINCIPAL_ID_BYTES) {
    throw corruptStoredSeed("stored seed must contain 1..1024 UTF-8 bytes");
  }

  const copy = new Uint8Array(byteLength);
  try {
    Reflect.apply(TYPED_ARRAY_SET, copy, [value]);
  } catch (cause) {
    throw corruptStoredSeed("stored seed bytes could not be copied", cause);
  }
  return copy;
}

function exactStoredByteValue(row: unknown): unknown {
  if (
    row === null ||
    typeof row !== "object" ||
    utilTypes.isProxy(row)
  ) {
    throw corruptStoredSeed("stored seed query row must be one exact plain row");
  }

  let prototype: object | null;
  let keys: readonly PropertyKey[];
  let descriptor: PropertyDescriptor | undefined;
  try {
    prototype = Object.getPrototypeOf(row);
    keys = Reflect.ownKeys(row);
    descriptor = Object.getOwnPropertyDescriptor(row, STORED_BYTES_FIELD);
  } catch (cause) {
    throw corruptStoredSeed("stored seed query row is unreadable", cause);
  }
  if (prototype !== null && prototype !== Object.prototype) {
    throw corruptStoredSeed("stored seed query row must be one exact plain row");
  }
  if (
    keys.length !== 1 ||
    keys[0] !== STORED_BYTES_FIELD ||
    descriptor === undefined ||
    !("value" in descriptor)
  ) {
    throw corruptStoredSeed(
      "stored seed query row must contain one exact own byte value",
    );
  }
  return descriptor.value;
}

function decodedCanonicalStoredSeed(bytes: Uint8Array): string {
  let decoded: string;
  try {
    decoded = UTF8_DECODER.decode(bytes);
  } catch (cause) {
    throw corruptStoredSeed("stored seed is not well-formed UTF-8", cause);
  }
  if (!hasOnlyUnicodeScalars(decoded)) {
    throw corruptStoredSeed("stored seed does not contain only Unicode scalars");
  }
  if (decoded.includes("\0")) {
    throw corruptStoredSeed("stored seed contains NUL");
  }

  const reencoded = UTF8_ENCODER.encode(decoded);
  if (!equalBytes(reencoded, bytes)) {
    throw corruptStoredSeed("stored seed is not exact canonical UTF-8 bytes");
  }
  return decoded;
}

/**
 * Capture and validate the initializer's primitive string exactly once before
 * BEGIN. No coercion, trimming, case folding, normalization, or BOM removal is
 * performed.
 */
export function capturePlatformServicePrincipalSeed(
  input: unknown,
): PlatformServicePrincipalSeed {
  if (typeof input !== "string") {
    throw invalidInput("service-principal id must be a primitive string");
  }
  if (!hasOnlyUnicodeScalars(input)) {
    throw invalidInput("service-principal id must contain only Unicode scalars");
  }
  if (input.includes("\0")) {
    throw invalidInput("service-principal id must not contain NUL");
  }

  const encoded = UTF8_ENCODER.encode(input);
  if (
    encoded.byteLength < 1 ||
    encoded.byteLength > MAX_SERVICE_PRINCIPAL_ID_BYTES
  ) {
    throw invalidInput("service-principal id must contain 1..1024 UTF-8 bytes");
  }

  const token = Object.freeze({
    servicePrincipalId: input,
  }) as PlatformServicePrincipalSeed;
  capturedSeedRecords.set(token, Object.freeze({
    servicePrincipalId: input,
    bytes: new Uint8Array(encoded),
  }));
  return token;
}

/**
 * Read exactly one retained raw-BLOB row, reject corruption, and compare its
 * canonical bytes with the captured seed. The query is deliberately
 * unconditional so a different valid seed is classified as SEED_MISMATCH
 * rather than as a missing row.
 */
export function assertExactPlatformServicePrincipalSeed(
  read: PublicationReadSql,
  seed: PlatformServicePrincipalSeed,
): void {
  const expected = capturedSeedRecord(seed);
  // SQL/facade failures intentionally remain raw for the publication owner.
  const rows = read.queryAll<{ readonly service_principal_id_bytes: unknown }>(
    ASSERT_SQL,
  );
  if (rows.length !== 1) {
    throw corruptStoredSeed("stored seed must contain exactly one row");
  }

  const value = exactStoredByteValue(rows[0]);
  const storedBytes = copyGenuineStoredBytes(value);
  decodedCanonicalStoredSeed(storedBytes);
  if (!equalBytes(storedBytes, expected.bytes)) throw seedMismatch();
}

/**
 * Insert the fresh captured seed with the sole accepted statement and verify
 * it immediately in the same caller-owned transaction.
 */
export function writeFreshPlatformServicePrincipalSeed(
  sql: PublicationMutationSql,
  seed: PlatformServicePrincipalSeed,
): void {
  const captured = capturedSeedRecord(seed);
  // SQL/facade failures intentionally remain raw for the publication owner.
  sql.execute(INSERT_SQL, [captured.servicePrincipalId]);
  assertExactPlatformServicePrincipalSeed(sql, seed);
}
