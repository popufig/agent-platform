// Research generation only; generated output has fixed owner-local SELECTs.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const scope = ['org_id', 'agent_id', 'session_id'];
const definitions = {
  transcript: ['platform_session_transcript_versions', [...scope, 'transcript_version', 'committed_transcript_head', 'publication_mutation_id']],
  workspace: ['platform_session_workspace_versions', [...scope, 'workspace_version', 'workspace_manifest_id', 'publication_mutation_id']],
  entry: ['platform_transcript_entries', [...scope, 'entry_id', 'action_id', 'owner_mutation_id', 'publication_version', 'parent_entry_id', 'leaf_target_entry_id', 'label_target_entry_id', 'compaction_first_kept_entry_id']],
  candidate: ['platform_workspace_manifest_candidates', [...scope, 'manifest_generation', 'manifest_id', 'mutation_id', 'capture_operation_id', 'base_manifest_id', 'base_workspace_version']],
  operation: ['workspace_operations', [...scope, 'operation_id', 'mutation_id', 'candidate_generation', 'expected_manifest_id', 'expected_workspace_revision']],
  mutation: ['mutations', [...scope, 'turn_id', 'transcript_base_version', 'transcript_base_head', 'workspace_base_version', 'workspace_base_manifest_id']],
  selector: ['platform_session_execution', [...scope, 'transcript_version', 'committed_transcript_head', 'workspace_version', 'workspace_manifest_id']],
};
const integers = new Set(['transcript_version', 'workspace_version', 'publication_version', 'base_workspace_version', 'transcript_base_version', 'workspace_base_version', 'manifest_generation', 'candidate_generation', 'expected_workspace_revision']);
const column = f => integers.has(f) ? `r.${f}` : `CAST(r.${f} AS BLOB)`;
const literals = [];
function add(name, family, binds) {
  const [table, fields] = definitions[family];
  literals.push({name, table, fields, integers: fields.filter(f => integers.has(f)), binds,
    sql: `SELECT\n${fields.map(f => `  typeof(r.${f}) AS ${f}_storage, ${column(f)} AS ${f}_value`).join(',\n')}\nFROM main.${table} AS r\nWHERE ${binds.map(f => `${column(f)} = ?`).join('\n  AND ')}\nORDER BY ${fields.map(column).join(', ')}`});
}
for (const family of ['transcript', 'workspace']) {
  add(family+'ByKey', family, [...scope, family+'_version']);
  add(family+'ByPublisher', family, [...scope, 'publication_mutation_id']);
  add(family+'ByReference', family, [...scope, family === 'transcript' ? 'committed_transcript_head' : 'workspace_manifest_id']);
  add(family+'Agent', family, ['agent_id']);
  add(family+'Session', family, ['session_id']);
}
add('entriesByPublication', 'entry', [...scope, 'publication_version']);
add('candidateByKey', 'candidate', [...scope, 'manifest_id']);
add('candidatesByMutation', 'candidate', [...scope, 'mutation_id']);
add('workspaceOperationByKey', 'operation', [...scope, 'operation_id']);
add('mutationBasesByKey', 'mutation', [...scope, 'turn_id']);
add('sessionSelectorsByKey', 'selector', scope);
assert.equal(literals.length, 16);
const text = '// GENERATED research-only owner-local proof/reference locator candidates.\n'
  + literals.map(({name,...l}) => `export const ${name} = Object.freeze(${JSON.stringify(l,null,2)});`).join('\n\n')
  + '\n\nexport const literalNames = Object.freeze('+JSON.stringify(literals.map(l=>l.name))+');\n';
const path = 'docs/research/.stage-05-proof-discovery-literals-20260919.mjs';
if (process.argv.includes('--write')) {
  assert(!existsSync(path), 'refuse overwrite');
  const patch = '*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const result = spawnSync('apply_patch', [], {input:patch,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
}
assert.equal(readFileSync(path,'utf8'),text,'literal replay');
console.log(JSON.stringify({path,queries:literals.length,sha256:createHash('sha256').update(text).digest('hex')}));
