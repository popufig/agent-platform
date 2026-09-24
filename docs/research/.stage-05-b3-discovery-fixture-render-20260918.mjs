// Preserve every original B3 control; relocate imports, use nonzero C, insert read-only checks.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const source='skeleton/runtime/src/platform/session-transcript-action-v12-cross-driver.test.ts';
let text=readFileSync(source,'utf8');
assert.equal(createHash('sha256').update(text).digest('hex'),'73ef5cb9a77531120008917ac1119bea2da6d5063181a00172958ddb70677521');
function once(old,replacement){assert.equal(text.split(old).length,2,old);text=text.replace(old,replacement);}
text=text.replace(/from "\.\/([^"]+)"/gu,(_all,p)=>`from "../../skeleton/runtime/src/platform/${p}"`);
once('from "../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts"',
  'from "./.stage-05-nonzero-reference-session-20260918.ts"');
once('      const b3Names = [...SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES];',
  '      await checkB3Discovery(context,h,ingress,navigation);\n\n      const b3Names = [...SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES];');
text='// GENERATED research-only successor; original frozen suite and runtime unchanged.\n'
  +'import {checkB3Discovery} from "./.stage-05-b3-discovery-checks-20260918.ts";\n'+text;
const path='docs/research/.stage-05-b3-discovery-chain-20260918.test.ts';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:1000000});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'exact complete fixture replay');
console.log(JSON.stringify({path,sha256:createHash('sha256').update(text).digest('hex')}));
