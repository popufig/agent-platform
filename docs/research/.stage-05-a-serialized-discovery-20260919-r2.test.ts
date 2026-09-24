// R2 retains all complete-parent controls and separates data malformation from execution faults.
// GENERATED research fixture; frozen source and runtime unchanged.
import {checkASerialized} from "./.stage-05-a-serialized-checks-20260919-r2.ts";
/** Complete nonzero-reference fixture evidence, not a Stage5 classifier/gate. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRealSessionGraphV12} from './.stage-05-nonzero-reference-session-20260918.ts';
import {createCanonicalBindingV4, deploymentBindingV4ProductSetDigest,
  parseCanonicalBindingV4Envelope, fullToBareSha256V4,
} from '../../skeleton/runtime/src/deployment-binding-v4.ts';
import {createALocalDatabasePublicationPort} from '../../skeleton/runtime/src/deployment-binding-v4-authority.ts';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
import {byConfiguration, byAssetReverse, decodeReference} from './.stage-05-reference-queries-20260918.mjs';

const hash = (s: Uint8Array | string) => createHash('sha256').update(s).digest('hex');
const manifest = JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json', 'utf8'));
const pins = () => {for (const p of manifest.candidate) assert.equal(hash(readFileSync('skeleton/runtime/'+p.path)),p.sha256,p.path);};
pins();

for (const driver of ['node:sqlite', 'better-sqlite3'] as const) {
  test(`${driver}: nonzero real C/Session/A dependency graph`, async t => {
    const h = await createRealSessionGraphV12(t,driver,1,2);
    t.after(() => {h.db.close();pins();});
    const {db,all,S,C,c,image} = h;
    const refs = all(`SELECT asset_kind,asset_ordinal,asset_version_id,asset_digest
      FROM platform_agent_config_asset_refs WHERE org_id=? AND agent_id=? AND config_version=?
      ORDER BY CASE asset_kind WHEN 'TOOL_MANIFEST' THEN 0 ELSE 1 END,asset_ordinal`,
      [S.org_id,S.agent_id,C.config_version]);
    assert.equal(refs.length,2);
    assert.deepEqual(refs.map(r=>[r.asset_kind,r.asset_ordinal]),[['TOOL_MANIFEST',0n],['SKILL',0n]]);
    assert.equal(all('SELECT count(*) AS n FROM platform_agent_asset_versions')[0]!.n,2n);
    const assets = refs.map((r,index)=>({asset_digest:`sha256:${r.asset_digest}`,
      asset_kind:r.asset_kind,asset_ordinal:index,asset_version_id:r.asset_version_id}));
    const members = h.sessions.map(({S,C},index)=>({...S,agent_key:'agent-a',session_key:'session-'+index,
      slot_id:'slot-'+index,slot_ordinal:index,assets,config_version:Number(C.config_version),
      configuration_digest:`sha256:${C.configuration_digest}`,resolved_bundle_digest:`sha256:${C.resolved_bundle_digest}`,
      daemon_port:4100+index,web_port:5100+index}));
    const decoy='skv_AgICAgICAgICAgICAgICAg';
    const binding=createCanonicalBindingV4({configured_image_reference:image+'-'+decoy,
      daemon_container_port:9090,document_version:4,fleet_owner:'f'.repeat(32),
      full_image_identity:`sha256:${'a'.repeat(64)}`,
      immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members,scope_id:'f'.repeat(32)});
    const port=createALocalDatabasePublicationPort({exec(sql){db.exec(sql);},close(){assert.fail('test owns cleanup');},prepare(sql){
      const q=db.prepare(sql);return {run(...args){return q.run(...args);},get(...args){return q.get(...args) as any;},all(...args){return q.all(...args) as any;}};
    }});
    const published=port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},
      attribution:{servicePrincipalId:c.servicePrincipalId,traceId:'trc_'+'Y'.repeat(22),reason:'nonzero research fixture'}});
    assert.equal(published.outcome,'PUBLISHED');
    assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
    const beforeSchema = all('SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY type,name');

    await t.test('frozen A known-row locator feeds exact C and both nonzero siblings', () => {
      const source=readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json');
      assert.equal(hash(source),'7da4db7fc995bdea6325e5d165973ade1b94e0a8e18830170ec44cd19ec28333');
      const literals=JSON.parse(source.toString()).literals.filter((r:any)=>r.table==='fleet_deployment_binding_members');
      assert.equal(literals.length,1);
      const literal=literals[0];
      assert.deepEqual(literal.binds.map((b:any)=>b.name),['binding_id','binding_digest','publication_epoch','member_ordinal']);
      for(let index=0;index<2;index++) {
        const rows=all(literal.sql,[Buffer.from(binding.bindingId),Buffer.from(binding.bindingDigest),1n,BigInt(index)]);
        assert.equal(rows.length,1);
        const exact=decodeExactConfiguration(rows[0]);
        assert.deepEqual({...exact},{org_id:S.org_id,agent_id:S.agent_id,...C});
        const selected=all(byConfiguration,[Buffer.from(exact.org_id),Buffer.from(exact.agent_id),exact.config_version]).map(decodeReference);
        assert.equal(selected.length,2);
        for(const item of selected) {
          const expected=refs.find(r=>r.asset_kind===item.asset_kind)!;
          assert.equal(item.asset_version_id,expected.asset_version_id);
          assert.equal(item.asset_digest,expected.asset_digest);
          assert.equal(item.asset_ordinal,0n,'CFG ordinal is per-kind, not the concatenated binding ordinal');
        }
      }
      const reverse=all(byAssetReverse,[Buffer.from(String(refs[0]!.asset_version_id))]).map(decodeReference);
      assert.equal(reverse.length,2,'Tool selection must also retain its Skill sibling');
      assert.deepEqual(new Set(reverse.map(r=>r.asset_kind)),new Set(['TOOL_MANIFEST','SKILL']));
      assert.deepEqual(all(literal.sql,[Buffer.from(binding.bindingId),Buffer.from(binding.bindingDigest),1n,2n]),[]);
    });

    await t.test('A reader matches both members; separate exact lookups find asset parents', () => {
      const retained=port.readCompleteBinding(binding.bindingId);
      assert.deepEqual(retained.envelopeBytes,binding.envelopeBytes);
      assert.equal(retained.payload.product_members.length,2);
      for(const [index,member] of retained.payload.product_members.entries()) {
        assert.equal(member.session_id,h.sessions[index]!.S.session_id);
        const cfg=all(`SELECT configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions
          WHERE org_id=? AND agent_id=? AND config_version=?`,[member.org_id,member.agent_id,member.config_version]);
        assert.equal(cfg.length,1);
        assert.equal(cfg[0]!.configuration_digest,fullToBareSha256V4(member.configuration_digest));
        assert.equal(cfg[0]!.resolved_bundle_digest,fullToBareSha256V4(member.resolved_bundle_digest));
        for(const asset of member.assets) {
          const parent=all(`SELECT asset_digest FROM platform_agent_asset_versions
            WHERE org_id=? AND agent_id=? AND asset_kind=? AND asset_version_id=?`,
            [member.org_id,member.agent_id,asset.asset_kind,asset.asset_version_id]);
          assert.equal(parent.length,1);
          assert.equal(parent[0]!.asset_digest,fullToBareSha256V4(asset.asset_digest));
        }
      }
    });

    await t.test('typed lookup sees encoded assets, excludes decoy and preserves sibling/Session relations', () => {
      const row=all('SELECT canonical_payload_bytes,canonical_envelope_bytes FROM fleet_deployment_bindings WHERE binding_id=?',[binding.bindingId])[0]!;
      const payload=Buffer.from(row.canonical_payload_bytes as Uint8Array),envelope=Buffer.from(row.canonical_envelope_bytes as Uint8Array);
      const tool=String(refs[0]!.asset_version_id);
      assert.ok(payload.includes(Buffer.from(tool)));
      assert.equal(envelope.includes(Buffer.from(tool)),false);
      assert.ok(payload.includes(Buffer.from(decoy)));
      const decoded=parseCanonicalBindingV4Envelope(envelope);
      assert.equal(decoded.payload.product_members.filter(m=>m.assets.some(a=>a.asset_version_id===tool)).length,2);
      assert.equal(decoded.payload.product_members.some(m=>m.assets.some(a=>a.asset_version_id===decoy)),false);
      assert.equal(decoded.payload.product_members.flatMap(m=>m.assets).length,4,'do not deduplicate relation proofs across Sessions');
      assert.equal(new Set(decoded.payload.product_members.flatMap(m=>m.assets.map(a=>a.asset_version_id))).size,2);
    });

    await checkASerialized(t,h,binding);

    async function corrupt(label:string,table:string,sql:string,args:any[]) {
      await t.test(label,()=>{
        db.exec('SAVEPOINT a_projection_corruption');
        try {
          const triggers=all("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND tbl_name=? ORDER BY name",[table]);
          for(const trigger of triggers){assert.match(String(trigger.name),/^[a-zA-Z_][a-zA-Z_0-9]*$/u);db.exec('DROP TRIGGER '+trigger.name);}
          db.prepare(sql).run(...args);
          for(const trigger of triggers)db.exec(String(trigger.sql));
          assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY type,name'),beforeSchema);
          assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
          assert.equal(all('PRAGMA quick_check')[0]!.quick_check,'ok');
          // This predecessor API starts a read transaction. Close only this
          // disposable corruption savepoint before invoking that exact reader.
          db.exec('RELEASE a_projection_corruption');
          assert.throws(()=>port.readCompleteBinding(binding.bindingId),e=>e instanceof Error &&
            /projection mismatch|member count|not byte-exact|identity does not match/u.test(e.message));
        } finally {
          // Corruption variants run on their own successor fixture below;
          // never silently retain a damaged graph for the next positive.
          if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
        }
      });
    }
    // One stored projection mutant per fixture; complete positives run first.
    const wrong=assets.map((a,index)=>index===0?{...a,asset_digest:'sha256:'+'e'.repeat(64)}:a);
    await corrupt('stored member digest mismatch survives physical checks but exact A reader rejects',
      'fleet_deployment_binding_members','UPDATE fleet_deployment_binding_members SET assets_canonical_bytes=? WHERE binding_id=? AND member_ordinal=0',
      [Buffer.from(JSON.stringify(wrong)),binding.bindingId]);
  });
}
