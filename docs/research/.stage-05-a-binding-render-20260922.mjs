import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const prefix=readFileSync(root+'.stage-05-a-singleton-draft-20260922.ts','utf8');assert.equal(hash(prefix),'72072a4dc71f1e5c2389825c85aca59c04220e8223a68a9872723874b85ad5d4');
const binding=['rowid','binding_id','scope_id','fleet_owner','document_version','canonical_payload_bytes','binding_digest','canonical_envelope_bytes','configured_image_reference','full_image_identity','immutable_product_set_digest','declared_member_count','created_by_service_principal_id','created_trace_id','created_reason','created_deployment_epoch','publication_epoch','created_at_ms'];
const member=['binding_id','binding_digest','publication_epoch','member_ordinal','org_id','agent_id','agent_key','session_id','session_key','slot_id','slot_ordinal','config_version','configuration_digest','resolved_bundle_digest','daemon_port','web_port','asset_count','assets_canonical_bytes'];
const integers=new Set(['rowid','document_version','declared_member_count','created_deployment_epoch','publication_epoch','created_at_ms','member_ordinal','slot_ordinal','config_version','daemon_port','web_port','asset_count']);
function projection(name,table,columns,order){
 const sql='SELECT\n'+columns.flatMap(c=>['  typeof('+c+') AS '+c+'_storage','  '+(integers.has(c)?c:'CAST('+c+' AS BLOB)')+' AS '+c+'_value']).join(',\n')+'\nFROM main.'+table+'\nORDER BY '+order;
 return 'const A_'+name+'_SQL_CANDIDATE='+JSON.stringify(sql)+';\nconst A_'+name+'_KEYS_CANDIDATE=Object.freeze('+JSON.stringify(columns.flatMap(c=>[c+'_storage',c+'_value']),null,2)+');\n';
}
const text=prefix+'\n'+projection('BINDING','fleet_deployment_bindings',binding,'publication_epoch')+projection('MEMBER','fleet_deployment_binding_members',member,'publication_epoch, member_ordinal')+'\n'+readFileSync(root+'.stage-05-a-binding-body-20260922.ts','utf8');
const path=root+'.stage-05-a-binding-draft-20260922.ts';
if(process.argv.includes('--check')||existsSync(path))assert.equal(readFileSync(path,'utf8'),text);
else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path,sha256:hash(text)}));
