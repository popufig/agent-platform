// One substantive read-only native Opus review of the complete frozen annex.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const prefix='docs/reviews/internal-alpha/stage-04-complete-annex';
const paths={input:prefix+'-reviewed-input-20260914.md',start:prefix+'-review-start-20260914.json',raw:prefix+'-review-raw-20260914.ndjson',result:prefix+'-review-result-20260914.json'};
for(const p of Object.values(paths))assert.equal(existsSync(p),false,p);
const indexPath='docs/research/stage-04-complete-source-and-test-annex-20260914-r1.json';
const index=JSON.parse(readFileSync(indexPath));
function verify(){
 assert.equal(sha(readFileSync(index.annex.path)),index.annex.sha256);
 const annex=readFileSync(index.annex.path);
 for(const p of index.postimages){assert.equal(sha(annex.subarray(p.sourceStartByte,p.sourceStartByte+p.bytes)),p.sha256,p.path);assert.equal(sha(readFileSync(p.candidatePath)),p.sha256,p.path);}
 for(const p of index.context)assert.equal(sha(readFileSync(p.path)),p.sha256,p.path);
 for(const p of index.candidate)assert.equal(sha(readFileSync(index.runtime+'/'+p.path)),p.sha256,p.path);
 for(const p of index.baseline)assert.equal(sha(readFileSync('skeleton/runtime/'+p.path)),p.sha256,p.path);
}
function add(path,s){assert.equal(existsSync(path),false);assert.ok(s.endsWith('\n'));const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);}
verify();
const prompt=`Boss, perform the ONE independent substantive complete-annex review, in English, using claude-opus-5 at high effort. Do not implement or edit anything. You have ONLY Read, Glob and Grep. Never request Bash, writes, subprocesses, a subagent, MCP, external services, model fallback or another reviewer. Read only this repository and the explicitly named isolated runtime. No credentials or home configuration are review inputs.

Complete frozen annex: ${index.annex.path}
SHA-256: ${index.annex.sha256}; ${index.annex.bytes} bytes; ${index.annex.lf} LF.
Exact byte-offset/postimage/baseline/context index: ${indexPath}
Isolated complete candidate: ${index.runtime}
Repository skeleton/runtime is the PRESERVED PREIMPLEMENTATION BASELINE, NOT the reviewed candidate.
All ${index.postimages.length} source/test/config/tooling literal bodies are present in the annex. The index points to exact corresponding candidate files, verified identical before invocation. Read the annex preface and index, then read all non-generated changed source/test/config/tooling files completely in chunks. For the 5.7 MB generated manifest, audit the independent generator, source-backed metadata and negative checks and inspect its complete available literal output as needed; report the exact extent actually read. Do not pretend a truncated Read response is complete. You may read relevant unchanged predecessors from the candidate and indexed scope/spec documents in the repository.

Read AGENTS.md and docs/core-principles.md fully. Accepted decisions are docs/decisions.md #57–#60, #62, #65 and #66 (plus predecessors where implicated); scope packets and source hashes are in index.context. Boss delegates routine SHA acceptance and requires one Claude model, not two. A1–A4, complete physical parents and bounded state projections are ACCEPTED; do not reopen them merely because old text disagrees. Stage 4 owns physical schema/B1/B2/B3/fixed ports, NOT production providers/openers/global classifier/publisher or Stage-8/9 operational APIs.

Latest exact candidate evidence (independently executed by the implementation agent, NOT by you):
- docs/research/stage-04-commit-keys-aggregate-drafting-result-20260912-r46.json: 2114/2114, 57 files, zero skip/todo, unchanged input pins.
- docs/research/stage-04-commit-keys-typecheck-drafting-result-20260912-r44.json: strict 57-entry typecheck passed.
- docs/research/stage-04-frozen-stage1-stage2-retained-drafting-result-20260912-r2.json: 225/225, 24 unique files; complete Stage2 and publication contribution included.
- docs/research/stage-04-frozen-stage3-retained-drafting-result-20260912-r1.json: 115/115, 9 files, unchanged frozen production outputs.
- docs/research/stage-04-commit-keys-inventory-20260912-r24.json: both drivers 570 objects/83 tables/249 compiled DML, no FK/key gaps, zero data changes.
- docs/research/stage-04-active-physical-manifest-generation-20260912-r9.json: 1700 exact positions and six fail-closed mutation controls.
- both complete TypeScript projects passed after restoration of all missing unchanged baseline files; preface explicitly supersedes the old Stage1 compilation manifest, not its production API.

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
