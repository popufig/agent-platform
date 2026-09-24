// Read-only candidate probe using the full real DOWN/loss/claim-release history.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const index=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260914-r2.json'));
const runtime=index.runtime,destination='docs/research/stage-04-expiry-proof-scope-probe-20260915.json';
assert.ok(!existsSync(destination));
const sha=b=>createHash('sha256').update(b).digest('hex');
function verify(){for(const f of index.candidate)assert.equal(sha(readFileSync(runtime+'/'+f.path)),f.sha256,f.path);}
verify();
const path=runtime+'/src/platform/session-fleet-down-v12-loss-terminal.test.ts';
const original=readFileSync(path,'utf8');
let source=original.replace(/from "\.\/([^"\n]+)"/gu,(_,name)=>'from '+JSON.stringify(pathToFileURL(runtime+'/src/platform/'+name).href));
const selected=/for\(const variant of \[[\s\S]*?\] as const\)/u;
assert.equal([...source.matchAll(new RegExp(selected.source,'gu'))].length,1);
source=source.replace(selected,'for(const variant of ["whole-complete"] as const)');
const anchor='     assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim])[0]!.state,"RELEASED");';
assert.equal(source.split(anchor).length,2);
source=source.replace(anchor,()=>anchor+`
     const expiryProofSource=all("SELECT turn_id FROM mutations WHERE purpose='ROUTE_RETIRE' AND status='COMMITTED'")[0];
     assert.ok(expiryProofSource,'the full history supplies a real committed non-expiry Admin');
     const expiryProofBefore=all('SELECT * FROM platform_session_execution')[0]!;
     assert.equal(expiryProofBefore.lifecycle_state,'COLD');
     assert.equal(expiryProofBefore.current_admin_operation_id,null);
     assert.equal(expiryProofBefore.workspace_version,0n);
     let expiryProofCommitted=false, expiryProofError: unknown;
     db.exec('BEGIN IMMEDIATE');
     try {
       db.prepare(\`INSERT INTO platform_session_workspace_versions
         (org_id,agent_id,session_id,workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id)
         VALUES (?,?,?,1,NULL,'EXPIRED',?)\`).run(...Object.values(S),expiryProofSource.turn_id);
       db.prepare(\`UPDATE platform_session_execution SET lifecycle_state='EXPIRED',workspace_version=1,
         row_version=row_version+1,updated_at_ms=max(updated_at_ms,\${NOW})
         WHERE org_id=? AND agent_id=? AND session_id=?\`).run(...Object.values(S));
       db.exec('COMMIT'); expiryProofCommitted=true;
     } catch(error) { expiryProofError=error;try{db.exec('ROLLBACK');}catch{} }
     if(expiryProofError!==undefined)assert.match(String(expiryProofError),/expiry|lifecycle|proof|FOREIGN KEY constraint failed/iu);
     assert.equal(expiryProofCommitted,false,'non-expiry historical Admin must not publish an EXPIRED proof and lifecycle');
`);
const args=['--import','tsx','--input-type=module-typescript','-'];
const run=spawnSync(process.execPath,args,{cwd:runtime,input:source,encoding:'utf8',maxBuffer:8e6});
verify();
const result={status:'READ-ONLY REAL-PARENT MATERIAL-SCOPE PROBE; NOT IMPLEMENTATION',runtime,input:{path,sha256:sha(original)},derivedSource:source,args,exitCode:run.status,stdout:run.stdout,stderr:run.stderr,allCandidatePinsUnchanged:true};
const body=JSON.stringify(result,null,2)+'\n';
const save=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+destination+'\n'+body.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8'});
assert.equal(save.status,0,save.stdout+save.stderr);console.log(JSON.stringify({destination,exitCode:run.status}));console.log(run.stdout);console.log(run.stderr);
