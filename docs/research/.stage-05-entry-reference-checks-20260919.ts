// Restored-schema stored-data mutants, not legal Action publication or production authority.
import assert from 'node:assert/strict';
import {entryByKey} from './.stage-05-b3-discovery-literals-20260918.mjs';
const bytes=(s:string)=>Buffer.from(s,'utf8');
const utf8=new TextDecoder('utf8',{fatal:true,ignoreBOM:true});
const references=['parent_entry_id','leaf_target_entry_id','label_target_entry_id','compaction_first_kept_entry_id'] as const;
export async function checkEntryReferences(t:any,h:any,replay:()=>unknown,countProjection:()=>unknown) {
  const {db,all}=h;
  db.exec('SAVEPOINT entry_reference_suite');
  try {
  const schema=()=>all('SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY type,name');
  const initialSchema=schema();
  const original=all('SELECT * FROM platform_transcript_entries ORDER BY storage_row_id');
  const base=replay();
  const baseCounts=countProjection();
  function lookup(session:string,id:string) {
    return all(entryByKey.sql,[h.S.org_id,h.S.agent_id,session,id].map(bytes)).map((r:any)=>{
      const row:any=Object.create(null);
      assert.deepEqual(Reflect.ownKeys(r),entryByKey.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
      for(const f of entryByKey.fields) {
        if(r[f+'_storage']==='null'){assert.equal(r[f+'_value'],null);row[f]=null;}
        else {assert.equal(r[f+'_storage'],'text');row[f]=utf8.decode(r[f+'_value']);assert.deepEqual(bytes(row[f]),Buffer.from(r[f+'_value']));}
      }
      return row;
    });
  }
  async function mutant(field:typeof references[number],target:string,missing:boolean,cycle=false) {
    await t.test(`stored ${field}: ${cycle?'self-cycle':missing?'missing target':'non-null target'} stays visible before B3 rejection`,()=>{
      db.exec('SAVEPOINT entry_reference_probe');
      try {
        const triggers=all("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND tbl_name='platform_transcript_entries' ORDER BY name");
        for(const trigger of triggers){assert.match(trigger.name,/^[a-zA-Z_][a-zA-Z_0-9]*$/u);db.exec('DROP TRIGGER '+trigger.name);}
        // The source is the already committed physical row for the PENDING navigation
        // Action. Keep static CHECKs intact; label/compaction remain disallowed Action
        // semantics and stale plan/content bytes are deliberately not legitimized.
        const type=field==='label_target_entry_id'?'label':field==='compaction_first_kept_entry_id'?'compaction':'leaf';
        db.prepare(`UPDATE platform_transcript_entries SET entry_type=?,${field}=? WHERE org_id=? AND agent_id=? AND session_id=? AND entry_id='entry-nav'`)
          .run(type,target,h.S.org_id,h.S.agent_id,h.S.session_id);
        for(const trigger of triggers)db.exec(trigger.sql);
        assert.deepEqual(schema(),initialSchema);
        assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
        assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
        const changes=all('SELECT total_changes() AS n')[0].n;
        const source=lookup(h.S.session_id,'entry-nav');assert.equal(source.length,1);
        assert.equal(source[0][field],target,'do not filter the typed stored position by permitted Action kind');
        const resolved=lookup(source[0].session_id,source[0][field]);
        assert.equal(resolved.length,missing?0:1,'source and referenced row are separate observations');
        if(!missing)assert.equal(resolved[0].entry_id,target);
        assert.deepEqual(lookup(h.sessions[1].S.session_id,target),[],'no cross-Session widening for a missing scoped reference');
        assert.deepEqual(countProjection(),baseCounts,'existing count classification is not full stored semantics');
        assert.throws(replay,(error:any)=>error?.code==='STORED_CORRUPTION',
          'physical/FK success and locator visibility never legitimize bad stored Action semantics');
        assert.equal(all('SELECT total_changes() AS n')[0].n,changes,'locator and semantic rejection perform no DML');
      } finally {db.exec('ROLLBACK TO entry_reference_probe; RELEASE entry_reference_probe');}
      assert.deepEqual(schema(),initialSchema);
      assert.deepEqual(all('SELECT * FROM platform_transcript_entries ORDER BY storage_row_id'),original);
      assert.deepEqual(replay(),base);
    });
  }
  for(const field of references)await mutant(field,'entry-user',false);
  for(const field of references.filter(f=>f!=='parent_entry_id'))await mutant(field,'missing-retained-entry',true);
  await mutant('parent_entry_id','entry-nav',false,true);
  } finally {db.exec('ROLLBACK TO entry_reference_suite; RELEASE entry_reference_suite');}
}
