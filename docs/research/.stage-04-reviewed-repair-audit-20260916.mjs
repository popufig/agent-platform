// Explicit, append-only candidate audit; no source application or implicit package acquisition.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const [runtimeArg,parserArg,revision]=process.argv.slice(2);
assert.match(revision??'',/^r[1-9][0-9]*$/u);
const runtime=resolve(runtimeArg),parser=resolve(parserArg),repo=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
assert.match(runtime,/^\/tmp\/agent-platform-stage4-[a-zA-Z0-9./-]+\/skeleton\/runtime$/u);
const destination=repo+'/docs/research/stage-04-reviewed-repair-audit-20260916-'+revision+'.json';
assert.equal(existsSync(destination),false);
const hash=b=>createHash('sha256').update(b).digest('hex');
const pins=()=>execFileSync('rg',['--files','--hidden','-g','!node_modules','-g','!dist'],{cwd:runtime,encoding:'utf8'})
 .trim().split('\n').sort().map(path=>({path,sha256:hash(readFileSync(runtime+'/'+path))}));
const tooling=['.stage-04-expand-active-physical-manifest-20260916.mjs','.stage-04-manifest-contract-exhaustiveness-20260916.mjs','.stage-04-commit-keys-inventory.mjs'];
const toolingPins=()=>tooling.map(name=>({path:'docs/research/'+name,sha256:hash(readFileSync(repo+'/docs/research/'+name))}));
const inputPins=pins(),inputToolingPins=toolingPins(),startedAt=new Date().toISOString(),checks=[];
const run=(name,args)=>{
 const startedAt=new Date().toISOString();
 const r=spawnSync(process.execPath,args,{cwd:runtime,encoding:'utf8',maxBuffer:40*1024*1024});
 checks.push({name,args,startedAt,finishedAt:new Date().toISOString(),exitCode:r.status,stdout:r.stdout,stderr:r.stderr});
 console.log(JSON.stringify({name,exitCode:r.status}));
};
run('complete retained TypeScript project',['node_modules/typescript/bin/tsc','--noEmit']);
run('complete Stage 3/4 TypeScript project',['node_modules/typescript/bin/tsc','--noEmit','-p','tsconfig.stages-03-04.json']);
run('patch-free network-free byte-identical manifest regeneration',['--import','tsx',repo+'/docs/research/'+tooling[0],runtime,parser,'--check']);
run('independent AST source contract exhaustiveness',['--import','tsx',repo+'/docs/research/'+tooling[1],runtime,parser]);
run('both-driver complete physical inventory and statement preparation',['--import','tsx',repo+'/docs/research/'+tooling[2],runtime,'--cross-guards-draft']);
for(const [name,path] of [
 ['retained Stages 1/2','stage-04-frozen-stage1-stage2-retained-drafting-result-20260912-r2.json'],
 ['retained Stage 3','stage-04-frozen-stage3-retained-drafting-result-20260912-r1.json'],
]){
 const old=JSON.parse(readFileSync(repo+'/docs/research/'+path));
 const files=old.args.filter(a=>a.startsWith('src/')&&a.endsWith('.test.ts'));
 assert.equal(new Set(files).size,files.length);
 run(name,['--import','tsx','--test','--test-reporter=tap',...files]);
}
const outputPins=pins(),outputToolingPins=toolingPins();
const inputsUnchanged=JSON.stringify(inputPins)===JSON.stringify(outputPins)&&JSON.stringify(inputToolingPins)===JSON.stringify(outputToolingPins);
const passed=inputsUnchanged&&checks.every(c=>c.exitCode===0);
const result={status:passed?'ISOLATED CANDIDATE AUDIT PASS; NOT FORMAL IMPLEMENTATION OR STAGE COMPLETION':'ISOLATED CANDIDATE AUDIT REQUIRES REPAIR',
 runtime,node:process.execPath,nodeVersion:process.versions.node,parser,startedAt,finishedAt:new Date().toISOString(),inputPins,outputPins,inputToolingPins,outputToolingPins,inputsUnchanged,checks};
const body=JSON.stringify(result,null,2)+'\n';
const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+destination+'\n'+body.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});
assert.equal(r.status,0,r.stderr);console.log(JSON.stringify({destination,passed,inputsUnchanged}));
process.exitCode=passed?0:1;
