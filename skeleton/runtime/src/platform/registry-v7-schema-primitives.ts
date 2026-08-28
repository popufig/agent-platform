/**
 * Compile-time SQL fragments shared by the fresh Registry-v7 schema.
 *
 * These helpers define representation checks only. They create no table,
 * publish no marker, and are not production-initializer evidence by themselves.
 */

export const REGISTRY_V7_COMPONENT_VERSION = 7;
export const ROUTE_TURN_AUTHORITY_V12_COMPONENT_VERSION = 12;

export const REGISTRY_V7_PLATFORM_ID_DOMAINS = Object.freeze({
  agent: Object.freeze({ prefix: "agt_", bodyBytes: 22 }),
  session: Object.freeze({ prefix: "ses_", bodyBytes: 22 }),
  audit: Object.freeze({ prefix: "aud_", bodyBytes: 22 }),
  actor: Object.freeze({ prefix: "act_", bodyBytes: 22 }),
  authSession: Object.freeze({ prefix: "was_", bodyBytes: 22 }),
  assertion: Object.freeze({ prefix: "asn_", bodyBytes: 22 }),
  administrationAudit: Object.freeze({ prefix: "paa_", bodyBytes: 22 }),
  trace: Object.freeze({ prefix: "trc_", bodyBytes: 22 }),
  toolManifestVersion: Object.freeze({ prefix: "tmv_", bodyBytes: 22 }),
  skillVersion: Object.freeze({ prefix: "skv_", bodyBytes: 22 }),
});

export type RegistryV7PlatformIdDomain = keyof typeof REGISTRY_V7_PLATFORM_ID_DOMAINS;

function quotedColumn(column: string): string {
  if (!/^[a-z][a-z0-9_]{0,63}$/u.test(column)) {
    throw new Error(`invalid Registry-v7 SQL column ${JSON.stringify(column)}`);
  }
  return `"${column}"`;
}

function checkedByteBounds(minBytes: number, maxBytes: number): void {
  if (
    !Number.isSafeInteger(minBytes) ||
    !Number.isSafeInteger(maxBytes) ||
    minBytes < 0 ||
    maxBytes < minBytes
  ) {
    throw new Error(
      `invalid Registry-v7 SQL byte bounds ${JSON.stringify({ minBytes, maxBytes })}`,
    );
  }
}

/**
 * Bounded SQLite TEXT measured as stored bytes, with NUL forbidden.
 *
 * SQLite permits malformed UTF-8 byte sequences in TEXT. This check therefore
 * makes no UTF-8-validity claim; trusted writers and readers must validate the
 * original bytes before using opaque text as identity or policy input.
 */
export function boundedSqliteTextBytesCheckSql(
  column: string,
  minBytes: number,
  maxBytes: number,
): string {
  const identifier = quotedColumn(column);
  checkedByteBounds(minBytes, maxBytes);
  return `(
    typeof(${identifier}) = 'text'
    AND length(CAST(${identifier} AS BLOB)) BETWEEN ${minBytes} AND ${maxBytes}
    AND instr(${identifier}, char(0)) = 0
  )`;
}

/** A NULL value or the bounded SQLite TEXT-byte representation above. */
export function nullableBoundedSqliteTextBytesCheckSql(
  column: string,
  minBytes: number,
  maxBytes: number,
): string {
  const identifier = quotedColumn(column);
  checkedByteBounds(minBytes, maxBytes);
  return `(${identifier} IS NULL OR ${boundedSqliteTextBytesCheckSql(column, minBytes, maxBytes)})`;
}

/**
 * Bounded, NUL-free SQLite TEXT that SQLite's JSON parser accepts.
 * This is a syntax/size backstop, not canonical-JSON or UTF-8 evidence.
 */
export function boundedJsonSqliteTextBytesCheckSql(
  column: string,
  minBytes: number,
  maxBytes: number,
): string {
  const identifier = quotedColumn(column);
  checkedByteBounds(minBytes, maxBytes);
  return `(
    ${boundedSqliteTextBytesCheckSql(column, minBytes, maxBytes)}
    AND json_valid(${identifier})
  )`;
}

/** Exact existing Registry platform-id bytes; case is preserved, never normalized. */
export function registryV7PlatformIdCheckSql(
  column: string,
  domain: RegistryV7PlatformIdDomain,
): string {
  const identifier = quotedColumn(column);
  const descriptor = REGISTRY_V7_PLATFORM_ID_DOMAINS[domain];
  if (descriptor === undefined) {
    throw new Error(`unknown Registry-v7 platform-id domain ${JSON.stringify(domain)}`);
  }
  const byteLength = descriptor.prefix.length + descriptor.bodyBytes;
  const bodyOffset = descriptor.prefix.length + 1;
  return `(
    typeof(${identifier}) = 'text'
    AND length(CAST(${identifier} AS BLOB)) = ${byteLength}
    AND instr(${identifier}, char(0)) = 0
    AND substr(${identifier}, 1, ${descriptor.prefix.length}) = '${descriptor.prefix}'
    AND substr(${identifier}, ${bodyOffset}) NOT GLOB '*[^A-Za-z0-9_-]*'
  )`;
}

/** Exact bare lowercase SHA-256 hex representation. */
export function bareSha256CheckSql(column: string): string {
  const identifier = quotedColumn(column);
  return `(
    typeof(${identifier}) = 'text'
    AND length(CAST(${identifier} AS BLOB)) = 64
    AND instr(${identifier}, char(0)) = 0
    AND ${identifier} NOT GLOB '*[^0-9a-f]*'
  )`;
}

/** Exact `sha256:<64 lowercase hex>` representation used by selected v12 fields. */
export function fullSha256CheckSql(column: string): string {
  const identifier = quotedColumn(column);
  return `(
    typeof(${identifier}) = 'text'
    AND length(CAST(${identifier} AS BLOB)) = 71
    AND instr(${identifier}, char(0)) = 0
    AND substr(${identifier}, 1, 7) = 'sha256:'
    AND substr(${identifier}, 8) NOT GLOB '*[^0-9a-f]*'
  )`;
}

/** Exact profile id plus its equality to the checked bare profile digest. */
export function sandboxProfileIdentityCheckSql(
  idColumn: string,
  digestColumn: string,
): string {
  const id = quotedColumn(idColumn);
  const digest = quotedColumn(digestColumn);
  return `(
    ${bareSha256CheckSql(digestColumn)}
    AND typeof(${id}) = 'text'
    AND length(CAST(${id} AS BLOB)) = 68
    AND instr(${id}, char(0)) = 0
    AND substr(${id}, 1, 4) = 'sbp_'
    AND substr(${id}, 5) NOT GLOB '*[^0-9a-f]*'
    AND ${id} = 'sbp_' || ${digest}
  )`;
}
