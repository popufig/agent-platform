import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const original=readFileSync(root+'.stage-05-a-u13-database-20260922.test.mjs','utf8');assert.equal(hash(original),'82b6698c93d9d799309cbbb5432191fdef0c552853b55e47fd7501076054994a');
let prefix=original.slice(0,original.indexOf("test('explicit mechanical"));assert(prefix.length>0);
prefix=prefix.replaceAll('.stage-05-a-u13-database-draft-20260922.ts','.stage-05-a-u13-final-role-draft-20260923.ts');
prefix=prefix.replace('async function evaluate(text=source,instrument=false){',`async function evaluate(text=source,instrument=false){
 text=text.replace('outcome=await runAU13FinalFileCandidate(record.restore.targetRoot,record.binding);','outcome=await testFinalDispatch(record.restore.targetRoot,record.binding);');
 text+=\`\nlet finalDispatch=null;export const fileCalls=[];
 export function setFileDispatch(fn){finalDispatch=fn;}
 async function testFinalDispatch(...args){fileCalls.push(args);return finalDispatch===null?runAU13FinalFileCandidate(...args):finalDispatch(...args);}
 export function inspectTestAttachment(value){return aU13FinalFileAttachmentsCandidate.get(value);}\n\`;
`);
prefix=prefix.replace('async function graph(t){',`async function graph(t){
 const fileRoot=await fs.mkdtemp('/private/tmp/a-u13-final-role-');t.after(()=>fs.rm(fileRoot,{recursive:true,force:true}));await fs.chmod(fileRoot,0o700);await fs.mkdir(fileRoot+'/bindings',{mode:0o700});
`);
prefix=prefix.replace("targetRoot:'/target'","targetRoot:fileRoot");
prefix=prefix.replace(' return {...h,binding,restore};',` await fs.writeFile(fileRoot+'/bindings/'+binding.bindingId+'.v4.json',binding.envelopeBytes,{mode:0o600});
 return {...h,binding,restore,fileRoot};`);
prefix=prefix.replace('function file(x){return x.owner.claimFinalFile(x.correlation,x.operation);}\n','');
const text=prefix+'\n'+readFileSync(root+'.stage-05-a-u13-final-role-test-body-20260923.mjs','utf8'),path=root+'.stage-05-a-u13-final-role-20260923.test.mjs';
const inheritedSource=readFileSync(root+'.stage-05-a-u13-file-20260922.test.mjs','utf8');assert.equal(hash(inheritedSource),'b07dabff86dad062561a4de76b4344c5cf334bbc41b835440b14ed9e05f46a95');
const inherited='// Exact private file tests on the final-role successor; only source/renderer paths change.\n'+inheritedSource.replaceAll('.stage-05-a-u13-file-draft-20260922.ts','.stage-05-a-u13-final-role-draft-20260923.ts').replaceAll('.stage-05-a-u13-file-render-20260922.mjs','.stage-05-a-u13-final-role-render-20260923.mjs').replace("assert(source.startsWith(readFileSync(root+'.stage-05-a-u13-database-draft-20260922.ts','utf8')));", "assert(source.includes(readFileSync(root+'.stage-05-a-u13-file-body-20260922.ts','utf8')));");
const inheritedPath=root+'.stage-05-a-u13-final-file-inherited-20260923.test.mjs';
for(const [p,bytes]of [[path,text],[inheritedPath,inherited]]){
 if(process.argv.includes('--check')||existsSync(p))assert.equal(readFileSync(p,'utf8'),bytes);
 else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+p+'\n'+bytes.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
}
console.log(JSON.stringify({path,sha256:hash(text),inherited:{path:inheritedPath,sha256:hash(inherited)}}));
