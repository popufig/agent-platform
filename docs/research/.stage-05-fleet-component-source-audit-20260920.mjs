// Research-only source evidence; no database, role, recipient or runtime change.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import * as route from './.stage-05-b1-route-discovery-literals-20260919.mjs';
import * as cleanup from './.stage-05-b1-cleanup-discovery-literals-20260919.mjs';

const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const read = path => readFileSync(path, 'utf8');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const self = 'docs/research/.stage-05-fleet-component-source-audit-20260920.mjs';
const output = 'docs/research/stage-05-fleet-component-source-audit-20260920.json';
const previous = 'docs/research/stage-05-lifecycle-parent-evidence-20260920.json';
const checker = 'docs/research/.stage-05-lifecycle-parent-evidence-20260920.mjs';
assert.equal(sha(previous), '712c972e746e7d9d481ec6626608e6d346d2e469ea3dd20279db62fac44e362b');
assert.equal(sha(checker), JSON.parse(read(previous)).inputs.find(x => x.path === checker).sha256);
const preservation = JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
assert.equal(preservation.frozenRuntimeFiles, 345);
const base = 'skeleton/runtime/src/';
const paths = {
  route: base + 'platform/session-route-v12-schema.ts',
  claim: base + 'scope-command-authority-schema-v12.ts',
  recovery: base + 'scope-claim-recovery-authority-schema-v12.ts',
  rotate: base + 'rotate-authority-schema-v12.ts',
  binding: base + 'deployment-binding-v4-authority.ts',
  bindingSchema: base + 'deployment-binding-authority-v4-schema.ts',
};
function extract(path, name, declaration = false) {
  const ast = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true), matches = [];
  function visit(node) {
    const body = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) ? node.text
      : ts.isTemplateExpression(node) ? node.head.text : '';
    if (declaration ? (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) && node.name?.getText(ast) === name
      : body.trimStart().match(/^CREATE (?:TRIGGER|TABLE) (\w+)/)?.[1] === name) matches.push(node);
    ts.forEachChild(node, visit);
  }
  visit(ast); assert.equal(matches.length, 1, `${path}: exact ${name}`);
  const node = matches[0], source = node.getText(ast);
  return { path, name, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1, sha256: hash(source), source };
}
const cuts = [
  ...['route_batches_birth_exact', 'route_batches_fleet_binding_exact', 'route_batches_identity_immutable',
    'route_generations_fleet_member_exact', 'route_generations_current_allocation', 'route_generations_fleet_source_immutable']
    .map(name => extract(paths.route, name)),
  extract(paths.route, 'currentFleetClaim', true),
  extract(paths.claim, 'fleet_scope_command_claim_birth_authority'),
  extract(paths.claim, 'fleet_scope_command_claim_identity_immutable'),
  extract(paths.recovery, 'fleet_scope_claim_recovery_snapshot_exact'),
  extract(paths.recovery, 'fleet_scope_claim_recovery_release_cas'),
  extract(paths.rotate, 'fleet_rotate_child_ref_strictly_increasing'),
  extract(paths.rotate, 'fleet_rotate_recovery'),
  extract(paths.binding, 'createALocalDatabasePublicationPort', true),
  extract(paths.bindingSchema, 'fleet_deployment_binding_members'),
  extract(paths.bindingSchema, 'platform_authority_state'),
];
const cut = name => cuts.find(x => x.name === name).source;
assert.match(cut('route_batches_fleet_binding_exact'), /BEFORE INSERT ON route_batches/);
assert.match(cut('route_batches_fleet_binding_exact'), /a\.active_binding_publication_epoch IS b\.publication_epoch/);
assert.match(cut('route_batches_identity_immutable'), /NEW\.binding_publication_epoch IS NOT OLD\.binding_publication_epoch/);
assert.match(cut('fleet_scope_command_claim_birth_authority'), /NEW\.claim_epoch IS scope\.next_command_claim_epoch - 1/);
assert.match(cut('fleet_scope_claim_recovery_release_cas'), /NOT EXISTS \(\s*SELECT 1 FROM mutations/);
assert.match(cut('fleet_rotate_child_ref_strictly_increasing'), /r\.step_ordinal >= NEW\.step_ordinal/);
assert.match(cut('fleet_rotate_recovery'), /claimed_executor_epoch = expected_executor_epoch \+ 1/);
// Existing locator fields do NOT constitute the full semantic/order projection.
assert.equal(route.scopeClaimByKey.fields.includes('accepted_scope_epoch'), false);
assert.equal(cleanup.claimRecoveriesByClaim.fields.includes('expected_owner_epoch'), false);
assert.equal(route.rotationChildrenByOperation.fields.includes('step_ordinal'), true);
const locators = Object.fromEntries([
  ['scopeByKey', route.scopeByKey], ['batchByKey', route.batchByKey], ['generationByKey', route.generationByKey],
  ['scopeClaimByKey', route.scopeClaimByKey], ['claimChildrenByClaim', route.claimChildrenByClaim],
  ['rotationChildrenByOperation', route.rotationChildrenByOperation], ['generationsByBatch', route.generationsByBatch],
  ['preparedByBatch', route.preparedByBatch], ['claimRecoveriesByClaim', cleanup.claimRecoveriesByClaim],
  ['drainByKey', cleanup.drainByKey], ['fleetRetirementsByDrain', cleanup.fleetRetirementsByDrain],
].map(([name, value]) => [name, { table: value.table, fields: value.fields, binds: value.binds }]));
const specs = [
  ['docs/specs/route-turn-authority.md', 'Canonical retained payload/envelope bytes are the **sole content authority**.', 'Before the first binding-file write,'],
  ['docs/research/final-v12-active-registry-operation-contribution-manifest-lower-bound-audit.md', '## 3. Vocabulary and owner-coverage notation', '## 4. Accepted eleven-route inventory'],
];
const normative = specs.map(([path, begin, end]) => {
  const text = read(path), start = text.indexOf(begin), finish = text.indexOf(end, start + begin.length);
  assert.ok(start >= 0 && finish > start);
  const source = text.slice(start, finish);
  return { path, line: text.slice(0, start).split('\n').length, source, sha256: hash(source) };
});
const inputs = [self, previous, checker, ...Object.values(paths),
  'docs/research/.stage-05-b1-route-discovery-literals-20260919.mjs',
  'docs/research/.stage-05-b1-cleanup-discovery-literals-20260919.mjs'].map(path => ({ path, sha256: sha(path) }));
const report = { status: 'PASS source audit only; no native tests, Stage5 implementation or review credit',
  inputs, preservation, cuts, locators, normative,
  limits: ['Birth constraints are not perpetual current-state predicates.',
    'Strict rotate step ordering does not prove contiguous ordinals.',
    'Scoped claim/recovery epochs are not a global cross-owner rank.',
    'Existing locator keys do not carry the missing semantic/order fields.',
    'No new recipient, selection traversal, currentness waiver or accepted material decision.'] };
const rendered = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--check')) assert.equal(read(output), rendered);
else {
  assert.equal(existsSync(output), false, 'append-only receipt');
  execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + output + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
}
console.log(JSON.stringify({ status: report.status, sourceCuts: cuts.length, locators: Object.keys(locators).length,
  normativeBlocks: normative.length, inputs: inputs.length, frozenRuntimeFiles: 345, sha256: hash(rendered) }));
