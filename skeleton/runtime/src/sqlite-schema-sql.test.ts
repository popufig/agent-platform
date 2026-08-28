import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  compactSqlStructure,
  normalizeSqlStructure,
} from "./sqlite-schema-sql.ts";

const FOREIGN_KEY_FRAGMENT =
  "FOREIGN KEY (parent_id) REFERENCES authority_parent (parent_id)";

test("the compact lexer accepts only SQLite formatting whitespace at token boundaries", () => {
  const expected = compactSqlStructure(FOREIGN_KEY_FRAGMENT);
  for (const whitespace of [" ", "\t", "\n", "\f", "\r"]) {
    assert.equal(
      compactSqlStructure(`FOREIGN${whitespace}KEY (parent_id) ` +
        "REFERENCES authority_parent (parent_id)"),
      expected,
    );
  }

  assert.equal(
    compactSqlStructure("FOREIGN \ufeffKEY (parent_id) REFERENCES authority_parent (parent_id)"),
    expected,
  );
  assert.notEqual(
    compactSqlStructure("FOREIGN\u000bKEY (parent_id) REFERENCES authority_parent (parent_id)"),
    expected,
  );
});

test("a token-start BOM is formatting but an embedded BOM cannot split a token", () => {
  assert.notEqual(
    compactSqlStructure("FOREIGN\ufeffKEY(parent_id)"),
    compactSqlStructure("FOREIGN KEY(parent_id)"),
  );
  assert.notEqual(
    compactSqlStructure("CHECK(value > 0\ufeff)"),
    compactSqlStructure("CHECK(value > 0)"),
  );
  assert.notEqual(
    normalizeSqlStructure("CHECK(value > 0\ufeff)"),
    normalizeSqlStructure("CHECK(value > 0)"),
  );
});

test("SQLite stores a token-start BOM foreign key and the compact lexer recognizes it", () => {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE authority_parent (parent_id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE authority_child (
        parent_id TEXT NOT NULL,
        FOREIGN \ufeffKEY (parent_id) REFERENCES authority_parent (parent_id)
      ) STRICT;
    `);
    const row = database.prepare(
      "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = 'authority_child'",
    ).get() as { readonly sql: string };
    assert.ok(row.sql.includes("FOREIGN \ufeffKEY"));
    assert.equal(
      database.prepare("PRAGMA foreign_key_list(authority_child)").all().length,
      1,
    );
    assert.ok(
      compactSqlStructure(row.sql).includes(compactSqlStructure(FOREIGN_KEY_FRAGMENT)),
    );
  } finally {
    database.close();
  }
});

test("line comments end only at LF and cannot expose a bare-CR decoy", () => {
  const expected = compactSqlStructure(FOREIGN_KEY_FRAGMENT);
  assert.equal(
    compactSqlStructure(`-- hidden\r${FOREIGN_KEY_FRAGMENT}\nCHECK (1)`).includes(expected),
    false,
  );
  assert.equal(
    compactSqlStructure(`-- hidden\r\n${FOREIGN_KEY_FRAGMENT}`).includes(expected),
    true,
  );
});

test("fused bare and numeric tokens cannot counterfeit separated SQL tokens", () => {
  assert.notEqual(
    compactSqlStructure("CHECK(current_generationisnull)"),
    compactSqlStructure("CHECK(current_generation IS NULL)"),
  );
  assert.notEqual(
    compactSqlStructure("CHECK(value > 0AND enabled)"),
    compactSqlStructure("CHECK(value > 0 AND enabled)"),
  );
  assert.notEqual(
    compactSqlStructure("CHECK(value > 1__2)"),
    compactSqlStructure("CHECK(value > 1_2)"),
  );
});

test("multi-character operators and valid blob tokens retain their boundaries", () => {
  const operators: ReadonlyArray<readonly [string, string]> = [
    ["->>", "-> >"],
    ["||", "| |"],
    ["->", "- >"],
    ["<<", "< <"],
    [">>", "> >"],
    ["<=", "< ="],
    [">=", "> ="],
    ["==", "= ="],
    ["!=", "! ="],
    ["<>", "< >"],
  ];
  for (const [operator, separated] of operators) {
    const joined = compactSqlStructure(`left_value${operator}right_value`);
    assert.equal(joined, compactSqlStructure(`left_value ${operator} right_value`));
    assert.notEqual(joined, compactSqlStructure(`left_value ${separated} right_value`));
  }
  assert.equal(compactSqlStructure("X'0A'"), compactSqlStructure("x'0a'"));
  assert.notEqual(compactSqlStructure("X'0'"), compactSqlStructure("X'00'"));
  assert.equal(compactSqlStructure(".1.2"), compactSqlStructure(".1 .2"));
  assert.notEqual(compactSqlStructure(".1.2"), compactSqlStructure(".12"));
});

test("quoted and commented decoys cannot become executable fragments", () => {
  const expected = compactSqlStructure(FOREIGN_KEY_FRAGMENT);
  assert.equal(compactSqlStructure(`'${FOREIGN_KEY_FRAGMENT}'`).includes(expected), false);
  assert.equal(compactSqlStructure(`"${FOREIGN_KEY_FRAGMENT}"`).includes(expected), false);
  assert.equal(compactSqlStructure(`/* ${FOREIGN_KEY_FRAGMENT} */`).includes(expected), false);
});

test("exact normalization changes only formatting outside opaque tokens", () => {
  assert.equal(
    normalizeSqlStructure("CREATE  TABLE t (value TEXT);"),
    normalizeSqlStructure("CREATE TABLE t (value TEXT)"),
  );
  assert.notEqual(
    normalizeSqlStructure("CREATE TABLE t (value TEXT DEFAULT 'a  b')"),
    normalizeSqlStructure("CREATE TABLE t (value TEXT DEFAULT 'a b')"),
  );
  assert.notEqual(
    normalizeSqlStructure("CREATE TABLE t (value TEXT) /* first */"),
    normalizeSqlStructure("CREATE TABLE t (value TEXT) /* second */"),
  );
  for (const nonSqliteWhitespace of ["\u000b", "\u00a0", "\u2028"]) {
    assert.notEqual(
      normalizeSqlStructure(`CREATE TABLE t (value TEXT)${nonSqliteWhitespace}`),
      normalizeSqlStructure("CREATE TABLE t (value TEXT)"),
    );
  }
  assert.throws(
    () => normalizeSqlStructure("CREATE TABLE t (value TEXT) /* unclosed"),
    /unterminated SQLite schema comment/,
  );
});
