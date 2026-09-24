import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';
import {SESSION_STARTUP_V12_SCHEMA_OBJECTS as startup} from '../../skeleton/runtime/src/platform/session-startup-v12-schema.ts';
import {SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS as lifecycle} from '../../skeleton/runtime/src/platform/session-lifecycle-v12-schema.ts';
import {SESSION_WORKSPACE_V12_SCHEMA_OBJECTS as workspace} from '../../skeleton/runtime/src/platform/session-workspace-v12-schema.ts';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const previous=JSON.parse(execFileSync(process.execPath,[root+'.stage-05-b1-child-digest-render-20260924.mjs','--check'],{encoding:'utf8'}));assert.equal(previous.sha256,'bfca82212fce4c8e833f34cc521712b8bc56d8e958dce14335ccd9889885490c');let text=readFileSync(previous.path,'utf8');
const fields=[['lazy_startup_id','state','current_recovery_operation_id'],['recovery_operation_id','state','outcome'],['route_id','phase'],['operation_id','state'],['recovery_operation_id','state'],['recovery_operation_id','route_id','state'],['restore_recovery_operation_id','state','terminal_restore_result'],['orphan_recovery_operation_id','state'],['recovery_operation_id','state','outcome']];
const objects=[...startup,...lifecycle,...workspace],projections=[];
for(let i=0;i<9;i++){
 const p=previous.projections[i],ddl=objects.find(o=>o.type==='table'&&o.name===p.table).sql;
 const columns=[...ddl.matchAll(/^  ([a-z_]+) (TEXT|INTEGER|BLOB)\b([^\n]*)/gm)];
 const layout=fields[i].map(field=>{const c=columns.find(m=>m[1]===field);assert(c);assert.equal(c[2],'TEXT');return [field,'TEXT',!c[3].includes('NOT NULL'),16384];});
 const query='SELECT\n'+fields[i].map(c=>'  typeof('+c+') AS '+c+'_storage,\n  CAST('+c+' AS BLOB) AS '+c+'_value').join(',\n')+'\nFROM main.'+p.table;
 text+='\nconst B1_CHILD_STATE_'+p.name+'_SQL_CANDIDATE='+JSON.stringify(query)+';\nconst B1_CHILD_STATE_'+p.name+'_KEYS_CANDIDATE=Object.freeze('+JSON.stringify(fields[i].flatMap(k=>[k+'_storage',k+'_value']))+');\nconst B1_CHILD_STATE_'+p.name+'_LAYOUT_CANDIDATE='+JSON.stringify(layout)+' as const;\n';
 projections.push({name:p.name,table:p.table,fields:fields[i],layout});
}
text+='\nconst B1_RECONCILIATION_CHILD_FORMATS_CANDIDATE=[\n'+previous.projections.map(p=>'  [B1_CHILD_'+p.name+'_KEYS_CANDIDATE,B1_CHILD_'+p.name+'_LAYOUT_CANDIDATE],').join('\n')+'\n] as const;\n';
text+='const B1_RECONCILIATION_STATE_FORMATS_CANDIDATE=[\n'+projections.map(p=>'  [B1_CHILD_STATE_'+p.name+'_KEYS_CANDIDATE,B1_CHILD_STATE_'+p.name+'_LAYOUT_CANDIDATE],').join('\n')+'\n] as const;\n';
text+='\n'+readFileSync(root+'.stage-05-b1-reconciliation-children-body-20260924.ts','utf8');const path=root+'.stage-05-b1-reconciliation-children-draft-20260924.ts';
if(process.argv.includes('--check')||existsSync(path))assert.equal(readFileSync(path,'utf8'),text);else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path,sha256:hash(text),projections,childProjections:previous.projections}));
