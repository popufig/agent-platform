// Single native read-only scope review. Never writes candidate/runtime postimages.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawn, spawnSync, execFileSync} from 'node:child_process';
const hash=b=>createHash('sha256').update(b).digest('hex');
const prefix='docs/reviews/internal-alpha/stage-04-expiry-scope-20260915';
const paths={input:prefix+'-input.md',start:prefix+'-start.json',raw:prefix+'-raw.ndjson',result:prefix+'-result.json'};
for(const p of Object.values(paths))assert.ok(!existsSync(p),p);
const indexPath='docs/research/stage-04-complete-source-and-test-annex-20260914-r2.json';
const index=JSON.parse(readFileSync(indexPath));
const scope='docs/research/stage-04-workspace-expiry-scope-packet-20260915.md';
const context=['AGENTS.md','docs/core-principles.md','docs/decisions.md','docs/falsified.md',
 'docs/specs/durable-store.md','docs/specs/lifecycle.md','docs/specs/route-turn-authority.md',
 'docs/implementation-stage-execution-plan.md',scope,
 'docs/research/stage-04-workspace-expiry-material-gap-20260914.md',
 'docs/research/stage-04-ordinary-expiry-scope-probe-20260914-r2.json',
 'docs/research/stage-04-claim-purpose-parent-scope-successor-20260910.md',indexPath];
const pins=context.map(path=>({path,sha256:hash(readFileSync(path))}));
const gitIndex=execFileSync('git',['rev-parse','--git-path','index'],{encoding:'utf8'}).trim();
function verify(){
 assert.equal(hash(readFileSync(gitIndex)),index.indexSha256);
 assert.equal(hash(readFileSync(index.annex.path)),index.annex.sha256);
 for(const p of pins)assert.equal(hash(readFileSync(p.path)),p.sha256,p.path);
 for(const p of index.baseline)assert.equal(hash(readFileSync('skeleton/runtime/'+p.path)),p.sha256,p.path);
 for(const p of index.candidate)assert.equal(hash(readFileSync(index.runtime+'/'+p.path)),p.sha256,p.path);
}
function add(path,value){assert.ok(!existsSync(path));const valueLF=value.endsWith('\n')?value:value+'\n';
 const p='*** Begin Patch\n*** Add File: '+path+'\n'+valueLF.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
 const r=spawnSync('apply_patch',[],{input:p,encoding:'utf8',maxBuffer:4e6});assert.equal(r.status,0,r.stdout+r.stderr);
}
verify();
const prompt=`Boss, perform ONE independent substantive read-only SCOPE review in English using claude-opus-5/high. No implementation, edits, Bash, agents, model fallback, MCP, credentials, home configuration or external services. Available tools are Read, Glob, Grep only. Restrict reads to this repository and the named frozen isolated runtime.

Primary scope: ${scope}; SHA-256 ${hash(readFileSync(scope))}. Read it completely. This is explicitly a PROPOSAL, not accepted material authority and NOT a complete literal-source annex. Section 7 openly identifies an unfinished ordinary-lifecycle completeness audit. Do not confuse this scope review with repeating the old complete-annex review or granting implementation credit.

Read AGENTS.md and docs/core-principles.md fully. Read docs/decisions.md Decisions 47/48, 57/58, 60, 62, 65/66 and relevant earlier current authority. Read relevant complete sections of docs/specs/lifecycle.md, durable-store.md, route-turn-authority.md. Read the current material-gap note and exact r2 expiry probe evidence. Boss authorized preparing the recommended correction and delegates routine SHA acceptance, not genuine new material design. Exactly one Claude model is required, not Opus plus another reviewer.

Frozen candidate: ${index.runtime}; complete index ${indexPath}. Repository skeleton/runtime is the preserved old baseline, NOT the candidate. Inspect relevant candidate PSE, ordinary-parent, M, proof, workspace, lifecycle, route/startup/retirement and cross-guard source. The generated 5.9MB manifest is not needed for policy inference. No candidate edits or tests can be run by you. The current candidate has 2288 green named tests plus a separately reproduced two-driver unauthorized COLD-to-EXPIRED COMMIT. Counts do not close the hole.

Attack E1-E4 and provide the smallest concrete recommended correction, including user-visible last-use semantics, attribution/timestamp coupling, parent-first timing, live versus historical state keys, service/current-C/A/lease and global-scope exclusion, exact success and abort order, all partial COMMITs, absent/PRESENT/EXPIRED states, subsequent restore/GC, snapshot races and backward clock. In particular determine whether E2's two fields actually retain enough evidence for each claimed event and whether the declared no-new-table/no-seventh-DML policy can work. Do not call an unavailable projection an implemented invariant.

Complete the Section 7 adversarial scope audit: distinguish already-selected ordinary HIBERNATE, stable-source RESTORE/ROUTE_REPLACE/RETIRE and WARM-to-COLD physical ownership from the accepted claim-owned Fleet paths. For each absent positive path identify exact source/decision evidence, whether it is an ordinary literal repair or needs new material authority, and recommend a concrete bounded design or explicit consolidated decision. Do not propose silently disabling accepted behavior, aliasing an ordinary purpose to Fleet, smuggling new physical ownership into Stage 9 or adding generic parent/clock/commit frameworks. Respect #65 bounded Fleet authority and #66 historical-safe commit-state keys. The point is one complete material recommendation, not serial surprise gates.

Return severity-ranked findings with path:line, concrete attack schedules, minimal recommendations, ordinary-versus-material classification, P0/P1/P2/P3 counts, and verdict. Name 3-5 highest risks and actual read coverage including incomplete/truncated reads. Do not claim source/test postimage review, tests you did not run, full 338-file reading or externally re-reviewed PASS. No second scope review is requested; ordinary repairs will be locally dispositioned and genuinely new choices consolidated for Boss.
`;
add(paths.input,prompt);
const args=['--safe-mode','--model','claude-opus-5','--effort','high','--permission-mode','dontAsk','--tools','Read,Glob,Grep','--allowedTools','Read,Glob,Grep','--strict-mcp-config','--mcp-config','{"mcpServers":{}}','--disable-slash-commands','--no-chrome','--no-session-persistence','--autocompact','1M','--add-dir',index.runtime,'--output-format','stream-json','--verbose','-p'];
add(paths.start,JSON.stringify({startedAt:new Date().toISOString(),cliVersion:execFileSync('claude',['--version'],{encoding:'utf8'}).trim(),args,pins,input:{path:paths.input,sha256:hash(prompt)}},null,2));
const child=spawn('claude',args,{stdio:['pipe','pipe','pipe']});
console.log(JSON.stringify({event:'spawned',pid:child.pid}));
let stdout='',stderr='',pending='',init=null,result=null,toolCalls=0,lastTool=null;
const timer=setInterval(()=>console.log(JSON.stringify({event:'heartbeat',at:new Date().toISOString(),pid:child.pid,toolCalls,lastTool,bytes:Buffer.byteLength(stdout)})),30000);
child.stdout.on('data',b=>{stdout+=b;pending+=b;const lines=pending.split('\n');pending=lines.pop();for(const line of lines){let v;try{v=JSON.parse(line);}catch{continue;}
 if(v.type==='system'&&v.subtype==='init'){init=v;console.log(JSON.stringify({event:'init',model:v.model,tools:v.tools,mcp:v.mcp_servers,session_id:v.session_id}));if(v.model!=='claude-opus-5'||v.tools.some(t=>!['Read','Glob','Grep'].includes(t))||v.mcp_servers.length){stderr+='Unexpected model/tools/MCP';child.kill('SIGTERM');}}
 if(v.type==='assistant')for(const block of v.message?.content??[]){if(block.type==='tool_use'){toolCalls++;lastTool={name:block.name,path:block.input?.file_path??block.input?.path??null};if(!['Read','Glob','Grep'].includes(block.name))child.kill('SIGTERM');}}
 if(v.type==='result'){result=v;console.log(JSON.stringify({event:'result',subtype:v.subtype,is_error:v.is_error}));}
}});
child.stderr.on('data',b=>stderr+=b);child.on('error',e=>stderr+=String(e));child.stdin.end(prompt);
child.on('close',(code,signal)=>{clearInterval(timer);let pinsUnchanged=true;try{verify();}catch(e){pinsUnchanged=false;stderr+='\n'+String(e);}
 add(paths.raw,stdout);add(paths.result,JSON.stringify({code,signal,finishedAt:new Date().toISOString(),pinsUnchanged,init,result,stderr,toolCalls,lastTool,pins,raw:{path:paths.raw,sha256:hash(readFileSync(paths.raw))}},null,2));
 console.log(JSON.stringify({event:'closed',code,signal,pinsUnchanged,hasResult:!!result,path:paths.result}));process.exitCode=code??1;
});
