// Known-row query preparation and concrete Admin/mutation relationship controls.
// No route discovery or cross-owner authority is supplied by the research JSON.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createOrdinaryCarrierGraphForTestV12} from '../../skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
const packet=JSON.parse(readFileSync(new URL('./stage-05-exact-c-row-locators-20260918.json',import.meta.url),'utf8'));
const bytes=(s:string)=>new TextEncoder().encode(s);
const get=(key:string)=>{const rows=packet.literals.filter((r:{key:string})=>r.key===key);assert.equal(rows.length,1);return rows[0];};
const ordinary=get('platform_ordinary_admin_mutation_purposes__config_version');
const target=get('platform_ordinary_admin_mutation_purposes__target_config_version');
const mutation=get('mutations__config_version');

for(const driver of ['node:sqlite','better-sqlite3'] as const) {
  test(`${driver}: exact-C arm literals retain separate current and target configurations`,async t=>{
    const h=await createOrdinaryCarrierGraphForTestV12(t,driver);
    try {
      await t.test('all 22 unchanged statements prepare against the complete frozen composition',()=>{
        assert.equal(packet.literals.length,22);
        for(const row of packet.literals) {
          assert.deepEqual(h.all(row.sql,row.binds.map(()=>null)),[],row.key);
          assert.equal((row.sql.match(/\?/g)||[]).length,row.binds.length);
        }
        assert.deepEqual(mutation.binds.map((b:{name:string})=>b.name),['org_id','agent_id','session_id','turn_id']);
        assert.doesNotMatch(mutation.sql,/mutation_storage_row_id|\browid\b/u);
      });
      const prior=h.all('SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? AND config_version=1',[h.S.org_id,h.S.agent_id])[0]!;
      h.db.exec('BEGIN IMMEDIATE');
      const owner=h.pending();
      owner.insertParent({target_config_version:prior.config_version!,target_configuration_digest:prior.configuration_digest!,target_resolved_bundle_digest:prior.resolved_bundle_digest!});
      owner.insertRoot();h.clean();h.db.exec('COMMIT');
      const scope=[h.S.org_id,h.S.agent_id,h.S.session_id,owner.id].map(bytes);
      await t.test('same Admin row yields current v2 and distinct target v1 with exact digests',()=>{
        const currentRows=h.all(ordinary.sql,scope),targetRows=h.all(target.sql,scope),mutationRows=h.all(mutation.sql,scope);
        assert.equal(currentRows.length,1);assert.equal(targetRows.length,1);assert.equal(mutationRows.length,1);
        const current=decodeExactConfiguration(currentRows[0]),selectedTarget=decodeExactConfiguration(targetRows[0]);
        assert.deepEqual(current,decodeExactConfiguration(mutationRows[0]));
        assert.deepEqual({...current},{org_id:h.S.org_id,agent_id:h.S.agent_id,...h.C});
        assert.equal(current.config_version,2n);
        assert.deepEqual({...selectedTarget},{org_id:h.S.org_id,agent_id:h.S.agent_id,...prior});
        assert.equal(selectedTarget.config_version,1n);
        assert.notDeepEqual(current,selectedTarget,'current-C substitution loses the retained target relation');
        // This proves physical carrier admission/selection, not CONFIG_RELOAD
        // product semantics or authority to activate an older configuration.
      });
      await t.test('every composite key coordinate independently constrains both arms',()=>{
        for(const literal of [ordinary,target,mutation])for(let i=0;i<4;i++) {
          const wrong=[...scope];wrong[i]=bytes('wrong-row-key');
          assert.deepEqual(h.all(literal.sql,wrong),[],literal.key+':'+i);
        }
      });
      h.db.exec('BEGIN IMMEDIATE');
      const absent=h.pending(1,undefined,'COMPACTION');
      absent.insertParent();absent.insertRoot();h.clean();h.db.exec('COMMIT');
      await t.test('an absent target arm remains one row with three NULL values, not a missing parent',()=>{
        const s=h.sessions[1]!.S;
        const rows=h.all(target.sql,[s.org_id,s.agent_id,s.session_id,absent.id].map(bytes));
        assert.equal(rows.length,1);
        assert.equal(rows[0]!.org_id_storage,'text');assert.equal(rows[0]!.agent_id_storage,'text');
        for(const field of ['config_version','configuration_digest','resolved_bundle_digest']) {
          assert.equal(rows[0]![field+'_storage'],'null');assert.equal(rows[0]![field+'_value'],null);
        }
        assert.throws(()=>decodeExactConfiguration(rows[0]),/version storage/,'required-C decoder cannot silently accept an inactive arm');
        // Final purpose owner must validate the discriminant and all-NULL/all-present
        // rule before applying the required-C decoder, including partial-NULL negatives.
      });
      h.clean();
      t.diagnostic(JSON.stringify({driver,literals:22,positiveTables:2,positiveArms:3,
        inputSha256:createHash('sha256').update(readFileSync(new URL('./stage-05-exact-c-row-locators-20260918.json',import.meta.url))).digest('hex'),formalGateCredit:false}));
    } finally {h.rollback();h.db.close();}
  });
}
