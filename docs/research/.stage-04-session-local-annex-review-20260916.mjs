// One substantive read-only native Opus review of the complete frozen annex.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const prefix='docs/reviews/internal-alpha/stage-04-session-local-annex';
const paths={input:prefix+'-reviewed-input-20260916.md',start:prefix+'-review-start-20260916.json',raw:prefix+'-review-raw-20260916.ndjson',result:prefix+'-review-result-20260916.json'};
for(const p of Object.values(paths))assert.equal(existsSync(p),false,p);
const indexPath='docs/research/stage-04-complete-source-and-test-annex-20260916-r1.json';
const index=JSON.parse(readFileSync(indexPath));
function verify(){
 assert.equal(sha(readFileSync(index.annex.path)),index.annex.sha256);
 const annex=readFileSync(index.annex.path);
 for(const p of index.postimages){assert.equal(sha(annex.subarray(p.sourceStartByte,p.sourceStartByte+p.bytes)),p.sha256,p.path);assert.equal(sha(readFileSync(p.candidatePath)),p.sha256,p.path);}
 for(const p of index.context)assert.equal(sha(readFileSync(p.path)),p.sha256,p.path);
 for(const p of index.candidate)assert.equal(sha(readFileSync(index.runtime+'/'+p.path)),p.sha256,p.path);
 for(const p of index.baseline)assert.equal(sha(readFileSync('skeleton/runtime/'+p.path)),p.sha256,p.path);
 assert.equal(execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),index.branch);
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),index.head);
 assert.equal(sha(readFileSync(execFileSync('git',['rev-parse','--git-path','index'],{encoding:'utf8'}).trim())),index.indexSha256);
}
function add(path,s){assert.equal(existsSync(path),false);assert.ok(s.endsWith('\n'));const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);}
verify();
const prompt=`Boss, perform the ONE independent substantive complete-annex review, in English, using claude-opus-5 at high effort. Do not implement or edit anything. You have ONLY Read, Glob and Grep. Never request Bash, writes, subprocesses, a subagent, MCP, external services, model fallback or another reviewer. Read only this repository and the explicitly named isolated runtime. No credentials or home configuration are review inputs.

Complete frozen annex: ${index.annex.path}
SHA-256: ${index.annex.sha256}; ${index.annex.bytes} bytes; ${index.annex.lf} LF.
Exact byte-offset/postimage/baseline/context index: ${indexPath}
Isolated complete candidate: ${index.runtime}
Repository skeleton/runtime is the PRESERVED PREIMPLEMENTATION BASELINE, NOT the reviewed candidate.
All ${index.postimages.length} source/test/config/tooling literal bodies are present in the annex. The index points to exact corresponding candidate files, verified identical before invocation. Read the annex preface and index, then read all non-generated changed source/test/config/tooling files completely in chunks. For the 6.74 MB generated manifest, audit the independent generator, source-backed metadata and negative checks and inspect its complete available literal output as needed; report the exact extent actually read. Do not pretend a truncated Read response is complete. You may read relevant unchanged predecessors from the candidate and indexed scope/spec documents in the repository.

Read AGENTS.md and docs/core-principles.md fully. Current accepted Decisions are #57–#58, #59–#61, #62, #64–#67, plus the implicated predecessors. Decision #67 is Boss's explicit authority for dedicated Session lifecycle and recovery parents, complete functions, isolated Fleet authority, no Stage8/9 behavior. Decision #62 delegates ordinary SHA confirmation and requires ONE model review. This is the applicable review of the NEW complete literal successor, NOT a repeated expiry-scope review or a second-model vote. The earlier r1 review and expiry-scope review returned REQUEST CHANGES with explicit coverage limitations. Do not call their locally repaired bytes externally re-reviewed PASS.

The preface is docs/research/stage-04-session-local-annex-preface-20260916.md. Read it fully. All current evidence is indexed in index.evidence and its exact hash is bound in index.context. Current aggregate r30: 3153/3153 in 74 files. Audit r42: both complete TS projects, byte-identical manifest regeneration, independent source contract exhaustiveness, both-driver physical inventory (660 objects/87 tables/261 prepared DML per driver), retained Stages1/2 and3 all PASS. PSE port r6:74/74, already included in aggregate. Private selections:186 real-parent cases plus38 exact scalar/declaration cases, not aggregate additions or external-effect execution. Exact per-suite counts and limitations are in the preface. The new complete source/test/tooling cut includes all four Session-local parent tables, ordinary capture/retire/startup/recovery, expiry and retained-use rules.

Crucial limitations to evaluate honestly:
- Historical same-process mixed native SQLite writers did NOT honor the expected BEGIN IMMEDIATE exclusion (2/4). Its child/runner/receipt are retained. Cross-process4/4 does not repair it. The current production composition uses Node configured writers and closes read-only Better startup snapshots before writer activation. Decide whether this retained boundary is actually adequate; do not silently bless a future mixed-writer composition.
- Actual current-C publication uses the existing R prepare/commit API, never raw pointer mutation. The private child rewinds its own clock to keep a synthetic authenticated request valid, then returns to expiry due time; this is transaction-order evidence, not monotonic-clock production-authentication evidence.
- Frozen R Agent/Session status is ACTIVE-only. No archive feature may be invented to produce an inactive positive. Null/counter projection tests are exact CHECK/scalar checks, not physical affinity or real graphs advanced to INT64_MAX. Real-parent and physical schema tests are separate.
- Synthetic capture/Health/restore/delete SQL facts are NOT authenticated external effects. WARM is omitted as an Alpha optimization under Decision #31, not a functional substitute for required lifecycle.
- Stage4 remains physical schema/B1/B2/B3/fixed ports. No production providers, opener, global classifier/publisher, Stage8/9 dispatchers or behavior may be pulled forward.
- Historical r1 temporary storage lost260 of330 files; every hash verifies from its immutable annex plus baseline. Do not read that incomplete temp directory as the candidate. Current345-file candidate and frozen r2 are complete.

Attack the result, not test count. Prioritize: immutable Agent/Session ownership; all accepted transitive parents; exact source C/snapshot/lease/restore authority; same-snapshot owner-minted carrier provenance and synchronous one-shot failure invalidation; no generic SQL through B roles; complete six-purpose birth/XOR/retention; all-member terminal COMMIT closure and reverse directions; nullable/generated key evasion; recursive-OFF REPLACE/rowid/UNIQUE history; honest compute-loss/capture recovery; six-only data-changing paths; complete legal subsequent histories; canonical codec/physical-id/effect boundaries; manifest exhaustiveness, actual signature/domain/source/import closure and no root contamination; exact literal/test/config completeness; adequate intended-reason RED independent of loader errors; retained predecessor and adjacent dispositions; no Stage5/6/8/9 pull-forward.

Return one severity-ranked review with concrete path:line references, actual counterexample schedules where possible, minimal recommended corrections, explicit distinction between ordinary repairs and genuinely new material authority, counts P0/P1/P2/P3, and a verdict. List the 3–5 likeliest failure points and what evidence does/does not close them. Describe unread/truncated evidence honestly. Existing historical fixture tests outside the selected fresh suite are not claimed green; assess the explicit replacement intent mapping rather than demanding fixture parents return. No second pass is requested. Ordinary findings will be locally repaired and final bytes frozen; those repaired bytes will not be claimed externally re-reviewed PASS.
`;
add(paths.input,prompt);
const args=['--safe-mode','--model','claude-opus-5','--effort','high','--permission-mode','dontAsk','--tools','Read,Glob,Grep','--allowedTools','Read,Glob,Grep','--strict-mcp-config','--mcp-config','{"mcpServers":{}}','--disable-slash-commands','--no-chrome','--no-session-persistence','--autocompact','1M','--add-dir',index.runtime,'--output-format','stream-json','--verbose','-p'];
add(paths.start,JSON.stringify({status:'STARTING; not proof of a live process',startedAt:new Date().toISOString(),args,cliVersion:execFileSync('claude',['--version'],{encoding:'utf8'}).trim(),input:{path:paths.input,sha256:sha(prompt)},index:{path:indexPath,sha256:sha(readFileSync(indexPath))},annex:index.annex},null,2)+'\n');
const child=spawn('claude',args,{stdio:['pipe','pipe','pipe']});
console.log(JSON.stringify({event:'spawned',pid:child.pid,annexSha256:index.annex.sha256}));
let stdout='',stderr='',pending='',init=null,result=null,toolCalls=0,lastTool=null;
const timer=setInterval(()=>console.log(JSON.stringify({event:'review-heartbeat',at:new Date().toISOString(),pid:child.pid,toolCalls,lastTool,receivedBytes:Buffer.byteLength(stdout)})),30000);
child.stdout.on('data',b=>{stdout+=b;pending+=b;const lines=pending.split('\n');pending=lines.pop();for(const line of lines){let v;try{v=JSON.parse(line);}catch{continue;}
 if(v.type==='system'&&v.subtype==='init'){init=v;console.log(JSON.stringify({event:'init',model:v.model,tools:v.tools,mcp:v.mcp_servers,session_id:v.session_id}));if(v.model!=='claude-opus-5'||v.tools.some(t=>!['Read','Glob','Grep'].includes(t))||v.mcp_servers.length){stderr+='\nUnexpected model/tools/MCP';child.kill('SIGTERM');}}
 if(v.type==='assistant')for(const block of v.message?.content??[]){if(block.type==='tool_use'){toolCalls++;lastTool={name:block.name,path:block.input?.file_path??block.input?.path??null};if(!['Read','Glob','Grep'].includes(block.name)){stderr+='\nUnexpected tool request';child.kill('SIGTERM');}}}
 if(v.type==='result'){result=v;console.log(JSON.stringify({event:'result',subtype:v.subtype,is_error:v.is_error,session_id:v.session_id}));}
 }});
child.stderr.on('data',b=>{stderr+=b;});child.on('error',e=>{stderr+=String(e);});child.stdin.end(prompt);
child.on('close',(code,signal)=>{clearInterval(timer);let pinsUnchanged=true;try{verify();}catch(e){pinsUnchanged=false;stderr+='\n'+String(e);}
 add(paths.raw,stdout.endsWith('\n')?stdout:stdout+'\n');
 add(paths.result,JSON.stringify({code,signal,finishedAt:new Date().toISOString(),pinsUnchanged,init,result,stderr,toolCalls,lastTool,raw:{path:paths.raw,sha256:sha(readFileSync(paths.raw))},input:{path:paths.input,sha256:sha(readFileSync(paths.input))},annex:index.annex},null,2)+'\n');
 console.log(JSON.stringify({event:'closed',code,signal,pinsUnchanged,hasResult:!!result,resultPath:paths.result}));process.exitCode=code??1;
});
