// Research evidence: algorithm controls plus complete frozen native parents.
// Synthetic projection cases are not legally published Transcript histories.
import assert from 'node:assert/strict';
import test from 'node:test';
import {entryByKey} from './.stage-05-b3-discovery-literals-20260918.mjs';
import {discoverB3EntryReferencesForResearch as discover, referenceFields} from './.stage-05-b3-entry-closure-20260920.mjs';
import {createPublishedProofHistoryForTestV12} from '../../skeleton/runtime/src/platform/session-local-retirement-v12-recovery-test-support.ts';
const bytes = (s:string) => Buffer.from(s, 'utf8');
const key = (id:string, session='s') => ['o','a',session,id].map(bytes);
function row(id:string, refs:Record<string,string|null> = {}, session='s'):any {
  const values:any = {org_id:'o',agent_id:'a',session_id:session,entry_id:id,
    owner_mutation_id:'m-'+id,action_id:'a-'+id,
    ...Object.fromEntries(referenceFields.map(f=>[f,null])),...refs};
  return Object.fromEntries(entryByKey.fields.flatMap((f:string)=>[
    [f+'_storage',values[f] === null ? 'null' : 'text'],
    [f+'_value',values[f] === null ? null : bytes(values[f])],
  ]));
}

test('closed B3 worklist retains a 10000-entry synthetic chain without depth or stack cap',()=>{
  let calls=0;
  const result=discover((sql:string,bindings:Buffer[])=>{
    assert.equal(sql,entryByKey.sql);calls++;
    const id=Number(bindings[3].toString());
    return [row(String(id),{parent_entry_id:id===9999?null:String(id+1)})];
  },[key('0')]);
  assert.equal(calls,10000);assert.equal(result.observations.length,10000);
  assert.equal(result.references.length,9999);
  assert.equal(result.ownerMutationKeys.length,10000);assert.equal(result.actionKeys.length,10000);
});

test('all four typed edges survive sharing, two-node cycle, self-cycle and missing target',()=>{
  const rows=new Map([
    ['a',row('a',{parent_entry_id:'b',leaf_target_entry_id:'b',label_target_entry_id:'a',compaction_first_kept_entry_id:'missing'})],
    ['b',row('b',{parent_entry_id:'a'})],
  ]),calls:string[]=[];
  const result=discover((_sql:string,bindings:Buffer[])=>{
    const id=bindings[3].toString();calls.push(id);return rows.has(id)?[rows.get(id)]:[];
  },[key('a'),key('a')]);
  assert.deepEqual(calls,['a','b','missing']);
  assert.equal(result.references.length,5);assert.deepEqual(result.observations[2].rows,[]);
  assert.deepEqual(result.references.slice(0,4).map((e:any)=>e.field),referenceFields);
  assert.equal(result.references.filter((e:any)=>e.target[3].toString()==='a').length,2);
});

test('scope and exact byte framing cannot collapse equal IDs, invalid UTF8, BOM or delimiters',()=>{
  const roots=[key('same','s1'),key('same','s2'),key('a|b'),key('\ufeffa'),key('a')];
  roots.push([...key('x').slice(0,3),Buffer.from([0xff])]);
  roots.push([...key('x').slice(0,3),Buffer.from([0xfe])]);
  const calls:any[]=[];const result=discover((_sql:string,bindings:Buffer[])=>{calls.push(bindings);return [];},roots);
  assert.equal(calls.length,7);assert.equal(result.observations.length,7);
  assert.deepEqual(calls,roots);
});

test('complete native non-TEXT and NULL-required observations are not empty success or exceptions',()=>{
  const source=row('a',{parent_entry_id:'b',leaf_target_entry_id:'bad'});
  source.leaf_target_entry_id_storage='integer';source.leaf_target_entry_id_value=bytes('23');
  source.owner_mutation_id_storage='null';source.owner_mutation_id_value=null;
  const result=discover((_sql:string,bindings:Buffer[])=>bindings[3].toString()==='a'?[source]:[],[key('a')]);
  assert.equal(result.observations.length,2);
  assert.deepEqual(result.observations[0].rows[0].malformedFields,['owner_mutation_id','leaf_target_entry_id']);
  assert.equal(result.ownerMutationKeys.length,0);assert.equal(result.actionKeys.length,1);
  assert.equal(result.references.length,1);assert.equal(result.references[0].field,'parent_entry_id');
});

test('multiple native rows remain an explicit observation, never first-row-only selection',()=>{
  const result=discover((_sql:string,bindings:Buffer[])=>bindings[3].toString()==='a'
    ?[row('a',{parent_entry_id:'b'}),row('a',{leaf_target_entry_id:'c'})]:[],[key('a')]);
  assert.equal(result.observations[0].rows.length,2);assert.equal(result.references.length,2);
  assert.deepEqual(result.references.map((e:any)=>e.rowIndex),[0,1]);
});

test('read failure retains exact error identity and does not publish a partial result',()=>{
  const failure=new Error('injected read failure'),calls:string[]=[];
  assert.throws(()=>discover((_sql:string,bindings:Buffer[])=>{
    const id=bindings[3].toString();calls.push(id);if(id==='b')throw failure;
    return [row('a',{parent_entry_id:'b',leaf_target_entry_id:'c'})];
  },[key('a')]),error=>error===failure);
  assert.deepEqual(calls,['a','b']);
});

test('proxy, getter, sparse array and projection faults fail without executing attacker accessors',()=>{
  let traps=0;const trap={get(){traps++;throw Error('trap');},ownKeys(){traps++;throw Error('trap');}};
  const source=row('a');
  const getter={...source};Object.defineProperty(getter,'entry_id_value',{get(){traps++;throw Error('getter');}});
  const array:any[]=[];Object.defineProperty(array,0,{get(){traps++;throw Error('array getter');}});
  for(const result of [new Proxy([],trap),[new Proxy(source,trap)],[getter],array,new Array(1),
    [{...source,extra:1}],[{...source,entry_id_value:new Proxy(bytes('a'),trap)}]]){
    assert.throws(()=>discover(()=>result,[key('a')]),TypeError);
  }
  assert.throws(()=>discover(()=>[{...source,entry_id_value:bytes('wrong-key')}],[key('a')]),TypeError);
  assert.equal(traps,0);
});

for(const driver of ['node:sqlite','better-sqlite3'] as const){
  test(driver+': exact committed parent and restored-schema cycle/missing-target observation',async t=>{
    const h=await createPublishedProofHistoryForTestV12(t,driver),{db,all,S}=h;
    const root=[S.org_id,S.agent_id,S.session_id,h.entryId].map(bytes);
    const schema=()=>all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
    const originalSchema=schema();
    try{
      db.exec('BEGIN');
      const before=all('SELECT total_changes() AS n')[0].n;
      const result=discover(all,[root,root]);assert.equal(result.observations.length,1);
      assert.equal(result.observations[0].rows.length,1);assert.equal(result.references.length,0);
      assert.equal(result.ownerMutationKeys[0][3].toString(),h.turnId);
      const other=discover(all,[[bytes(S.org_id),bytes(S.agent_id),bytes(h.sessions[1].S.session_id),bytes(h.entryId)]]);
      assert.deepEqual(other.observations[0].rows,[]);
      assert.equal(all('SELECT total_changes() AS n')[0].n,before);db.exec('ROLLBACK');
      for(const [field,kind] of [['leaf_target_entry_id','leaf'],['label_target_entry_id','label'],['compaction_first_kept_entry_id','compaction']]){
        db.exec('SAVEPOINT b3_closed_entry_probe');
        try{
        const triggers=all("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND tbl_name='platform_transcript_entries' ORDER BY name");
        for(const trigger of triggers){assert.match(trigger.name,/^[a-zA-Z_][a-zA-Z_0-9]*$/u);db.exec('DROP TRIGGER '+trigger.name);}
        const target=kind==='leaf'?h.entryId:'missing-'+kind+'-target';
        db.prepare('UPDATE platform_transcript_entries SET entry_type=?,message_role=NULL,parent_entry_id=?,leaf_target_entry_id=?,label_target_entry_id=?,compaction_first_kept_entry_id=? WHERE org_id=? AND agent_id=? AND session_id=? AND entry_id=?')
          .run(kind,h.entryId,kind==='leaf'?target:null,kind==='label'?target:null,kind==='compaction'?target:null,S.org_id,S.agent_id,S.session_id,h.entryId);
        for(const trigger of triggers)db.exec(trigger.sql);
        assert.deepEqual(schema(),originalSchema);assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
        assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
        const changes=all('SELECT total_changes() AS n')[0].n;
        const observed=discover(all,[root]);assert.equal(observed.observations.length,kind==='leaf'?1:2);
        assert.equal(observed.references.length,2);
        assert.deepEqual(observed.references.map((e:any)=>e.field),['parent_entry_id',field]);
        assert.equal(observed.observations.filter((r:any)=>r.rows.length===0).length,kind==='leaf'?0:1);
        assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
        }finally{db.exec('ROLLBACK TO b3_closed_entry_probe');db.exec('RELEASE b3_closed_entry_probe');}
      }
      assert.deepEqual(schema(),originalSchema);
      assert.equal(discover(all,[root]).references.length,0);
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
}
