// Source observations only; not a classifier, runtime postimage, or formal gate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const base = 'skeleton/runtime/src/platform/';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const load = name => {
  const path = base + name, source = readFileSync(path, 'utf8');
  return {path, sha256: sha(path), ast: ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true)};
};
const api = load('registry-admin-policy-v12.ts');
const r = load('registry-admin-policy-v12-stored-fact-integrity-sqlite.ts');
const ast = load('registry-agent-assets-v12-operations.ts');
const cfg = load('registry-agent-configuration-v12-operations.ts');
const line = (s, n) => s.ast.getLineAndCharacterOfPosition(n.getStart(s.ast)).line + 1;
function walk(n, visit) { visit(n); ts.forEachChild(n, child => walk(child, visit)); }
function one(s, predicate) {
  const found = []; walk(s.ast, n => { if (predicate(n)) found.push(n); });
  assert.equal(found.length, 1); return found[0];
}
const fn = name => one(r, n => ts.isFunctionDeclaration(n) && n.name?.text === name);
function audit(type, owner, expectedCount, functions) {
  const declaration = one(api, n => ts.isTypeAliasDeclaration(n) && n.name.text === type);
  const members = declaration.type.typeArguments[0].members.map(n => n.name.text);
  assert.equal(members.length, expectedCount);
  const construction = one(owner, n => ts.isCallExpression(n) && n.expression.getText(owner.ast) === 'exactRecord'
    && n.typeArguments?.[0]?.getText(owner.ast) === type);
  const entries = construction.arguments[0].elements.map(n => ({
    field: n.elements[0].text, expression: n.elements[1].getText(owner.ast), line: line(owner, n),
  }));
  assert.deepEqual(entries.map(n => n.field), members);
  const consumers = functions.map(name => {
    const node = fn(name), uses = [];
    walk(node.body, n => {
      if (ts.isPropertyAccessExpression(n) && n.expression.getText(r.ast) === 'fact') {
        assert.ok(members.includes(n.name.text), n.getText(r.ast));
        uses.push({field: n.name.text, line: line(r, n)});
      }
    });
    return {function: name, line: line(r, node), uses};
  });
  for (const field of members) assert.ok(consumers.some(n => n.uses.some(u => u.field === field)), field);
  return {type, declaredAt: line(api, declaration), fields: entries, consumers};
}
const asset = audit('RegistryStoredAssetPublicationFactV12', ast, 11,
  ['assertAssetOperation', 'assertAssetFactRow', 'assertAssetPublication']);
const configuration = audit('RegistryStoredConfigurationPublicationFactV12', cfg, 12,
  ['assertConfigurationOperation', 'assertConfigurationFactRow', 'assertConfigurationPrestate', 'assertConfigurationPublication']);
const factory = fn('createRegistryStoredActorFactIntegritySqliteV12');
const freshCalls = [];
walk(factory, n => {
  if (ts.isCallExpression(n) && n.expression.getText(r.ast) === 'withFreshSnapshot') {
    assert.equal(n.arguments[0].getText(r.ast), 'captured.openFreshExistingOnlyConnection');
    freshCalls.push(line(r, n));
  }
});
assert.equal(freshCalls.length, 2);
const snapshot = fn('withFreshSnapshot');
assert.match(snapshot.getText(r.ast), /adoptFreshConnection\(opener\)/u);
assert.match(snapshot.getText(r.ast), /database\.exec\("BEGIN"\)/u);
assert.match(snapshot.getText(r.ast), /database\.exec\("ROLLBACK"\)/u);
assert.match(snapshot.getText(r.ast), /database\.close\(\)/u);
console.log(JSON.stringify({
  status: 'PASS bounded publication relation source audit', typescript: ts.version,
  generator: {path: 'docs/research/.stage-05-publication-relation-audit-20260917.mjs',
    sha256: sha('docs/research/.stage-05-publication-relation-audit-20260917.mjs')},
  sources: [api, r, ast, cfg].map(({path, sha256}) => ({path, sha256})),
  asset, configuration, freshSnapshot: {functionLine: line(r, snapshot), callLines: freshCalls},
  limits: ['Syntactic field-use audit, not dataflow or semantic sufficiency proof.',
    'No database, production classifier, recipient authorization or native driver test executed.',
    'Existing interfaces are preimages, not selected Stage5 minimum projection signatures.',
    'No intended RED/GREEN or independent review credit.'],
}, null, 2));
