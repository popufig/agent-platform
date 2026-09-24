// Native query/decoder fragment controls, not real graphs or Stage5 RED/GREEN.
// The in-memory VIEW is an explicit child-row projection fixture, not parent DDL.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {byConfiguration, byAssetReverse, byAgentReverse, decodeReference} from './.stage-05-reference-queries-20260918.mjs';
const require = createRequire(new URL('../../skeleton/runtime/package.json', import.meta.url));
const Better = require('better-sqlite3');
const bytes = value => new TextEncoder().encode(value);
const agent = 'agt_' + 'A'.repeat(22), tool = 'tmv_' + 'T'.repeat(22);
const other = 'tmv_' + 'U'.repeat(22), skill = 'skv_' + 'S'.repeat(22), digest = 'a'.repeat(64);
const columns = ['org_id','agent_id','config_version','asset_kind','asset_ordinal','asset_version_id','asset_digest'];
const base = ['org-A', agent, 1n, 'TOOL_MANIFEST', 0n, tool, digest];
const rows = [base, ['org-A', agent, 1n, 'SKILL', 0n, skill, digest],
  ['org-A', agent, 2n, 'TOOL_MANIFEST', 0n, tool, digest],
  ['org-A', agent, 2n, 'TOOL_MANIFEST', 1n, other, digest],
  ['org-B', agent, 1n, 'TOOL_MANIFEST', 0n, other, digest]];
const literal = value => value === null ? 'NULL' : typeof value === 'bigint' || typeof value === 'number'
  ? String(value) : typeof value === 'string' ? "'" + value.replaceAll("'", "''") + "'" : value.sql;

for (const driver of ['node', 'better']) {
  function fixture(values = rows) {
    const db = driver === 'node' ? new DatabaseSync(':memory:') : new Better(':memory:');
    db.exec('CREATE VIEW main.platform_agent_config_asset_refs(' + columns.join(',') + ') AS '
      + values.map(row => 'SELECT ' + row.map(literal).join(',')).join(' UNION ALL '));
    return {db, all(sql, bindings) {
      const statement = db.prepare(sql);
      if (driver === 'node') statement.setReadBigInts(true); else statement.safeIntegers(true);
      return statement.all(...bindings);
    }};
  }
  test(`${driver}: unchanged fixed statements preserve complete siblings and global reverse scope`, () => {
    const h = fixture();
    try {
      const exact = h.all(byConfiguration, [bytes('org-A'), bytes(agent), 1n]);
      assert.equal(exact.length, 2);
      for (const row of exact) assert.equal(Reflect.ownKeys(row).length, 14);
      assert.deepEqual(exact.map(decodeReference).map(r => r.asset_version_id), [skill, tool]);
      const reverse = h.all(byAssetReverse, [bytes(tool)]).map(decodeReference);
      assert.equal(reverse.length, 4);
      assert.deepEqual(reverse.map(r => r.asset_version_id), [skill, tool, tool, other]);
      assert.equal(h.all(byAgentReverse, [bytes(agent)]).map(decodeReference).length, 5);
      assert.equal(h.all(byConfiguration, [bytes('org-B'), bytes(agent), 1n]).length, 1);
      assert.equal(h.all(byConfiguration, [bytes('org-A'), bytes(agent), 99n]).length, 0);
      assert.equal(h.all(byConfiguration, [bytes('org-A'), bytes('agt_' + 'B'.repeat(22)), 1n]).length, 0);
      assert.equal(h.all(byConfiguration, [bytes('org-a'), bytes(agent), 1n]).length, 0);
    } finally { h.db.close(); }
  });

  const malformed = [
    ['null org remains observable', 0, null, /text storage/],
    ['null Agent remains observable', 1, null, /text storage/],
    ['null version remains observable', 2, null, /integer storage/],
    ['text version is not coerced', 2, '1', /integer storage/],
    ['zero version', 2, 0n, /configuration version/],
    ['unknown kind is not prefiltered', 3, 'UNKNOWN', /asset kind/],
    ['kind prefix mismatch', 3, 'SKILL', /asset identity/],
    ['negative ordinal', 4, -1n, /ordinal/],
    ['overflow ordinal', 4, 128n, /ordinal/],
    ['uppercase digest', 6, 'A'.repeat(64), /digest/],
    ['trailing newline in Agent', 1, agent + '\n', /Agent domain/],
    ['trailing newline in asset identity', 5, tool + '\n', /asset identity/],
    ['trailing newline in digest', 6, digest + '\n', /digest/],
    ['malformed UTF-8', 0, {sql: "CAST(X'80' AS TEXT)"}, /encoded data|encoding|UTF-8/],
    ['embedded NUL', 0, {sql: "'org' || char(0) || '-A'"}, /org domain/],
  ];
  for (const [name, index, value, error] of malformed) {
    test(`${driver}: ${name}`, () => {
      const row = [...base]; row[index] = value;
      const h = fixture([row]);
      try {
        const result = h.all(byAssetReverse, [bytes(index === 5 ? value : tool)]);
        assert.equal(result.length, 1, 'malformed selected reference must not disappear in the selector');
        assert.throws(() => decodeReference(result[0]), error);
      } finally { h.db.close(); }
    });
  }

  test(`${driver}: NULL-equality selector mutant loses the malformed direct occupant`, () => {
    const row = [...base]; row[0] = null;
    const h = fixture([row]);
    try {
      assert.equal(h.all(byAssetReverse, [bytes(tool)]).length, 1);
      const mutant = byAssetReverse.replace('CAST(selected.org_id AS BLOB) IS CAST(r.org_id AS BLOB)',
        'CAST(selected.org_id AS BLOB) = CAST(r.org_id AS BLOB)');
      assert.notEqual(mutant, byAssetReverse);
      assert.equal(h.all(mutant, [bytes(tool)]).length, 0);
    } finally { h.db.close(); }
  });

  test(`${driver}: raw precision, BOM, shape and class/value evidence remain exact`, () => {
    const row = [...base]; row[0] = '\uFEFForg'; row[2] = 9223372036854775807n;
    const h = fixture([row]);
    try {
      const native = h.all(byAssetReverse, [bytes(tool)])[0];
      const decoded = decodeReference(native);
      assert.equal(decoded.org_id, '\uFEFForg');
      assert.equal(decoded.config_version, 9223372036854775807n);
      assert.ok(Object.isFrozen(decoded));
      assert.throws(() => decodeReference({...native, config_version_value: 1}), /lossless bigint/);
      assert.throws(() => decodeReference({...native, extra: 0}), /exact 14/);
      const missing = {...native}; delete missing.asset_digest_value;
      assert.throws(() => decodeReference(missing), /exact 14/);
      let reads = 0;
      const getter = {...native};
      Object.defineProperty(getter, 'asset_digest_value', {get() { reads++; throw new Error('getter'); }, enumerable: true});
      assert.throws(() => decodeReference(getter), /native data descriptor/);
      assert.equal(reads, 0);
    } finally { h.db.close(); }
  });
}
