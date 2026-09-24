// Diagnostic of discovery completeness, not a Stage5 implementation or formal RED.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createOrdinaryCarrierGraphForTestV12} from '../../skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts';
import {parseCanonicalResolvedAgentConfigurationV2} from '../../skeleton/runtime/src/platform/registry-configuration-v2.ts';
import {commonOperationLocator,directConfigurationLocator} from './.stage-05-common-operation-locator-20260918.mjs';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
const packet=JSON.parse(readFileSync(new URL('./stage-05-exact-c-row-locators-20260918.json',import.meta.url),'utf8'));
const lookup=(key:string)=>{const rows=packet.literals.filter((r:{key:string})=>r.key===key);assert.equal(rows.length,1);return rows[0].sql as string;};
const bytes=(s:string)=>new TextEncoder().encode(s);
const seeds=['rwo_','asn_','aud_','trc_'].map(p=>p+'Z'.repeat(22));

for(const driver of ['node:sqlite','better-sqlite3'] as const) {
  test(`${driver}: B2-only trace selects configurations absent from R/C direct seed queries`,async t=>{
    const h=await createOrdinaryCarrierGraphForTestV12(t,driver);
    try {
      const prior=h.all('SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? AND config_version=1',[h.S.org_id,h.S.agent_id])[0]!;
      h.db.exec('BEGIN IMMEDIATE');const owner=h.pending();
      owner.insertParent({target_config_version:prior.config_version!,target_configuration_digest:prior.configuration_digest!,target_resolved_bundle_digest:prior.resolved_bundle_digest!});
      owner.insertRoot({trace_id:seeds[3]!});h.clean();h.db.exec('COMMIT');
      const noDirect=()=>{
        assert.deepEqual(h.all(commonOperationLocator,seeds.map(bytes)),[]);
        assert.deepEqual(h.all(directConfigurationLocator,[bytes(seeds[1]!),bytes(seeds[3]!)]),[]);
      };
      noDirect();
      const discovered=h.all('SELECT org_id,agent_id,session_id,turn_id FROM mutations WHERE CAST(trace_id AS BLOB)=?',[bytes(seeds[3]!)]);
      assert.equal(discovered.length,1);
      const m=discovered[0]!;
      const key=[m.org_id,m.agent_id,m.session_id,m.turn_id].map(s=>bytes(s as string));
      const current=decodeExactConfiguration(h.all(lookup('mutations__config_version'),key)[0]);
      const target=decodeExactConfiguration(h.all(lookup('platform_ordinary_admin_mutation_purposes__target_config_version'),key)[0]);
      assert.equal(current.config_version,2n);assert.equal(target.config_version,1n);
      const parseCurrent=()=>{
        const rows=h.all('SELECT CAST(configuration_json AS BLOB) AS value FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? AND config_version=?',[h.S.org_id,h.S.agent_id,current.config_version]);
        assert.equal(rows.length,1);
        return parseCanonicalResolvedAgentConfigurationV2({configurationJsonBytes:rows[0]!.value as Uint8Array,toolManifestReferences:[],skillReferences:[]});
      };
      assert.doesNotThrow(parseCurrent);
      const schema=()=>h.all("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY type,name");
      const before=schema();
      const triggers=h.all("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND tbl_name='platform_agent_config_versions' ORDER BY name");
      assert.ok(triggers.length>0);
      // Deliberate corruption in this disposable diagnostic database only.
      // Restore the exact original DDL before structural checks; no source edits.
      h.db.exec('BEGIN IMMEDIATE');
      for(const row of triggers)h.db.exec('DROP TRIGGER "'+String(row.name).replaceAll('"','""')+'"');
      h.db.prepare("UPDATE platform_agent_config_versions SET configuration_json=configuration_json || ' ' WHERE org_id=? AND agent_id=? AND config_version=?").run(h.S.org_id,h.S.agent_id,current.config_version);
      for(const row of triggers)h.db.exec(String(row.sql));
      h.db.exec('COMMIT');
      assert.deepEqual(schema(),before,'all explicit schema tuples restored exactly');
      h.clean();
      assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);
      noDirect();
      assert.throws(parseCurrent,/canonical/i,'owner canonical validation is required despite physical structural checks');
      t.diagnostic(JSON.stringify({driver,b2TraceOccupants:1,rSeedRows:0,cSeedRows:0,retainedC:[2,1],schemaRestored:true,foreignKeyRows:0,quickCheck:'ok',canonicalRejected:true,formalGateCredit:false}));
    }finally{h.rollback();h.db.close();}
  });
}
