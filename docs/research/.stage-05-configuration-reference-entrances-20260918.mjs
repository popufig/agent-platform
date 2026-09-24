// Frozen physical dependency evidence only; not a semantic selector or gate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
const require = createRequire(import.meta.url);
const ts = require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'skeleton/runtime/src/platform/final-v12-active-position-manifest.ts';
const bytes = readFileSync(path);
const sha256 = createHash('sha256').update(bytes).digest('hex');
assert.equal(sha256, '63b9a99728f3a1b4de3d83a6d6fbaa28192e4a7b88bb1f0da09874c617bf6e20');
const source = ts.createSourceFile(path, bytes.toString('utf8'), ts.ScriptTarget.Latest, true);
const declarations = [];
for (const statement of source.statements) if (ts.isVariableStatement(statement)) {
  for (const declaration of statement.declarationList.declarations) {
    if (declaration.name.getText(source) === 'literalPositions') declarations.push(declaration);
  }
}
assert.equal(declarations.length, 1);
const positions = JSON.parse(declarations[0].initializer.getText(source));
const tables = new Map();
for (const position of positions) for (const sql of position.sql_statements) {
  if (!sql.startsWith('CREATE TABLE ')) continue;
  const name = /^CREATE TABLE ([a-z_][a-z_0-9]*) \(/u.exec(sql)?.[1];
  assert.ok(name, position.slot_id);
  assert.equal((sql.match(/CREATE TABLE /gu) || []).length, 1);
  const existing = tables.get(name);
  if (existing) {
    assert.equal(existing.sql, sql, name);
    if (!existing.ownerGroups.includes(position.owner_group)) existing.ownerGroups.push(position.owner_group);
    if (!existing.sources.includes(position.module_path)) existing.sources.push(position.module_path);
  } else tables.set(name, {sql, ownerGroups: [position.owner_group], sources: [position.module_path]});
}
assert.equal(positions.length, 1823);
assert.equal(tables.size, 86);
const database = new DatabaseSync(':memory:');
let entrances;
let totalFkComponents = 0;
try {
  // Exact retained CREATE TABLE bytes, no dummy parent or inserted fixture rows.
  // Triggers/indexes are intentionally not installed: only FK metadata is read.
  for (const table of tables.values()) database.exec(table.sql);
  entrances = [];
  for (const [table, definition] of tables) {
    const rows = database.prepare(`PRAGMA foreign_key_list("${table}")`).all();
    totalFkComponents += rows.length;
    const groups = new Map();
    for (const row of rows) {
      if (!['platform_agent_config_versions', 'platform_agent_asset_versions'].includes(row.table)) continue;
      if (!groups.has(row.id)) groups.set(row.id, []);
      groups.get(row.id).push(row);
    }
    for (const [id, components] of groups) {
      components.sort((a, b) => a.seq - b.seq);
      entrances.push({table, foreignKeyId: id, ownerGroups: definition.ownerGroups,
        sourcePaths: definition.sources, parent: components[0].table,
        coordinates: components.map(row => ({from: row.from, to: row.to})),
        tableSqlSha256: createHash('sha256').update(definition.sql).digest('hex')});
    }
  }
  assert.equal(totalFkComponents, 2178);
} finally { database.close(); }
entrances.sort((a, b) => a.table < b.table ? -1 : a.table > b.table ? 1 : a.foreignKeyId - b.foreignKeyId);
const cfg = entrances.filter(row => row.parent === 'platform_agent_config_versions');
const assets = entrances.filter(row => row.parent === 'platform_agent_asset_versions');
const cfgShapes = Object.fromEntries([1, 3, 5].map(n => [n, cfg.filter(r => r.coordinates.length === n).length]));
assert.equal(cfg.length, Object.values(cfgShapes).reduce((a, b) => a + b, 0));
console.log(JSON.stringify({
  status: 'PASS frozen direct dependency extraction; not ACTIVE selection closure',
  manifest: {path, sha256, positions: positions.length, tables: tables.size, totalFkComponents},
  node: process.version, typescript: ts.version,
  counts: {configurationEntrances: cfg.length, configurationTables: new Set(cfg.map(r => r.table)).size,
    configurationKeyArities: cfgShapes, assetEntrances: assets.length, tables: new Set(entrances.map(r => r.table)).size},
  entrances,
  limits: ['Only exact CREATE TABLE metadata was exercised; no rows, triggers, indexes, or semantic classifiers.',
    'Physical owner groups are not newly selected Stage5 semantic source owners.',
    'A nullable composite FK may be inactive; presence of a declaration does not select its row.',
    'Direct FK entrances exclude non-FK byte/domain/protocol dependencies and do not prove transitive scope totality.',
    'No new production SQL, cross-owner read, recipient grant, intended RED/GREEN or review credit.'],
}, null, 2));
