// Research-only PSE-local projection candidate; not an applied runtime postimage.
// These fields never define an outward B-owner/PSE/R evidence DTO.
import assert from 'node:assert/strict';

export const fields = Object.freeze([
  ['org_id','text',false,'PSE:X01'],
  ['agent_id','text',false,'PSE:X01'],
  ['session_id','text',false,'PSE:X01'],
  ['lifecycle_state','text',false,'B1:X02'],
  ['prepared_route_id','text',true,'B1:X02'],
  ['current_route_id','text',true,'B1:X02'],
  ['current_generation','integer',true,'B1:X02'],
  ['next_generation','integer',false,'B1:X02'],
  ['admission_state','text',false,'B1:X02+B2:X03/X08'],
  ['last_lifecycle_reconciliation_id','text',true,'B1:X02'],
  ['current_turn_id','text',true,'B2:X03/X08+B3:X13-transition'],
  ['current_admin_operation_id','text',true,'B2:X03/X08'],
  ['committed_transcript_head','text',true,'B3:X04/X07+B1:X06-genesis'],
  ['transcript_version','integer',false,'B3:X04/X07+B1:X06-genesis'],
  ['workspace_manifest_id','text',true,'B3:X04/X07+B1:X06-genesis'],
  ['workspace_version','integer',false,'B3:X04/X07+B1:X06-genesis'],
  ['cwd','text',false,'B1:X05+B3:X13-transition'],
  ['agent_env_json','text',false,'B1:X05+B3:X13-transition'],
  ['row_version','integer',false,'PSE:X09'],
  ['updated_at_ms','integer',false,'PSE:X09'],
  ['ownerless_restoring_session_id','text',true,'PSE:representation+B1:lifecycle+B2:owner'],
  ['workspace_last_used_at_ms','integer',true,'PSE:representation+B1:retention-event'],
  ['workspace_last_use_mutation_id','text',true,'PSE:representation+B2:mutation-parent'],
].map(row=>Object.freeze({name:row[0],storage:row[1],nullable:row[2],semanticOwner:row[3]})));

// Deliberately no SELECT *, table parameter, dynamic predicate or owner callback.
// Construction-time rendering of this fixed ledger is research-only; complete
// production source literals must print and review the exact statement itself.
export const projectionSql = `SELECT
${fields.flatMap(f=>[
  `  typeof(${f.name}) AS ${f.name}_storage`,
  `  ${f.storage==='text'?`CAST(${f.name} AS BLOB)`:f.name} AS ${f.name}_value`,
]).join(',\n')}
FROM platform_session_execution
WHERE CAST(org_id AS BLOB) = ?
  AND CAST(agent_id AS BLOB) = ?
  AND CAST(session_id AS BLOB) = ?`;

export function decodeNativeProjection(row) {
  const names=fields.flatMap(f=>[`${f.name}_storage`,`${f.name}_value`]);
  assert.deepEqual(Object.keys(row),names,'exact fixed native projection columns');
  const decoded=Object.create(null);
  for(const f of fields){
    const kind=row[`${f.name}_storage`],value=row[`${f.name}_value`];
    if(kind==='null'){
      assert.equal(f.nullable,true,`${f.name}: unexpected null`);
      assert.equal(value,null,`${f.name}: null storage/value mismatch`);
      decoded[f.name]=null;continue;
    }
    assert.equal(kind,f.storage,`${f.name}: native storage class`);
    if(f.storage==='integer'){
      assert.equal(typeof value,'bigint',`${f.name}: lossless integer required`);
      assert.ok(value>=-(1n<<63n)&&value<(1n<<63n),`${f.name}: signed-64 storage`);
      decoded[f.name]=value;
    }else{
      assert.ok(value instanceof Uint8Array,`${f.name}: original text bytes required`);
      // ignoreBOM=true preserves a leading U+FEFF rather than silently deleting it.
      const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(value);
      assert.deepEqual(new TextEncoder().encode(text),new Uint8Array(value),`${f.name}: exact UTF-8 bytes`);
      decoded[f.name]=text;
    }
  }
  // Deliberately NOT semantic classification: no UUID/domain/environment/path,
  // lifecycle/proof/root/currentness, parent, retention-event or history proof.
  return Object.freeze(decoded);
}
