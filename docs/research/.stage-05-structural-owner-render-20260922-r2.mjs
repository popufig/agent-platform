import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
let text=readFileSync(root+'.stage-05-structural-owner-draft-20260921.ts','utf8');
assert.equal(hash(text),'e5dc7e70e20dffd3cb337f9bb362171f0ec872ac567adeb2fbc42589932c1715');
const before=`      const markers=own.markers.all();
      const foreignKeys=own.foreignKeys.all();
      const quick=own.quick.all();
      assertStructuralObservationsCandidate(explicit,implicit,temporary,markers,foreignKeys,quick);`;
const after=`      // Exact object/namespace checks precede marker and integrity execution.
      // A schema-substituted view must not run merely to discover its mismatch.
      assertStructuralObjectsCandidate(explicit,implicit);
      if(temporary.length!==0)structuralCorrupt();
      const markers=own.markers.all();
      assertStructuralMarkersCandidate(markers);
      const foreignKeys=own.foreignKeys.all();
      const quick=own.quick.all();
      assertStructuralIntegrityCandidate(foreignKeys,quick);`;
assert.equal(text.split(before).length,3);text=text.replaceAll(before,after);
const split=`  assertStructuralMarkersCandidate(markers);
  if(foreignKeys.length!==0||quick.length!==1)structuralCorrupt();`;
assert.equal(text.split(split).length,2);text=text.replace(split,`  assertStructuralMarkersCandidate(markers);
  assertStructuralIntegrityCandidate(foreignKeys,quick);
}
function assertStructuralIntegrityCandidate(foreignKeys: readonly unknown[],quick: readonly unknown[]): void {
  if(foreignKeys.length!==0||quick.length!==1)structuralCorrupt();`);
const path=root+'.stage-05-structural-owner-draft-20260922-r2.ts';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);
else{assert(!existsSync(path),'fresh correction only');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch',maxBuffer:2_000_000});}
console.log(JSON.stringify({path,sha256:hash(text),explicit:660,implicit:255,tables:87,sequenceTables:0}));
