import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
let text=readFileSync(root+'.stage-05-a-u13-file-draft-20260922.ts','utf8');assert.equal(hash(text),'57dc2a5b5bbc1b3a1dba94fae7ef0cfa123e3b4a1d16094c808dde8927afb003');
const edits=[];
function edit(from,to,label){assert.equal(text.split(from).length,2,label);text=text.replace(from,to);edits.push(label);}
edit('  fileAttempted:boolean;','  fileRoleIssued:boolean;\n  fileAttempted:boolean;','one final role per sealed operation');
edit('databasePassed:false,fileAttempted:false','databasePassed:false,fileRoleIssued:false,fileAttempted:false','initialize final-role issuance');
edit('  claimFinalFile(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):CanonicalBindingV4;',`  createFinalFileRole(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):AU13FinalFileRoleCandidate;
  assertFinalFileRole(role:AU13FinalFileRoleCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):void;`,'replace private binding-return escape with opaque final role and owner assertion');
edit('  const operations=new WeakMap<object,{sealed:boolean}>(),records=new WeakMap<object,AU13SealRecordCandidate>();','  const operations=new WeakMap<object,{sealed:boolean}>(),records=new WeakMap<object,AU13SealRecordCandidate>(),finalRoles=new WeakMap<object,AU13FinalFileRecordCandidate>();','factory-private final-role provenance');
const old=`    claimFinalFile(this:AU13PrivateCorrelationFactoryCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):CanonicalBindingV4 {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation);
      if(!record.databasePassed||record.fileAttempted)throw new TypeError('A U13 final file correlation unavailable');
      record.fileAttempted=true;return record.binding;
    },`;
const replacement=`    createFinalFileRole(this:AU13PrivateCorrelationFactoryCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):AU13FinalFileRoleCandidate {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation);
      if(record.fileRoleIssued)throw new TypeError('A U13 final file role already issued');
      record.fileRoleIssued=true;
      const own:AU13FinalFileRecordCandidate={seal:record,outcome:null,attachment:null};
      const role:AU13FinalFileRoleCandidate=Object.freeze({
        async validateFinalBindingFile(this:AU13FinalFileRoleCandidate):Promise<void> {
          if(this!==role||finalRoles.get(this)!==own||requireRecord(correlation,operation)!==record)throw new TypeError('A U13 final file role provenance');
          if(record.fileAttempted)throw new TypeError('A U13 final file role already used');
          record.fileAttempted=true;
          let outcome:AU13FileOutcomeCandidate;
          try {
            if(!record.databasePassed)throw new TypeError('A U13 final file database correlation unavailable');
            outcome=await runAU13FinalFileCandidate(record.restore.targetRoot,record.binding);
          }catch(error){outcome=Object.freeze({failed:true,primary:error,cleanup:Object.freeze([])});}
          own.outcome=outcome;
          if(outcome.failed){
            const attachment=Object.freeze({});aU13FinalFileAttachmentsCandidate.set(attachment,outcome);own.attachment=attachment;
            throw outcome.primary;
          }
        },
        getFinalFileFailureAttachment(this:AU13FinalFileRoleCandidate):unknown {
          if(this!==role||finalRoles.get(this)!==own||requireRecord(correlation,operation)!==record)throw new TypeError('A U13 final file role provenance');
          if(own.outcome===null||!own.outcome.failed||own.attachment===null)throw new TypeError('A U13 final file failure attachment unavailable');
          return own.attachment;
        },
      });finalRoles.set(role,own);return role;
    },
    assertFinalFileRole(this:AU13PrivateCorrelationFactoryCandidate,role:AU13FinalFileRoleCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):void {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation),own=finalRoles.get(role);
      if(own===undefined||own.seal!==record)throw new TypeError('A U13 final file expected factory/operation');
    },`;
edit(old,replacement,'one authenticated invocation; private cleanup attachment only after terminal failure; no whole-U13 replay');
text+='\n'+readFileSync(root+'.stage-05-a-u13-final-role-body-20260923.ts','utf8');
const path=root+'.stage-05-a-u13-final-role-draft-20260923.ts';
if(process.argv.includes('--check')||existsSync(path))assert.equal(readFileSync(path,'utf8'),text);
else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path,sha256:hash(text),edits}));
