import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
let text=readFileSync(root+'.stage-05-a-u13-correlation-draft-20260922.ts','utf8');assert.equal(hash(text),'3c5759160db2392b50e7bac2e84a6f62f9880a7e1b043dc5fd6c58fb33e2f4b9');
const edits=[];
function edit(from,to,label){assert.equal(text.split(from).length,2,label);text=text.replace(from,to);edits.push(label);}
const start=text.indexOf('      const state=readAStandardCandidate(own,own.state),model=readAStandardCandidate(own,own.model);');assert(start>=0);
const last='      assertCompletedARestoreRowsCandidate(state,restores);',end=text.indexOf(last,start)+last.length;assert(end>start);
const old=text.slice(start,end),shared=old.split('\n').map(s=>s.slice(4)).join('\n');
edit(old,'      readCompletedAStandardRowsCandidate(own);','factor exact five-read/intrinsic/source body without changing its order');
const marker='function publishAStandardCandidate(record:CompletedAStandardRecordCandidate):CompletedALocalIntrinsicRoleCandidate {';
const helper='interface AStandardReadRowsCandidate { readonly state:readonly unknown[];readonly bindings:readonly unknown[];readonly restores:readonly unknown[] }\nfunction readCompletedAStandardRowsCandidate(own:CompletedAStandardRecordCandidate):AStandardReadRowsCandidate {\n'+shared+'\n  return {state,bindings,restores};\n}\n';
edit(marker,helper+marker,'owner-private row reuse; no second query or outward projection');
edit('  databaseAttempted:boolean;','  databaseConstructionIssued:boolean;\n  databaseAcquired:boolean;\n  databaseAttempted:boolean;','separate one-time construction/acquisition bookkeeping');
edit('restore:captured,databaseAttempted:false','restore:captured,databaseConstructionIssued:false,databaseAcquired:false,databaseAttempted:false','initialize one-time construction/acquisition bookkeeping');
edit('  assertDatabase(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate,stateRows:readonly unknown[],bindingRows:readonly unknown[],restoreRows:readonly unknown[]):void;','  createDatabaseConstruction(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate,profile:CanonicalFinalV12ModelProfile):CompletedAU13DatabaseConstructionCandidate;','remove private supplied-row dispatch and use captured native construction');
const methodStart=text.indexOf('    assertDatabase(this:AU13PrivateCorrelationFactoryCandidate,'),methodEnd=text.indexOf('    claimFinalFile(',methodStart);assert(methodStart>=0&&methodEnd>methodStart);
edit(text.slice(methodStart,methodEnd),`    createDatabaseConstruction(this:AU13PrivateCorrelationFactoryCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate,profile:CanonicalFinalV12ModelProfile):CompletedAU13DatabaseConstructionCandidate {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation);
      if(record.databaseConstructionIssued)throw new TypeError('A U13 database construction already issued');
      record.databaseConstructionIssued=true;
      return createAU13DatabaseConstructionCandidate(record,profile);
    },
`,'authenticate exact factory/operation before one-shot construction; no supplied-row alternative retained');
text+='\n'+readFileSync(root+'.stage-05-a-u13-database-body-20260922.ts','utf8');
const path=root+'.stage-05-a-u13-database-draft-20260922.ts';
if(process.argv.includes('--check')||existsSync(path))assert.equal(readFileSync(path,'utf8'),text);
else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path,sha256:hash(text),edits}));
