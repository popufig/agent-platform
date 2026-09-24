// Pure relation tests over decoded fixtures. No owner authentication/native claim.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-fleet-relations-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const emit = text => ts.transpileModule(text, { compilerOptions: {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
} }).outputText;
async function evaluate(text) {
  const module = await import('data:text/javascript;base64,' + Buffer.from(emit(text) +
    '\nexport const relationFixture = fleetBindingRelationsMatchV12;').toString('base64'));
  return module.relationFixture;
}
const match = await evaluate(source);
const binding = Object.freeze({ bindingId: 'binding-one', bindingDigest: 'digest-one',
  bindingPublicationEpoch: 1n, scopeId: 'scope-one', declaredMemberCount: 1n });
const member = Object.freeze({ bindingId: binding.bindingId, bindingDigest: binding.bindingDigest,
  bindingPublicationEpoch: 1n, memberOrdinal: 0n, orgId: 'org-one', agentId: 'agent-one',
  sessionId: 'session-one', configVersion: 1n, configurationDigest: 'configuration-one', resolvedBundleDigest: 'bundle-one' });
const batch = Object.freeze({ ...binding });
const route = Object.freeze({ ...member });
// Spelling fixtures are intentionally not canonical database IDs: this unit
// consumes previously decoded owner evidence, and validates no ID grammar.
const changed = value => typeof value === 'bigint' ? value + 1n : value + '-changed';

test('private isolated body typechecks and has no exported API or cross-owner imports', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  const exports = ast.statements.filter(ts.isExportDeclaration);
  assert.equal(exports.length, 1); assert.equal(exports[0].exportClause.elements.length, 0);
});

test('all four projection field sets map exactly to actual retained table columns', () => {
  const a = 'skeleton/runtime/src/deployment-binding-authority-v4-schema.ts';
  const b = 'skeleton/runtime/src/platform/session-route-v12-schema.ts';
  const common = { bindingId: 'binding_id', bindingDigest: 'binding_digest',
    bindingPublicationEpoch: 'publication_epoch', scopeId: 'scope_id', declaredMemberCount: 'declared_member_count' };
  const memberFields = { bindingId: 'binding_id', bindingDigest: 'binding_digest',
    bindingPublicationEpoch: 'publication_epoch', memberOrdinal: 'member_ordinal', orgId: 'org_id', agentId: 'agent_id',
    sessionId: 'session_id', configVersion: 'config_version', configurationDigest: 'configuration_digest',
    resolvedBundleDigest: 'resolved_bundle_digest' };
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  for (const [name, file, table, fields] of [
    ['AFleetBindingIdentityForRV12', a, 'fleet_deployment_bindings', common],
    ['B1FleetBatchBindingForRV12', b, 'route_batches', { ...common, bindingPublicationEpoch: 'binding_publication_epoch' }],
    ['AFleetMemberForRV12', a, 'fleet_deployment_binding_members', memberFields],
    ['B1FleetRouteMemberForRV12', b, 'route_generations', { ...memberFields,
      bindingPublicationEpoch: 'binding_publication_epoch', memberOrdinal: 'binding_member_ordinal' }],
  ]) {
    const declaration = ast.statements.find(n => n.name?.text === name);
    assert.deepEqual(declaration.members.map(m => m.name.getText(ast)), Object.keys(fields));
    const input = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const tables = [];
    function visit(node) {
      if (ts.isNoSubstitutionTemplateLiteral(node) && node.text.startsWith('CREATE TABLE ' + table + ' (')) tables.push(node.text);
      ts.forEachChild(node, visit);
    }
    visit(input); assert.equal(tables.length, 1, table);
    for (const column of Object.values(fields)) assert.match(tables[0], new RegExp('(?:\\n|,)\\s*' + column + '\\s+(?:TEXT|INTEGER)\\b'), table + '.' + column);
  }
});

test('exact independent batch/binding and route/member observations match', () => {
  assert.equal(match([binding], [member], [batch], [route]), true);
  assert.notEqual(binding, batch); assert.notEqual(member, route);
});

test('structural FK key lookup does not encode the independent trigger-only equality operands', () => {
  const file = 'skeleton/runtime/src/platform/session-route-v12-schema.ts';
  const ast = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const literals = [];
  function visit(node) { if (ts.isNoSubstitutionTemplateLiteral(node)) literals.push(node.text); ts.forEachChild(node, visit); }
  visit(ast);
  const table = name => literals.find(s => s.startsWith('CREATE TABLE ' + name + ' ('));
  const foreignKey = (ddl, parent) => {
    const matches = [...ddl.matchAll(/FOREIGN KEY\s*\(([^)]+)\)\s*REFERENCES\s+(\w+)\s*\(([^)]+)\)/g)]
      .filter(m => m[2] === parent);
    assert.equal(matches.length, 1); return matches[0].slice(1, 4).map(x => x.replace(/\s/g, ''));
  };
  assert.deepEqual(foreignKey(table('route_generations'), 'fleet_deployment_binding_members'), [
    'binding_id,binding_digest,binding_publication_epoch,binding_member_ordinal', 'fleet_deployment_binding_members',
    'binding_id,binding_digest,publication_epoch,member_ordinal',
  ]);
  assert.deepEqual(foreignKey(table('route_batches'), 'fleet_deployment_bindings'), [
    'binding_id,binding_digest,binding_publication_epoch', 'fleet_deployment_bindings',
    'binding_id,binding_digest,publication_epoch',
  ]);
  const routeGuard = literals.find(s => s.startsWith('CREATE TRIGGER route_generations_fleet_member_exact'));
  for (const field of ['org_id', 'agent_id', 'session_id', 'config_version', 'configuration_digest', 'resolved_bundle_digest']) {
    assert.ok(routeGuard.includes('m.' + field + ' IS NEW.' + field), field);
  }
  const batchGuard = literals.find(s => s.startsWith('CREATE TRIGGER route_batches_fleet_binding_exact'));
  for (const field of ['scope_id', 'declared_member_count']) assert.ok(batchGuard.includes('b.' + field + ' IS NEW.' + field), field);
  // Existence/key matching are covered structurally, but they do not prove
  // these eight equality predicates on arbitrary retained bytes. This does
  // not prove that pure-test mismatches satisfy every other native constraint.
});

test('every one of the ten independent route/member coordinates matters', () => {
  for (const key of Object.keys(route)) {
    assert.equal(match([binding], [member], [batch], [{ ...route, [key]: changed(route[key]) }]), false, key);
  }
});

test('every one of the five independent batch/binding coordinates matters', () => {
  for (const key of Object.keys(batch)) {
    assert.equal(match([binding], [member], [{ ...batch, [key]: changed(batch[key]) }], [route]), false, key);
  }
});

test('missing parent, missing member, duplicate parent and duplicate member do not choose a winner', () => {
  assert.equal(match([], [], [batch], [route]), false);
  assert.equal(match([binding], [], [batch], [route]), false);
  assert.equal(match([binding, { ...binding }], [member], [batch], [route]), false);
  assert.equal(match([binding], [member, { ...member, sessionId: 'other' }], [batch], [route]), false);
  assert.equal(match([], [member], [], []), false);
});

test('the same member may legitimately be required by several retained batches/routes', () => {
  assert.equal(match([binding], [member], [batch, { ...batch }], [route, { ...route }]), true);
  // B1 validates each source identity, complete sibling set and its own row
  // uniqueness before projection. Projection equality is not source-row equality.
});

test('unreferenced valid retained binding members are not falsely required to have a route', () => {
  const second = { ...binding, bindingId: 'binding-two', bindingDigest: 'digest-two', bindingPublicationEpoch: 2n };
  const secondMember = { ...member, bindingId: second.bindingId, bindingDigest: second.bindingDigest, bindingPublicationEpoch: 2n };
  assert.equal(match([binding, second], [member, secondMember], [batch], [route]), true);
  assert.equal(match([binding, second], [member, secondMember], [], []), true);
});

test('same Session under different retained member C values is not replaced by a current/birth C assumption', () => {
  const second = { ...binding, bindingId: 'binding-two', bindingDigest: 'digest-two', bindingPublicationEpoch: 2n };
  const secondMember = { ...member, bindingId: second.bindingId, bindingDigest: second.bindingDigest,
    bindingPublicationEpoch: 2n, configVersion: 2n, configurationDigest: 'configuration-two', resolvedBundleDigest: 'bundle-two' };
  assert.equal(match([binding, second], [member, secondMember], [batch, second], [route, secondMember]), true);
  assert.equal(match([binding, second], [member, secondMember], [batch, second], [route, { ...secondMember,
    configVersion: member.configVersion, configurationDigest: member.configurationDigest, resolvedBundleDigest: member.resolvedBundleDigest }]), false);
  // True here proves only retained relation equality; current read/eligibility
  // policy and birth C are deliberately NOT adjudicated by this helper.
});

test('integer coordinates above Number precision remain distinct exact bigint keys', () => {
  const low = 9007199254740992n, high = low + 1n;
  const a = { ...binding, bindingPublicationEpoch: low }, b = { ...binding, bindingPublicationEpoch: high };
  const am = { ...member, bindingPublicationEpoch: low, configVersion: low };
  const bm = { ...member, bindingPublicationEpoch: high, configVersion: high };
  assert.equal(match([a, b], [am, bm], [a, b], [am, bm]), true);
  assert.equal(match([a, b], [am, bm], [a, b], [{ ...bm, configVersion: low }]), false);
});

test('text tuple boundaries and byte-sensitive spelling are not concatenated or normalized', () => {
  const a = { ...binding, bindingId: 'a:b', bindingDigest: 'c' };
  const b = { ...binding, bindingId: 'a', bindingDigest: 'b:c' };
  const am = { ...member, bindingId: a.bindingId, bindingDigest: a.bindingDigest };
  const bm = { ...member, bindingId: b.bindingId, bindingDigest: b.bindingDigest, sessionId: 'different' };
  assert.equal(match([a, b], [am, bm], [a, b], [am, bm]), true);
  assert.equal(match([a, b], [am, bm], [a, b], [{ ...am, sessionId: bm.sessionId }]), false);
  assert.equal(match([binding], [member], [batch], [{ ...route, orgId: 'ORG-ONE' }]), false);
});

test('independently omitting any of eight non-key comparisons admits a concrete mismatch', async () => {
  for (const key of ['orgId', 'agentId', 'sessionId', 'configVersion', 'configurationDigest', 'resolvedBundleDigest']) {
    const before = 'member.' + key + ' !== route.' + key;
    assert.equal(source.split(before).length, 2);
    const mutant = await evaluate(source.replace(before, 'false'));
    const bad = { ...route, [key]: changed(route[key]) };
    assert.equal(match([binding], [member], [batch], [bad]), false);
    assert.equal(mutant([binding], [member], [batch], [bad]), true, key);
  }
  for (const key of ['scopeId', 'declaredMemberCount']) {
    const before = 'binding.' + key + ' !== batch.' + key;
    assert.equal(source.split(before).length, 2);
    const mutant = await evaluate(source.replace(before, 'false'));
    const bad = { ...batch, [key]: changed(batch[key]) };
    assert.equal(match([binding], [member], [bad], [route]), false);
    assert.equal(mutant([binding], [member], [bad], [route]), true, key);
  }
});

test('complete supplied arrays are examined without arbitrary truncation or input mutation', () => {
  const count = 10001, members = [], routes = [];
  for (let i = 0; i < count; i++) {
    const value = Object.freeze({ ...member, memberOrdinal: BigInt(i), sessionId: 'session-' + i });
    members.push(value); routes.push(value);
  }
  const sourceMembers = Object.freeze(members), allRoutes = Object.freeze(routes);
  const parent = Object.freeze({ ...binding, declaredMemberCount: BigInt(count) });
  assert.equal(match([parent], sourceMembers, [parent], allRoutes), true);
  const bad = Object.freeze([...allRoutes.slice(0, -1), Object.freeze({ ...allRoutes.at(-1), orgId: 'different' })]);
  assert.equal(match([parent], sourceMembers, [parent], bad), false);
  assert.equal(sourceMembers.at(-1).orgId, member.orgId);
  // Above the canonical per-binding limit on purpose: this is a pure suffix
  // coverage stress fixture, NOT an admitted 10,001-member native binding.
});
