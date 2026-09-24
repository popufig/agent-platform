// Preserve complete existing flows; inject only read-only source-selection checks.
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const checkImport="import {checkNavigationSourceCut} from './.stage-05-navigation-source-checks-20260920.ts';\n";
function replaceOnce(text,before,after){assert.equal(text.split(before).length,2,before);return text.replace(before,after);}
function emit(target,text){
  if(!process.argv.includes('--check')&&!existsSync(target))console.log(execFileSync('apply_patch',[],{input:
    '*** Begin Patch\n*** Add File: '+target+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8'}));
  assert.equal(readFileSync(target,'utf8'),text,target+' exact replay');
}
const receipt=JSON.parse(readFileSync('docs/research/stage-05-b3-entry-closure-20260920.json','utf8'));
function pinned(path){const rows=receipt.files.filter(f=>f.path===path);assert.equal(rows.length,1,path);
  const text=readFileSync(path,'utf8');assert.equal(createHash('sha256').update(text).digest('hex'),rows[0].sha256);return text;}
let hook=checkImport+pinned('docs/research/.stage-05-navigation-retry-checks-20260919.ts');
const refusal="assert.throws(()=>replay(later,entryId),(e:any)=>e?.code==='WRONG_OWNER'&&/no exact attempt under this owner/u.test(e.message));";
hook=replaceOnce(hook,refusal,refusal+'\n      checkNavigationSourceCut(h,request,action,later,0);');
const mature="assert.equal(actions[0].navigation_request_id,request);";
hook=replaceOnce(hook,mature,mature+'\n      checkNavigationSourceCut(h,request,action,later,1);');
emit('docs/research/.stage-05-navigation-source-retry-checks-20260920.ts',hook);
let retry=pinned('docs/research/.stage-05-navigation-retry-20260919.test.ts');
retry=replaceOnce(retry,'./.stage-05-navigation-retry-checks-20260919.ts','./.stage-05-navigation-source-retry-checks-20260920.ts');
emit('docs/research/.stage-05-navigation-source-retry-20260920.test.ts',retry);
let valid=checkImport+pinned('docs/research/.stage-05-b3-entry-closure-valid-20260920.test.ts');
const unborn="assert.deepEqual(read(actionByKey,[...scope,bytes(actionId)]),[]);";
valid=replaceOnce(valid,unborn,unborn+'\n        checkNavigationSourceCut(h,requestId,null,null,0);');
emit('docs/research/.stage-05-navigation-source-valid-20260920.test.ts',valid);
console.log('PASS exact three-cut navigation source variants');
