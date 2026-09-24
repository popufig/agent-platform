// Exact private file tests on the final-role successor; only source/renderer paths change.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createCanonicalBindingV4,deploymentBindingV4ProductSetDigest} from '../../skeleton/runtime/src/deployment-binding-v4.ts';
const root='docs/research/',path=root+'.stage-05-a-u13-final-role-draft-20260923.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const members=[{agent_id:'agt_'+'A'.repeat(22),agent_key:'agent-a',assets:[],config_version:1,configuration_digest:'sha256:'+'3'.repeat(64),daemon_port:4100,org_id:'org-alpha',resolved_bundle_digest:'sha256:'+'4'.repeat(64),session_id:'ses_'+'B'.repeat(22),session_key:'session-a',slot_id:'slot-a',slot_ordinal:0,web_port:5100}];
const binding=createCanonicalBindingV4({configured_image_reference:'registry.example/agent-runtime@sha256:'+'a'.repeat(64),daemon_container_port:9090,document_version:4,fleet_owner:'f'.repeat(32),scope_id:'f'.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
const instrumentation=`
 const trace=[],handles=[],counts=new Map();let cuts=new Map(),mutation=async()=>{},readLimit=Infinity;
 const kind=p=>p.endsWith('.v4.json')?'file':p.endsWith('/bindings')?'bindings':'root';
 async function hit(where){trace.push(where);await mutation(where);if(cuts.has(where))throw cuts.get(where);}
 async function call(name,fn){const n=(counts.get(name)||0)+1;counts.set(name,n);const label=name+':'+n;await hit(label+':before');const result=await fn();await hit(label+':after');return result;}
 const aU13FileFsCandidate={
 realpath(p){return call('realpath:'+kind(p),()=>aU13NativeFsCandidate.realpath(p));},
 lstat(p,o){return call('lstat:'+kind(p),()=>aU13NativeFsCandidate.lstat(p,o));},
 async open(p,flags){const k=kind(p);const handle=await call('open:'+k,async()=>{const h=await aU13NativeFsCandidate.open(p,flags);handles.push(h);return h;});return {
 stat(o){return call('stat:'+k,()=>handle.stat(o));},
 read(buffer,offset,length,position){return call('read:'+k,()=>handle.read(buffer,offset,Math.min(length,readLimit),position));},
 close(){return call('close:'+k,()=>handle.close());},
 };}
 };
 export {trace};export function setCuts(entries){cuts=new Map(entries);}export function setMutation(fn){mutation=fn;}export function setReadLimit(n){readLimit=n;}
 export async function releaseTestHandles(){for(const h of handles)try{await h.close();}catch{}}
`;
let serial=0;
async function load(t,text=source){
 text=text.replace('const aU13FileFsCandidate=aU13NativeFsCandidate;',instrumentation);
 for(const f of ['.stage-05-model-origin-draft-20260922.ts','.stage-05-frame-auth-literal-draft-20260921.ts'])text=text.replaceAll("'./"+f+"'",JSON.stringify(pathToFileURL(resolve(root+f)).href));
 text=text.replaceAll("'../../skeleton/runtime/src/deployment-binding-v4.ts'",JSON.stringify(pathToFileURL(resolve('skeleton/runtime/src/deployment-binding-v4.ts')).href)).replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 const api=await import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {runAU13FinalFileCandidate,AU13FinalFileMismatchCandidate};\n// '+serial++).toString('base64'));t.after(()=>api.releaseTestHandles());return api;
}
async function fixture(t){const parent=await fs.mkdtemp('/private/tmp/a-u13-final-'),dir=join(parent,'root'),bindings=join(dir,'bindings'),file=join(bindings,binding.bindingId+'.v4.json');t.after(()=>fs.rm(parent,{recursive:true,force:true}));await fs.mkdir(bindings,{recursive:true,mode:0o700});await fs.chmod(dir,0o700);await fs.chmod(bindings,0o700);await fs.writeFile(file,binding.envelopeBytes,{mode:0o600});return {parent,dir,bindings,file};}
const run=(a,x,b=binding)=>a.runAU13FinalFileCandidate(x.dir,b);
function mismatch(a,r){assert.equal(r.failed,true);assert(r.primary instanceof a.AU13FinalFileMismatchCandidate);}
const closes=a=>a.trace.filter(s=>/^close:.*:before$/.test(s));
test('exact private successor, read-only bounded operations, no exported file/ledger API and strict types',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-u13-final-role-render-20260923.mjs','--check']);assert(source.includes(readFileSync(root+'.stage-05-a-u13-file-body-20260922.ts','utf8')));
 const body=readFileSync(root+'.stage-05-a-u13-file-body-20260922.ts','utf8');assert(!/readFile|writeFile|\.chmod|\.mkdir|\.rename|\.link\(|\.unlink|\.rm\(|\.sync\(|new Better|\.prepare\(|export /.test(body));assert(body.includes('Buffer.alloc(expected.length+1)'));assert(body.includes('O_NONBLOCK'));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('real owner-only exact v4 file passes and closes file/bindings/root once without content changes',async t=>{
 const x=await fixture(t),a=await load(t),before=await fs.stat(x.file,{bigint:true}),r=await run(a,x);assert.deepEqual(r,{failed:false,primary:undefined,cleanup:[]});assert(Object.isFrozen(r)&&Object.isFrozen(r.cleanup));assert.deepEqual(closes(a),['close:file:1:before','close:bindings:1:before','close:root:1:before']);const after=await fs.stat(x.file,{bigint:true});assert.equal(before.mtimeNs,after.mtimeNs);assert.equal(before.ctimeNs,after.ctimeNs);assert.deepEqual(await fs.readFile(x.file),binding.envelopeBytes);
});
test('forged canonical binding and malformed root reject before filesystem activity',async t=>{
 const x=await fixture(t);for(const [dir,b]of [[x.dir,{...binding}],['relative',binding],[x.dir+'/',binding],[x.dir+'/../root',binding],['/',binding],[x.dir+'\0',binding]]){const a=await load(t),r=await run(a,{dir},b);assert(r.failed);assert(r.primary instanceof TypeError);assert.deepEqual(a.trace,[]);}
});
test('missing exact file fails without alias fallback or repair, and only owned directories close',async t=>{
 const x=await fixture(t);await fs.rename(x.file,join(x.bindings,'active'));const a=await load(t),r=await run(a,x);assert(r.failed);assert.equal(r.primary.code,'ENOENT');assert.deepEqual(closes(a),['close:bindings:1:before','close:root:1:before']);assert.deepEqual(await fs.readdir(x.bindings),['active']);
});
test('root/bindings/file modes reject including special permission bits',async t=>{
 for(const [field,mode]of [['dir',0o750],['bindings',0o755],['file',0o640],['file',0o4600]]){const x=await fixture(t);await fs.chmod(x[field],mode);assert.equal((await fs.lstat(x[field])).mode&0o7777,mode,'native fixture mode '+field+' '+mode.toString(8));const a=await load(t);mismatch(a,await run(a,x));}
});
test('root ancestor alias, bindings symlink and file symlink all reject',async t=>{
 for(const kind of ['ancestor','bindings','file']){const x=await fixture(t),a=await load(t);if(kind==='ancestor'){await fs.symlink(x.parent,join(x.parent,'alias'));mismatch(a,await run(a,{dir:join(x.parent,'alias','root')}));}else{await fs.rename(x[kind],x[kind]+'.real');await fs.symlink(x[kind]+'.real',x[kind]);mismatch(a,await run(a,x));}}
});
test('directory, FIFO and hard-linked file reject before a file open',async t=>{
 for(const kind of ['directory','fifo','hardlink']){const x=await fixture(t),a=await load(t);if(kind==='hardlink')await fs.link(x.file,join(x.bindings,'extra'));else{await fs.unlink(x.file);if(kind==='directory')await fs.mkdir(x.file,{mode:0o600});else execFileSync('mkfifo',[x.file]);}mismatch(a,await run(a,x));assert(!a.trace.some(s=>s.startsWith('open:file:')));}
});
test('empty, oversized and wrong-length file reject before allocation/read',async t=>{
 for(const size of [0,12*1024*1024+1,binding.envelopeBytes.length+1]){const x=await fixture(t);await fs.truncate(x.file,size);const a=await load(t);mismatch(a,await run(a,x));assert(!a.trace.some(s=>s.startsWith('read:')||s.startsWith('open:file:')));}
});
test('same-length differing bytes fail exact comparison',async t=>{
 const x=await fixture(t),bytes=binding.envelopeBytes;bytes[bytes.length-2]^=1;await fs.writeFile(x.file,bytes);const a=await load(t);mismatch(a,await run(a,x));assert.equal(closes(a).length,3);
});
test('bounded partial reads complete, premature EOF and sentinel growth reject',async t=>{
 const x=await fixture(t),a=await load(t);a.setReadLimit(7);assert.equal((await run(a,x)).failed,false);assert(a.trace.filter(s=>s.startsWith('read:')&&s.endsWith(':before')).length>2);
 for(const action of ['shrink','grow']){const y=await fixture(t),b=await load(t);b.setMutation(async at=>{if(at==='read:file:1:before'){if(action==='shrink')await fs.truncate(y.file,0);else await fs.appendFile(y.file,'extra');}});mismatch(b,await run(b,y));assert.equal(closes(b).length,3);}
});
test('same-byte inode replacement before open and directory replacement during read are detected',async t=>{
 const x=await fixture(t),a=await load(t);a.setMutation(async at=>{if(at==='open:file:1:before'){await fs.rename(x.file,x.file+'.old');await fs.writeFile(x.file,binding.envelopeBytes,{mode:0o600});}});mismatch(a,await run(a,x));
 const y=await fixture(t),b=await load(t);b.setMutation(async at=>{if(at==='read:file:1:after'){await fs.rename(y.bindings,y.bindings+'.old');await fs.mkdir(y.bindings,{mode:0o700});await fs.writeFile(y.file,binding.envelopeBytes,{mode:0o600});}});mismatch(b,await run(b,y));assert.equal(closes(b).length,3);
});
test('owner mismatch is rejected against genuine native stats without changing process/file uid',async t=>{
 const x=await fixture(t),a=await load(t,source.replace('return process.getuid();','return process.getuid()+1;'));mismatch(a,await run(a,x));assert(!a.trace.some(s=>s.startsWith('open:')));
});
test('every observable native failure preserves exact primary and attempts all already-owned cleanup',async t=>{
 const x=await fixture(t),positive=await load(t);assert.equal((await run(positive,x)).failed,false);
 // A rejected native open has not handed ownership to the caller; after-open throws
 // are excluded because that instrumentation would hide a successfully opened handle.
 const cuts=positive.trace.filter(s=>!/^open:.*:after$/.test(s));
 for(const where of cuts){const a=await load(t),primary=Object.freeze({where});a.setCuts([[where,primary]]);const r=await run(a,x);assert(r.failed,where);assert.equal(r.primary,primary,where);const opened=a.trace.filter(s=>/^open:.*:after$/.test(s)).map(s=>s.split(':')[1]);assert.deepEqual(closes(a),opened.reverse().map(k=>'close:'+k+':1:before'),where);assert.equal(new Set(closes(a)).size,closes(a).length);}
});
test('falsy semantic primary survives three cleanup failures; otherwise first cleanup failure wins',async t=>{
 for(const primary of [undefined,null,false,0,'',Object.freeze({semantic:true})]){const x=await fixture(t),a=await load(t),errors=[Object.freeze({file:1}),null,0];a.setCuts([['read:file:1:before',primary],['close:file:1:before',errors[0]],['close:bindings:1:before',errors[1]],['close:root:1:before',errors[2]]]);const r=await run(a,x);assert(r.failed);assert(Object.is(r.primary,primary));assert.deepEqual(r.cleanup.map(e=>e.error),errors);assert.deepEqual(r.cleanup.map(e=>e.edge),['file','bindings','root']);assert(r.cleanup.every(Object.isFrozen));}
 const x=await fixture(t),a=await load(t);a.setCuts([['close:file:1:before',undefined],['close:bindings:1:before',false],['close:root:1:before',0]]);const r=await run(a,x);assert(r.failed);assert.equal(r.primary,undefined);assert.equal(r.cleanup.length,3);
});
test('three executed omission mutants expose byte equality, canonical root and real-owner checks',async t=>{
 const x=await fixture(t),bytes=binding.envelopeBytes;bytes[bytes.length-2]^=1;await fs.writeFile(x.file,bytes);const noBytes=await load(t,source.replace('used===expected.length&&bytes.subarray(0,used).equals(expected)','used===expected.length'));assert.equal((await run(noBytes,x)).failed,false);
 const y=await fixture(t);await fs.symlink(y.parent,join(y.parent,'alias'));const canonical="aU13FileRequireCandidate(await aU13FileFsCandidate.realpath(root)===root);";assert.equal(source.split(canonical).length,3);const noCanonical=await load(t,source.replaceAll(canonical,''));assert.equal((await run(noCanonical,{dir:join(y.parent,'alias','root')})).failed,false);
 const z=await fixture(t),noOwner=await load(t,source.replace('return process.getuid();','return process.getuid()+1;').replaceAll('stat.uid===uid&&',''));assert.equal((await run(noOwner,z)).failed,false);
});
