// One substantive, zero-tool native Opus scope review. Files are created exclusively via apply_patch.
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {spawn,spawnSync,execFileSync} from "node:child_process";

const sha=b=>createHash("sha256").update(b).digest("hex");
const root="docs/reviews/internal-alpha/stage-04-claim-purpose-parent-scope";
const paths={input:`${root}-reviewed-input-20260910.md`,start:`${root}-review-start-20260910.json`,
  raw:`${root}-review-raw-20260910.ndjson`,result:`${root}-review-result-20260910.json`};
function add(path,content){
  assert.ok(!existsSync(path),`Never overwrite ${path}`);
  const p=`*** Begin Patch\n*** Add File: ${path}\n${content.replace(/\n$/u,"").split("\n").map(l=>"+"+l).join("\n")}\n*** End Patch\n`;
  const r=spawnSync("apply_patch",[],{input:p,encoding:"utf8",maxBuffer:4e6});
  assert.equal(r.status,0,r.stderr);
}
execFileSync(process.execPath,["docs/research/.stage-04-claim-purpose-scope-inputs.mjs"],{maxBuffer:2e6});
const ledgerPath="docs/research/stage-04-claim-purpose-parent-scope-inputs-20260910.json";
const ledger=JSON.parse(readFileSync(ledgerPath));
const included=[];
let bundle="# Single independent Stage-4 scope review input\n\n"+
  "You are the one substantive reviewer, model claude-opus-5, high effort. Address Boss first, then write the repository review in English.\n"+
  "Read this entire material scope packet and appended primary sources. You have NO TOOLS: do not request tools, write files, delegate, or claim you executed tests. All needed evidence follows.\n"+
  "Task: adversarially review the recommendation, not implement it. All [A] choices are PROPOSED, not accepted. Boss authorized preparation and this single review only.\n"+
  "Return severity-ranked findings with concrete source/packet locations and executable counterexample schedules where possible, minimal corrections, a complete material-choice disposition, and a clear verdict with P0/P1/P2/P3 counts.\n"+
  "Specifically attack six-purpose completeness; typed-parent minimality; source C and snapshot equality; no duplicated root claim selector; the explicit TWO extra deferred binding-to-W edges versus Decision47; required statement order; full XOR/raw counting/reverse retention; terminal state and retries; scope/claim epoch/deployment authority; preserving ordinary/lazy/FAILED and all six Decision60 DML paths; Stage8/9 exclusions.\n"+
  "Distinguish ordinary drafting repairs from a material decision required before implementation. Do not require a second review or routine digest approval; corrected bytes are not a re-reviewed PASS. Do not demand literal implementation proof from this scope-only artifact, but flag an unexecutable or incomplete proposed contract.\n"+
  "Give one substantive verdict only; no model fallback, additional reviewer or second review. Report any source omitted by this sealed input as an evidence limit rather than hallucinating it.\n\n";
function append(path,range){
  const bytes=readFileSync(path);let content=bytes.toString("utf8");
  if(range)content=content.split("\n").slice(range[0]-1,range[1]).join("\n")+"\n";
  const item={path,sourceSha256:sha(bytes),range:range??"full",includedBytes:Buffer.byteLength(content),includedSha256:sha(content)};
  included.push(item);
  bundle+=`\n## PRIMARY SOURCE: ${path}${range?` lines ${range[0]}–${range[1]}`:" (complete)"}\n\nSource SHA-256: ${item.sourceSha256}\n\n~~~~text\n${content}~~~~\n`;
}
append(ledger.packet.path);append(ledgerPath);append("AGENTS.md");append("docs/core-principles.md");
append("docs/research/stage-04-purpose-parent-scope-gap-20260910.md");
append("docs/decisions.md",[4076,4801]);append("docs/decisions.md",[6265,6401]);append("docs/decisions.md",[6501,6529]);
append("docs/specs/route-turn-authority.md",[780,955]);
append("docs/specs/route-turn-authority.md",[2299,2720]);
append("docs/specs/route-turn-authority.md",[5940,6160]);
append("docs/specs/route-turn-authority.md",[6316,6468]);
append("docs/specs/route-turn-authority.md",[7457,7505]);
append("docs/specs/route-turn-authority.md",[7555,7750]);
append("docs/specs/lifecycle.md",[65,182]);
append("docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md");
for(const name of ["session-mutation-v12-schema.ts","session-workspace-v12-schema.ts","session-retirement-v12-schema.ts",
  "session-startup-v12-schema.ts","session-lifecycle-v12-schema.ts","session-route-v12-schema.ts",
  "session-authority-v12-cross-guards.ts","session-execution-v12-schema.ts","session-proof-ledger-v12-schema.ts",
  "ordinary-admin-mutation-purposes-v12-schema.ts"])append(`${ledger.isolatedRuntime}/src/platform/${name}`);
append(`${ledger.isolatedRuntime}/src/scope-command-authority-schema-v12.ts`);
bundle+="\nEND OF COMPLETE SEALED REVIEW INPUT. Review the proposed scope now; do not request tools.\n";
add(paths.input,bundle);
const args=["--safe-mode","--model","claude-opus-5","--effort","high","--permission-mode","dontAsk",
  "--tools","","--strict-mcp-config","--mcp-config",'{"mcpServers":{}}',"--disable-slash-commands",
  "--no-session-persistence","--output-format","stream-json","--verbose","-p"];
add(paths.start,JSON.stringify({status:"STARTING; not proof of live process",command:"claude",args,
  cliVersion:execFileSync("claude",["--version"],{encoding:"utf8"}).trim(),
  input:{path:paths.input,sha256:sha(bundle),bytes:Buffer.byteLength(bundle)},included,
  constraints:"One substantive Opus review, zero built-in tools, no MCP, no fallback model, safe mode; runtime untouched"},null,2)+"\n");
console.log(JSON.stringify({event:"starting",inputBytes:Buffer.byteLength(bundle),sources:included.length,inputSha256:sha(bundle)}));
const child=spawn("claude",args,{stdio:["pipe","pipe","pipe"]});
console.log(JSON.stringify({event:"spawned",pid:child.pid}));
let stdout="",stderr="",pending="",init=null,result=null;
child.stdout.on("data",b=>{
  const s=b.toString();stdout+=s;pending+=s;
  const lines=pending.split("\n");pending=lines.pop();
  for(const l of lines){try{const v=JSON.parse(l);
    if(v.type==="system" && v.subtype==="init"){
      init=v;console.log(JSON.stringify({event:"init",model:v.model,tools:v.tools,mcp:v.mcp_servers,session_id:v.session_id}));
      if(v.model!=="claude-opus-5" || v.tools.length || v.mcp_servers.length){stderr+="\nRejected unexpected model/tools/MCP";child.kill("SIGTERM");}
    }
    if(v.type==="result"){result=v;console.log(JSON.stringify({event:"result",is_error:v.is_error,subtype:v.subtype,session_id:v.session_id}));}
  }catch{}}
});
child.stderr.on("data",b=>{stderr+=b.toString();});
child.stdin.end(bundle);
child.on("error",e=>{stderr+=String(e);});
child.on("close",(code,signal)=>{
  add(paths.raw,stdout.endsWith("\n")?stdout:stdout+"\n");
  add(paths.result,JSON.stringify({code,signal,init,result,stderr,raw:{path:paths.raw,sha256:sha(readFileSync(paths.raw))},
    input:{path:paths.input,sha256:sha(readFileSync(paths.input))}},null,2)+"\n");
  console.log(JSON.stringify({event:"closed",code,signal,resultPath:paths.result,hasResult:!!result}));
  process.exitCode=code??1;
});
