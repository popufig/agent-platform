// Research receipt runner. No runtime files, host clock or production role changes.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { ordinaryPurposeParentsByKey } from './.stage-05-ordinary-purpose-discovery-literals-20260920.mjs';
import { mutationPurposeByKey } from './.stage-05-b2-discovery-literals-20260918.mjs';
import { mutationBasesByKey } from './.stage-05-proof-discovery-literals-20260919.mjs';

const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const text = path => readFileSync(path, 'utf8');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sha = path => hash(readFileSync(path));
const self = 'docs/research/.stage-05-lifecycle-parent-evidence-20260920.mjs';
const output = 'docs/research/stage-05-lifecycle-parent-evidence-20260920.json';
const test = 'docs/research/.stage-05-expiry-purpose-discovery-20260920.test.mjs';
const checker = 'docs/research/.stage-05-a-b1-boundary-audit-20260920.mjs';
const previous = 'docs/research/stage-05-a-b1-boundary-audit-20260920.json';
assert.equal(sha(previous), '0b3d68f5a64092b607931b1f0354bdd95061a62a37134c657bb3dab50acc27ff');
assert.equal(sha(checker), JSON.parse(text(previous)).generator.sha256);
const preservation = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8', maxBuffer: 5_000_000 }));
const before = preservation();
const base = 'skeleton/runtime/src/platform/';
const files = {
  startup: base + 'session-startup-v12-schema.ts',
  retirement: base + 'session-retirement-v12-schema.ts',
  lifecycle: base + 'session-lifecycle-v12-schema.ts',
  cross: base + 'session-authority-v12-cross-guards.ts',
  ordinary: base + 'ordinary-admin-mutation-purposes-v12-schema.ts',
};
function extract(path, name, declaration = false) {
  const ast = ts.createSourceFile(path, text(path), ts.ScriptTarget.Latest, true), found = [];
  function visit(n) {
    const start = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text
      : ts.isTemplateExpression(n) ? n.head.text : '';
    const selected = declaration
      ? (ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n)) && n.name?.getText(ast) === name
      : start.match(/^CREATE TRIGGER (\w+)/)?.[1] === name;
    if (selected) found.push(n);
    ts.forEachChild(n, visit);
  }
  visit(ast); assert.equal(found.length, 1, `${path}: ${name}`);
  const node = found[0], source = node.getText(ast);
  return { path, name, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1, sha256: hash(source), source };
}
const sourceCuts = [
  extract(files.startup, 'platform_session_route_startups_birth_exact'),
  extract(files.startup, 'platform_session_route_startup_recoveries_birth_exact'),
  extract(files.startup, 'platform_session_route_startups_recovery_selection_exact'),
  extract(files.retirement, 'session_route_retirement_recovery_birth_exact'),
  extract(files.retirement, 'session_route_retirement_recovery_select_exact'),
  extract(files.lifecycle, 'RECONCILIATION_BIRTH', true),
  extract(files.lifecycle, 'RECONCILIATION_SELECTOR', true),
  extract(files.cross, 'workspace_operations_session_startup_birth_exact'),
  extract(files.cross, 'expiryOwnerSql', true),
  extract(files.cross, 'WORKSPACE_USE_EVENTS_SQL', true),
  extract(files.cross, 'platform_workspace_expiry_proof_birth_exact'),
  extract(files.cross, 'mutations_workspace_expiry_terminal_exact'),
  extract(files.ordinary, 'BIRTH_EXACT', true),
];
assert.deepEqual(ordinaryPurposeParentsByKey.binds, ['org_id', 'agent_id', 'session_id', 'admin_operation_id']);
for (const q of [mutationPurposeByKey, mutationBasesByKey]) {
  assert.equal(q.fields.includes('expected_workspace_last_use_mutation_id'), false);
}
for (const phrase of ['expected_workspace_last_use_mutation_id', 'base.workspace_state=\'PRESENT\'']) {
  assert.ok(sourceCuts.find(c => c.name === 'expiryOwnerSql').source.includes(phrase), phrase);
}
const paths = [self, test, checker, previous,
  'docs/research/.stage-05-ordinary-purpose-discovery-literals-20260920.mjs',
  'docs/research/.stage-05-b2-discovery-literals-20260918.mjs',
  'docs/research/.stage-05-proof-discovery-literals-20260919.mjs',
  'docs/research/.stage-04-expiry-retained-history-child-20260915.mjs',
  'docs/research/stage-04-private-realtime-feasibility-20260915.json',
  'docs/research/.stage-04-private-realtime-probe-20260915.c',
  base + 'session-local-retirement-v12-recovery-test-support.ts',
  base + 'session-interaction-v12-real-parent-test-support.ts', ...Object.values(files)];
const inputs = paths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(text(output));
  assert.deepEqual(report.inputs, inputs);
  assert.deepEqual(report.sourceCuts, sourceCuts);
  assert.deepEqual(report.before, before);
  assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0);
  console.log(JSON.stringify({ status: 'PASS receipt/source/preservation check; native tests NOT rerun',
    sourceCuts: sourceCuts.length, inputs: inputs.length, frozenRuntimeFiles: 345, sha256: sha(output) }));
  process.exit(0);
}
assert.equal(existsSync(output), false, 'receipt is append-only');
const library = process.argv[2]; assert.ok(library, 'pass rebuilt private test dylib path');
const clock = JSON.parse(text(paths[8]));
assert.equal(sha(clock.source), clock.sourceSha256);
assert.equal(sha(library), '4350dc28916b1bf0a28576d8cd2ca570a2917256520c2dd5331b08c66b0df67e');
const env = { ...process.env, DYLD_INSERT_LIBRARIES: library };
delete env.STAGE4_PRIVATE_REALTIME_MS;
const command = ['--no-warnings', '--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test];
const started = Date.now();
const run = spawnSync(process.execPath, command, { encoding: 'utf8', env, timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
assert.match(run.stdout, /tests 2/); assert.match(run.stdout, /pass 2/); assert.match(run.stdout, /fail 0/);
const after = preservation(); assert.deepEqual(after, before);
const report = {
  status: 'PASS two-driver expiry-purpose selection research and lifecycle source audit; not Stage5 semantics or formal gates',
  inputs, sourceCuts, before, after,
  locator: ordinaryPurposeParentsByKey,
  clock: { source: clock.source, sourceSha256: clock.sourceSha256, library, librarySha256: sha(library),
    build: ['/usr/bin/clang', '-dynamiclib', '-Wall', '-Wextra', '-Werror', '-O2', clock.source, '-o', library],
    historicalLibraryMissing: true, rebuiltLibraryIsNewEvidence: true, parentStarted: started, parentFinished: Date.now() },
  run: { node: process.version, command: [process.execPath, ...command], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 2, pass: 2, fail: 0, cancelled: 0, skipped: 0, todo: 0 },
  limits: [
    'The positive last-use owner can also be a proof publisher; only direct trace insufficiency is proved by that positive.',
    'The restored-schema mutant changes a purpose last-use reference to another real mutation; FK/quick checks pass, but the purpose/PSE mismatch is corrupt, not a valid foreign graph.',
    'No production semantic validator, corruption classification, new recipient, later-stage behavior or formal gate is exercised.',
    'Source fragments preserve interpolation code where present; they are not claimed to be independently expanded installed SQL.',
    'Old missing dylib failed before any native tests. Rebuild uses the same pinned source and only a spawned child clock, not host time.',
    'Earlier interactive runs are not summed with the two recorded records.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + output + '\n' + rendered.trimEnd().split('\n').map(l => '+' + l).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: output, sha256: hash(rendered), nativeRecords: 2, sourceCuts: sourceCuts.length, frozenRuntimeFiles: 345 }));
