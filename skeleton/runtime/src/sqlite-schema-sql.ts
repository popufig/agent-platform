import type { DatabaseSync } from "node:sqlite";

type QuotedToken = Readonly<{
  nextOffset: number;
  raw: string;
  value: string;
  kind: "literal" | "identifier";
}>;

function readQuotedToken(sql: string, startOffset: number): QuotedToken {
  const opening = sql[startOffset]!;
  const closing = opening === "[" ? "]" : opening;
  let value = "";
  let offset = startOffset + 1;
  while (offset < sql.length) {
    const character = sql[offset]!;
    if (character === closing) {
      if (closing !== "]" && sql[offset + 1] === closing) {
        value += closing;
        offset += 2;
        continue;
      }
      offset += 1;
      return {
        nextOffset: offset,
        raw: sql.slice(startOffset, offset),
        value,
        kind: opening === "'" ? "literal" : "identifier",
      };
    }
    value += character;
    offset += 1;
  }
  throw new Error("unterminated SQLite schema quote");
}

function isSqliteAsciiWhitespace(code: number): boolean {
  return code === 0x20 || code === 0x09 || code === 0x0a ||
    code === 0x0c || code === 0x0d;
}

function isSqliteTokenStartWhitespace(character: string, code: number): boolean {
  // SQLite accepts a UTF-8 BOM as whitespace only when the tokenizer is about
  // to begin a token. Bare/numeric scanners below consume an embedded BOM so
  // that FOREIGN<BOM>KEY and 1<BOM> cannot counterfeit separated tokens.
  return isSqliteAsciiWhitespace(code) || character === "\ufeff";
}

function encodeCodePoints(value: string): string {
  return [...value]
    .map((character) => character.codePointAt(0)!.toString(16).padStart(6, "0"))
    .join("");
}

function lowercaseAscii(value: string): string {
  return [...value].map((character) => {
    const code = character.charCodeAt(0);
    return code >= 0x41 && code <= 0x5a
      ? String.fromCharCode(code + 0x20)
      : character;
  }).join("");
}

function isAsciiDigit(character: string | undefined): boolean {
  return character !== undefined && character >= "0" && character <= "9";
}

function isHexDigit(character: string | undefined): boolean {
  return character !== undefined && (
    isAsciiDigit(character) ||
    (character >= "a" && character <= "f") ||
    (character >= "A" && character <= "F")
  );
}

function isIdentifierStart(character: string): boolean {
  const code = character.charCodeAt(0);
  return character === "_" ||
    (code >= 0x41 && code <= 0x5a) ||
    (code >= 0x61 && code <= 0x7a) ||
    code >= 0x80;
}

function isIdentifierContinue(character: string): boolean {
  return isIdentifierStart(character) || isAsciiDigit(character) || character === "$";
}

function readDigitSequence(
  sql: string,
  startOffset: number,
  isDigit: (character: string | undefined) => boolean,
): number {
  let offset = startOffset;
  while (isDigit(sql[offset])) {
    offset += 1;
    if (sql[offset] === "_" && isDigit(sql[offset + 1])) offset += 1;
  }
  return offset;
}

function readNumericToken(sql: string, startOffset: number): number {
  let offset = startOffset;
  if (
    sql[offset] === "0" &&
    (sql[offset + 1] === "x" || sql[offset + 1] === "X") &&
    isHexDigit(sql[offset + 2])
  ) {
    offset += 2;
    return readDigitSequence(sql, offset, isHexDigit);
  }

  const startedWithDot = sql[offset] === ".";
  if (startedWithDot) {
    offset += 1;
    offset = readDigitSequence(sql, offset, isAsciiDigit);
  } else {
    offset = readDigitSequence(sql, offset, isAsciiDigit);
  }
  if (!startedWithDot && sql[offset] === ".") {
    offset += 1;
    offset = readDigitSequence(sql, offset, isAsciiDigit);
  }
  if (sql[offset] === "e" || sql[offset] === "E") {
    let exponentOffset = offset + 1;
    if (sql[exponentOffset] === "+" || sql[exponentOffset] === "-") exponentOffset += 1;
    if (isAsciiDigit(sql[exponentOffset])) {
      offset = readDigitSequence(sql, exponentOffset, isAsciiDigit);
    }
  }
  return offset;
}

function readInvalidNumericSuffix(sql: string, numericEnd: number): number {
  if (numericEnd >= sql.length || !isIdentifierContinue(sql[numericEnd]!)) {
    return numericEnd;
  }
  let offset = numericEnd + 1;
  while (offset < sql.length && isIdentifierContinue(sql[offset]!)) offset += 1;
  return offset;
}

const SQLITE_MULTI_CHARACTER_OPERATORS = Object.freeze([
  "->>",
  "||",
  "->",
  "<<",
  ">>",
  "<=",
  ">=",
  "==",
  "!=",
  "<>",
]);

function readPunctuationToken(sql: string, offset: number): string {
  return SQLITE_MULTI_CHARACTER_OPERATORS.find((operator) => sql.startsWith(operator, offset)) ??
    sql[offset]!;
}

/**
 * Produces a whitespace/comment-insensitive token stream for SQLite schema
 * SQL. Every bare, numeric, punctuation, literal, blob, and quoted-identifier
 * token has an encoded boundary, so removing formatting cannot fuse several
 * SQL tokens into one decoy identifier. This is a narrow structural lexer,
 * not a substitute for exact sqlite_schema object comparison.
 */
export function compactSqlStructure(sql: string): string {
  let compact = "";
  const appendToken = (kind: "B" | "I" | "L" | "N" | "P" | "U" | "W", value: string): void => {
    compact += `\u0001${kind}${encodeCodePoints(value)}\u0002`;
  };
  for (let offset = 0; offset < sql.length;) {
    const character = sql[offset]!;
    const next = sql[offset + 1];
    const code = character.charCodeAt(0);

    // The loop is at a token boundary. SQLite also accepts a BOM here, but not
    // when it was fused into the preceding bare or numeric token.
    if (isSqliteTokenStartWhitespace(character, code)) {
      offset += 1;
      continue;
    }
    if (character === "-" && next === "-") {
      offset += 2;
      // SQLite's tokenizer ends a line comment only at LF. A bare CR remains
      // part of the comment and must not expose decoy schema text.
      while (offset < sql.length && sql[offset] !== "\n") {
        offset += 1;
      }
      continue;
    }
    if (character === "/" && next === "*") {
      const end = sql.indexOf("*/", offset + 2);
      if (end === -1) throw new Error("unterminated SQLite schema comment");
      offset = end + 2;
      continue;
    }

    const isLiteral = character === "'";
    const isQuotedIdentifier = character === '"' || character === "`" || character === "[";
    if (isLiteral || isQuotedIdentifier) {
      const token = readQuotedToken(sql, offset);
      appendToken(token.kind === "literal" ? "L" : "I", token.value);
      offset = token.nextOffset;
      continue;
    }

    if ((character === "x" || character === "X") && next === "'") {
      const token = readQuotedToken(sql, offset + 1);
      const isBlob = token.value.length % 2 === 0 && [...token.value].every(isHexDigit);
      if (isBlob) {
        appendToken("B", lowercaseAscii(token.value));
      } else {
        appendToken("U", sql.slice(offset, token.nextOffset));
      }
      offset = token.nextOffset;
      continue;
    }

    if (isIdentifierStart(character)) {
      let end = offset + 1;
      while (end < sql.length && isIdentifierContinue(sql[end]!)) end += 1;
      appendToken("W", lowercaseAscii(sql.slice(offset, end)));
      offset = end;
      continue;
    }

    if (isAsciiDigit(character) || (character === "." && isAsciiDigit(next))) {
      const numericEnd = readNumericToken(sql, offset);
      const end = readInvalidNumericSuffix(sql, numericEnd);
      appendToken(
        end === numericEnd ? "N" : "U",
        lowercaseAscii(sql.slice(offset, end)),
      );
      offset = end;
      continue;
    }

    const punctuation = readPunctuationToken(sql, offset);
    appendToken("P", punctuation);
    offset += punctuation.length;
  }
  return compact;
}

/**
 * Normalizes only formatting whitespace outside quoted tokens. Unlike a
 * global whitespace regex, this keeps literal and quoted-identifier content
 * exact. Comments are scanned and retained as exact opaque tokens, so a
 * comment cannot hide a quote or collapse into uncommented SQL.
 */
export function normalizeSqlStructure(sql: string): string {
  let normalized = "";
  let pendingSpace = false;

  const appendPendingSpace = (): void => {
    if (pendingSpace && normalized.length > 0 && !normalized.endsWith(" ")) {
      normalized += " ";
    }
    pendingSpace = false;
  };

  for (let offset = 0; offset < sql.length;) {
    const character = sql[offset]!;
    const next = sql[offset + 1];
    const code = character.charCodeAt(0);

    if (isSqliteTokenStartWhitespace(character, code)) {
      pendingSpace = true;
      offset += 1;
      continue;
    }

    if (character === "-" && next === "-") {
      let end = offset + 2;
      while (end < sql.length && sql[end] !== "\n") end += 1;
      appendPendingSpace();
      normalized += `\u0003L${encodeCodePoints(sql.slice(offset, end))}\u0004`;
      pendingSpace = true;
      offset = end;
      continue;
    }
    if (character === "/" && next === "*") {
      const end = sql.indexOf("*/", offset + 2);
      if (end === -1) throw new Error("unterminated SQLite schema comment");
      appendPendingSpace();
      normalized += `\u0003B${encodeCodePoints(sql.slice(offset, end + 2))}\u0004`;
      pendingSpace = true;
      offset = end + 2;
      continue;
    }

    if (character === "'" || character === '"' || character === "`" || character === "[") {
      const token = readQuotedToken(sql, offset);
      appendPendingSpace();
      normalized += token.raw;
      offset = token.nextOffset;
      continue;
    }

    if (isIdentifierStart(character)) {
      let end = offset + 1;
      while (end < sql.length && isIdentifierContinue(sql[end]!)) end += 1;
      appendPendingSpace();
      normalized += sql.slice(offset, end);
      offset = end;
      continue;
    }

    if (isAsciiDigit(character) || (character === "." && isAsciiDigit(next))) {
      const numericEnd = readNumericToken(sql, offset);
      const end = readInvalidNumericSuffix(sql, numericEnd);
      appendPendingSpace();
      normalized += sql.slice(offset, end);
      offset = end;
      continue;
    }

    appendPendingSpace();
    normalized += character;
    offset += 1;
  }

  if (!normalized.endsWith(";")) return normalized;
  normalized = normalized.slice(0, -1);
  return normalized.endsWith(" ") ? normalized.slice(0, -1) : normalized;
}

/**
 * TEMP tables and views can shadow unqualified main-schema authority names;
 * TEMP triggers can also attach to main tables without appearing in
 * sqlite_schema. A connection must reject either condition before it is used
 * for authority work.
 */
export function assertNoTemporaryAuthorityObjects(
  database: DatabaseSync,
  protectedTableNames: readonly string[],
  authorityName: string,
): void {
  const names = [...new Set(protectedTableNames)];
  if (names.length === 0) {
    throw new Error(`${authorityName} has no protected TEMP-schema names`);
  }
  const placeholders = names.map(() => "?").join(", ");
  const object = database.prepare(
    `SELECT 1
     FROM sqlite_temp_schema
     WHERE name COLLATE NOCASE IN (${placeholders})
        OR tbl_name COLLATE NOCASE IN (${placeholders})
     LIMIT 1`,
  ).get(...names, ...names);
  if (object !== undefined) {
    throw new Error(`${authorityName} rejects TEMP objects for protected authority tables`);
  }
}
