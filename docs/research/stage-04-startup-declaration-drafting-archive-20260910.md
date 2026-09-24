# Stage-4 startup physical-declaration drafting archive

**Status:** `[V] ISOLATED DRAFT / [U] COMPLETE COUPLED ANNEX AND IMPLEMENTATION`

## Scope, preservation and evidence

`[V]` Decision #60 selects these five full table owners; Decision #62 delegates routine byte acceptance,
not evidence or authority boundaries. This archive preserves complete source/test bytes from
`/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/`.
No repository runtime source, package or tsconfig was changed. No Docker, filesystem, restore, cleanup,
or orphan operational API is introduced. The Stage-4 sole complete-annex Opus review is still UNUSED.

`[V]` Source contains five full declarations, two indexes and 35 local reject-only triggers (42 objects).
The four X-bearing tables embed all thirteen fields, exact CHECK and direct deferred FK. Their eight X
guards remain solely rotate-owned and are deliberately not emitted here. Cleanup children are STRICT
WITHOUT ROWID; the other four are STRICT rowid with explicit non-null identity and positive private rowid.
Column counts in table order below are 72/41/29/50/40. There are no DEFAULTs.

`[V]` Preparation tests first: twenty independent missing-owner failures, zero skips/todos.
Initial tables/local guards then passed 20/20. Adversarial additions exposed the missing observation-phase
guard (24 pass / two fail), repaired by an explicit rejection of allocation/Health observation changes
outside their respective transitions. Three local nondecreasing update-time guards were also added.
Final combined scope/route/lifecycle/startup declaration and expression checks pass 72/72; startup alone
has 26 cases. Strict standalone TypeScript with noUncheckedIndexedAccess passes. These are not formal
repository intended RED/GREEN or full-parent authority transactions.

`[V]` Evidence:
`stage-04-startup-declaration-drafting-evidence-20260910.json`,
SHA `98ec56940673435e2293528243994bafd1a37883827f2849f11a8c0465c5e4e0`.
It retains original command outputs, both local REDs, final combined result, source pins and inventory.
The two REDs are structural/expression tests, not claims of exploit execution.

`[V]` Full aggregate discovery now yields identical 372-object/65-table ledgers on SQLite
3.51.3 (node:sqlite) and 3.53.4 (better-sqlite3), with zero row changes and no present-parent candidate-key
gap. Profile-parent EXPLAIN compiles to 94 bytecode rows on each engine; it executes no DELETE.
Thirteen remaining FK edges reach four approved absent parents:
fleet_scope_lifecycle_child_ref, workspace_operations, platform_workspace_manifest_candidates,
fleet_rotate_child_ref. Trigger-body closure additionally still reaches scope/claim/drain owners;
four absent FK names are not a complete dependency inventory or proof that only four tables remain.

`[V]` Final full raw inventory:
`/tmp/agent-platform-stage4-successor-20260910.RO2F50/inventory-startup-final.json`,
SHA `0d605daa9f6a1d00f1c0ee48f1d2f870d92e936416aac8561ebcc20c35f37904`, 2,167,096 bytes.
Discovery helper SHA `d1cc8bbad22338fc2271a8fe252063fc8d49307f8d3dc29ce5032b6ec84dec50`.
The earlier pre-observation-guard 368-object output remains separately preserved at
`inventory-startup.json`, SHA `ea3b58359fc7364f26fa1136b46fe93d25b430be8148abcd42e1169d60262209`.
Old 330/60 corrected-P evidence remains historical, not silently rewritten.

## Parent signatures and retained limits

`[V]` Every Session-bearing table exposes its exact same-Session candidate; cleanup children expose
(S,recovery_operation_id,route_id). Startup has both complete 17-column lazy/recovery candidates and
direct typed owner FKs: lazy deferred, FAILED-recovery immediate. Its separate full ten-column real
route/C FK has no NULL branch. Workspace proof uses non-null (S,workspace_revision) referencing
(S,workspace_version), so a NULL manifest cannot skip this parent. The exact nullable manifest comparison
still needs its cross-owner guard; a proof FK alone does not prove that selector.

`[V]` Cleanup parent binding is deferred to preserve child-first/parent-last sealing. Optional restore
and recovery selectors use exact same-Session parents, never global id alone. Local terminal shape allows
NONE only with neither selector, FINISHED with a restore and optional recovery, TRUSTED_ABORTED with both.
The coupled guard must prove the selected operation is RESTORE and the recovery, if present, claims that
same operation with the exact matching terminal receipt; these are not implied by separate FK existence.

`[V]` All unique candidates and explicit rowid collision predicates have scalar positive/negative tests.
Each shared X CHECK is tested against every 8192 presence mask plus a wrong authority id; only all-null
or exact all-present shapes pass. UUID/digest byte/NUL negatives and terminal selector NULL-bypass negatives
are included. These CTE expression checks create no synthetic physical parents and do not establish actual
INSERT/UPDATE/REPLACE/DELETE, trigger firing order, retention under either recursion setting or COMMIT timing.

`[U]` Before complete-annex freeze: real-parent insert/transition/replace/multi-row/fault transactions;
current C/model/profile/binding and scope/batch admission; exact route/startup/Workspace source comparison;
nullable proof matching; stopped allocation and authenticated Health JSON/claim/codec correspondence;
database-time health deadline min/overflow checks; cleanup exact ordered-set seal and reverse totality;
restore-owner fencing; orphan terminal-not-current admission and live-compute exclusion; coupled state
transitions and pointer closure. Parent-key presence cannot replace these requirements.
No Stage-8/9 external behavior, compatibility path or second publisher follows from this schema.

## Exhaustive historical column dispositions

`[V]` Historical excluded baseline is `skeleton/runtime/src/control-plane-authority.ts`:
startup at 2128, restore recovery at 1817, cleanup operation at 2295, cleanup child at 2352,
orphan at 2493. The following lists every baseline column once. Retain means retain its evidence role,
not import the historical fragment or freeze its old SQL. New physical fields appear in the literal
postimages; selected target changes come from spec §§2.1B/2.2.1–2.2.3 and Decision #60.

### prepared_route_startups

| Historical column | Disposition | Draft field(s) | Reason / limit |
|---|---|---|---|
| `route_id` | retain | `route_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `org_id` | retain | `org_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `agent_id` | retain | `agent_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `session_id` | retain | `session_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_id` | retain | `scope_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_epoch` | retain | `scope_epoch` | Retain terminal/preparing scope snapshot; require positive allocated epoch. Orphan birth must compare terminal history, not current scope. |
| `batch_id` | retain | `batch_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `batch_member_ordinal` | retain | `batch_member_ordinal` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `deployment_epoch` | retain | `deployment_epoch` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `generation` | retain | `generation` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `sandbox_instance_id` | retain | `sandbox_instance_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `config_revision` | replace | `config_version, configuration_digest, resolved_bundle_digest` | Replace the predecessor revision with exact C, with real R parent and complete route/C FK; never accept both projections. |
| `state` | replace | `phase` | Replace historical spelling/projection; no old-name reader or alias. |
| `bootstrap_ref` | replace | `bootstrap_mount_source` | Replace historical spelling/projection; no old-name reader or alias. |
| `expected_workspace_manifest_id` | replace | `workspace_manifest_id` | Replace historical spelling/projection; no old-name reader or alias. |
| `expected_workspace_revision` | replace | `workspace_revision` | Replace historical spelling/projection; no old-name reader or alias. |
| `container_name` | retain | `container_name` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `container_id` | retain | `container_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `base_image_digest` | replace | `image_digest` | Replace historical spelling/projection; no old-name reader or alias. |
| `label_set_digest` | retain | `label_set_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `label_set_json` | retain | `label_set_json` | Retain complete observation/reconstruction evidence, not independent authority. New exact-C codec correspondence remains unimplemented. |
| `skills_mount_source` | retain | `skills_mount_source` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `workspace_mount_source` | retain | `workspace_mount_source` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `mount_set_digest` | retain | `mount_set_digest` | Retain complete observation/reconstruction evidence, not independent authority. New exact-C codec correspondence remains unimplemented. |
| `transport` | retain | `transport` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `host_ip` | retain | `host_ip` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `host_port` | retain | `host_port` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `guest_port` | retain | `guest_port` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `health_authenticated` | retain | `health_authenticated` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `health_observation_json` | retain | `health_observation_json` | Retain raw Health observation evidence. Byte bounds/NUL rejection are drafted; JSON/claim/canonical-digest correspondence remains a coupled guard/codec obligation. |
| `health_observation_digest` | retain | `health_observation_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `allocated_at_ms` | replace | `allocation_observed_at_ms` | Replace historical spelling/projection; no old-name reader or alias. |
| `allocation_running` | retain | `allocation_running` | Retain NULL before actual allocation and explicit false only with a complete durable observation; never default missing Docker booleans to false. |
| `allocation_paused` | retain | `allocation_paused` | Retain NULL before actual allocation and explicit false only with a complete durable observation; never default missing Docker booleans to false. |
| `allocation_binding_digest` | retain | `allocation_binding_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `healthy_at_ms` | replace | `health_observed_at_ms` | Replace historical spelling/projection; no old-name reader or alias. |
| `health_running` | retain | `health_running` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `health_paused` | retain | `health_paused` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `health_binding_digest` | retain | `health_binding_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `health_ttl_ms` | replace | `health_policy_ttl_ms` | Replace nullable post-allocation TTL and historical 30-second ceiling with normative positive NOT NULL birth-immutable policy TTL. |
| `health_deadline_at_ms` | retain | `health_deadline_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `cleanup_reason` | retain | `cleanup_reason` | Retain attributed cleanup cause; replace DATABASE_TIME_EXPIRY with normative DB_EXPIRY. No old-token branch. |
| `created_at_ms` | retain | `created_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `updated_at_ms` | retain | `updated_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |

`[V]` Additional explicit target fields: `scope_kind`, `batch_kind`, `session_lazy_startup_id`, `failed_recovery_operation_id`, `bootstrap_mount_destination`, `bootstrap_mount_rw`, `skills_mount_destination`, `skills_mount_rw`, `workspace_mount_destination`, `workspace_mount_rw`, `sandbox_profile_id`, `sandbox_profile_digest`, `immutable_input_digest`, `rotate_operation_id`, `rotate_step_ordinal`, `rotate_scope_claim_id`, `rotate_scope_claim_epoch`, `rotate_scope_id`, `rotate_scope_claim_kind`, `rotate_scope_claim_shape`, `rotate_immutable_request_digest`, `rotate_child_kind`, `rotate_child_authority_id`, `rotate_creator_executor_epoch`, `rotate_creator_deployment_epoch`, `rotate_immutable_child_digest`.

### prepared_restore_crash_recoveries

| Historical column | Disposition | Draft field(s) | Reason / limit |
|---|---|---|---|
| `restore_recovery_operation_id` | retain | `restore_recovery_operation_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `service_principal_id` | retain | `service_principal_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `trace_id` | retain | `trace_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `reason` | retain | `reason` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `cleanup_cause` | retain | `cleanup_cause` | Retain attributed cleanup cause; replace DATABASE_TIME_EXPIRY with normative DB_EXPIRY. No old-token branch. |
| `scope_id` | retain | `scope_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_epoch` | retain | `scope_epoch` | Retain terminal/preparing scope snapshot; require positive allocated epoch. Orphan birth must compare terminal history, not current scope. |
| `batch_id` | retain | `batch_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `org_id` | retain | `org_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `agent_id` | retain | `agent_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `session_id` | retain | `session_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `route_id` | retain | `route_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `batch_member_ordinal` | retain | `batch_member_ordinal` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `deployment_epoch` | retain | `deployment_epoch` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `generation` | retain | `generation` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `sandbox_instance_id` | retain | `sandbox_instance_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `config_revision` | replace | `config_version, configuration_digest, resolved_bundle_digest` | Replace the predecessor revision with exact C, with real R parent and complete route/C FK; never accept both projections. |
| `expected_workspace_manifest_id` | replace | `workspace_manifest_id` | Replace historical spelling/projection; no old-name reader or alias. |
| `expected_workspace_revision` | replace | `workspace_revision` | Replace historical spelling/projection; no old-name reader or alias. |
| `restore_operation_id` | retain | `restore_operation_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `expected_restore_state` | retain | `expected_restore_state` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `immutable_input_digest` | retain | `immutable_input_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `state` | retain | `state` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `terminal_restore_result` | retain | `terminal_restore_result` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `created_at_ms` | retain | `created_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `completed_at_ms` | retain | `completed_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |

`[V]` Additional explicit target fields: `rotate_operation_id`, `rotate_step_ordinal`, `rotate_scope_claim_id`, `rotate_scope_claim_epoch`, `rotate_scope_id`, `rotate_scope_claim_kind`, `rotate_scope_claim_shape`, `rotate_immutable_request_digest`, `rotate_child_kind`, `rotate_child_authority_id`, `rotate_creator_executor_epoch`, `rotate_creator_deployment_epoch`, `rotate_immutable_child_digest`.

### prepared_route_startup_cleanup_operations

| Historical column | Disposition | Draft field(s) | Reason / limit |
|---|---|---|---|
| `recovery_operation_id` | retain | `recovery_operation_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `service_principal_id` | retain | `service_principal_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `trace_id` | retain | `trace_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `cause` | retain | `cause` | Retain attributed cleanup cause; replace DATABASE_TIME_EXPIRY with normative DB_EXPIRY. No old-token branch. |
| `reason` | retain | `reason` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_id` | retain | `scope_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_epoch` | retain | `scope_epoch` | Retain terminal/preparing scope snapshot; require positive allocated epoch. Orphan birth must compare terminal history, not current scope. |
| `batch_id` | retain | `batch_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `immutable_input_digest` | retain | `immutable_input_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `state` | retain | `state` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `created_at_ms` | retain | `created_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `updated_at_ms` | retain | `updated_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `completed_at_ms` | retain | `completed_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `terminal_scope_epoch` | retain | `terminal_scope_epoch` | Retain terminal audit receipt only; neither field grants scope mutation or cleanup authority. |
| `terminal_result_digest` | retain | `terminal_result_digest` | Retain terminal audit receipt only; neither field grants scope mutation or cleanup authority. |

`[V]` Additional explicit target fields: `terminal_restore_set_digest`, `rotate_operation_id`, `rotate_step_ordinal`, `rotate_scope_claim_id`, `rotate_scope_claim_epoch`, `rotate_scope_id`, `rotate_scope_claim_kind`, `rotate_scope_claim_shape`, `rotate_immutable_request_digest`, `rotate_child_kind`, `rotate_child_authority_id`, `rotate_creator_executor_epoch`, `rotate_creator_deployment_epoch`, `rotate_immutable_child_digest`.

### prepared_route_startup_cleanup_routes

| Historical column | Disposition | Draft field(s) | Reason / limit |
|---|---|---|---|
| `recovery_operation_id` | retain | `recovery_operation_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `route_id` | retain | `route_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `ordinal` | retain | `ordinal` | Retain zero-based exact-set seal position; final seal must equate it to normative BINARY (org,agent,session,route) ordering, not caller order. |
| `org_id` | retain | `org_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `agent_id` | retain | `agent_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `session_id` | retain | `session_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_id` | retain | `scope_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_epoch` | retain | `scope_epoch` | Retain terminal/preparing scope snapshot; require positive allocated epoch. Orphan birth must compare terminal history, not current scope. |
| `batch_id` | retain | `batch_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `batch_member_ordinal` | retain | `batch_member_ordinal` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `deployment_epoch` | retain | `deployment_epoch` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `generation` | retain | `generation` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `sandbox_instance_id` | retain | `sandbox_instance_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `config_revision` | replace | `config_version, configuration_digest, resolved_bundle_digest` | Replace the predecessor revision with exact C, with real R parent and complete route/C FK; never accept both projections. |
| `state` | retain | `state` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `bootstrap_ref` | replace | `bootstrap_mount_source` | Replace historical spelling/projection; no old-name reader or alias. |
| `expected_workspace_manifest_id` | replace | `workspace_manifest_id` | Replace historical spelling/projection; no old-name reader or alias. |
| `expected_workspace_revision` | replace | `workspace_revision` | Replace historical spelling/projection; no old-name reader or alias. |
| `container_name` | replace | `known_container_name` | Replace historical spelling/projection; no old-name reader or alias. |
| `container_id` | replace | `known_container_id` | Replace historical spelling/projection; no old-name reader or alias. |
| `observed_running` | retain | `observed_running` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `observed_paused` | retain | `observed_paused` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `observed_container_binding_digest` | retain | `observed_container_binding_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `base_image_digest` | replace | `image_digest` | Replace historical spelling/projection; no old-name reader or alias. |
| `label_set_digest` | retain | `label_set_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `label_set_json` | retain | `label_set_json` | Retain complete observation/reconstruction evidence, not independent authority. New exact-C codec correspondence remains unimplemented. |
| `skills_mount_source` | retain | `skills_mount_source` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `workspace_mount_source` | retain | `workspace_mount_source` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `mount_set_digest` | retain | `mount_set_digest` | Retain complete observation/reconstruction evidence, not independent authority. New exact-C codec correspondence remains unimplemented. |
| `transport` | retain | `transport` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `host_ip` | replace | `known_host_ip` | Replace historical spelling/projection; no old-name reader or alias. |
| `host_port` | replace | `known_host_port` | Replace historical spelling/projection; no old-name reader or alias. |
| `guest_port` | replace | `known_guest_port` | Replace historical spelling/projection; no old-name reader or alias. |
| `created_at_ms` | retain | `created_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `updated_at_ms` | retain | `updated_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `compute_removed_at_ms` | retain | `compute_removed_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `residue_removed_at_ms` | retain | `residue_removed_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `completed_at_ms` | retain | `completed_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |

`[V]` Additional explicit target fields: `restore_operation_id`, `restore_recovery_operation_id`, `restore_terminal_result`, `endpoint_ref`, `bootstrap_mount_destination`, `bootstrap_mount_rw`, `skills_mount_destination`, `skills_mount_rw`, `workspace_mount_destination`, `workspace_mount_rw`.

### startup_orphan_recovery

| Historical column | Disposition | Draft field(s) | Reason / limit |
|---|---|---|---|
| `orphan_recovery_operation_id` | retain | `orphan_recovery_operation_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `service_principal_id` | retain | `service_principal_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `trace_id` | retain | `trace_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `reason` | retain | `reason` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `org_id` | retain | `org_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `agent_id` | retain | `agent_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `session_id` | retain | `session_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `route_id` | retain | `route_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `generation` | retain | `generation` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `sandbox_instance_id` | retain | `sandbox_instance_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `deployment_epoch` | retain | `deployment_epoch` | Retain additional exact terminal route snapshot; never use it as current deployment/epoch admission. |
| `batch_id` | retain | `batch_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `batch_member_ordinal` | retain | `batch_member_ordinal` | Retain additional exact terminal route snapshot; never use it as current deployment/epoch admission. |
| `scope_id` | retain | `scope_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `scope_epoch` | retain | `scope_epoch` | Retain terminal/preparing scope snapshot; require positive allocated epoch. Orphan birth must compare terminal history, not current scope. |
| `config_revision` | replace | `config_version, configuration_digest, resolved_bundle_digest` | Replace the predecessor revision with exact C, with real R parent and complete route/C FK; never accept both projections. |
| `expected_startup_binding_digest` | retain | `expected_startup_binding_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `observed_container_id` | retain | `observed_container_id` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `observed_container_binding_digest` | retain | `observed_container_binding_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `observed_running` | retain | `observed_running` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `observed_paused` | retain | `observed_paused` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `immutable_input_digest` | retain | `immutable_input_digest` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `state` | retain | `state` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `bound_at_ms` | retain | `bound_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |
| `finished_at_ms` | retain | `finished_at_ms` | Retain the field's role; fresh exact-byte, nullability and immutable/once-only guards apply. |

`[V]` Additional explicit target fields: `rotate_operation_id`, `rotate_step_ordinal`, `rotate_scope_claim_id`, `rotate_scope_claim_epoch`, `rotate_scope_id`, `rotate_scope_claim_kind`, `rotate_scope_claim_shape`, `rotate_immutable_request_digest`, `rotate_child_kind`, `rotate_child_authority_id`, `rotate_creator_executor_epoch`, `rotate_creator_deployment_epoch`, `rotate_immutable_child_digest`.

## Exact complete drafting postimages

### src/platform/session-startup-v12-schema.ts

`[V]` SHA-256 `9191377c40b3f22394887a6f4fb9477733ac5906758910fec8fe5c4f4debc521`; 864 LF / 79,186 bytes.

```typescript
/**
 * Isolated Stage-4 startup physical-owner draft: five complete declarations and local reject-only guards.
 * Cross-owner birth/currentness, complete-set seals and terminal/reverse guards remain coupled-annex work.
 * Docker/Health codecs and external lifecycle operations are not provided by this fragment.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionStartupSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionStartupSchemaObjectV12["type"], name: string, table: string, sql: string): SessionStartupSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_STARTUP_V12_SCHEMA_OBJECTS: readonly SessionStartupSchemaObjectV12[] = Object.freeze([
  object("table", "prepared_route_startups", "prepared_route_startups", `CREATE TABLE prepared_route_startups (
  route_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(route_id AS BLOB)) = 36 AND instr(route_id, char(0)) = 0 AND route_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET', 'SESSION_LAZY')),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  phase TEXT COLLATE BINARY NOT NULL CHECK (phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY', 'ACTIVE', 'CLEANUP_REQUIRED', 'FAILED')),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(container_name, char(0)) = 0),
  container_id TEXT COLLATE BINARY CHECK (container_id IS NULL OR (length(CAST(container_id AS BLOB)) = 64 AND container_id NOT GLOB '*[^0-9a-f]*' AND instr(container_id, char(0)) = 0)),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY,
  sandbox_profile_digest TEXT COLLATE BINARY CHECK (sandbox_profile_digest IS NULL OR (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0)),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  host_ip TEXT COLLATE BINARY NOT NULL CHECK (host_ip IN ('127.0.0.1')),
  host_port INTEGER NOT NULL CHECK (host_port BETWEEN 1 AND 65535),
  guest_port INTEGER NOT NULL CHECK (guest_port = 9090),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  health_policy_ttl_ms INTEGER NOT NULL CHECK (health_policy_ttl_ms >= 1),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  allocation_observed_at_ms INTEGER CHECK (allocation_observed_at_ms IS NULL OR allocation_observed_at_ms >= 0),
  allocation_running INTEGER CHECK (allocation_running IS NULL OR allocation_running = 0),
  allocation_paused INTEGER CHECK (allocation_paused IS NULL OR allocation_paused = 0),
  allocation_binding_digest TEXT COLLATE BINARY CHECK (allocation_binding_digest IS NULL OR (length(CAST(allocation_binding_digest AS BLOB)) = 64 AND allocation_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(allocation_binding_digest, char(0)) = 0)),
  health_observed_at_ms INTEGER CHECK (health_observed_at_ms IS NULL OR health_observed_at_ms >= 0),
  health_deadline_at_ms INTEGER CHECK (health_deadline_at_ms IS NULL OR health_deadline_at_ms >= 0),
  health_binding_digest TEXT COLLATE BINARY CHECK (health_binding_digest IS NULL OR (length(CAST(health_binding_digest AS BLOB)) = 64 AND health_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_binding_digest, char(0)) = 0)),
  health_authenticated INTEGER CHECK (health_authenticated IS NULL OR health_authenticated = 1),
  health_observation_json TEXT COLLATE BINARY CHECK (health_observation_json IS NULL OR (length(CAST(health_observation_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(health_observation_json, char(0)) = 0)),
  health_observation_digest TEXT COLLATE BINARY CHECK (health_observation_digest IS NULL OR (length(CAST(health_observation_digest AS BLOB)) = 64 AND health_observation_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_observation_digest, char(0)) = 0)),
  health_running INTEGER CHECK (health_running IS NULL OR health_running = 1),
  health_paused INTEGER CHECK (health_paused IS NULL OR health_paused = 0),
  cleanup_reason TEXT COLLATE BINARY CHECK (cleanup_reason IS NULL OR (cleanup_reason IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY'))),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (route_id),
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id),
  UNIQUE (bootstrap_mount_source),
  UNIQUE (workspace_mount_source),
  UNIQUE (container_name),
  UNIQUE (container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ROUTE'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(route_id AS BLOB))
    ),
  CHECK ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NULL AND sandbox_profile_digest IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)),
  CHECK (scope_kind = 'FLEET' OR rotate_operation_id IS NULL),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL) OR (container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL) OR (health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((phase = 'INTENDED' AND container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase = 'ALLOCATED' AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase IN ('HEALTHY', 'ACTIVE') AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND cleanup_reason IS NULL)
    OR (phase IN ('CLEANUP_REQUIRED', 'FAILED') AND cleanup_reason IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startups_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_no_replace
BEFORE INSERT ON prepared_route_startups
WHEN EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.session_lazy_startup_id IS NOT NULL AND occupied.session_lazy_startup_id IS NEW.session_lazy_startup_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.failed_recovery_operation_id IS NOT NULL AND occupied.failed_recovery_operation_id IS NEW.failed_recovery_operation_id)
  OR (NEW.bootstrap_mount_source IS NOT NULL AND occupied.bootstrap_mount_source IS NEW.bootstrap_mount_source)
  OR (NEW.workspace_mount_source IS NOT NULL AND occupied.workspace_mount_source IS NEW.workspace_mount_source)
  OR (NEW.container_name IS NOT NULL AND occupied.container_name IS NEW.container_name)
  OR (NEW.container_id IS NOT NULL AND occupied.container_id IS NEW.container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startups_storage_positive", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_storage_positive
AFTER INSERT ON prepared_route_startups
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startups_identity_immutable", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_identity_immutable
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.container_name IS NOT OLD.container_name
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.host_ip IS NOT OLD.host_ip
  OR NEW.host_port IS NOT OLD.host_port
  OR NEW.guest_port IS NOT OLD.guest_port
  OR NEW.transport IS NOT OLD.transport
  OR NEW.health_policy_ttl_ms IS NOT OLD.health_policy_ttl_ms
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
  OR (OLD.allocation_observed_at_ms IS NOT NULL AND NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms)
  OR (OLD.allocation_running IS NOT NULL AND NEW.allocation_running IS NOT OLD.allocation_running)
  OR (OLD.allocation_paused IS NOT NULL AND NEW.allocation_paused IS NOT OLD.allocation_paused)
  OR (OLD.allocation_binding_digest IS NOT NULL AND NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest)
  OR (OLD.health_deadline_at_ms IS NOT NULL AND NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  OR (OLD.health_authenticated IS NOT NULL AND NEW.health_authenticated IS NOT OLD.health_authenticated)
  OR (OLD.health_observation_json IS NOT NULL AND NEW.health_observation_json IS NOT OLD.health_observation_json)
  OR (OLD.health_observation_digest IS NOT NULL AND NEW.health_observation_digest IS NOT OLD.health_observation_digest)
  OR (OLD.health_observed_at_ms IS NOT NULL AND NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms)
  OR (OLD.health_running IS NOT NULL AND NEW.health_running IS NOT OLD.health_running)
  OR (OLD.health_paused IS NOT NULL AND NEW.health_paused IS NOT OLD.health_paused)
  OR (OLD.health_binding_digest IS NOT NULL AND NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  OR (OLD.cleanup_reason IS NOT NULL AND NEW.cleanup_reason IS NOT OLD.cleanup_reason)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startups_retained", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_retained
BEFORE DELETE ON prepared_route_startups
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startups_birth_shape", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_birth_shape
BEFORE INSERT ON prepared_route_startups
WHEN NOT (NEW.phase = 'INTENDED' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startups_state_transition", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_state_transition
BEFORE UPDATE ON prepared_route_startups
WHEN NOT ((OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED') OR (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY')
  OR (OLD.phase = 'HEALTHY' AND NEW.phase = 'ACTIVE') OR (OLD.phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY') AND NEW.phase = 'CLEANUP_REQUIRED')
  OR (OLD.phase = 'CLEANUP_REQUIRED' AND NEW.phase = 'FAILED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_container_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_container_no_replace
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.container_id IS NOT OLD.container_id AND EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid <> OLD.rowid AND occupied.container_id = NEW.container_id)
BEGIN SELECT RAISE(ABORT, 'startup container identity cannot replace another receipt'); END`),
  object("index", "prepared_route_startups_by_host_port", "prepared_route_startups", `CREATE INDEX prepared_route_startups_by_host_port ON prepared_route_startups(host_ip, host_port)`),
  object("table", "prepared_restore_crash_recoveries", "prepared_restore_crash_recoveries", `CREATE TABLE prepared_restore_crash_recoveries (
  restore_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(restore_recovery_operation_id AS BLOB)) = 36 AND instr(restore_recovery_operation_id, char(0)) = 0 AND restore_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cleanup_cause TEXT COLLATE BINARY NOT NULL CHECK (cleanup_cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_restore_state TEXT COLLATE BINARY NOT NULL CHECK (expected_restore_state IN ('RUNNING')),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'COMPLETED')),
  terminal_restore_result TEXT COLLATE BINARY CHECK (terminal_restore_result IS NULL OR (terminal_restore_result IN ('FINISHED', 'TRUSTED_ABORTED'))),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (restore_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, restore_recovery_operation_id),
  UNIQUE (restore_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'RESTORE_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(restore_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'CLAIMED' AND terminal_restore_result IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND terminal_restore_result IS NOT NULL AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms))
) STRICT`),
  object("trigger", "prepared_restore_crash_recoveries_no_replace", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_no_replace
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.restore_operation_id IS NOT NULL AND occupied.restore_operation_id IS NEW.restore_operation_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_restore_crash_recoveries_storage_positive", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_storage_positive
AFTER INSERT ON prepared_restore_crash_recoveries
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_restore_crash_recoveries_identity_immutable", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_identity_immutable
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cleanup_cause IS NOT OLD.cleanup_cause
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.expected_restore_state IS NOT OLD.expected_restore_state
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.terminal_restore_result IS NOT NULL AND NEW.terminal_restore_result IS NOT OLD.terminal_restore_result)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_restore_crash_recoveries_retained", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_retained
BEFORE DELETE ON prepared_restore_crash_recoveries
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_restore_crash_recoveries_birth_shape", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_birth_shape
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN NOT (NEW.state = 'CLAIMED')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_restore_crash_recoveries_state_transition", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_state_transition
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NOT (OLD.state = 'CLAIMED' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("index", "prepared_restore_crash_recoveries_by_batch", "prepared_restore_crash_recoveries", `CREATE INDEX prepared_restore_crash_recoveries_by_batch ON prepared_restore_crash_recoveries(scope_id, scope_epoch, batch_id, route_id)`),
  object("table", "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_operations", `CREATE TABLE prepared_route_startup_cleanup_operations (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) = 36 AND instr(recovery_operation_id, char(0)) = 0 AND recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cause TEXT COLLATE BINARY NOT NULL CHECK (cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  terminal_restore_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(terminal_restore_set_digest AS BLOB)) = 64 AND terminal_restore_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_restore_set_digest, char(0)) = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  terminal_scope_epoch INTEGER CHECK (terminal_scope_epoch IS NULL OR terminal_scope_epoch >= 1),
  terminal_result_digest TEXT COLLATE BINARY CHECK (terminal_result_digest IS NULL OR (length(CAST(terminal_result_digest AS BLOB)) = 64 AND terminal_result_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_result_digest, char(0)) = 0)),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (recovery_operation_id),
  UNIQUE (batch_id),
  FOREIGN KEY (scope_id)
    REFERENCES route_scopes(scope_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'PREPARED_CLEANUP'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(recovery_operation_id AS BLOB))
    ),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((state = 'RUNNING' AND completed_at_ms IS NULL AND terminal_scope_epoch IS NULL AND terminal_result_digest IS NULL)
    OR (state = 'COMPLETED' AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms AND terminal_scope_epoch IS NOT NULL AND terminal_result_digest IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startup_cleanup_operations_no_replace", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id)
  OR (NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_storage_positive", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_storage_positive
AFTER INSERT ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_identity_immutable", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cause IS NOT OLD.cause
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.terminal_restore_set_digest IS NOT OLD.terminal_restore_set_digest
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
  OR (OLD.terminal_scope_epoch IS NOT NULL AND NEW.terminal_scope_epoch IS NOT OLD.terminal_scope_epoch)
  OR (OLD.terminal_result_digest IS NOT NULL AND NEW.terminal_result_digest IS NOT OLD.terminal_result_digest)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_retained", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_retained
BEFORE DELETE ON prepared_route_startup_cleanup_operations
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_birth_shape", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN NOT (NEW.state = 'RUNNING' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_state_transition", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NOT (OLD.state = 'RUNNING' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("table", "prepared_route_startup_cleanup_routes", "prepared_route_startup_cleanup_routes", `CREATE TABLE prepared_route_startup_cleanup_routes (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL,
  ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY,
  restore_recovery_operation_id TEXT COLLATE BINARY,
  restore_terminal_result TEXT COLLATE BINARY NOT NULL CHECK (restore_terminal_result IN ('NONE', 'FINISHED', 'TRUSTED_ABORTED')),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  endpoint_ref TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(endpoint_ref AS BLOB)) BETWEEN 1 AND 4096 AND instr(endpoint_ref, char(0)) = 0),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  known_container_id TEXT COLLATE BINARY CHECK (known_container_id IS NULL OR (length(CAST(known_container_id AS BLOB)) = 64 AND known_container_id NOT GLOB '*[^0-9a-f]*' AND instr(known_container_id, char(0)) = 0)),
  known_container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(known_container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(known_container_name, char(0)) = 0),
  known_host_ip TEXT COLLATE BINARY NOT NULL CHECK (known_host_ip IN ('127.0.0.1')),
  known_host_port INTEGER NOT NULL CHECK (known_host_port BETWEEN 1 AND 65535),
  known_guest_port INTEGER NOT NULL CHECK (known_guest_port = 9090),
  observed_running INTEGER CHECK (observed_running IS NULL OR observed_running IN (0, 1)),
  observed_paused INTEGER CHECK (observed_paused IS NULL OR observed_paused = 0),
  observed_container_binding_digest TEXT COLLATE BINARY CHECK (observed_container_binding_digest IS NULL OR (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0)),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'BOUND', 'COMPUTE_REMOVED', 'RESIDUE_REMOVED', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  compute_removed_at_ms INTEGER CHECK (compute_removed_at_ms IS NULL OR compute_removed_at_ms >= 0),
  residue_removed_at_ms INTEGER CHECK (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  PRIMARY KEY (recovery_operation_id, route_id),
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id, route_id),
  UNIQUE (recovery_operation_id, ordinal),
  FOREIGN KEY (recovery_operation_id)
    REFERENCES prepared_route_startup_cleanup_operations(recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_recovery_operation_id)
    REFERENCES prepared_restore_crash_recoveries(org_id, agent_id, session_id, restore_recovery_operation_id),
  CHECK (restore_terminal_result IS NOT NULL AND ((restore_terminal_result = 'NONE' AND restore_operation_id IS NULL AND restore_recovery_operation_id IS NULL)
    OR (restore_terminal_result = 'FINISHED' AND restore_operation_id IS NOT NULL)
    OR (restore_terminal_result = 'TRUSTED_ABORTED' AND restore_operation_id IS NOT NULL AND restore_recovery_operation_id IS NOT NULL))),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(known_host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL) OR (known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0)),
  CHECK ((state = 'CLAIMED' AND known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'BOUND' AND known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0 AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPUTE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'RESIDUE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NOT NULL)),
  CHECK ((compute_removed_at_ms IS NULL OR compute_removed_at_ms >= created_at_ms) AND (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= compute_removed_at_ms) AND (completed_at_ms IS NULL OR completed_at_ms >= residue_removed_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "prepared_route_startup_cleanup_routes_no_replace", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_routes AS occupied WHERE (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.ordinal IS NOT NULL AND occupied.ordinal IS NEW.ordinal))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_identity_immutable", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.ordinal IS NOT OLD.ordinal
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.restore_terminal_result IS NOT OLD.restore_terminal_result
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.transport IS NOT OLD.transport
  OR NEW.endpoint_ref IS NOT OLD.endpoint_ref
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.known_container_name IS NOT OLD.known_container_name
  OR NEW.known_host_ip IS NOT OLD.known_host_ip
  OR NEW.known_host_port IS NOT OLD.known_host_port
  OR NEW.known_guest_port IS NOT OLD.known_guest_port
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.known_container_id IS NOT NULL AND NEW.known_container_id IS NOT OLD.known_container_id)
  OR (OLD.observed_running IS NOT NULL AND NEW.observed_running IS NOT OLD.observed_running)
  OR (OLD.observed_paused IS NOT NULL AND NEW.observed_paused IS NOT OLD.observed_paused)
  OR (OLD.observed_container_binding_digest IS NOT NULL AND NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  OR (OLD.compute_removed_at_ms IS NOT NULL AND NEW.compute_removed_at_ms IS NOT OLD.compute_removed_at_ms)
  OR (OLD.residue_removed_at_ms IS NOT NULL AND NEW.residue_removed_at_ms IS NOT OLD.residue_removed_at_ms)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_retained", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_retained
BEFORE DELETE ON prepared_route_startup_cleanup_routes
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_birth_shape", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN NOT (NEW.state IN ('CLAIMED', 'BOUND') AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_state_transition", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NOT ((OLD.state = 'CLAIMED' AND NEW.state = 'BOUND') OR (OLD.state IN ('CLAIMED', 'BOUND') AND NEW.state = 'COMPUTE_REMOVED') OR (OLD.state = 'COMPUTE_REMOVED' AND NEW.state = 'RESIDUE_REMOVED') OR (OLD.state = 'RESIDUE_REMOVED' AND NEW.state = 'COMPLETED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_late_container_binding", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_late_container_binding
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN (NEW.known_container_id IS NOT OLD.known_container_id OR NEW.observed_running IS NOT OLD.observed_running OR NEW.observed_paused IS NOT OLD.observed_paused OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  AND NOT (OLD.state = 'CLAIMED' AND NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'cleanup may bind late compute only before removal'); END`),
  object("table", "startup_orphan_recovery", "startup_orphan_recovery", `CREATE TABLE startup_orphan_recovery (
  orphan_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(orphan_recovery_operation_id AS BLOB)) = 36 AND instr(orphan_recovery_operation_id, char(0)) = 0 AND orphan_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  expected_startup_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(expected_startup_binding_digest AS BLOB)) = 64 AND expected_startup_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(expected_startup_binding_digest, char(0)) = 0),
  observed_container_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_id AS BLOB)) = 64 AND observed_container_id NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_id, char(0)) = 0),
  observed_container_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0),
  observed_running INTEGER NOT NULL CHECK (observed_running IN (0, 1)),
  observed_paused INTEGER NOT NULL CHECK (observed_paused = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BOUND', 'REMOVED', 'ABSENT')),
  bound_at_ms INTEGER NOT NULL CHECK (bound_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (orphan_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, orphan_recovery_operation_id),
  UNIQUE (route_id, observed_container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ORPHAN_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(orphan_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'BOUND' AND finished_at_ms IS NULL) OR (state IN ('REMOVED', 'ABSENT') AND finished_at_ms IS NOT NULL AND finished_at_ms >= bound_at_ms))
) STRICT`),
  object("trigger", "startup_orphan_recovery_no_replace", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_no_replace
BEFORE INSERT ON startup_orphan_recovery
WHEN EXISTS (SELECT 1 FROM startup_orphan_recovery AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.observed_container_id IS NOT NULL AND occupied.observed_container_id IS NEW.observed_container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "startup_orphan_recovery_storage_positive", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_storage_positive
AFTER INSERT ON startup_orphan_recovery
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "startup_orphan_recovery_identity_immutable", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_identity_immutable
BEFORE UPDATE ON startup_orphan_recovery
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.orphan_recovery_operation_id IS NOT OLD.orphan_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.expected_startup_binding_digest IS NOT OLD.expected_startup_binding_digest
  OR NEW.observed_container_id IS NOT OLD.observed_container_id
  OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest
  OR NEW.observed_running IS NOT OLD.observed_running
  OR NEW.observed_paused IS NOT OLD.observed_paused
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.bound_at_ms IS NOT OLD.bound_at_ms
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "startup_orphan_recovery_retained", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_retained
BEFORE DELETE ON startup_orphan_recovery
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "startup_orphan_recovery_birth_shape", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_birth_shape
BEFORE INSERT ON startup_orphan_recovery
WHEN NOT (NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "startup_orphan_recovery_state_transition", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_state_transition
BEFORE UPDATE ON startup_orphan_recovery
WHEN NOT (OLD.state = 'BOUND' AND NEW.state IN ('REMOVED', 'ABSENT'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_observation_phase", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_observation_phase
BEFORE UPDATE ON prepared_route_startups
WHEN ((NEW.container_id IS NOT OLD.container_id OR NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms OR NEW.allocation_running IS NOT OLD.allocation_running OR NEW.allocation_paused IS NOT OLD.allocation_paused OR NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest OR NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  AND NOT (OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED'))
  OR ((NEW.health_authenticated IS NOT OLD.health_authenticated OR NEW.health_observation_json IS NOT OLD.health_observation_json OR NEW.health_observation_digest IS NOT OLD.health_observation_digest OR NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms OR NEW.health_running IS NOT OLD.health_running OR NEW.health_paused IS NOT OLD.health_paused OR NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  AND NOT (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY'))
BEGIN SELECT RAISE(ABORT, 'startup observations belong to their exact allocation or Health transition'); END`),
  object("trigger", "prepared_route_startups_timestamp_monotonic", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_timestamp_monotonic", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_timestamp_monotonic", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
]);
export const SESSION_STARTUP_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-startup-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_STARTUP_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
```

### src/platform/session-startup-v12-declaration.test.ts

`[V]` SHA-256 `46b974820d7da76a199a3d28c94cfb27d8f6b6cad01fdfec63e9a50ed83470fa`; 188 LF / 12,957 bytes.

```typescript
/** Isolated declaration/expression evidence, not full-parent row-DML or publication credit. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS } from "./session-lifecycle-v12-schema.ts";

type Obj = Readonly<{type: string; name: string; table: string; sql: string}>;
const modulePath = "./session-startup-v12-schema.ts";
let objects: readonly Obj[] = [];
try { objects = (await import(modulePath)).SESSION_STARTUP_V12_SCHEMA_OBJECTS; }
catch (error) { if ((error as {code?: string}).code !== "ERR_MODULE_NOT_FOUND") throw error; }
const S = ["org_id", "agent_id", "session_id"];
const tables = ["prepared_route_startups", "prepared_restore_crash_recoveries",
  "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_routes", "startup_orphan_recovery"];
const ids = ["route_id", "restore_recovery_operation_id", "recovery_operation_id", "recovery_operation_id", "orphan_recovery_operation_id"];
function declared(table: string) {
  const o = objects.find(o => o.type === "table" && o.name === table);
  assert.ok(o, `missing complete startup owner: ${table}`); return o;
}
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6; let depth = 0, end = from, quoted = false;
    for (; end < sql.length; end++) {
      const c = sql[end];
      if (c === "'") { if (quoted && sql[end+1] === "'") {end++;continue;} quoted = !quoted; }
      else if (!quoted) {if (c === "(") depth++; else if (c === ")" && --depth === 0) break;}
    }
    assert.ok(end < sql.length); result.push(sql.slice(from,end+1)); start = end+1;
  }
  return result;
}
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for (const o of [...SESSION_ROUTE_V12_SCHEMA_OBJECTS, ...SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS, ...objects]) db.exec(o.sql);
    return db;
  }
  for (const [i, table] of tables.entries()) test(`${driver}: ${table} complete strict shape, keys and retention`, () => {
    const source = declared(table).sql; const db = open();
    try {
      assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object},
        {wr: i === 3 ? 1 : 0, strict: 1});
      const cols = db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?) ORDER BY cid").all(table) as
        Array<{name:string;notnull:number;dflt_value:unknown}>;
      for (const c of [ids[i]!, ...(i === 2 ? [] : S)]) assert.equal(cols.find(x => x.name === c)?.notnull, 1, c);
      assert.ok(cols.every(c => c.dflt_value === null));
      assert.doesNotMatch(source, /\b(?:config_revision|bootstrap_ref|expected_workspace_revision|expected_workspace_manifest_id|health_ttl_ms)\b/u);
      const keys = (db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index =>
        (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string;coll:string}>).map(c => {
          assert.equal(c.coll, "BINARY"); return c.name;
        }));
      const expected = i === 2 ? [ids[i]!] : i === 3 ? [...S, ids[i]!, "route_id"] : [...S, ids[i]!];
      assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(expected)), "same-Session complete candidate");
      for (const suffix of ["no_replace", "identity_immutable", "retained"])
        assert.ok(objects.some(o => o.name === `${table}_${suffix}`), `${table}_${suffix}`);
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n, 0);
    } finally {db.close();}
  });
  test(`${driver}: startup typed 17-column cycles use real route/lifecycle keys and exact timing`, () => {
    const source = declared(tables[0]!).sql; const db = open();
    try {
      const rows = db.prepare("SELECT id,seq,[table],[from],[to] FROM pragma_foreign_key_list(?) ORDER BY id,seq").all(tables[0]!) as
        Array<{id:number;seq:number;table:string;from:string;to:string}>;
      for (const [parent, suffix, deferred] of [
        ["platform_session_lazy_startups","lazy_startup_id",true],
        ["platform_session_lifecycle_recovery_operations","recovery_operation_id",false],
      ] as const) {
        const edge = rows.filter(r => r.table === parent); assert.equal(edge.length,17);
        const keys = (db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(parent) as Array<{name:string}>).map(index =>
          (db.prepare("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string}>).map(c => c.name));
        assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(edge.map(r => r.to))));
        assert.equal(edge.at(-1)?.to,suffix);
        const match = source.match(new RegExp(`REFERENCES ${parent}\\([^)]*\\)(\\s+DEFERRABLE INITIALLY DEFERRED)?`,"u"));
        assert.ok(match); assert.equal(Boolean(match[1]), deferred);
      }
      assert.equal(rows.filter(r => r.table === "route_generations").length,10);
    } finally {db.close();}
  });
  test(`${driver}: four X fragments have exact deferred owner edge; cleanup child has none`, () => {
    const db = open();
    try {
      for (const [i, table] of tables.entries()) {
        const source = declared(table).sql;
        const cols = db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*'").all(table);
        assert.equal(cols.length, i === 3 ? 0 : 13);
        assert.ok(!objects.some(o => o.table === table && /_rotate_(ownership_immutable|owned_retained)$/u.test(o.name)), "rotate owner alone emits X guards");
        if (i !== 3) assert.match(source, /REFERENCES fleet_rotate_child_ref\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
      }
    } finally {db.close();}
  });
  test(`${driver}: cleanup parent is deferred and all optional restore references are Session-scoped`, () => {
    const source = declared(tables[3]!).sql;
    assert.match(source, /REFERENCES prepared_route_startup_cleanup_operations\(recovery_operation_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    const db = open();
    try {
      for (const [table,parent] of [[tables[1]!,"workspace_operations"],[tables[3]!,"workspace_operations"],
        [tables[3]!,"prepared_restore_crash_recoveries"],[tables[4]!,"prepared_route_startups"]]) {
        const rows = db.prepare("SELECT [from] FROM pragma_foreign_key_list(?) WHERE [table]=? ORDER BY id,seq").all(table!,parent!) as Array<{from:string}>;
        assert.deepEqual(rows.slice(0,3).map(r => r.from),S);
      }
    } finally {db.close();}
  });
  test(`${driver}: cleanup terminal restore matrix rejects NULL bypass and unrelated recovery selectors`, () => {
    const expr = checks(declared(tables[3]!).sql).find(c => c.includes("restore_terminal_result = 'NONE'")); assert.ok(expr);
    const db = open();
    try {
      const q=db.prepare(`WITH proposed(restore_terminal_result,restore_operation_id,restore_recovery_operation_id) AS (VALUES (?,?,?))
        SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      for(const [result,operation,recovery,accepted] of [
        ["NONE",null,null,1],["FINISHED","w",null,1],["FINISHED","w","r",1],["TRUSTED_ABORTED","w","r",1],
        ["NONE","w",null,0],["NONE",null,"r",0],["FINISHED",null,"r",0],
        ["TRUSTED_ABORTED","w",null,0],["TRUSTED_ABORTED",null,null,0],[null,"w","r",0],["UNKNOWN","w","r",0],
      ] as const) assert.equal((q.get(result,operation,recovery) as {accepted:number}).accepted,accepted);
    } finally {db.close();}
  });
  test(`${driver}: receipt observations cannot appear during cleanup or change after their phase`, () => {
    declared(tables[0]!);
    const o=objects.find(o=>o.name==="prepared_route_startups_observation_phase"); assert.ok(o);
    const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
    const fields=[...new Set([...predicate.matchAll(/(?:NEW|OLD)\.([a-z_]+)/gu)].map(m=>m[1]!))];
    const db=open();
    try {
      const q=db.prepare(`WITH old_values(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")})),
        new_values(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")}))
        SELECT (${predicate}) AS reject FROM old_values AS OLD, new_values AS NEW`);
      for(const [from,to,field,allow] of [["INTENDED","ALLOCATED","container_id",true],
        ["INTENDED","CLEANUP_REQUIRED","container_id",false],["ALLOCATED","HEALTHY","health_authenticated",true],
        ["ALLOCATED","CLEANUP_REQUIRED","health_authenticated",false],["HEALTHY","ACTIVE","health_observed_at_ms",false]] as const) {
        const before=fields.map(f=>f==="phase"?from:null);
        const after=fields.map(f=>f==="phase"?to:f===field?"new-observation":null);
        assert.equal((q.get(...before,...after) as {reject:number}).reject,allow?0:1,`${from}->${to}: ${field}`);
      }
    } finally {db.close();}
  });
  test(`${driver}: X CHECKs reject all 8190 partial ownership masks per shared table`, () => {
    const db=open();
    try {
      for(const [i,table] of tables.entries()) {
        if(i===3) continue;
        const expr=checks(declared(table).sql).find(c=>c.includes("rotate_operation_id IS NULL")); assert.ok(expr);
        const names=(db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*' ORDER BY cid").all(table) as Array<{name:string}>).map(c=>c.name);
        const kind=["STARTUP_ROUTE","RESTORE_RECOVERY","PREPARED_CLEANUP","","STARTUP_ORPHAN_RECOVERY"][i]!;
        const full=names.map(n=>n==="rotate_scope_claim_kind"?"ROTATE":n==="rotate_scope_claim_shape"?"ROTATE_ACTIVE":n==="rotate_child_kind"?kind:n==="rotate_child_authority_id"?"owner":"value");
        const q=db.prepare(`WITH proposed(${ids[i]},${names.join(",")}) AS (VALUES (?,${names.map(()=>"?").join(",")}))
          SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        for(let mask=0;mask<8192;mask++) assert.equal((q.get("owner",...full.map((v,j)=>mask&(1<<j)?v:null)) as {accepted:number}).accepted,
          mask===0||mask===8191?1:0,`${table} mask ${mask}`);
        assert.equal((q.get("OTHER",...full) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
  test(`${driver}: no-replace predicates cover every unique candidate and explicit rowid`, () => {
    const db=open();
    try {
      for(const [i,table] of tables.entries()) {
        declared(table);
        const o=objects.find(o=>o.name===`${table}_no_replace`); assert.ok(o);
        const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
        const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index =>
          (db.prepare("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string}>).map(c=>c.name));
        if(i!==3) keys.push(["rowid"]);
        const cols=[...new Set(keys.flat())];
        const q=db.prepare(`WITH ${table}(${cols.join(",")}) AS (VALUES (${cols.map(()=>"?").join(",")})),
          proposed(${cols.join(",")}) AS (VALUES (${cols.map(()=>"?").join(",")}))
          SELECT (${predicate}) AS reject FROM proposed AS NEW`);
        const old=cols.map(c=>`old-${c}`);
        assert.equal((q.get(...old,...cols.map(c=>`fresh-${c}`)) as {reject:number}).reject,0);
        for(const key of keys) assert.equal((q.get(...old,...cols.map(c=>key.includes(c)?`old-${c}`:`fresh-${c}`)) as {reject:number}).reject,1,`${table}:${key}`);
      }
    } finally {db.close();}
  });
  test(`${driver}: independent origin UUID/digest checks reject embedded NUL, case, width and suffix`, () => {
    const source=declared(tables[1]!).sql; const db=open();
    try {
      for(const [field,good] of [["restore_recovery_operation_id","12345678-1234-1234-1234-123456789abc"],["immutable_input_digest","a".repeat(64)]]) {
        const expr=checks(source).find(c=>c.includes(`CAST(${field} AS BLOB)`)); assert.ok(expr);
        const q=db.prepare(`WITH proposed(${field}) AS (VALUES (?)) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        assert.equal((q.get(good!) as {accepted:number}).accepted,1);
        for(const bad of [good!.toUpperCase(),good!.slice(1),good!+"a",good!+"\0",good!+"\0suffix","g".repeat(good!.length)])
          assert.equal((q.get(bad) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
}
```

## Next continuation, not Stage completion

`[U]` Next complete the workspace/candidate and retirement owners, then scope/rotate/recovery composition
and all missing cross-owner guards, real-parent schedules, layout benchmark, B1/B2/B3/manifest repairs and
the single complete-annex review. Do not rerun the terminal Stage-3 P review. No user input or new material
fork is identified. Keep the original Stages 1–16 goal active; no Stage-5 handoff or Stage-4 completion receipt
is warranted by these drafting checks.
