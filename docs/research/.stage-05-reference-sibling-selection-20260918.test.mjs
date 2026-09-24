// Abstract relational selection controls, not real owner graphs or formal RED.
// VALUES are not fixture parents: no table, row, trigger, or production DB is created.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
const require = createRequire(new URL('../../skeleton/runtime/package.json', import.meta.url));
const Better = require('better-sqlite3');
const rows = `WITH refs(org_id,agent_id,config_version,asset_kind,asset_ordinal,asset_version_id) AS (VALUES
 ('org-A','agent-A',1,'TOOL_MANIFEST',0,'target'),
 ('org-A','agent-A',1,'SKILL',0,'sibling'),
 ('org-A','agent-A',2,'TOOL_MANIFEST',0,'target'),
 ('org-A','agent-A',2,'TOOL_MANIFEST',1,'other'),
 ('org-B','agent-A',1,'TOOL_MANIFEST',0,'unrelated-org'),
 ('org-A','agent-B',1,'TOOL_MANIFEST',0,'unrelated-agent'),
 ('org-A','agent-A',3,'TOOL_MANIFEST',0,'unrelated-version')
), selected AS (
 SELECT org_id,agent_id,config_version FROM refs
 WHERE CAST(asset_version_id AS BLOB) = ?
) `;
const projection = 'SELECT r.org_id,r.agent_id,r.config_version,r.asset_kind,r.asset_ordinal,r.asset_version_id FROM refs r ';
const predicates = [
  'CAST(s.org_id AS BLOB)=CAST(r.org_id AS BLOB)',
  'CAST(s.agent_id AS BLOB)=CAST(r.agent_id AS BLOB)',
  's.config_version=r.config_version',
];
const query = parts => rows + projection + 'WHERE EXISTS (SELECT 1 FROM selected s WHERE '
  + parts.join(' AND ') + ') ORDER BY r.org_id COLLATE BINARY,r.agent_id COLLATE BINARY,r.config_version,r.asset_kind COLLATE BINARY,r.asset_ordinal';
for (const driver of ['node', 'better']) {
  const run = sql => {
    const db = driver === 'node' ? new DatabaseSync(':memory:') : new Better(':memory:');
    try {
      const statement = db.prepare(sql);
      if (driver === 'node') statement.setReadBigInts(true); else statement.safeIntegers(true);
      return statement.all(new TextEncoder().encode('target')).map(row => row.asset_version_id);
    } finally { db.close(); }
  };
  test(`${driver}: one selected asset requires every sibling reference of both selected C keys`, () => {
    assert.deepEqual(run(query(predicates)), ['sibling', 'target', 'target', 'other']);
    assert.deepEqual(run(rows + projection + 'WHERE CAST(r.asset_version_id AS BLOB)=CAST(\'target\' AS BLOB)'),
      ['target', 'target'], 'direct-asset-only mutant silently omits two required siblings');
  });
  for (const [index, leaked] of [[0, 'unrelated-org'], [1, 'unrelated-agent'], [2, 'unrelated-version']]) {
    test(`${driver}: dropping composite coordinate ${index} selects an unrelated configuration`, () => {
      const baseline = run(query(predicates));
      assert.equal(baseline.includes(leaked), false);
      assert.equal(run(query(predicates.filter((_, i) => i !== index))).includes(leaked), true);
    });
  }
}
