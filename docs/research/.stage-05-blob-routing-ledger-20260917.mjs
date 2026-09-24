// Exhaustive frozen BLOB work allocation, not generated classifier semantics.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const input='docs/research/stage-05-column-ddl-extract-20260917.json';
assert.equal(pin(input).sha256,'43c47f712957612d31e03850dde32ab4d49f68660804dc95507fa229df6b7bb2');
const ddl=JSON.parse(readFileSync(input)),allocated=new Map();
function assign(kind,keys,obligation){for(const key of keys.trim().split(/\s+/)){assert.equal(allocated.has(key),false,key);allocated.set(key,{kind,obligation});}}
assign('identity-lookup-or-auth-verifier',`
platform_actor_identities.provider_subject_lookup_v2
web_application_installations.identity_ingress_key_verifier
web_auth_sessions.token_digest
web_auth_sessions.csrf_digest
web_registry_request_key_profiles.registry_request_key_verifier
`,'Retain exact owning authentication/lookup grammar, native type, scope and derivation. A byte match is not a direct Registry randomized-ID reference; this allocation does not validate authentication or grant access.');
assign('lease-capability-or-nonce',`
fleet_rotate_operation.executor_lease_verifier
fleet_rotate_recovery.expected_executor_lease_verifier
fleet_rotate_recovery.expected_scope_claim_lease_verifier
fleet_rotate_recovery.claimed_executor_lease_verifier
fleet_rotate_recovery.claimed_scope_claim_lease_verifier
fleet_scope_claim_recovery.expected_lease_verifier
fleet_scope_claim_recovery.claimed_lease_verifier
fleet_scope_command_claim.lease_verifier
mutations.lease_verifier
platform_session_lazy_startup_recoveries.lease_verifier
platform_session_lifecycle_recovery_operations.lease_verifier
platform_workspace_manifest_candidates.claim_secret_hash
platform_workspace_manifest_candidates.deletion_secret_hash
route_batches.batch_secret_hash
route_generations.activation_secret_hash
route_retirements.lease_verifier
scope_drains.lease_verifier
platform_transcript_runtime_producers.consumption_nonce
`,'Retain native length/null/state arm, parent scope, consume/lease/recovery relationships. Never decode arbitrary capability bytes as Registry IDs or expose them as a provider-returned bag. This is not authority validation or permission to change lifecycle behavior.');
assign('derived-digest',`
web_registry_write_operations.canonical_request_digest
mutations.ingress_digest
platform_interaction_events.canonical_request_digest
platform_tree_navigation_requests.canonical_request_digest
platform_effect_audit_events.payload_digest
platform_effect_intents.request_digest
platform_transcript_actions.action_input_digest
platform_transcript_action_attempts.entry_plan_digest
platform_transcript_action_first_plans.entry_plan_digest
platform_transcript_entries.entry_content_digest
platform_transcript_runtime_producers.canonical_message_digest
`,'Use the owning domain/preimage and exact corresponding bytes/graph equality; digest validity alone cannot establish semantic identity or authority. Do not search digest bytes for text identifiers.');
const structured=[
 ['platform_sandbox_profiles.canonical_profile_bytes','profile','P_PROFILE exact canonical seeded profile and digest; profile fields are not automatically Registry identity positions.'],
 ['platform_authority_state_model_profile.canonical_model_profile_bytes','profile','P_MODEL exact canonical frozen model profile; do not reinterpret contract names or embedded prose as randomized identities.'],
 ['platform_skill_version_files.file_content','content','AST immutable skill file bytes/content digest and owning version/file graph. ID-shaped document content does not create Registry identity references.'],
 ['web_registry_write_operations.canonical_request_bytes','typed-request','R canonical route/domain framing and exact outer route values; route04 nested CFG must also be decoded by CFG. Routes05/06 require their selected AST payload grammar. Outer framing is not inner semantic validation.'],
 ['fleet_deployment_bindings.canonical_payload_bytes','typed-binding','A canonical binding product_members[*].agent_id/session_id and assets[*].asset_version_id with asset_kind and ordinal; exact publication/member graph.'],
 ['fleet_deployment_bindings.canonical_envelope_bytes','typed-binding','A envelope payload_base64 decodes to exact canonical payload; same typed identities, not independent new authority. Validate complete envelope/digests, not substring presence.'],
 ['fleet_deployment_binding_members.assets_canonical_bytes','typed-binding','A exact canonical member assets projection; kind/version ID/ordinal/digest/order/cardinality equal corresponding binding payload.'],
 ['fleet_rotate_operation.ordered_desired_fleet_bytes','fleet-request-held','B0 physical owner is not selected Stage5 semantic owner. Complete request codec and ordered binding projection/Agent/Session/asset paths must be printed with exact graph; no Stage8/9 execution introduced.'],
 ['fleet_rotate_operation.terminal_result_bytes','fleet-terminal-held','Existing terminal JSON trigger names routes[*].agent_id/session_id and scope/operation/request identities. Full canonical byte, digest, ordered route and retained-parent equality remains to allocate; shape alone is insufficient.'],
 ['platform_interaction_events.canonical_request_bytes','b2-payload-held','B2 request/digest/source attribution and consumed-mutation closure. Existing B3 source reader bounds bytes and compares retained digest; this is not evidence of full inner request decoding. Do not declare no embedded refs without owning grammar.'],
 ['platform_tree_navigation_requests.canonical_request_bytes','b2-payload-held','B2 navigation request grammar, request digest and exact request/source/base-target closure still need complete selected literal predicate. No generic raw-byte ID scan.'],
 ['platform_tree_navigation_requests.canonical_options_bytes','b2-payload-held','B2 navigation options grammar and canonical bytes remain to specify from accepted scope. Existing B3 source reader has byte bounds, not full option semantics. No invented Registry refs or implicit exclusion.'],
 ['platform_effect_audit_events.canonical_payload_bytes','effect-payload-held','B3 effect evidence payload and payload_digest/sequence/late-audit parent closure. Full payload grammar remains explicit work; no equality-based merge with Registry audit IDs.'],
 ['platform_effect_intents.canonical_request_bytes','effect-payload-held','B3 effect request grammar, digest, scope and owner mutation closure. Effect operation accepts copied bytes; do not infer all nested semantics from Uint8Array checks.'],
 ['platform_transcript_actions.contributing_actor_ids_bytes','actor-list','B3 canonical unique actor list and exact attribution composition; actor IDs are not the nine Registry randomized mint domains. Preserve real actor/parent relationships.'],
 ['platform_transcript_entries.canonical_body_bytes','transcript-content','B3 closed variant body codec, exact plan/body/digest/row projection. Arbitrary message content is not Agent/Session authority; branch/entry references retain their own namespace and parent closure.'],
 ['platform_transcript_runtime_producers.canonical_message_bytes','transcript-content','B3 Runtime message equals retained entry-plan body and exact digest, producer service, action/mutation/scope and consumed nonce state. No identity grant from message text.'],
];
for(const [key,detail,obligation]of structured){assign('structured-or-content',key,obligation);allocated.get(key).detail=detail;}
assert.equal(allocated.size,51);
const rows=[];
for(const t of ddl.tables){assert.equal(pin(t.source).sha256,t.sourceSha256);for(const c of t.columns)if(c.type==='BLOB'){
  assert.ok(allocated.has(c.key),c.key);rows.push({key:c.key,physicalSlot:t.slot,physicalSource:pin(t.source),nativeDeclaration:c.literal,tableConstraintIndexes:c.tableConstraintTokenReferences,...allocated.get(c.key),status:'WORK_ALLOCATION_NOT_SEMANTIC_CLOSURE'});
}}
assert.equal(rows.length,51);assert.deepEqual([...allocated.keys()].sort(),rows.map(r=>r.key).sort());
const counts=Object.fromEntries([...new Set(rows.map(r=>r.kind))].map(k=>[k,rows.filter(r=>r.kind===k).length]));
assert.deepEqual(counts,{'structured-or-content':17,'identity-lookup-or-auth-verifier':5,'derived-digest':11,'lease-capability-or-nonce':18});
const probePath='docs/research/stage-05-serialized-domain-probe-20260917.json';assert.equal(pin(probePath).sha256,'f4f70f8590fa3388b9e0bee428ea10a38cdc8ebc4f49aa19bbf1d825e1451adf');
const probe=JSON.parse(readFileSync(probePath));assert.equal(probe.checks,9);assert.ok(probe.observations.every(x=>x.passed));
const routes=[
 {tags:['01','02','07'],outerReferences:[],limit:'No target randomized ID in these outer values; minted result and subject/actor context remain in their own graph.'},
 {tags:['03','04','05','06'],outerReferences:[{index:0,domain:'AGENT'}]},
 {tags:['08'],outerReferences:[{index:0,domain:'CONVERSATION'}]},
 {tags:['09','0a','0b'],outerReferences:[{index:0,domain:'CONVERSATION'},{index:1,domain:'AGENT'}]},
];
const result={status:'EXHAUSTIVE 51-COLUMN BLOB WORK ALLOCATION; NOT F15 SEMANTIC COMPLETENESS',createdAt:new Date().toISOString(),input:pin(input),generator:pin('docs/research/.stage-05-blob-routing-ledger-20260917.mjs'),diagnostic:pin(probePath),counts,rows,registryOuterRoutePaths:routes,nestedConfiguration:{physical:['web_registry_write_operations.canonical_request_bytes route04 values[2]','platform_agent_config_versions.configuration_json (TEXT, outside 51 BLOB census)'],paths:[{path:'tools.manifests[*]',domain:'TOOL_MANIFEST_VERSION'},{path:'skills[*]',domain:'SKILL_VERSION'}],notReference:'prompt content',requirement:'Exact canonical CFG decode and ordered retained Tool/Skill parent closure, never R framing alone.'},limits:['Every BLOB is allocated once by explicit coordinate, with no name-regex default exclusion.','Category assignment is a preparation worklist, not accepted classifier logic or proof every inner codec is complete.','This does not close all TEXT serialized fields, all 1908 columns, non-table positions, Fleet owner allocation, F15 referral arity or F18.','No new semantic owner, contribution, authorization, fallback, alias, compatibility or later-stage behavior is selected.','Nine pure codec checks are not SQLite tests, formal intended RED/GREEN, external review or Stage completion.']};
const output='docs/research/stage-05-blob-routing-ledger-20260917.json';assert.equal(existsSync(output),false);const s=JSON.stringify(result,null,2)+'\n';
const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(output),counts,rows:rows.length}));
