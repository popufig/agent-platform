import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const read=(name,sha)=>{const text=readFileSync(root+name,'utf8');assert.equal(hash(text),sha);return text;};
const oldFrame=read('.stage-05-frame-literal-draft-20260920.ts','aa3842c4f85690918299c5634dc0d4ec844eef4693be9421878247658c70cb87');
const frame=oldFrame+`
// Decision #72: fixed R-owned read-only proof. No supplied method is invoked;
// all provenance and ACTIVE state come from the existing sole private maps.
export function assertRegistryJointDatabaseSessionLifetimePairActiveV12(
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  const expected = jointSessionLifetimeAcceptorRecordsV12.get(acceptor);
  const actual = jointSessionLifetimeRecordsV12.get(lifetime);
  if (expected === undefined || actual === undefined || actual !== expected) {
    throw new TypeError("Joint session lifetime pair is not genuine or matching");
  }
  if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime is invalidated");
}
`;
const replace=(text,before,after)=>{assert.equal(text.split(before).length,2,before);return text.replace(before,after);};
let configured=read('.stage-05-configured-frame-draft-20260921.ts','fe054e32f88cc7d816fed99ac61b0b56a65140ed3a98792f4771099b10561951');
configured=configured.replaceAll('./.stage-05-frame-literal-draft-20260920.ts','./.stage-05-frame-auth-literal-draft-20260921.ts');
configured=replace(configured,'  // One target-resolution attempt, not another ordinary terminal-state machine.\n  // Temporal retains ordinary replay; full public writer integration is separate.','  // Decision #72 distinguishes final outer resolution from the inner temporal\n  // classifier call. This body still is not the complete public F13 writer.');
configured=replace(configured,'  let resolutionStarted = false;','  let resolutionStarted = false;\n  let outerState: \'READY\' | \'IN_FLIGHT\' | \'SUCCEEDED\' | \'FAILED\' = \'READY\';\n  let finalPrimary: unknown;');
configured=replace(configured,"      if (resolutionStarted) throw frame.targetPhase === 'TERMINAL' ? closed : reentry;",`      if (outerState === 'FAILED') throw finalPrimary;
      if (outerState === 'SUCCEEDED') throw closed;
      if (outerState === 'IN_FLIGHT') throw reentry;
      outerState = 'IN_FLIGHT';
      try {`);
configured=replace(configured,'      consumeExactCurrent();\n      return retainedSuccess;','      consumeExactCurrent();\n      outerState = \'SUCCEEDED\';\n      return retainedSuccess;\n      } catch (error) {\n        finalPrimary = error;\n        outerState = \'FAILED\';\n        throw finalPrimary;\n      }');
const start=configured.indexOf('      resolutionStarted = true;'),end=configured.indexOf('      } catch (error) {\n        finalPrimary');assert(start>=0&&end>start);
configured=configured.slice(0,start)+configured.slice(start,end).split('\n').map((line,i,array)=>i===array.length-1?line:'  '+line).join('\n')+configured.slice(end);
const outputs=[['.stage-05-frame-auth-literal-draft-20260921.ts',frame],['.stage-05-configured-final-literal-draft-20260921.ts',configured]];
for(const [name,text]of outputs){const path=root+name;if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);else{assert(!existsSync(path),'append-only successor');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});}}
console.log(JSON.stringify(outputs.map(([name,text])=>({path:root+name,sha256:hash(text)}))));
