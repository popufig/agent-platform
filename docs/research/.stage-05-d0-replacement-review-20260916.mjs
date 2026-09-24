// Freeze and run exactly one read-only native Opus review of the new proposal.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync, spawn } from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=path=>{const b=readFileSync(path);return {path,sha256:sha(b),bytes:b.length,lf:b.filter(x=>x===10).length};};
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
function add(path,s){assert.equal(existsSync(path),false,path);assert.ok(s.endsWith('\n'));const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);}
const packet='docs/research/stage-05-d0-replacement-topology-packet-20260916-r1.md';
const indexPath='docs/research/stage-05-d0-replacement-review-index-20260916-r1.json';
const prefix='docs/reviews/internal-alpha/stage-05-d0-replacement';
const paths={prompt:prefix+'-review-input-20260916.md',start:prefix+'-review-start-20260916.json',raw:prefix+'-review-raw-20260916.ndjson',result:prefix+'-review-result-20260916.json'};
const predecessorPath='docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json';
const predecessor=JSON.parse(readFileSync(predecessorPath));
const parents=[
 'successor-registry-admin-literal-completion-choice-packet.md',
 'final-v12-cross-owner-native-snapshot-topology-confirmation-packet.md',
 'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',
 'final-v12-physical-source-b3-root-prerequisite-confirmation-packet.md',
 'final-v12-t1-r-configured-frame-seam-confirmation-packet.md',
 'final-v12-r-invocation-joint-session-fence-topology-confirmation-packet.md',
 'final-v12-r-pi-a-r-outer-factory-provenance-confirmation-packet.md',
 'stage-order-dependency-cycle-correction-confirmation-packet-20260902.md',
 'final-v12-joint-provider-owner-contract-physical-postimage-choice-preparation.md',
 'stage-05-remote-recovery-audit-20260916.json',
 'stage-05-frozen-entry-and-choice-ledger-20260916.md',
 'stage-05-prepare-snapshot-diagnostic-20260916-r1.json',
 'final-v12-r-configured-classifier-static-dispatch-topology-confirmation-packet.md'
].map(p=>'docs/research/'+p);
const context=[
 'AGENTS.md','docs/core-principles.md','docs/decisions.md','docs/falsified.md',
 'docs/specs/route-turn-authority.md','docs/specs/durable-store.md','docs/specs/lifecycle.md',
 'docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md',
 'docs/handoffs/stage-04-to-stage-05-20260916.md','docs/handoffs/stage-05-authority-recovery-checkpoint-20260916.md',
 'docs/reviews/internal-alpha/execution-stage-04-completion-20260916.md',predecessorPath,...parents
];
const missing=[
 'docs/research/final-v12-r-configured-classifier-static-dispatch-topology-confirmation-packet-20260901.md',
 'docs/research/final-v12-r-configured-classifier-static-dispatch-topology-acceptance-receipt-20260902.md',
 'docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md'
];
let index;
function verify(){
 for(const p of [index.packet,...index.context])assert.equal(sha(readFileSync(p.path)),p.sha256,p.path);
 for(const p of index.runtime){assert.equal(sha(readFileSync('skeleton/runtime/'+p.path)),p.sha256,p.path);}
 for(const p of missing)assert.equal(existsSync(p),false,p);
 assert.equal(git('branch','--show-current'),index.branch);
 assert.equal(git('rev-parse','HEAD'),index.head);
 assert.equal(sha(readFileSync(git('rev-parse','--git-path','index'))),index.indexSha256);
}
if(process.argv.includes('--freeze')){
 index={status:'PROPOSAL ONLY; not accepted or implemented',createdAt:new Date().toISOString(),packet:pin(packet),branch:git('branch','--show-current'),head:git('rev-parse','HEAD'),indexSha256:sha(readFileSync(git('rev-parse','--git-path','index'))),preservedGitStatus:execFileSync('git',['status','--porcelain=v1','--untracked-files=all'],{encoding:'utf8'}),context:context.map(pin),runtime:predecessor.candidate,missing};
 assert.equal(index.branch,'feat/assistant-ui-agent-messaging');assert.equal(index.head,'0d6c56d9bf17a468300880ee98086d32f1b72a3d');assert.equal(index.indexSha256,'405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b');
 verify();add(indexPath,JSON.stringify(index,null,2)+'\n');console.log(JSON.stringify({frozen:pin(indexPath),packet:index.packet,runtimePins:index.runtime.length,contextPins:index.context.length}));process.exit(0);
}
index=JSON.parse(readFileSync(indexPath));verify();
if(process.argv.includes('--verify')){console.log(JSON.stringify({status:'PASS',packet:index.packet,runtimePins:index.runtime.length,contextPins:index.context.length}));process.exit(0);}
assert.ok(process.argv.includes('--review'),'explicit --review required');
for(const p of Object.values(paths))assert.equal(existsSync(p),false,p);
const prompt=`Boss, perform the ONE substantive independent review of this NEW D0 replacement proposal, in English. This is a topology/material preparation review, not implementation or a repeat of Stage4. Use only Read, Glob, Grep; no Bash, writes, subprocess, subagent, MCP, external service or second/fallback reviewer. Read only repository documents/source relevant to this review, never credentials/home configuration.

Frozen packet: ${packet}
SHA-256 ${index.packet.sha256}; ${index.packet.lf} LF / ${index.packet.bytes} bytes.
Frozen input and preserved-runtime index: ${indexPath}
Read the packet completely (do not treat truncated Read output as complete), AGENTS.md and core principles fully, the current Decisions #56–#58 and #62, and the indexed accepted C3/native/order/physical/frame/A0/B0 inputs needed to challenge EVERY proposed constraint. Inspect the Stage5 plan and current frozen Stage4 receipt/manifest boundary; record any incomplete coverage honestly. The 427-line undated D0 is EXCLUDED by Decision #56 S0-10, not authority. Accepted dated D0 packet/receipt/review plus Stage0 completion receipt are absent. The missing originals cannot be reconstructed from a stale draft or summary. New RD01–RD12/DR01–DR12 are NEW proposals, not recovered old text or proof of equivalence.

Boss authorized only: 同意准备新的 D0 替代包并做单次 Opus 审查，明确保留历史证据缺失事实。
No material acceptance, Stage5 implementation, historical PASS or resumed goal is claimed. Current product goal reports BLOCKED; in-turn authorized work is permitted but there is no available resume operation. Decision #62 delegates routine SHA administration, NOT genuine new material choices. One review only: ordinary findings will receive local disposition and final new bytes, not an externally re-reviewed PASS.

Attack: historical evidence laundering; whether prospective replacement can safely unblock the narrow topology dependency without fabricating Stage0 evidence; exact configured role mint vs R statement/association ownership; sole raw ingress/no retention; configured-to-R static edge and no reverse dependency; zero-argument mint cardinality and receiver rules; first foreign association and caller-stack limitations; bind-before-prepare; acceptance-vs-publication sequencing; no implied F03 choice; F04/F11/F12 command/retire/error precedence; honest method-specific dispatch and full atomic F18 holds; retained C3 declarations and seven providers; adequate NEW twelve-category source/runtime RED lower bound vs lost historical rows; no root/publisher/opener/Stage8/9 scope pull-forward. Distinguish a logical gap repair from a genuinely new material selection requiring Boss.

Stage4 runtime is preserved, not a new candidate. Its reported first aggregate failed3/3156; later fresh3156/3156 is not causal repair. Same-process mixed writers failed2/4 exclusion; cross-process4/4 not repair. Two TS projects not whole tree; synthetic effects not authenticated external effects. The58 prepare/snapshot diagnostic is not F07/native-gate/production evidence. Do not demand legacy fixture parents return or silently grant future mixed-writer credit.

Return one severity-ranked review with concrete file:line evidence, counterexample traces, minimal recommended repairs, counts P0/P1/P2/P3 and a verdict on this proposal (not implementation). Explicitly state unread/truncated evidence, 3–5 likely failure points, and any authority blockers. No second pass requested.
`;
add(paths.prompt,prompt);
const args=['--safe-mode','--model','claude-opus-5','--effort','high','--permission-mode','dontAsk','--tools','Read,Glob,Grep','--allowedTools','Read,Glob,Grep','--strict-mcp-config','--mcp-config','{"mcpServers":{}}','--disable-slash-commands','--no-chrome','--no-session-persistence','--autocompact','1M','--output-format','stream-json','--verbose','-p'];
add(paths.start,JSON.stringify({status:'STARTING; not proof of live process',startedAt:new Date().toISOString(),args,cliVersion:execFileSync('claude',['--version'],{encoding:'utf8'}).trim(),packet:index.packet,index:pin(indexPath),prompt:pin(paths.prompt)},null,2)+'\n');
const child=spawn('claude',args,{stdio:['pipe','pipe','pipe']});
console.log(JSON.stringify({event:'spawned',pid:child.pid,packet:index.packet}));
let stdout='',stderr='',pending='',init=null,result=null,toolCalls=0,lastTool=null;
const timer=setInterval(()=>console.log(JSON.stringify({event:'heartbeat',at:new Date().toISOString(),pid:child.pid,toolCalls,lastTool,receivedBytes:Buffer.byteLength(stdout)})),30000);
child.stdout.on('data',b=>{stdout+=b;pending+=b;const lines=pending.split('\n');pending=lines.pop();for(const line of lines){let v;try{v=JSON.parse(line);}catch{continue;}
 if(v.type==='system'&&v.subtype==='init'){init=v;console.log(JSON.stringify({event:'init',model:v.model,tools:v.tools,mcp:v.mcp_servers,session_id:v.session_id}));if(v.model!=='claude-opus-5'||v.tools.some(t=>!['Read','Glob','Grep'].includes(t))||v.mcp_servers.length){stderr+='\nUnexpected model/tools/MCP';child.kill('SIGTERM');}}
 if(v.type==='assistant')for(const block of v.message?.content??[]){if(block.type==='tool_use'){toolCalls++;lastTool={name:block.name,path:block.input?.file_path??block.input?.path??null};if(!['Read','Glob','Grep'].includes(block.name)){stderr+='\nUnexpected tool request';child.kill('SIGTERM');}}}
 if(v.type==='result'){result=v;console.log(JSON.stringify({event:'result',subtype:v.subtype,is_error:v.is_error,session_id:v.session_id}));}
}});
child.stderr.on('data',b=>{stderr+=b;});child.on('error',e=>{stderr+=String(e);});child.stdin.end(prompt);
child.on('close',(code,signal)=>{clearInterval(timer);let pinsUnchanged=true;try{verify();}catch(e){pinsUnchanged=false;stderr+='\n'+String(e);}
 add(paths.raw,stdout.endsWith('\n')?stdout:stdout+'\n');
 add(paths.result,JSON.stringify({code,signal,finishedAt:new Date().toISOString(),pinsUnchanged,init,result,stderr,toolCalls,lastTool,raw:pin(paths.raw),prompt:pin(paths.prompt),packet:index.packet,index:pin(indexPath)},null,2)+'\n');
 console.log(JSON.stringify({event:'closed',code,signal,pinsUnchanged,hasResult:!!result,resultPath:paths.result}));process.exitCode=code??1;
});
