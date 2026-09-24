// Reproduce the complete existing real-writer ancestry test with one read-only hook.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const source = 'docs/research/.stage-05-valid-entry-ancestry-20260919.test.ts';
const target = 'docs/research/.stage-05-b3-entry-closure-valid-20260920.test.ts';
const original = readFileSync(source, 'utf8');
assert.equal(createHash('sha256').update(original).digest('hex'),
  '700c6e3753da2859838c9e2ef2bae7a2a18a05eaf8f62dddf439d34bf1fe758f');
const anchor = '        const entries=read(entryByAction,[...scope,bytes(actionId)]);assert.equal(entries.length,2);';
assert.equal(original.split(anchor).length, 2);
const hook = `        const closure=discoverB3EntryReferencesForResearch(all,[[...scope,bytes(summary)]]);
        assert.deepEqual(closure.observations.map((r:any)=>r.key[3].toString()),[summary,leaf,h.entryId]);
        assert.ok(closure.observations.every((r:any)=>r.rows.length===1 && r.rows[0].malformedFields.length===0));
        assert.equal(closure.references.length,3,'parent and leaf-target edges survive a shared committed target');
        assert.deepEqual(new Set(closure.ownerMutationKeys.map((k:Buffer[])=>k[3].toString())),new Set([mutation,h.turnId]));
        assert.equal(closure.actionKeys.length,2,'selected navigation and retained committed Action');
        assert.equal(all('SELECT total_changes() AS n')[0]!.n,changes);
`;
const rendered = `// Generated research variant; preserve all original real-writer controls.
import {discoverB3EntryReferencesForResearch} from './.stage-05-b3-entry-closure-20260920.mjs';
` + original.replace(anchor, hook + anchor);
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(target, 'utf8'), rendered);
  console.log('PASS exact generated real-writer ancestry variant');
} else {
  let current;
  try { current = readFileSync(target, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (current !== undefined) assert.equal(current, rendered, 'do not overwrite a changed research file');
  else console.log(execFileSync('apply_patch', [], {input:
    '*** Begin Patch\n*** Add File: '+target+'\n'+rendered.split('\n').slice(0,-1).map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8'}));
}
