// Complete-parent positives plus deliberately invalid projection fixtures.
// No R semantic result, owner-role authentication, or formal Stage5 gate.
import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import Better from '../../skeleton/runtime/node_modules/better-sqlite3/lib/index.js';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {commonOperationLocator,directConfigurationLocator} from './.stage-05-common-operation-locator-20260918.mjs';
import {configurationByKey, decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
const bytes = (s: string) => new TextEncoder().encode(s);
const text = (b: unknown) => {assert.ok(b instanceof Uint8Array); return new TextDecoder('utf-8', {fatal:true}).decode(b);};
const attempted = ['rwo_', 'asn_', 'aud_', 'trc_'].map(p => p + 'Z'.repeat(22));
const operationFields = [
  ['operation_id',0], ['org_grant_fact_operation_id',0], ['agent_grant_fact_operation_id',0],
  ['conversation_fact_operation_id',0], ['conversation_agent_fact_operation_id',0],
  ['interaction_grant_fact_operation_id',0], ['session_binding_fact_operation_id',0],
  ['assertion_id',1], ['expected_agent_creator_assertion_id',1], ['agent_fact_assertion_id',1],
  ['config_fact_assertion_id',1], ['asset_fact_assertion_id',1], ['audit_event_id',2],
  ['trace_id',3], ['expected_agent_creator_trace_id',3],
] as const;
const selectedFields = ['operation_id','org_id','agent_id','fact_kind','session_id','config_version',
  'configuration_digest','resolved_bundle_digest','expected_agent_current_config_version','config_fact_assertion_id'];

for (const driver of ['node:sqlite','better-sqlite3'] as const) {
  test(`${driver}: common four draws preserve multiple real configuration/Session graphs`, async t => {
    const h = await createRealSessionGraphV12(t, driver, 2, 2);
    try {
      const roots = h.all("SELECT operation_id,assertion_id,audit_event_id,trace_id,fact_kind,config_version FROM web_registry_write_operations WHERE fact_kind IN ('CONFIGURATION','SESSION_BINDING') ORDER BY fact_kind,config_version,operation_id");
      assert.equal(roots.length, 4);
      const columns = ['operation_id','assertion_id','audit_event_id','trace_id'];
      for (const root of roots) for (let i=0;i<4;i++) {
        const binds = attempted.map(bytes); binds[i] = bytes(root[columns[i]!] as string);
        const rows = h.all(commonOperationLocator, binds);
        assert.equal(rows.length,1);
        assert.equal(text(rows[0]!.operation_id_value),root.operation_id);
      }
      const disjoint = columns.map((c,i) => bytes(roots[i]![c] as string));
      const selected = h.all(commonOperationLocator,disjoint);
      assert.equal(selected.length,4,'not a singleton foreign-graph selector');
      assert.deepEqual(new Set(selected.map(r=>text(r.operation_id_value))),new Set(roots.map(r=>r.operation_id)));
      const referenced = new Set<bigint>();
      for (const row of selected) {
        assert.deepEqual(Object.keys(row),selectedFields.flatMap(f=>[f+'_storage',f+'_value']));
        const scope = [row.org_id_value,row.agent_id_value] as Uint8Array[];
        assert.equal(row.config_version_storage,'integer');
        const current = row.config_version_value as bigint;
        const fact = decodeExactConfiguration(h.all(configurationByKey,[...scope,current])[0]);
        assert.equal(fact.configuration_digest,text(row.configuration_digest_value));
        assert.equal(fact.resolved_bundle_digest,text(row.resolved_bundle_digest_value));
        referenced.add(current);
        if(row.expected_agent_current_config_version_storage==='integer') {
          const previous=row.expected_agent_current_config_version_value as bigint;
          assert.equal(decodeExactConfiguration(h.all(configurationByKey,[...scope,previous])[0]).config_version,previous);
          referenced.add(previous);
        } else {
          assert.equal(row.expected_agent_current_config_version_storage,'null');
          assert.equal(row.expected_agent_current_config_version_value,null);
        }
      }
      assert.deepEqual([...referenced].sort(),[1n,2n]);
      const configs=roots.filter(r=>r.fact_kind==='CONFIGURATION');
      assert.equal(configs.length,2);
      for(const c of configs) {
        for(const binds of [[bytes(c.assertion_id as string),bytes(attempted[3]!)],
          [bytes(attempted[1]!),bytes(c.trace_id as string)]]) {
          const selectedC=h.all(directConfigurationLocator,binds);
          assert.equal(selectedC.length,1);
          assert.equal(decodeExactConfiguration(selectedC[0]).config_version,c.config_version);
        }
      }
      assert.deepEqual(h.all(directConfigurationLocator,[bytes(configs[0]!.assertion_id as string),
        bytes(configs[1]!.trace_id as string)]).map(decodeExactConfiguration).map(c=>c.config_version),[1n,2n]);
      assert.deepEqual(h.all(commonOperationLocator,attempted.map(bytes)),[]);
      assert.deepEqual(h.all(directConfigurationLocator,[bytes(attempted[1]!),bytes(attempted[3]!)]),[]);
      assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
    } finally { h.db.close(); }
  });

  test(`${driver}: every listed R common position remains a candidate without semantic JOIN filtering`, () => {
    const db = driver==='node:sqlite' ? new DatabaseSync(':memory:') : new Better(':memory:');
    const columns=[...new Set([...selectedFields,...operationFields.map(([f])=>f)])];
    const literal=(v:string|null)=>v===null?'NULL':"'"+v.replaceAll("'","''")+"'";
    const all=(binds:Uint8Array[])=>{const q=db.prepare(commonOperationLocator);if('setReadBigInts' in q)q.setReadBigInts(true);else q.safeIntegers(true);return q.all(...binds) as Record<string,unknown>[];};
    try {
      // Explicit projection VIEWs, not installed or abbreviated parent tables.
      // All operation arms are intentionally invalid so no validity is inferred.
      for(const [field,domain] of operationFields) {
        const values=columns.map(c=>c===field?attempted[domain]!:c==='operation_id'?'rwo_'+'A'.repeat(22):c==='fact_kind'?'MALFORMED':null);
        db.exec('CREATE VIEW web_registry_write_operations('+columns.join(',')+') AS SELECT '+values.map(literal).join(','));
        db.exec('CREATE VIEW platform_actor_assertions(write_operation_id,assertion_id,trace_id) AS SELECT NULL,NULL,NULL WHERE 0');
        db.exec('CREATE VIEW platform_actor_audit_events(write_operation_id,actor_assertion_id,audit_event_id,trace_id) AS SELECT NULL,NULL,NULL,NULL WHERE 0');
        const result=all(attempted.map(bytes));assert.equal(result.length,1,field);
        assert.equal(text(result[0]!.fact_kind_value),'MALFORMED');
        db.exec('DROP VIEW web_registry_write_operations; DROP VIEW platform_actor_assertions; DROP VIEW platform_actor_audit_events');
      }
      for(const [table,field,domain] of [
        ['platform_actor_assertions','assertion_id',1],['platform_actor_assertions','trace_id',3],
        ['platform_actor_audit_events','actor_assertion_id',1],['platform_actor_audit_events','audit_event_id',2],['platform_actor_audit_events','trace_id',3],
      ] as const) {
        const oid='rwo_'+'A'.repeat(22);
        db.exec('CREATE VIEW web_registry_write_operations('+columns.join(',')+') AS SELECT '+columns.map(c=>literal(c==='operation_id'?oid:c==='fact_kind'?'MALFORMED':null)).join(','));
        for(const [name,fields] of [['platform_actor_assertions',['write_operation_id','assertion_id','trace_id']],['platform_actor_audit_events',['write_operation_id','actor_assertion_id','audit_event_id','trace_id']]] as const) {
          db.exec('CREATE VIEW '+name+'('+fields.join(',')+') AS SELECT '+fields.map(c=>literal(c==='write_operation_id'?oid:c===field&&name===table?attempted[domain]!:null)).join(','));
        }
        assert.equal(all(attempted.map(bytes)).length,1,table+'.'+field);
        db.exec('DROP VIEW web_registry_write_operations; DROP VIEW platform_actor_assertions; DROP VIEW platform_actor_audit_events');
      }
    } finally {db.close();}
  });

  test(`${driver}: direct configuration observation does not depend on an R parent row`, () => {
    const db=driver==='node:sqlite'?new DatabaseSync(':memory:'):new Better(':memory:');
    try {
      // A malformed child projection only; no R tables or fabricated parents.
      db.exec("CREATE VIEW platform_agent_config_versions AS SELECT 'org' AS org_id, 'agt_"+'A'.repeat(22)+"' AS agent_id, NULL AS config_version, '"+'a'.repeat(64)+"' AS configuration_digest, '"+'b'.repeat(64)+"' AS resolved_bundle_digest, '"+attempted[1]+"' AS created_by_actor_assertion_id, '"+attempted[3]+"' AS created_trace_id");
      const q=db.prepare(directConfigurationLocator);if('setReadBigInts' in q)q.setReadBigInts(true);else q.safeIntegers(true);
      const rows=q.all(bytes(attempted[1]!),bytes(attempted[3]!));
      assert.equal(rows.length,1,'two matching seeds do not duplicate one stored observation');
      assert.throws(()=>decodeExactConfiguration(rows[0]),/version storage/);
    } finally {db.close();}
  });
}
