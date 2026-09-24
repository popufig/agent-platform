import assert from 'node:assert/strict';
import test from 'node:test';
import {createFleetRotateGraphForTestV12} from './.stage-05-fleet-attribution-helper-20260917.ts';
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const variant of ['null','retained-assertion','missing-assertion','unseeded-service'] as const)
test(driver+': frozen Fleet attribution physical admission '+variant,async t=>{
 const h=await createFleetRotateGraphForTestV12(t,driver,undefined,undefined,undefined,variant);
 try{
  assert.equal('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction,false);
  const rows=h.all('SELECT actor_assertion_id,service_principal_id,state FROM fleet_rotate_operation WHERE operation_id=?',[h.op]);assert.equal(rows.length,1);
  const row=rows[0]!;assert.equal(row.state,'RUNNING');
  if(variant==='retained-assertion'){
   assert.equal(row.actor_assertion_id,h.r.operation.assertionId);
   assert.equal(h.all('SELECT assertion_id FROM platform_actor_assertions WHERE assertion_id=?',[row.actor_assertion_id!]).length,1);
   assert.equal(h.all('SELECT assertion_id FROM platform_actor_assertion_consumptions WHERE assertion_id=?',[row.actor_assertion_id!]).length,0);
  }else if(variant==='missing-assertion'){
   assert.equal(row.actor_assertion_id,'asn_ZZZZZZZZZZZZZZZZZZZZZZ');
   assert.equal(h.all('SELECT assertion_id FROM platform_actor_assertions WHERE assertion_id=?',[row.actor_assertion_id!]).length,0);
  }else assert.equal(row.actor_assertion_id,null);
  if(variant==='unseeded-service'){
   assert.equal(row.service_principal_id,'unseeded-fleet-diagnostic');
   assert.equal(h.all('SELECT service_principal_id FROM platform_service_principals WHERE service_principal_id=?',[row.service_principal_id!]).length,0);
  }else assert.equal(row.service_principal_id,h.c.servicePrincipalId);
  assert.equal(h.all('SELECT claim_id FROM fleet_scope_command_claim WHERE claim_id=?',[h.claim]).length,1);
  assert.equal(h.all('SELECT preflight_id FROM fleet_rotate_preflight_filesystem WHERE preflight_id=?',[h.preflight]).length,1);
  assert.equal(h.all('SELECT step_ordinal FROM fleet_rotate_child_ref WHERE operation_id=?',[h.op]).length,2);
  assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 }finally{h.db.close();}
});
