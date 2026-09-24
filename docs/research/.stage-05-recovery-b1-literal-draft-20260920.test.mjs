// Concrete B1-local draft checks, not native or authenticated lifecycle work.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-recovery-b1-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
async function evaluate(text, name) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = ' + name + ';').toString('base64'))).fixture;
}
const startup = await evaluate(source, 'startupRecoveryRelationsMatchV12');
const retirement = await evaluate(source, 'retirementRecoveryRelationsMatchV12');
const reconciliation = await evaluate(source, 'reconciliationPredecessorsMatchV12');
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
function start() {
  return [[{ ...S, startupId: 'startup', adminOperationId: 'original', recoveryEpoch: 2n,
    selectedRecoveryId: 'r2', originalAbandonedStatus: 'ABORTED' }],
  [{ ...S, startupId: 'startup', recoveryOperationId: 'r1', recoveryEpoch: 1n, previousRecoveryId: null,
    adminOperationId: 'm1', abandonedAdminOperationId: 'original', abandonedStatus: 'ABORTED', state: 'EXPIRED' },
  { ...S, startupId: 'startup', recoveryOperationId: 'r2', recoveryEpoch: 2n, previousRecoveryId: 'r1',
    adminOperationId: 'm2', abandonedAdminOperationId: 'm1', abandonedStatus: 'EXPIRED', state: 'RUNNING' }]];
}
function retire(state = 'CAPTURING') {
  const s = start();
  return [[{ ...S, retirementId: 'retirement', captureAdminOperationId: 'capture', terminalAdminOperationId: 'terminal',
    recoveryEpoch: 2n, selectedRecoveryId: 'r2', recoverySourceState: state }],
  s[1].map(({ startupId, ...row }, i) => ({ ...row, retirementId: 'retirement', sourceRetirementState: state,
    abandonedAdminOperationId: i === 0 ? (['REMOVING', 'REMOVED'].includes(state) ? 'terminal' : 'capture') : 'm1' }))];
}
function reconciliations() {
  return [{ ...S, reconciliationId: 'a', previousReconciliationId: null, sourceRowVersion: 10n, targetRowVersion: 11n,
    sourceLifecycleState: 'RESTORING', targetLifecycleState: 'FAILED' },
  { ...S, reconciliationId: 'b', previousReconciliationId: 'a', sourceRowVersion: 12n, targetRowVersion: 13n,
    sourceLifecycleState: 'FAILED', targetLifecycleState: 'RESTORING' },
  { ...S, reconciliationId: 'c', previousReconciliationId: 'b', sourceRowVersion: 13n, targetRowVersion: 14n,
    sourceLifecycleState: 'RESTORING', targetLifecycleState: 'FAILED' }];
}
function sql(file, prefix) {
  const ast = parse(file, readFileSync(file, 'utf8')), found = [];
  function visit(n) {
    const text = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text :
      ts.isTemplateExpression(n) ? n.getText(ast).slice(1, -1) : '';
    if (text.startsWith(prefix)) found.push(text);
    ts.forEachChild(n, visit);
  }
  visit(ast); assert.equal(found.length, 1, prefix); return found[0];
}
test('complete private B1 bodies typecheck without imports exported readers or generic dispatch', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = parse(path, source);
  assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  assert.deepEqual(ast.statements.filter(ts.isFunctionDeclaration).map(n => n.name.text),
    ['startupRecoveryRelationsMatchV12', 'retirementRecoveryRelationsMatchV12', 'reconciliationPredecessorsMatchV12']);
});
test('8/11/9/12/9 local fields map to the actual five retained table declarations', () => {
  const ast = parse(path, source), scope = { orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id' };
  const row = { recoveryOperationId: 'recovery_operation_id', recoveryEpoch: 'recovery_epoch', previousRecoveryId: 'previous_recovery_id',
    adminOperationId: 'admin_operation_id', abandonedAdminOperationId: 'abandoned_admin_operation_id', abandonedStatus: 'abandoned_status', state: 'state' };
  for (const [type, file, table, fields] of [
    ['StartupRecoveryParentLocalV12', 'session-startup-v12-schema.ts', 'platform_session_route_startups',
      { ...scope, startupId: 'startup_id', adminOperationId: 'admin_operation_id', recoveryEpoch: 'recovery_epoch', selectedRecoveryId: 'selected_recovery_id', originalAbandonedStatus: 'original_abandoned_status' }],
    ['StartupRecoveryLocalV12', 'session-startup-v12-schema.ts', 'platform_session_route_startup_recoveries', { ...scope, startupId: 'startup_id', ...row }],
    ['RetirementRecoveryParentLocalV12', 'session-retirement-v12-schema.ts', 'platform_session_route_retirements',
      { ...scope, retirementId: 'retirement_id', captureAdminOperationId: 'capture_admin_operation_id', terminalAdminOperationId: 'terminal_admin_operation_id',
        recoveryEpoch: 'recovery_epoch', selectedRecoveryId: 'selected_recovery_id', recoverySourceState: 'recovery_source_state' }],
    ['RetirementRecoveryLocalV12', 'session-retirement-v12-schema.ts', 'platform_session_route_retirement_recoveries',
      { ...scope, retirementId: 'retirement_id', ...row, sourceRetirementState: 'source_retirement_state' }],
    ['ReconciliationLocalV12', 'session-lifecycle-v12-schema.ts', 'platform_session_lifecycle_reconciliations',
      { ...scope, reconciliationId: 'reconciliation_id', previousReconciliationId: 'previous_reconciliation_id', sourceRowVersion: 'source_row_version',
        targetRowVersion: 'target_row_version', sourceLifecycleState: 'source_lifecycle_state', targetLifecycleState: 'target_lifecycle_state' }],
  ]) {
    assert.deepEqual(ast.statements.find(n => n.name?.text === type).members.map(m => m.name.getText(ast)), Object.keys(fields));
    const ddl = sql('skeleton/runtime/src/platform/' + file, 'CREATE TABLE ' + table + ' (');
    for (const col of Object.values(fields)) assert.match(ddl, new RegExp('(?:\\n|,)\\s*' + col + '\\s+(?:TEXT|INTEGER)\\b'));
  }
});
test('complete unordered startup chain matches original then immediate previous abandoned owners', () => {
  const g = start(); assert.equal(startup(...g), true); g[1].reverse(); assert.equal(startup(...g), true);
});
test('retirement chooses capture versus terminal first owner from the exact retained source state', () => {
  for (const state of ['INTENDED', 'FROZEN', 'CAPTURING', 'REMOVING', 'REMOVED']) {
    const g = retire(state); assert.equal(retirement(...g), true, state);
    g[1][0].abandonedAdminOperationId = ['REMOVING', 'REMOVED'].includes(state) ? 'capture' : 'terminal';
    assert.equal(retirement(...g), false, state);
  }
  const g = retire('REMOVED'); g[0][0].terminalAdminOperationId = null; assert.equal(retirement(...g), false);
});
test('unrecovered parents have exactly zero rows and null selection history', () => {
  const s = start(); const sp = { ...s[0][0], recoveryEpoch: 0n, selectedRecoveryId: null, originalAbandonedStatus: null };
  assert.equal(startup([sp], []), true); assert.equal(startup([sp], s[1]), false);
  assert.equal(startup([{ ...sp, originalAbandonedStatus: 'ABORTED' }], []), false);
  const r = retire(); const rp = { ...r[0][0], recoveryEpoch: 0n, selectedRecoveryId: null, recoverySourceState: null };
  assert.equal(retirement([rp], []), true); assert.equal(retirement([rp], r[1]), false);
  assert.equal(retirement([{ ...rp, selectedRecoveryId: 'r1' }], []), false);
});
test('each family rejects missing prefix suffix epoch gap duplicate id duplicate epoch or unselected latest row', () => {
  for (const [make, match] of [[start, startup], [retire, retirement]]) {
    for (const mutate of [g => g[1].shift(), g => g[1].pop(), g => { g[1][1].recoveryEpoch = 3n; g[0][0].recoveryEpoch = 3n; },
      g => g[1].push({ ...g[1][0] }), g => { g[1][1].recoveryEpoch = 1n; },
      g => { g[0][0].selectedRecoveryId = 'r1'; }, g => { g[0][0].selectedRecoveryId = null; },
      g => { g[0][0].recoveryEpoch = -1n; }, g => { g[1][0].recoveryEpoch = 0n; }]) {
      const g = make(); mutate(g); assert.equal(match(...g), false);
    }
  }
});
test('each family rejects wrong source scope and absent or duplicated parent', () => {
  for (const [make, match] of [[start, startup], [retire, retirement]]) {
    for (const key of Object.keys(S)) { const g = make(); g[1][0][key] = 'foreign'; assert.equal(match(...g), false, key); }
    const g = make(); assert.equal(match([], g[1]), false); assert.equal(match([...g[0], ...g[0]], g[1]), false);
  }
});
test('a later recovery requires exact previous id epoch owner and ABORTED/EXPIRED terminal state', () => {
  for (const [make, match] of [[start, startup], [retire, retirement]]) {
    for (const [index, key, value] of [[1, 'previousRecoveryId', null], [1, 'previousRecoveryId', 'r2'],
      [0, 'previousRecoveryId', 'r2'], [1, 'abandonedAdminOperationId', 'wrong'],
      [0, 'state', 'RUNNING'], [1, 'abandonedStatus', 'ABORTED']]) {
      const g = make(); g[1][index][key] = value; assert.equal(match(...g), false, key);
    }
  }
});
test('startup original abandoned status and retirement source state are retained independently', () => {
  const s = start(); s[0][0].originalAbandonedStatus = 'EXPIRED'; assert.equal(startup(...s), false);
  const r = retire(); r[1][1].sourceRetirementState = 'REMOVING'; assert.equal(retirement(...r), false);
});
test('recovery cannot reuse its abandoned original or previous recovery Admin', () => {
  for (const [make, match] of [[start, startup], [retire, retirement]]) {
    for (const admin of ['m1', 'm2', 'original', 'capture', 'terminal']) {
      const g = make(); g[1][0].adminOperationId = admin;
      if (admin === 'm1') continue;
      // Keep successor owner linkage coherent so only fresh/unique owner checks
      // decide forbidden roles; unrelated spellings are not presumed reserved.
      g[1][1].abandonedAdminOperationId = admin;
      if (admin === 'm2' || (make === start ? admin === 'original' : ['capture', 'terminal'].includes(admin))) assert.equal(match(...g), false, admin);
    }
  }
});
test('two same-Session-spelling parents in separate Agents may each use epoch one and two', () => {
  for (const [make, match, parentKey] of [[start, startup, 'startupId'], [retire, retirement, 'retirementId']]) {
    const a = make(), b = make();
    b.forEach(rows => rows.forEach(row => { row.agentId = 'agent-two'; row[parentKey] += '-two';
      for (const key of ['adminOperationId', 'captureAdminOperationId', 'terminalAdminOperationId', 'abandonedAdminOperationId',
        'recoveryOperationId', 'previousRecoveryId', 'selectedRecoveryId']) if (typeof row[key] === 'string') row[key] += '-two'; }));
    assert.equal(match(...a.map((rows, i) => [...rows, ...b[i]])), true);
    b[1][1].previousRecoveryId = 'r1'; assert.equal(match(...a.map((rows, i) => [...rows, ...b[i]])), false);
  }
});
test('reconciliation follows same-Session row-version boundaries without requiring adjacent general updates', () => {
  const rows = reconciliations(); assert.equal(reconciliation(rows), true); rows.reverse(); assert.equal(reconciliation(rows), true);
  const gap = reconciliations(); gap[2].sourceRowVersion = 100n; gap[2].targetRowVersion = 101n;
  assert.equal(reconciliation(gap), true);
});
test('reconciliation rejects skipped FAILED boundary wrong scope absent parents cycles and equal FAILED predecessor version', () => {
  for (const key of Object.keys(S)) { const rows = reconciliations(); rows[1][key] = 'foreign'; assert.equal(reconciliation(rows), false); }
  for (const mutate of [r => { r[1].previousReconciliationId = null; }, r => { r[1].previousReconciliationId = 'missing'; },
    r => { r[0].previousReconciliationId = 'c'; }, r => { r[1].sourceRowVersion = 11n; r[1].targetRowVersion = 12n; },
    r => { r[2].previousReconciliationId = 'a'; }, r => { r[2].targetRowVersion = 15n; },
    r => r.push({ ...r[0] })]) { const rows = reconciliations(); mutate(rows); assert.equal(reconciliation(rows), false); }
});
test('recovery epoch cardinality and reconciliation arithmetic retain bigint precision', () => {
  const s = start(); s[0][0].recoveryEpoch = 9007199254740993n; assert.equal(startup(...s), false);
  const r = reconciliations().slice(0, 1); r[0].sourceRowVersion = 9007199254740992n; r[0].targetRowVersion = 9007199254740993n;
  assert.equal(reconciliation(r), true); r[0].targetRowVersion++; assert.equal(reconciliation(r), false);
});
test('ten independent chain omissions expose missing source scope owner state or selection evidence', async () => {
  const cases = [
    ['startupRecoveryRelationsMatchV12', start, startup, 'row.orgId !== parent.orgId', g => { g[1][0].orgId = 'foreign'; }],
    ['startupRecoveryRelationsMatchV12', start, startup, 'row.agentId !== parent.agentId', g => { g[1][0].agentId = 'foreign'; }],
    ['startupRecoveryRelationsMatchV12', start, startup, 'row.sessionId !== parent.sessionId', g => { g[1][0].sessionId = 'foreign'; }],
    ['startupRecoveryRelationsMatchV12', start, startup, 'row.abandonedStatus !== parent.originalAbandonedStatus', g => { g[0][0].originalAbandonedStatus = 'EXPIRED'; }],
    ['startupRecoveryRelationsMatchV12', start, startup, 'previous.adminOperationId !== row.abandonedAdminOperationId', g => { g[1][1].abandonedAdminOperationId = 'wrong'; }],
    ['startupRecoveryRelationsMatchV12', start, startup, 'previous.state !== row.abandonedStatus', g => { g[1][0].state = 'RUNNING'; }],
    ['startupRecoveryRelationsMatchV12', start, startup, 'members?.get(parent.recoveryEpoch)?.recoveryOperationId !== parent.selectedRecoveryId', g => { g[0][0].selectedRecoveryId = 'r1'; }],
    ['retirementRecoveryRelationsMatchV12', retire, retirement, 'row.sourceRetirementState !== parent.recoverySourceState', g => { g[0][0].recoverySourceState = 'INTENDED'; }],
    ['retirementRecoveryRelationsMatchV12', retire, retirement, 'row.abandonedAdminOperationId !== abandoned', g => { g[1][0].abandonedAdminOperationId = 'wrong'; }],
    ['retirementRecoveryRelationsMatchV12', retire, retirement, 'previous.state !== row.abandonedStatus', g => { g[1][0].state = 'COMPLETED'; }],
  ];
  for (const [name, make, match, expression, change] of cases) {
    assert.ok(source.includes(expression)); const mutant = await evaluate(source.replaceAll(expression, 'false'), name);
    const g = make(); change(g); assert.equal(match(...g), false); assert.equal(mutant(...g), true, name + ':' + expression);
  }
});
test('source guards pin exact next epochs initial abandoned owner branches and immutable reconciliation selector', () => {
  const base = 'skeleton/runtime/src/platform/';
  const s = sql(base + 'session-startup-v12-schema.ts', 'CREATE TRIGGER platform_session_route_startup_recoveries_birth_exact ');
  for (const phrase of ['NEW.recovery_epoch IS s.recovery_epoch+1', 'NEW.previous_recovery_id IS s.selected_recovery_id',
    'NEW.abandoned_admin_operation_id IS s.admin_operation_id', 'prior.admin_operation_id IS NEW.abandoned_admin_operation_id', 'prior.state IS NEW.abandoned_status']) assert.ok(s.includes(phrase), phrase);
  const r = sql(base + 'session-retirement-v12-schema.ts', 'CREATE TRIGGER session_route_retirement_recovery_birth_exact\n');
  for (const phrase of ['NEW.recovery_epoch IS r.recovery_epoch+1', 'NEW.previous_recovery_id IS r.selected_recovery_id',
    "WHEN r.state IN ('REMOVING','REMOVED') THEN r.terminal_admin_operation_id ELSE r.capture_admin_operation_id END", 'previous.state IS NEW.abandoned_status']) assert.ok(r.includes(phrase), phrase);
  const rec = sql(base + 'session-lifecycle-v12-schema.ts', 'CREATE TRIGGER platform_session_lifecycle_reconciliation_selector_chain\n');
  assert.ok(rec.includes("(OLD.lifecycle_state='FAILED') IS NOT (NEW.lifecycle_state='FAILED')"));
  assert.ok(rec.includes('ELSE NEW.last_lifecycle_reconciliation_id IS NOT OLD.last_lifecycle_reconciliation_id'));
});
test('concrete bodies preserve inputs and terminal tail states are not required to stay RUNNING', () => {
  for (const [make, match, state] of [[start, startup, 'COMPLETE'], [retire, retirement, 'COMPLETED']]) {
    const g = make(); g[1][1].state = state; const before = structuredClone(g);
    g.forEach(rows => { rows.forEach(Object.freeze); Object.freeze(rows); });
    assert.equal(match(...g), true); assert.deepEqual(g, before);
  }
});
test('one Session cannot have two independent genesis reconciliations', () => {
  const a = reconciliations()[0];
  const b = { ...a, reconciliationId: 'second-genesis', sourceRowVersion: 30n, targetRowVersion: 31n };
  assert.equal(reconciliation([a, b]), false);
});
test('one retained reconciliation cannot be the immediate predecessor of two later boundaries', () => {
  const rows = reconciliations().slice(0, 2);
  rows.push({ ...rows[1], reconciliationId: 'fork', sourceRowVersion: 20n, targetRowVersion: 21n });
  assert.equal(reconciliation(rows), false);
});
// Post-repair scoped positive, kept separate from the two failed-attempt tests.
test('independent Sessions and Agents keep independent genesis chains', () => {
  const a = reconciliations();
  for (const key of ['agentId', 'sessionId']) {
    const b = reconciliations().map(row => ({ ...row, [key]: 'other', reconciliationId: row.reconciliationId + '-other',
      previousReconciliationId: row.previousReconciliationId === null ? null : row.previousReconciliationId + '-other' }));
    assert.equal(reconciliation([...a, ...b]), true, key);
  }
});
