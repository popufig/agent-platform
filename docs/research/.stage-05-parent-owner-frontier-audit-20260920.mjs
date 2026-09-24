// Read-only source audit. No runtime SQL, production reader or semantic gate.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const text = path => readFileSync(path, 'utf8');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sha = path => hash(readFileSync(path));
const self = 'docs/research/.stage-05-parent-owner-frontier-audit-20260920.mjs';
const output = 'docs/research/stage-05-parent-owner-frontier-audit-20260920.json';
const inputs = [
  ['docs/research/stage-05-table-position-census-20260917.json', '25168cf342a9c841332dadae4cf3f67afa88c8d39c8a8296883f298c72a4fa11'],
  ['docs/research/stage-05-navigation-source-cuts-20260920.json', '61914988c9c852c8fc85eeeb5cc477c6f816567e6675a4265ace9a272adc760e'],
  ['docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md', '99ae57ca91013bca789a96c40a319d6288449fb96185e2209aa381a2cf2bd92e'],
  ['docs/research/.stage-05-recipient-projection-source-check-20260917.mjs', '95f8550bb1c57eb5ef3aa30a1d865f393a2ee4de3eb7c9febf21f6e801640397'],
];
for (const [path, expected] of inputs) assert.equal(sha(path), expected, path);
const preservation = JSON.parse(execFileSync(process.execPath, [inputs[3][0]], {
  encoding: 'utf8', maxBuffer: 5_000_000,
}));
const census = JSON.parse(text(inputs[0][0]));
const files = {
  PS: 'skeleton/runtime/src/platform/service-principal-namespace-v12-schema.ts',
  seed: 'skeleton/runtime/src/platform/service-principal-seed-v1.ts',
  PP: 'skeleton/runtime/src/platform/sandbox-profile-v1.ts',
  PM: 'skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts',
  A: 'skeleton/runtime/src/deployment-binding-authority-v4-schema.ts',
  B2: 'skeleton/runtime/src/platform/session-mutation-v12-schema.ts',
  B1: 'skeleton/runtime/src/platform/session-route-v12-schema.ts',
};
const parsed = new Map();
function source(path) {
  if (!parsed.has(path)) parsed.set(path, ts.createSourceFile(path, text(path), ts.ScriptTarget.Latest, true));
  return parsed.get(path);
}
function template(path, prefix) {
  const ast = source(path), found = [];
  function visit(node) {
    if (ts.isNoSubstitutionTemplateLiteral(node) && node.text.startsWith(prefix)) found.push(node);
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.equal(found.length, 1, `${path}: ${prefix}`);
  const node = found[0];
  return { path, sha256: sha(path), line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1, sql: node.text };
}
// Trigger separators include both a newline and a space; match the exact name
// followed by whitespace, never a prefix shared with another trigger.
function exactTrigger(owner, name) {
  const ast = source(files[owner]), names = [];
  function visit(node) {
    if (ts.isNoSubstitutionTemplateLiteral(node) && new RegExp(`^CREATE TRIGGER ${name}\\s`).test(node.text)) names.push(node.text);
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.equal(names.length, 1, name);
  return template(files[owner], names[0]);
}
const parents = [
  { owner: 'PS', table: 'platform_service_principals', birth: 'platform_service_principals_no_replace', immutable: 'platform_service_principals_immutable', retained: 'platform_service_principals_retained', expectedRelations: 29 },
  { owner: 'PP', table: 'platform_sandbox_profiles', birth: 'platform_sandbox_profile_singleton_birth', immutable: 'platform_sandbox_profile_immutable', retained: 'platform_sandbox_profile_retained', expectedRelations: 6 },
  { owner: 'PM', table: 'platform_authority_state_model_profile', birth: 'platform_authority_state_model_profile_singleton_birth', immutable: 'platform_authority_state_model_profile_immutable', retained: 'platform_authority_state_model_profile_retained', expectedRelations: 2 },
];
function incoming(observation, table) {
  return observation.tables.flatMap(t => {
    const ids = [...new Set(t.foreignKeys.filter(k => k.table === table).map(k => k.id))];
    return ids.map(id => ({
      sourceTable: t.table, physicalOwnerGroup: t.ownerGroup, sourcePath: t.source,
      columns: t.foreignKeys.filter(k => k.id === id).sort((a, b) => a.seq - b.seq).map(k => ({ from: k.from, to: k.to })),
    }));
  });
}
const parentRecords = parents.map(parent => {
  const birth = exactTrigger(parent.owner, parent.birth);
  // ANY-row existence, not a PK-equality predicate, is the source fact.
  assert.match(birth.sql, new RegExp(`WHEN EXISTS\\s*\\(\\s*SELECT 1\\s+FROM ${parent.table}\\s*\\)`));
  const immutable = exactTrigger(parent.owner, parent.immutable);
  const retained = exactTrigger(parent.owner, parent.retained);
  assert.ok(immutable.sql.includes(`BEFORE UPDATE ON ${parent.table}`));
  assert.ok(retained.sql.includes(`BEFORE DELETE ON ${parent.table}`));
  assert.match(immutable.sql, /RAISE\(ABORT,/);
  assert.match(retained.sql, /RAISE\(ABORT,/);
  const edges = incoming(census.observations[0], parent.table);
  assert.equal(edges.length, parent.expectedRelations);
  assert.deepEqual(edges, incoming(census.observations[1], parent.table));
  return { ...parent, birth, immutable, retained, incomingRelations: edges,
    proved: 'Frozen local SQL enforces at-most-one birth and immutable retention, not existence, well-formed bytes, semantic completeness or operation relevance.',
    implication: 'No external key is required merely to address all rows of this parent table. Conditional activation and child-parent correlation remain separate obligations.' };
});
const seedRead = template(files.seed, 'SELECT CAST(service_principal_id AS BLOB)');
assert.equal(seedRead.sql, 'SELECT CAST(service_principal_id AS BLOB) AS service_principal_id_bytes\nFROM main.platform_service_principals');
assert.ok(text(files.seed).includes('if (rows.length !== 1)'));
assert.ok(text(files.seed).includes('if (!equalBytes(storedBytes, expected.bytes)) throw seedMismatch();'));
const correlations = [
  exactTrigger('A', 'platform_authority_sandbox_profile_selector_immutable'),
  exactTrigger('B1', 'route_generations_profile_exact'),
  exactTrigger('B2', 'mutations_session_birth_authority'),
];
assert.ok(correlations[1].sql.includes("NEW.scope_kind IS 'SESSION_LAZY'"));
assert.ok(correlations[1].sql.includes('a.active_sandbox_profile_digest IS NEW.sandbox_profile_digest'));
assert.ok(correlations[2].sql.includes('NEW.model_profile_digest IS authority.model_profile_digest'));
const nonFkServiceParents = ['fleet_rotate_operation', 'fleet_rotate_recovery', 'fleet_scope_claim_recovery'].map(name => {
  const t = census.observations[0].tables.find(t => t.table === name);
  assert.ok(t.columns.some(c => c.name === 'service_principal_id'));
  assert.equal(t.foreignKeys.some(k => k.table === parents[0].table), false);
  return { table: name, column: 'service_principal_id', source: t.source,
    disposition: 'Known source-attribution position without a direct PS FK; do not omit from semantic parent coverage or infer Fleet actor authority.' };
});
const ppPrepared = parentRecords[1].incomingRelations.find(e => e.sourceTable === 'prepared_route_startups');
assert.deepEqual(ppPrepared.columns.at(-1), { from: 'image_digest', to: 'base_image_digest' });
const decisionText = text('docs/decisions.md');
const start = decisionText.indexOf('## 71. Add fixed owner-local dependency discovery');
const end = decisionText.indexOf('\n## Open', start);
assert.ok(start >= 0 && end > start);
const decision71 = decisionText.slice(start, end);
assert.ok(decision71.includes('Permit only authenticated minimum AST/CFG locator reads'));
assert.ok(decision71.includes('generic resolver or fixed-point scanner'));
const carrier = text(inputs[2][0]);
assert.ok(carrier.includes('`P_MODEL` is conditionally checked inside A'));
const report = {
  status: 'PASS source-only parent frontier audit; no complete owner/route closure, reader grant, runtime test or formal gate',
  generator: { path: self, sha256: sha(self), typescript: ts.version },
  inputs: inputs.map(([path, sha256]) => ({ path, sha256 })),
  sourceInputs: Object.values(files).map(path => ({ path, sha256: sha(path) })),
  preservation: { frozenFilesVerified: preservation.frozenFilesVerified, branch: preservation.branch,
    head: preservation.head, indexSha256: preservation.indexSha256, runtimeStatus: preservation.runtimeStatus },
  authority: { decision71: { source: 'docs/decisions.md', sha256: hash(decision71), text: decision71 },
    grantedLocatorRecipients: ['AST', 'CFG'], newRecipientsGranted: [], semanticOrder: ['PS', 'PP', 'A(+conditional PM)', 'AST', 'CFG', 'B1', 'B2', 'B3', 'PSE', 'R'] },
  counts: { parentFamilies: parentRecords.length, incomingRelations: parentRecords.reduce((n, p) => n + p.incomingRelations.length, 0),
    incomingColumnPositions: parentRecords.reduce((n, p) => n + p.incomingRelations.reduce((m, e) => m + e.columns.length, 0), 0), knownNonFkServicePositions: nonFkServiceParents.length },
  parentRecords, seedRead, correlations, nonFkServiceParents,
  limitations: [
    'Uses the previously frozen Node/Better census; does not reinstall DDL or rerun native-driver tests.',
    'Any-row guards prove at-most-one in guarded history, never exact-one in a completed or corrupt store.',
    'PS seed helper is an existing publication seam, not a selected new ACTIVE role or production import permission.',
    'PP is not a rotating profile catalog; parent addressability does not validate all selected profile correlations.',
    'PM remains conditional within A. No unconditional PM scan/semantic pass or B2-to-A reader is selected.',
    'FK counts are physical input evidence, not logical ownership, exhaustive non-FK coverage, route relevance or recipient arity.',
    'B producer_service_identity is not identified with service_principal_id by a substring rule.',
    'A/B peer edges and source-only PM activation questions belong in the coherent full F01-F18 proposal.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--check')) {
  assert.equal(text(output), rendered, 'frozen audit replay');
  console.log(JSON.stringify({ status: 'PASS source audit replay', ...report.counts, ...report.preservation, sha256: sha(output) }));
} else {
  console.log(rendered.trimEnd());
}
