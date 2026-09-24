// Read-only source-derived probe. Reuses the complete real DOWN history; never changes the candidate.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const runtime=process.argv[2],destination='docs/research/stage-04-ordinary-expiry-scope-probe-20260914-r2.json';
assert.equal(existsSync(destination),false);
const path=runtime+'/src/platform/session-fleet-down-v12-loss-terminal.test.ts';
const original=readFileSync(path,'utf8'),sha=s=>createHash('sha256').update(s).digest('hex');
let source=original.replace(/from "\.\/([^"\n]+)"/gu,(_,name)=>'from '+JSON.stringify(pathToFileURL(runtime+'/src/platform/'+name).href));
const selected=/for\(const variant of \[[\s\S]*?\] as const\)/u;
assert.equal([...source.matchAll(new RegExp(selected.source,'gu'))].length,1);
source=source.replace(selected,'for(const variant of ["whole-complete"] as const)');
const anchor='     assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim])[0]!.state,"RELEASED");';
assert.equal(source.split(anchor).length,2);
source=source.replace(anchor,()=>anchor+`
     const expiryBefore=all('SELECT * FROM platform_session_execution');
     assert.equal(expiryBefore[0]!.lifecycle_state,'COLD');
     assert.equal(expiryBefore[0]!.current_admin_operation_id,null);
     db.exec('BEGIN IMMEDIATE');
     assert.throws(()=>{
       db.prepare(\`UPDATE platform_session_execution SET lifecycle_state='EXPIRED',row_version=row_version+1,
         updated_at_ms=max(updated_at_ms,\${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?\`).run(...Object.values(S));
       db.exec('COMMIT');
     },/expiry|lifecycle|FOREIGN KEY constraint failed/iu,'unowned expiry must not commit without an EXPIRED proof');
`);
const args=['--import','tsx','--input-type=module-typescript','-'];
const run=spawnSync(process.execPath,args,{cwd:runtime,input:source,encoding:'utf8',maxBuffer:8e6});
const result={status:'READ-ONLY SCOPE PROBE; NOT IMPLEMENTATION OR COMPLETION',runtime,input:{path,sha256:sha(original)},derivedSource:source,
 args,exitCode:run.status,stdout:run.stdout,stderr:run.stderr,inputUnchanged:sha(readFileSync(path))===sha(original)};
const body=JSON.stringify(result,null,2)+'\n';
const saved=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+destination+'\n'+body.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8'});
assert.equal(saved.status,0,saved.stderr);console.log(JSON.stringify({destination,exitCode:run.status}));console.log(run.stdout);console.log(run.stderr);
