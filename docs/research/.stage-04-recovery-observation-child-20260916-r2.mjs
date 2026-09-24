// Complete real freeze/recovery histories; private clock only, no external action claim.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import test from 'node:test';
const root=process.env.STAGE4_PRIVATE_CANDIDATE_ROOT,BASE=1789473600000n;
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const source=readFileSync(root+'/src/platform/session-local-retirement-v12-capture.test.ts','utf8');
const end=source.indexOf('\nfor (const driver');assert.ok(end>0);
let prefix=source.slice(0,end).replace(/from "(\.\/[^\"]+)"/g,(_m,p)=>'from '+JSON.stringify(pathToFileURL(root+'/src/platform/'+p.slice(2)).href));
const anchor='    const startup = all("SELECT * FROM prepared_route_startups WHERE route_id=?", [h.routeId])[0]!;';assert.ok(prefix.includes(anchor));
prefix=prefix.replace(anchor,anchor+'\n    process.env.STAGE4_PRIVATE_REALTIME_MS = String(1789473600010n);');
const emitted=ts.transpileModule(prefix+'\nexport { frozen };\n',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {frozen}=await import('data:text/javascript;base64,'+Buffer.from(emitted).toString('base64'));
const {createRetirementRecoveryForTestV12}=await import(root+'/src/platform/session-local-retirement-v12-recovery-test-support.ts');
for(const driver of ['node:sqlite','better-sqlite3'])for(const variant of ['complete','still-paused','backdated-observation'])test(driver+': real post-repair observation '+variant,async t=>{
 process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE);
 const h=await frozen(t,driver),q=createRetirementRecoveryForTestV12(h,h.retirementId,'HOT'),db=h.db;
 try{
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE+20n);
  const prepare=db.prepare.bind(db);
  if(variant==='backdated-observation')db.prepare=function(sql){
   if(/INSERT INTO platform_session_route_retirement_recoveries\b/.test(sql))process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE+5n);
   if(/UPDATE platform_session_route_retirements SET state='RECOVERING'/.test(sql))process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE+20n);
   return prepare(sql);
  };
  try{q.admit();}finally{db.prepare=prepare;}
  const before=q.snapshot();
  if(variant==='still-paused'){
   assert.throws(()=>q.observe({observed_paused:1}),/CHECK constraint failed/u);
   assert.deepEqual(q.snapshot(),before);assert.equal(h.all('SELECT state FROM platform_session_route_retirement_recoveries')[0].state,'RUNNING');
  }
  if(variant==='backdated-observation'){
   const retained=h.all('SELECT freeze_observed_at_ms FROM platform_session_route_retirements')[0],recovery=h.all('SELECT created_at_ms FROM platform_session_route_retirement_recoveries')[0];
   assert.equal(retained.freeze_observed_at_ms,BASE+10n);assert.ok(recovery.created_at_ms < retained.freeze_observed_at_ms);
   process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE+8n);
   assert.throws(()=>q.observe(),/recovery observation requires its exact honest source and current owner/u);
   assert.deepEqual(q.snapshot(),before);
  }
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE+21n);q.observe();q.finish();
  assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 }finally{if('isTransaction'in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();delete process.env.STAGE4_PRIVATE_REALTIME_MS;}
});
