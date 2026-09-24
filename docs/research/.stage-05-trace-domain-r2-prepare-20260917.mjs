// Preserve the failed diagnostic and create an exact fresh research successor.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const original='docs/research/.stage-05-trace-domain-diagnostic-20260917.test.ts';
let test=readFileSync(original,'utf8');
function replace(a,b){assert.equal(test.split(a).length-1,1);test=test.replace(a,b);}
replace("import test from 'node:test';","import test from 'node:test';\nimport {setTimeout as delay} from 'node:timers/promises';");
replace('import {createLazyRecoveryGraphForTestV12}', 'import {createLazyRecoveryGraphForTestV12,LIFECYCLE_TEST_NOW as NOW}');
replace("await t.test('immutable trace substitution rejects and leaves real graph intact',()=>{", "await t.test('legal renewal positive control and immutable trace substitution',async()=>{");
replace("        assert.throws(()=>h.db.prepare('UPDATE platform_session_lazy_startup_recoveries SET trace_id=? WHERE recovery_operation_id=?')\n          .run('other-bounded-trace',h.recoveryId),/immutable/i);", "        await delay(5);\n        h.db.exec('BEGIN IMMEDIATE');\n        const renewal=h.db.prepare(`UPDATE platform_session_lazy_startup_recoveries SET trace_id=?,lease_deadline_at_ms=${NOW}+60000 WHERE recovery_operation_id=?`);\n        assert.throws(()=>renewal.run('other-bounded-trace',h.recoveryId),/lifecycle source identity is immutable/u);");
replace("        assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);", "        renewal.run('lazy-recovery-test',h.recoveryId);\n        h.db.prepare(`UPDATE mutations SET lease_deadline_at_ms=(SELECT lease_deadline_at_ms FROM platform_session_lazy_startup_recoveries WHERE recovery_operation_id=?) WHERE turn_id=?`).run(h.recoveryId,h.adminId);\n        assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);h.db.exec('COMMIT');\n        const after=h.all('SELECT * FROM platform_session_lazy_startup_recoveries')[0]!;\n        assert.equal(after.trace_id,before[0]!.trace_id);assert.ok(BigInt(after.lease_deadline_at_ms as bigint)>BigInt(before[0]!.lease_deadline_at_ms as bigint));");
replace('    } finally {h.db.close();}', "    } finally {if('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}");
function add(path,s){assert.equal(existsSync(path),false);const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(p.status,0,p.stdout+p.stderr);}
add('docs/research/.stage-05-trace-domain-diagnostic-20260917-r2.test.ts',test);
let runner=readFileSync('docs/research/.stage-05-trace-domain-probe-20260917.mjs','utf8');
runner=runner.replaceAll('.stage-05-trace-domain-diagnostic-20260917.test.ts','.stage-05-trace-domain-diagnostic-20260917-r2.test.ts')
 .replaceAll('stage-05-trace-domain-probe-20260917.json','stage-05-trace-domain-probe-20260917-r2.json')
 .replaceAll('.stage-05-trace-domain-probe-20260917.mjs','.stage-05-trace-domain-probe-20260917-r2.mjs')
 .replace('const result={status:',"const result={predecessorDiagnostic:pin('docs/research/stage-05-trace-domain-probe-20260917.json'),repair:'Use a legal coupled lease renewal as positive control; a trace-only UPDATE was rejected first by the state/lease guard, not the intended identity guard. No production change or formal RED/GREEN.',preparation:pin('docs/research/.stage-05-trace-domain-r2-prepare-20260917.mjs'),status:");
add('docs/research/.stage-05-trace-domain-probe-20260917-r2.mjs',runner);
