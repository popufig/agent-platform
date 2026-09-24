import {createHash as b1ReconciliationCreateHashCandidate} from 'node:crypto';
import type {Hash as B1ReconciliationHashCandidate} from 'node:crypto';
// Existing canonicalAuthorityTupleV1 framing, private to this fixed aggregate.
function appendB1ReconciliationFieldCandidate(hash:B1ReconciliationHashCandidate,value:null|string|bigint):void {
  if(value===null){hash.update(new Uint8Array([0]));return;}
  if(typeof value==='bigint'){
    if(value<0n||value>B1_WORKSPACE_MAX_I64)throw new TypeError('B1 authority tuple integer contract');
    const prefix=new Uint8Array(9);prefix[0]=2;new DataView(prefix.buffer).setBigUint64(1,value,false);hash.update(prefix);return;
  }
  if(typeof value!=='string')throw new TypeError('B1 authority tuple scalar contract');
  const bytes=Buffer.from(value,'utf8');if(bytes.length>0xffffffff)throw new TypeError('B1 authority tuple text length');
  const prefix=new Uint8Array(5);prefix[0]=1;new DataView(prefix.buffer).setUint32(1,bytes.length,false);hash.update(prefix);hash.update(bytes);
}
function assertCompletedB1ReconciliationDigestRowsCandidate(aggregateRows:readonly unknown[],refRows:readonly unknown[],currentRows:readonly unknown[]):void {
  assertCompletedB1ReconciliationAggregateRowsCandidate(aggregateRows,refRows,currentRows);
  const refs=new Map<string,Record<string,unknown>[]>();
  for(const value of refRows){const row=b1WorkspaceRow(value,B1_RECONCILIATION_REF_KEYS_CANDIDATE),id=b1WorkspaceText(row,'reconciliation_id',1024);const group=refs.get(id);if(group===undefined)refs.set(id,[row]);else group.push(row);}
  for(const value of aggregateRows){
    const row=b1WorkspaceRow(value,B1_RECONCILIATION_AGGREGATE_KEYS_CANDIDATE),id=b1WorkspaceText(row,'reconciliation_id',1024);
    const hash=b1ReconciliationCreateHashCandidate('sha256');hash.update('agent-platform/session-lifecycle-reconciliation/v1\0','ascii');
    for(const field of ['reconciliation_id','org_id','agent_id','session_id','previous_reconciliation_id','source_lifecycle_state','source_row_version','target_lifecycle_state','target_row_version','reason_code','declared_ref_count'] as const){
      const value=field==='source_row_version'||field==='target_row_version'||field==='declared_ref_count'?b1WorkspaceInteger(row,field,0n):b1WorkspaceNullableText(row,field);appendB1ReconciliationFieldCandidate(hash,value);
    }
    const ordered=refs.get(id)!;ordered.sort((a,b)=>{const left=b1WorkspaceInteger(a,'ordinal',0n),right=b1WorkspaceInteger(b,'ordinal',0n);return left<right?-1:left>right?1:0;});
    for(const ref of ordered){
      appendB1ReconciliationFieldCandidate(hash,b1WorkspaceInteger(ref,'ordinal',0n));
      for(const field of ['evidence_kind','observed_role','observed_state','child_evidence_digest',...B1_RECONCILIATION_REF_ARMS_CANDIDATE])appendB1ReconciliationFieldCandidate(hash,b1WorkspaceNullableText(ref,field));
    }
    if(hash.digest('hex')!==b1WorkspaceDigest(row,'evidence_digest'))b1WorkspaceCorrupt();
  }
}
