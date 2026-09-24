# Stage-3 A-local restore/retention complete literal correction

**Date:** 2026-09-10
**Status:** `[V] SINGLE OPUS REVIEW COMPLETE / ORDINARY REPAIRS / [U] FORMAL IMPLEMENTATION GATES`

## Authority, invariant and scope

`[V]` Boss authorized this complete correction (UUID, PK/UNIQUE/rowid, singleton retention and restore
epoch authority). Decision #62 delegates routine final whole-SHA acceptance; no digest-copy confirmation
is required after the technical gates. This is not permission to skip review, RED/GREEN or exact receipts.

`[V]` Restore attribution and deployment epoch are control-plane lineage facts. Full R/P parents remain
unchanged; test-only SQL adapters create no product opener, restore API or public authority. Preserve
Decision #61's completed C correction and its other explicit limits. No Stage-8/9 behavior moves forward.

`[V]` The reproduced baseline accepts singleton DELETE/REPLACE and standalone epoch changes, while its
36-byte UUID CHECK demands an exact 149-character GLOB. The diagnosis and machine evidence are pinned below.
Preparing real post-restore publication also exposed a fixed creator epoch 1 in the existing binding writer.
That adjacent attribution error is corrected by reading current deployment epoch under the same existing
BEGIN IMMEDIATE lock; no new caller field, public API, statement executor or transaction is introduced.

## Complete selected correction

1. Replace only the malformed UUID GLOB with exact lowercase 8-4-4-4-12 ASCII hex, no UUID-version restriction.
2. Preserve all four table layouts, columns, logical PKs, UNIQUEs and FKs. Add explicit physical-rowid
   replacement predicates for both STRICT rowid history tables. Members stay WITHOUT ROWID; singleton's
   INTEGER PRIMARY KEY remains its physical rowid alias. Its no-replace guard rejects any INSERT once
   the singleton exists, including omitted/NULL/other-key spellings; an explicit identity UPDATE guard
   rejects rowid changes independently of the singleton CHECK.
3. Require positive physical rowids in both history tables using AFTER INSERT rejection, when the actual
   allocated id is known. This is a private storage domain, not an API identity or new table form. It prevents
   retaining -1 and later falsely colliding with the pinned drivers' unassigned BEFORE INSERT sentinel.
   SQLite documents unassigned NEW.rowid as undefined, so no cross-version semantic promise is made:
   https://www.sqlite.org/lang_createtrigger.html#cautions_on_the_use_of_before_triggers . The engine/version
   evidence and positive automatic-allocation tests are required with each future driver upgrade.
4. Add restore no-replace for logical id, expected epoch and physical rowid. Existing unconditional UPDATE
   and DELETE guards retain all attribution and both logical/physical identities, including same-value UPDATE.
5. Add singleton no-replace, retained DELETE and epoch-one birth. Install the spec's restore-owned reverse
   epoch guard; retain the exact existing AFTER INSERT +1 CAS and its failed-CAS ABORT. No recursion-order
   dependency: invalid rowid ABORT rolls the whole statement back even if another AFTER trigger ran first.
6. Bind a fresh binding's creator epoch to the current singleton from its existing writer transaction,
   using lossless text-to-BigInt conversion for SQLite's positive signed-64-bit range. Its publication epoch
   remains a distinct existing counter. Retained binding rows are not rewritten after restore.

`[V]` Four existing runtime paths change; no new runtime path, package, tsconfig, codec, public port or
Stage-1 owner-inventory change. The exact source/test postimages below are complete, not patches or stubs.

## Conflict and recovery ledger

| Relation | Conflict domains | INSERT protection | UPDATE / DELETE |
|---|---|---|---|
| fleet_deployment_bindings | binding_id PK; publication_epoch UNIQUE; id/digest and id/digest/epoch UNIQUE; physical rowid aliases | retained no-replace with physical predicate, positive allocated rowid | existing unconditional immutable / retained |
| local_workspace_restore_operations | restore_operation_id PK; expected_deployment_epoch UNIQUE; physical rowid aliases | complete no-replace, positive allocated rowid, valid UUID and exact CAS | existing unconditional immutable / retained |
| platform_authority_state | singleton INTEGER PK aliases rowid/oid/_rowid_ | any-existing-singleton no-replace; initial epoch 1 | explicit rowid identity guard plus CHECK; reverse guard governs changed epoch; DELETE retained |
| fleet_deployment_binding_members | id/digest/epoch/ordinal PK; slot ordinal UNIQUE; same Session UNIQUE; no physical rowid | unchanged Decision-61 three-domain/sealed-parent guard | unchanged unconditional immutable / retained |

`[V]` The schema grows from 16 to 24 objects: four tables plus twenty triggers. Eight added triggers are
restore no-replace; singleton no-replace, identity immutability, retention and initial epoch; reverse deployment epoch;
restore positive rowid; binding positive rowid. Existing binding no-replace and the UUID CHECK change.
No trigger writes a new table or adds workflow: only the existing restore CAS changes the epoch.
Foreign keys, CHECKs and complete R/P installation stay enabled throughout behavioral tests.

`[V]` Native A-local drivers each run recursion 0 and 1. Controls include real committed restores,
rollback then exact retry, stale CAS, replay/reuse, canonical/invalid UUID, missing service, wrong +1,
all rowid aliases, nonpositive physical ids, automatic allocation after explicit positive id, direct
INSERT/REPLACE/INSERT OR REPLACE/UPDATE OR REPLACE/UPSERT, same-value immutable UPDATE, retained DELETE,
multi-row statement rollback, singleton raw attacks, exact schema/index inventory, existing binding/C
round trips and post-restore creator epoch. All rejected statements preserve logical old bytes; rolled-back
total_changes counters are not misrepresented as zero-DML. No complete restore filesystem behavior is claimed.

## Required review and formal sequence

`[V]` One read-only high claude-opus-5 review completed on preserved input
`85774a8f16dd90d4d92f1acb6a30f75066be567a21c0eb3802ad19f07784e382`, session
`ea2b9e03-35f8-4a9f-bc2d-ce8160f81502`, result `ddc2ea9a-3f05-4fc6-afd3-d4ce5df573a9`:
NOT PASS, P0:0/P1:2/P2:4/P3:5. Ordinary repairs and dispositions are in the review receipt.
No alternate reviewer, Fable or second substantive pass on repaired bytes; no external repaired-byte PASS.

`[U]` After review/dispositions, freeze the final artifact and reverify all preimages. Apply only the exact
test postimages first. Run the named `retention correction:` tests against actual frozen source and record
each intended reason independently. UUID-dependent restore-retention tests may not receive independent
guard RED credit merely because the earlier UUID CHECK failed: additionally run those schedules against
an isolated fault-injection baseline that corrects only the UUID GLOB, preserving every other old source
byte. Record that controlled baseline and its difference explicitly; it is not a production application,
fixture parent or a frozen predecessor supersession. Then apply only the exact two source postimages.

`[U]` Required GREEN: stage-03-material (all tests, no skip/todo), both typechecks, Stage-1 29/29,
Stage-2 configuration/assets/aggregate reopen plus separate publication-contribution 16/16, Registry,
SQLite foundation, C/cross-guards and scope/rotate/recovery. Preserve the named Stage-4 diagnostic RED
(stale A and B1 source pins, Node row-prototype mismatch); do not implement Stage 4 here. Record exact
commands/logs and aggregate hashes, completion receipt, updated live plans and corrected handoff.

## Retained limits

`[U]` Current-C/ACTIVE validation and the three spec objects `fleet_deployment_binding_publish`,
`platform_active_binding_publication_monotonic`, and `fleet_deployment_binding_publication_epoch_exact`
remain separate Stage-6 prerequisites. The current application pointer update is not those guards:
raw pointer updates lack the required monotonic/currentness closure. Model-profile selector immutability
also remains a separately named Stage-6 predecessor requirement. This correction neither waives those
requirements nor implements a partial publisher. Global initializer,
marker, root/shared catalog and production opener remain later stages. Physical restore-row uniqueness
rejects SQL re-insertion; public same-id/input restore retry classification belongs to Stage 9, not this
schema correction. No filesystem restore workflow, service-policy redesign or later lifecycle behavior.

`[V]` Creator deployment epoch equality is guaranteed by the existing writer transaction, not a new
schema-level invariant. Its >2^53 test fault-injects a fixed SELECT result and proves lossless BigInt
transport/storage, not a high-epoch restored lineage. Real restore -> publish -> restore -> ALREADY_ACTIVE
controls prove the writer uses the current epoch and never rewrites retained first-creator attribution.
BEFORE trigger order is unspecified; rejection tests avoid relying on competing trigger message order.
STRICT TEXT affinity already guarantees stored restore identity/attribution SQL types; explicit typeof
duplication is unnecessary and is not confused with canonical path validation, which belongs to Stage 9.

`[U]` Raw binding rowid conflict probes intentionally use distinct logical keys and demand the explicit
no-replace error before other constraints. They do not claim that a complete committed binding could be
deleted in the old schema despite its independent member/pointer FKs. Real writer publication is the
separate positive control. Rowid predicates protect explicit occupied ids; automatic allocation is tested
on the pinned native engines with positive-only retained history, not assumed portable SQL behavior.

`[V]` Historic packets and receipts are immutable; final source supersession is explicit in this artifact's
manifest. Existing worktree/index/HEAD and every unrelated source remain untouched during preparation.

## Frozen predecessor inputs

| Path | SHA-256 | LF / bytes |
|---|---|---:|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4381 |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15577 |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1261 / 109576 |
| `docs/specs/route-turn-authority.md` | `a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4` | 9886 / 700434 |
| `docs/research/stage-03-material-choice-packet-20260904.md` | `6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` | 754 / 52120 |
| `docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md` | `47283b7413a3831ebfa15a1924f71bff9d80a0d4d610ca93ca5d1b9411c62cc9` | 239 / 20938 |
| `docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md` | `4f316e1f79d4f4e6f691885d12408ed73ec36af0f03c51728a29e7ec73e91809` | 87 / 7627 |
| `docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md` | `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` | 89 / 5951 |
| `docs/handoffs/stage-03-to-stage-04-20260904.md` | `246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` | 46 / 2840 |
| `docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md` | `61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd` | 573 / 51870 |
| `docs/research/stage-04-frozen-a-local-c-domain-gap-20260909.md` | `86998c4ee62e49863e3f5bb66f7a0066f86476ce64c8bf39a4f2d88046457cab` | 116 / 9065 |
| `skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts` | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | 477 / 18200 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3147 / 177925 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12.ts` | `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8` | 3478 / 120410 |
| `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts` | `c0808f02a15652958dd420e7a509e30115bd1130895a3d81e992b612dc8c66d6` | 2986 / 114626 |
| `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.test.ts` | `5117fdc5fd14e6dd442b30a1d2ef30f71c4a77ab7898c553687ddec78f3fd2a1` | 1376 / 53308 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-publication-contribution.ts` | `70256936c48bfc167ad8b5fd585368928376075da2e3ca5c80ed70b5b5d9564c` | 407 / 17226 |
| `skeleton/runtime/src/platform/sandbox-profile-v1.ts` | `b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a` | 592 / 26196 |
| `skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts` | `7b7cbaaf7d5918be7e5e7de39212fef3fbd25b06dc46eab3161f9ff31119fad7` | 239 / 14927 |
| `skeleton/runtime/src/deployment-binding-v4.ts` | `d07b948885a94585ccf9245ff8d6bb20030ec750e106f9158d052b479fb095dc` | 279 / 18267 |
| `skeleton/runtime/src/deployment-binding-file-v4.ts` | `c8df7477a40d895c3e6ff040c70021f0684e41f8167d0b2ff313c38f7399510f` | 101 / 5922 |
| `skeleton/runtime/src/deployment-binding-repair-v4.ts` | `fdf2c6eb0f7579fb002e5d57a4499987e9073a60bc6aa5f09bc692157e5e6298` | 42 / 2677 |
| `docs/specs/durable-store.md` | `f52ff88032604c971dcadbbbe01a0e9dbe78862aa551791988fd94d579777301` | 343 / 24185 |
| `docs/research/stage-03-c-projection-correction-literal-packet-20260910.md` | `c69b5c3be6cea01d330a62387489fa817a4546f6b41d2662efc953bddc5ebc37` | 1587 / 112481 |
| `docs/research/stage-03-restore-retention-gap-20260910.md` | `5f68cb07fa887d930ecd8e4fe6bf37e1daadfc190b28f235392006a87781bfce` | 132 / 9298 |
| `docs/research/stage-03-restore-retention-gap-evidence-20260910.json` | `558fc3961bc5cbe505c9817b3916cde7c48fa1855890723aa3e5d51b9d861148` | 76 / 2144 |
| `docs/reviews/internal-alpha/execution-stage-03-c-projection-correction-completion-20260910.md` | `543e10eda3082005fb68a1451f435073cef19f95d6cefd35acc1e826fc123ba1` | 153 / 11227 |
| `docs/handoffs/stage-03-c-correction-to-stage-04-20260910.md` | `4e9cc0c8e5de41bdde8645a4d4ce2851c870bec1602ff90e8330711ba94c1332` | 99 / 6608 |

## Exact application manifest

| Runtime-relative path | Preimage SHA-256 | Postimage SHA-256 | LF / bytes |
|---|---|---|---:|
| `src/deployment-binding-authority-v4-schema.ts` | `fb2dcb9c2d78e0af95b0f125f7a0aa68af4712e40c26623601e221204b5d58f3` | `606aaa4409b41f4f59cd1449bb91c722ac95050bf56d09e8933bffc74ebcf6c3` | 89 / 17172 |
| `src/deployment-binding-v4-authority.ts` | `52497eab1646e2de6b5e5063b8ed079e499bb04e8e36db001042c7e271693c6a` | `35bfdc44ee24c149db3950ca7293b7b571cef433f65f35aa216db5f1e2b4508a` | 186 / 14319 |
| `src/deployment-binding-authority-v4-schema.test.ts` | `2e00862b2cce303d355422add691149a51159eb14789d23a9c1c11d86e76b064` | `492fccd17253ff47307421a58979a3d64f7842fed2395364758a5ce0b2a4f8ad` | 82 / 7001 |
| `src/deployment-binding-v4-authority.test.ts` | `050b8985366e510a98367c164f0b6c0a52dff08b3c761e3a9505493f0dfc9914` | `7cfb3413b0902615c7c160f3b7a70a8ea2cc6dc2e859b7b8878ef42216280aa1` | 1272 / 78504 |

## Literal postimage: skeleton/runtime/src/deployment-binding-authority-v4-schema.ts

SHA-256: `606aaa4409b41f4f59cd1449bb91c722ac95050bf56d09e8933bffc74ebcf6c3`; LF / bytes: 89 / 17172.

````ts
import type { DatabaseSync } from "node:sqlite";

/** Fresh-only A-local v4 schema. It is not installed beside the historical V3 schema. */
export const A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT = Object.freeze([
  `CREATE TABLE fleet_deployment_binding_members (
    binding_id TEXT COLLATE BINARY NOT NULL,
    binding_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(binding_digest) = 'text' AND length(CAST(binding_digest AS BLOB)) = 71 AND instr(binding_digest, char(0)) = 0 AND substr(binding_digest, 1, 7) = 'sha256:' AND substr(binding_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    publication_epoch INTEGER NOT NULL CHECK (publication_epoch > 0), member_ordinal INTEGER NOT NULL CHECK (member_ordinal >= 0),
    org_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(org_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(org_id, char(0)) = 0),
    agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(agent_id AS BLOB)) = 26 AND substr(agent_id, 1, 4) = 'agt_' AND instr(agent_id, char(0)) = 0),
    agent_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(agent_key AS BLOB)) BETWEEN 1 AND 16),
    session_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(session_id AS BLOB)) = 26 AND substr(session_id, 1, 4) = 'ses_' AND instr(session_id, char(0)) = 0),
    session_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(session_key AS BLOB)) BETWEEN 1 AND 16),
    slot_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(slot_id AS BLOB)) BETWEEN 1 AND 16), slot_ordinal INTEGER NOT NULL CHECK (slot_ordinal >= 0), config_version INTEGER NOT NULL CHECK (config_version > 0),
    configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
    resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
    daemon_port INTEGER NOT NULL CHECK (daemon_port BETWEEN 1024 AND 65535), web_port INTEGER NOT NULL CHECK (web_port BETWEEN 1024 AND 65535),
    asset_count INTEGER NOT NULL CHECK (asset_count BETWEEN 0 AND 10000), assets_canonical_bytes BLOB NOT NULL CHECK (length(assets_canonical_bytes) BETWEEN 2 AND 8388608),
    PRIMARY KEY (binding_id, binding_digest, publication_epoch, member_ordinal),
    UNIQUE (binding_id, binding_digest, publication_epoch, slot_ordinal),
    UNIQUE (binding_id, binding_digest, publication_epoch, org_id, agent_id, session_id),
    FOREIGN KEY (binding_id, binding_digest, publication_epoch) REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (org_id, agent_id, session_id) REFERENCES platform_sessions(org_id, agent_id, session_id),
    FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
  ) STRICT, WITHOUT ROWID`,
  `CREATE TABLE fleet_deployment_bindings (
    binding_id TEXT COLLATE BINARY PRIMARY KEY CHECK (typeof(binding_id) = 'text' AND length(CAST(binding_id AS BLOB)) = 68 AND instr(binding_id, char(0)) = 0 AND substr(binding_id, 1, 4) = 'bdg_' AND substr(binding_id, 5) NOT GLOB '*[^0-9a-f]*'),
    scope_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(scope_id AS BLOB)) = 32 AND instr(scope_id, char(0)) = 0 AND scope_id NOT GLOB '*[^0-9a-f]*'),
    fleet_owner TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(fleet_owner AS BLOB)) = 32 AND instr(fleet_owner, char(0)) = 0 AND fleet_owner NOT GLOB '*[^0-9a-f]*'),
    document_version INTEGER NOT NULL CHECK (document_version = 4), canonical_payload_bytes BLOB NOT NULL CHECK (length(canonical_payload_bytes) BETWEEN 1 AND 8388608),
    binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(binding_digest AS BLOB)) = 71 AND instr(binding_digest, char(0)) = 0 AND substr(binding_digest, 1, 7) = 'sha256:' AND substr(binding_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    canonical_envelope_bytes BLOB NOT NULL CHECK (length(canonical_envelope_bytes) BETWEEN 1 AND 12582912),
    configured_image_reference TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configured_image_reference AS BLOB)) BETWEEN 1 AND 1024 AND instr(configured_image_reference, char(0)) = 0),
    full_image_identity TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(full_image_identity AS BLOB)) = 71 AND instr(full_image_identity, char(0)) = 0 AND substr(full_image_identity, 1, 7) = 'sha256:' AND substr(full_image_identity, 8) NOT GLOB '*[^0-9a-f]*'),
    immutable_product_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_product_set_digest AS BLOB)) = 71 AND instr(immutable_product_set_digest, char(0)) = 0 AND substr(immutable_product_set_digest, 1, 7) = 'sha256:' AND substr(immutable_product_set_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    declared_member_count INTEGER NOT NULL CHECK (declared_member_count BETWEEN 1 AND 10000),
    created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_by_service_principal_id, char(0)) = 0),
    created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_trace_id, char(0)) = 0),
    created_reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_reason, char(0)) = 0),
    created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch > 0), publication_epoch INTEGER NOT NULL UNIQUE CHECK (publication_epoch > 0),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0), UNIQUE (binding_id, binding_digest), UNIQUE (binding_id, binding_digest, publication_epoch), CHECK (scope_id = fleet_owner), CHECK (substr(binding_id, 5) = substr(binding_digest, 8)),
    FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
  ) STRICT`,
  `CREATE TABLE local_workspace_restore_operations (
    restore_operation_id TEXT COLLATE BINARY PRIMARY KEY CHECK (length(CAST(restore_operation_id AS BLOB)) = 36 AND instr(restore_operation_id, char(0)) = 0 AND restore_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
    service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(service_principal_id, char(0)) = 0),
    trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
    reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(reason, char(0)) = 0),
    canonical_backup_root TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_backup_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_backup_root, char(0)) = 0),
    canonical_target_root TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_target_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_target_root, char(0)) = 0),
    canonical_fleet_spec_path TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_fleet_spec_path AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_fleet_spec_path, char(0)) = 0),
    limits_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(limits_digest AS BLOB)) = 71 AND instr(limits_digest, char(0)) = 0 AND substr(limits_digest, 1, 7) = 'sha256:' AND substr(limits_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 71 AND instr(immutable_input_digest, char(0)) = 0 AND substr(immutable_input_digest, 1, 7) = 'sha256:' AND substr(immutable_input_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    expected_deployment_epoch INTEGER NOT NULL CHECK (expected_deployment_epoch > 0 AND expected_deployment_epoch < 9223372036854775807), claimed_deployment_epoch INTEGER NOT NULL CHECK (claimed_deployment_epoch = expected_deployment_epoch + 1), created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0), UNIQUE (expected_deployment_epoch),
    FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id)
  ) STRICT`,
  `CREATE TABLE platform_authority_state (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1), deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0), model_profile_digest TEXT COLLATE BINARY NOT NULL,
    active_sandbox_profile_id TEXT COLLATE BINARY NOT NULL, active_sandbox_profile_digest TEXT COLLATE BINARY NOT NULL, active_binding_id TEXT COLLATE BINARY,
    active_binding_digest TEXT COLLATE BINARY CHECK (active_binding_digest IS NULL OR (length(CAST(active_binding_digest AS BLOB)) = 71 AND instr(active_binding_digest, char(0)) = 0 AND substr(active_binding_digest, 1, 7) = 'sha256:' AND substr(active_binding_digest, 8) NOT GLOB '*[^0-9a-f]*')),
    active_binding_publication_epoch INTEGER CHECK (active_binding_publication_epoch IS NULL OR active_binding_publication_epoch > 0), next_binding_publication_epoch INTEGER NOT NULL DEFAULT 1 CHECK (next_binding_publication_epoch > 0), updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
    CHECK ((active_binding_id IS NULL AND active_binding_digest IS NULL AND active_binding_publication_epoch IS NULL) OR (active_binding_id IS NOT NULL AND active_binding_digest IS NOT NULL AND active_binding_publication_epoch IS NOT NULL)), CHECK (next_binding_publication_epoch > COALESCE(active_binding_publication_epoch, 0)),
    FOREIGN KEY (model_profile_digest) REFERENCES platform_authority_state_model_profile(model_profile_digest), FOREIGN KEY (active_sandbox_profile_id, active_sandbox_profile_digest) REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest), FOREIGN KEY (active_binding_id, active_binding_digest, active_binding_publication_epoch) REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)
  ) STRICT`,
  `CREATE TRIGGER fleet_deployment_binding_members_no_replace BEFORE INSERT ON fleet_deployment_binding_members WHEN EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id) OR EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND member_ordinal = NEW.member_ordinal) OR EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND slot_ordinal = NEW.slot_ordinal) OR EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id) BEGIN SELECT RAISE(ABORT, 'binding member replacement is forbidden'); END`,
  `CREATE TRIGGER fleet_deployment_binding_members_immutable BEFORE UPDATE ON fleet_deployment_binding_members BEGIN SELECT RAISE(ABORT, 'binding member is immutable'); END`,
  `CREATE TRIGGER fleet_deployment_binding_members_retained BEFORE DELETE ON fleet_deployment_binding_members BEGIN SELECT RAISE(ABORT, 'binding member is retained'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_no_replace BEFORE INSERT ON fleet_deployment_bindings WHEN EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE rowid = NEW.rowid) OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id) OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest) OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE publication_epoch = NEW.publication_epoch) BEGIN SELECT RAISE(ABORT, 'binding replacement is forbidden'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_immutable BEFORE UPDATE ON fleet_deployment_bindings BEGIN SELECT RAISE(ABORT, 'deployment binding is immutable'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_retained BEFORE DELETE ON fleet_deployment_bindings BEGIN SELECT RAISE(ABORT, 'deployment binding is retained'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_members_complete AFTER INSERT ON fleet_deployment_bindings WHEN (SELECT count(*) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> NEW.declared_member_count OR (SELECT coalesce(min(member_ordinal), -1) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> 0 OR (SELECT coalesce(max(member_ordinal), -1) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> NEW.declared_member_count - 1 BEGIN SELECT RAISE(ABORT, 'binding member projection is incomplete'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_initial_state BEFORE INSERT ON local_workspace_restore_operations WHEN NEW.claimed_deployment_epoch <> NEW.expected_deployment_epoch + 1 BEGIN SELECT RAISE(ABORT, 'offline restore epoch edge is invalid'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_immutable BEFORE UPDATE ON local_workspace_restore_operations BEGIN SELECT RAISE(ABORT, 'offline restore operation is immutable'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_retained BEFORE DELETE ON local_workspace_restore_operations BEGIN SELECT RAISE(ABORT, 'offline restore operation is retained'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_epoch_cas AFTER INSERT ON local_workspace_restore_operations BEGIN UPDATE platform_authority_state SET deployment_epoch = NEW.claimed_deployment_epoch, updated_at_ms = NEW.created_at_ms WHERE singleton = 1 AND deployment_epoch = NEW.expected_deployment_epoch; SELECT CASE WHEN changes() <> 1 THEN RAISE(ABORT, 'offline restore deployment epoch CAS lost') END; END`,
  `CREATE TRIGGER platform_authority_sandbox_profile_selector_immutable BEFORE UPDATE OF active_sandbox_profile_id, active_sandbox_profile_digest ON platform_authority_state WHEN OLD.active_sandbox_profile_id IS NOT NEW.active_sandbox_profile_id OR OLD.active_sandbox_profile_digest IS NOT NEW.active_sandbox_profile_digest BEGIN SELECT RAISE(ABORT, 'sandbox profile selector is immutable'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_no_replace BEFORE INSERT ON local_workspace_restore_operations WHEN EXISTS (SELECT 1 FROM local_workspace_restore_operations WHERE rowid = NEW.rowid OR restore_operation_id = NEW.restore_operation_id OR expected_deployment_epoch = NEW.expected_deployment_epoch) BEGIN SELECT RAISE(ABORT, 'restore operation replacement is forbidden'); END`,
  `CREATE TRIGGER platform_authority_state_no_replace BEFORE INSERT ON platform_authority_state WHEN EXISTS (SELECT 1 FROM platform_authority_state) BEGIN SELECT RAISE(ABORT, 'platform authority singleton replacement is forbidden'); END`,
  `CREATE TRIGGER platform_authority_state_identity_immutable BEFORE UPDATE ON platform_authority_state WHEN NEW.rowid IS NOT OLD.rowid BEGIN SELECT RAISE(ABORT, 'platform authority singleton identity is immutable'); END`,
  `CREATE TRIGGER platform_authority_state_retained BEFORE DELETE ON platform_authority_state BEGIN SELECT RAISE(ABORT, 'platform authority singleton is retained'); END`,
  `CREATE TRIGGER platform_authority_state_initial_epoch BEFORE INSERT ON platform_authority_state WHEN NEW.deployment_epoch <> 1 BEGIN SELECT RAISE(ABORT, 'platform authority singleton must begin at epoch one'); END`,
  `CREATE TRIGGER platform_deployment_epoch_offline_restore_only BEFORE UPDATE OF deployment_epoch ON platform_authority_state WHEN NEW.deployment_epoch IS NOT OLD.deployment_epoch AND NOT (OLD.deployment_epoch < 9223372036854775807 AND NEW.deployment_epoch = OLD.deployment_epoch + 1 AND EXISTS (SELECT 1 FROM local_workspace_restore_operations WHERE expected_deployment_epoch = OLD.deployment_epoch AND claimed_deployment_epoch = NEW.deployment_epoch)) BEGIN SELECT RAISE(ABORT, 'deployment epoch change lacks offline restore authority'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_positive_rowid AFTER INSERT ON local_workspace_restore_operations WHEN NEW.rowid <= 0 BEGIN SELECT RAISE(ABORT, 'restore storage rowid must be positive'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_positive_rowid AFTER INSERT ON fleet_deployment_bindings WHEN NEW.rowid <= 0 BEGIN SELECT RAISE(ABORT, 'binding storage rowid must be positive'); END`,
] as const);

export function installALocalBindingV4Schema(database: Pick<DatabaseSync, "exec">): void {
  for (const statement of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) database.exec(statement);
}
````

## Literal postimage: skeleton/runtime/src/deployment-binding-v4-authority.ts

SHA-256: `35bfdc44ee24c149db3950ca7293b7b571cef433f65f35aa216db5f1e2b4508a`; LF / bytes: 186 / 14319.

````ts
import {
  fullToBareSha256V4,
  isCanonicalBindingV4,
  parseCanonicalBindingV4Envelope,
  type ActiveBindingPointerV4,
  type BindingAttributionV4,
  type CanonicalBindingV4,
  type EmptyBindingPointerV4,
} from "./deployment-binding-v4.ts";

export type BindingPointerV4 = EmptyBindingPointerV4 | ActiveBindingPointerV4;
export type BindingPublicationOutcomeV4 = Readonly<{ readonly outcome: "PUBLISHED" | "ALREADY_ACTIVE"; readonly activePointer: ActiveBindingPointerV4 }>;
export type BindingAuthorityErrorCodeV4 = "STALE_POINTER" | "ID_CONFLICT" | "REACTIVATION_FORBIDDEN" | "INVALID_ARGUMENT" | "UNAVAILABLE";

export class BindingAuthorityErrorV4 extends Error {
  constructor(readonly code: BindingAuthorityErrorCodeV4, message: string, options: { readonly cause?: unknown } = {}) { super(message, options); this.name = "BindingAuthorityErrorV4"; }
}

function authority(code: BindingAuthorityErrorCodeV4, message: string, cause?: unknown): BindingAuthorityErrorV4 { return new BindingAuthorityErrorV4(code, message, { cause }); }
function samePointer(left: BindingPointerV4, right: BindingPointerV4): boolean { return left.bindingId === right.bindingId && left.bindingDigest === right.bindingDigest && left.publicationEpoch === right.publicationEpoch; }
function rowText(row: Record<string, unknown>, key: string): string { const value = row[key]; if (typeof value !== "string") throw authority("UNAVAILABLE", `corrupt row ${key}`); return value; }
function rowNumber(row: Record<string, unknown>, key: string): number { const value = row[key]; if (typeof value !== "number" || !Number.isSafeInteger(value)) throw authority("UNAVAILABLE", `corrupt row ${key}`); return value; }

export interface ALocalDatabasePublicationPortV1 {
  readonly beginBindingPublication: (input: { readonly binding: CanonicalBindingV4; readonly expectedPointer: BindingPointerV4; readonly attribution: BindingAttributionV4; }) => BindingPublicationOutcomeV4;
  readonly readCompleteBinding: (bindingId: `bdg_${string}`) => CanonicalBindingV4;
  readonly close: () => void;
}

// Private construction input; no SQL handle is returned by the A-local capability.
type SqlValue = null | string | number | bigint | Uint8Array;
interface BindingDatabase {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...bindings: SqlValue[]): { readonly changes: number | bigint };
    get(...bindings: SqlValue[]): Record<string, unknown> | undefined;
    all(...bindings: SqlValue[]): Record<string, unknown>[];
  };
  close(): void;
}

const MEMBER_PROJECTION = `SELECT
  CAST(binding_id AS BLOB) AS binding_id, CAST(binding_digest AS BLOB) AS binding_digest,
  publication_epoch, member_ordinal, CAST(org_id AS BLOB) AS org_id,
  CAST(agent_id AS BLOB) AS agent_id, CAST(agent_key AS BLOB) AS agent_key,
  CAST(session_id AS BLOB) AS session_id, CAST(session_key AS BLOB) AS session_key,
  CAST(slot_id AS BLOB) AS slot_id, slot_ordinal, config_version,
  CAST(configuration_digest AS BLOB) AS configuration_digest,
  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest,
  daemon_port, web_port, asset_count, assets_canonical_bytes
  FROM fleet_deployment_binding_members WHERE binding_id = ? COLLATE BINARY
  ORDER BY member_ordinal LIMIT 10001`;

function exactRow(row: Record<string, unknown>, expected: Record<string, string | number | Uint8Array>): void {
  for (const [key, wanted] of Object.entries(expected)) {
    const actual = row[key];
    if (typeof wanted === "number") {
      if (typeof actual !== "number" || !Number.isSafeInteger(actual) || actual !== wanted) {
        throw authority("UNAVAILABLE", `binding projection mismatch: ${key}`);
      }
    } else {
      const bytes = typeof wanted === "string" ? Buffer.from(wanted, "utf8") : Buffer.from(wanted);
      if (!(actual instanceof Uint8Array) || !Buffer.from(actual).equals(bytes)) {
        throw authority("UNAVAILABLE", `binding projection mismatch: ${key}`);
      }
    }
  }
}

function assertMembers(database: BindingDatabase, binding: CanonicalBindingV4, epoch: number): void {
  const rows = database.prepare(MEMBER_PROJECTION).all(binding.bindingId);
  if (rows.length !== binding.payload.product_members.length) throw authority("UNAVAILABLE", "binding member count mismatch");
  binding.payload.product_members.forEach((member, index) => {
    exactRow(rows[index]!, {
      binding_id: binding.bindingId, binding_digest: binding.bindingDigest, publication_epoch: epoch,
      member_ordinal: index, org_id: member.org_id, agent_id: member.agent_id, agent_key: member.agent_key,
      session_id: member.session_id, session_key: member.session_key, slot_id: member.slot_id,
      slot_ordinal: member.slot_ordinal, config_version: member.config_version,
      configuration_digest: fullToBareSha256V4(member.configuration_digest),
      resolved_bundle_digest: fullToBareSha256V4(member.resolved_bundle_digest),
      daemon_port: member.daemon_port, web_port: member.web_port, asset_count: member.assets.length,
      assets_canonical_bytes: Buffer.from(JSON.stringify(member.assets), "utf8"),
    });
  });
}

function readStored(database: BindingDatabase, bindingId: `bdg_${string}`): CanonicalBindingV4 {
  const row = database.prepare(`SELECT canonical_envelope_bytes, canonical_payload_bytes,
    CAST(binding_id AS BLOB) AS binding_id, CAST(binding_digest AS BLOB) AS binding_digest,
    CAST(scope_id AS BLOB) AS scope_id, CAST(fleet_owner AS BLOB) AS fleet_owner, document_version,
    CAST(configured_image_reference AS BLOB) AS configured_image_reference,
    CAST(full_image_identity AS BLOB) AS full_image_identity,
    CAST(immutable_product_set_digest AS BLOB) AS immutable_product_set_digest,
    declared_member_count, publication_epoch
    FROM fleet_deployment_bindings WHERE binding_id = ? COLLATE BINARY`).get(bindingId);
  if (row === undefined || !(row.canonical_envelope_bytes instanceof Uint8Array)) throw authority("UNAVAILABLE", "binding is absent or corrupt");
  const binding = parseCanonicalBindingV4Envelope(row.canonical_envelope_bytes);
  if (binding.bindingId !== bindingId) throw authority("UNAVAILABLE", "retained binding identity mismatch");
  const epoch = rowNumber(row, "publication_epoch");
  if (epoch < 1) throw authority("UNAVAILABLE", "invalid binding publication epoch");
  const payload = binding.payload;
  exactRow(row, {
    binding_id: binding.bindingId, binding_digest: binding.bindingDigest,
    canonical_payload_bytes: binding.payloadBytes, canonical_envelope_bytes: binding.envelopeBytes,
    scope_id: payload.scope_id, fleet_owner: payload.fleet_owner, document_version: 4,
    configured_image_reference: payload.configured_image_reference, full_image_identity: payload.full_image_identity,
    immutable_product_set_digest: payload.immutable_product_set_digest, declared_member_count: payload.product_members.length,
  });
  assertMembers(database, binding, epoch);
  return binding;
}

function requireForeignKeys(database: BindingDatabase): void {
  if (database.prepare("PRAGMA foreign_keys").get()?.foreign_keys !== 1) {
    throw authority("UNAVAILABLE", "binding authority requires foreign_keys=1");
  }
}

export function createALocalDatabasePublicationPort(database: BindingDatabase): ALocalDatabasePublicationPortV1 {
  let closed = false;
  const ensureOpen = (): void => { if (closed) throw authority("UNAVAILABLE", "database capability is closed"); };
  const beginBindingPublication = (input: { readonly binding: CanonicalBindingV4; readonly expectedPointer: BindingPointerV4; readonly attribution: BindingAttributionV4; }): BindingPublicationOutcomeV4 => {
    ensureOpen();
    const { binding, expectedPointer, attribution } = input;
    if (!isCanonicalBindingV4(binding) || typeof attribution.servicePrincipalId !== "string" || typeof attribution.traceId !== "string" || typeof attribution.reason !== "string") throw authority("INVALID_ARGUMENT", "binding publication input is invalid");
    let started = false;
    try {
      requireForeignKeys(database);
      database.exec("BEGIN IMMEDIATE");
      started = true;
      const state = database.prepare("SELECT active_binding_id AS bindingId, active_binding_digest AS bindingDigest, active_binding_publication_epoch AS publicationEpoch, next_binding_publication_epoch AS nextEpoch, CAST(deployment_epoch AS TEXT) AS deploymentEpoch FROM platform_authority_state WHERE singleton = 1").get() as Record<string, unknown> | undefined;
      if (state === undefined) throw authority("UNAVAILABLE", "authority singleton is absent");
      const current: BindingPointerV4 = state.bindingId === null && state.bindingDigest === null && state.publicationEpoch === null
        ? { bindingId: null, bindingDigest: null, publicationEpoch: null }
        : { bindingId: rowText(state, "bindingId") as `bdg_${string}`, bindingDigest: rowText(state, "bindingDigest") as `sha256:${string}`, publicationEpoch: rowNumber(state, "publicationEpoch") };
      if (!samePointer(current, expectedPointer)) throw authority("STALE_POINTER", "observed binding pointer is stale");
      const existing = database.prepare("SELECT canonical_payload_bytes AS payloadBytes, canonical_envelope_bytes AS envelopeBytes, publication_epoch AS publicationEpoch FROM fleet_deployment_bindings WHERE binding_id = ?").get(binding.bindingId) as Record<string, unknown> | undefined;
      if (existing !== undefined) {
        const payloadBytes = Buffer.from(existing.payloadBytes as Uint8Array);
        const envelopeBytes = Buffer.from(existing.envelopeBytes as Uint8Array);
        if (!payloadBytes.equals(binding.payloadBytes) || !envelopeBytes.equals(binding.envelopeBytes)) throw authority("ID_CONFLICT", "binding id exists with different bytes");
        if (current.bindingId !== binding.bindingId) throw authority("REACTIVATION_FORBIDDEN", "retained binding cannot be reactivated");
        readStored(database, binding.bindingId);
        database.exec("COMMIT");
        return Object.freeze({ outcome: "ALREADY_ACTIVE" as const, activePointer: { bindingId: binding.bindingId, bindingDigest: binding.bindingDigest, publicationEpoch: rowNumber(existing, "publicationEpoch") } });
      }
      const publicationEpoch = rowNumber(state, "nextEpoch");
      const deploymentEpoch = BigInt(rowText(state, "deploymentEpoch"));
      if (deploymentEpoch < 1n || deploymentEpoch > 9223372036854775807n) throw authority("UNAVAILABLE", "invalid deployment epoch");
      const authorityNow = rowNumber(database.prepare("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now").get() as Record<string, unknown>, "now");
      const payload = binding.payload;
      for (const [memberOrdinal, member] of payload.product_members.entries()) {
        database.prepare("INSERT INTO fleet_deployment_binding_members (binding_id,binding_digest,publication_epoch,member_ordinal,org_id,agent_id,agent_key,session_id,session_key,slot_id,slot_ordinal,config_version,configuration_digest,resolved_bundle_digest,daemon_port,web_port,asset_count,assets_canonical_bytes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(binding.bindingId, binding.bindingDigest, publicationEpoch, memberOrdinal, member.org_id, member.agent_id, member.agent_key, member.session_id, member.session_key, member.slot_id, member.slot_ordinal, member.config_version, fullToBareSha256V4(member.configuration_digest), fullToBareSha256V4(member.resolved_bundle_digest), member.daemon_port, member.web_port, member.assets.length, Buffer.from(JSON.stringify(member.assets), "utf8"));
      }
      assertMembers(database, binding, publicationEpoch);
      database.prepare("INSERT INTO fleet_deployment_bindings (binding_id,scope_id,fleet_owner,document_version,canonical_payload_bytes,binding_digest,canonical_envelope_bytes,configured_image_reference,full_image_identity,immutable_product_set_digest,declared_member_count,created_by_service_principal_id,created_trace_id,created_reason,created_deployment_epoch,publication_epoch,created_at_ms) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(binding.bindingId, payload.scope_id, payload.fleet_owner, 4, binding.payloadBytes, binding.bindingDigest, binding.envelopeBytes, payload.configured_image_reference, payload.full_image_identity, payload.immutable_product_set_digest, payload.product_members.length, attribution.servicePrincipalId, attribution.traceId, attribution.reason, deploymentEpoch, publicationEpoch, authorityNow);
      readStored(database, binding.bindingId);
      const pointerUpdate = database.prepare("UPDATE platform_authority_state SET active_binding_id = ?, active_binding_digest = ?, active_binding_publication_epoch = ?, next_binding_publication_epoch = ?, updated_at_ms = ? WHERE singleton = 1 AND next_binding_publication_epoch = ?").run(binding.bindingId, binding.bindingDigest, publicationEpoch, publicationEpoch + 1, authorityNow, publicationEpoch) as { readonly changes?: number | bigint };
      if (pointerUpdate.changes !== 1 && pointerUpdate.changes !== 1n) throw authority("STALE_POINTER", "binding pointer update lost its CAS");
      database.exec("COMMIT");
      return Object.freeze({ outcome: "PUBLISHED" as const, activePointer: { bindingId: binding.bindingId, bindingDigest: binding.bindingDigest, publicationEpoch } });
    } catch (error) {
      if (started) { try { database.exec("ROLLBACK"); } catch { /* preserve original closed error */ } }
      if (error instanceof BindingAuthorityErrorV4) throw error;
      throw authority("UNAVAILABLE", "binding publication failed closed", error);
    }
  };
  const readCompleteBinding = (bindingId: `bdg_${string}`): CanonicalBindingV4 => {
    ensureOpen();
    let started = false;
    try {
      requireForeignKeys(database);
      database.exec("BEGIN");
      started = true;
      const binding = readStored(database, bindingId);
      database.exec("COMMIT");
      return binding;
    } catch (error) {
      if (started) { try { database.exec("ROLLBACK"); } catch { /* preserve the read failure */ } }
      if (error instanceof BindingAuthorityErrorV4) throw error;
      throw authority("UNAVAILABLE", "binding read failed closed", error);
    }
  };
  const close = (): void => { if (!closed) { closed = true; database.close(); } };
  return Object.freeze({ beginBindingPublication, readCompleteBinding, close });
}
````

## Literal postimage: skeleton/runtime/src/deployment-binding-authority-v4-schema.test.ts

SHA-256: `492fccd17253ff47307421a58979a3d64f7842fed2395364758a5ce0b2a4f8ad`; LF / bytes: 82 / 7001.

````ts
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT, installALocalBindingV4Schema } from "./deployment-binding-authority-v4-schema.ts";
import { REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./platform/registry-admin-policy-v12-publication-contribution.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./platform/sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./platform/canonical-final-v12-model-profile.ts";

test("member no-replace declaration independently closes sealed-parent birth", () => {
  const guard = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.find(sql => sql.startsWith("CREATE TRIGGER fleet_deployment_binding_members_no_replace"))!;
  assert.match(guard, /EXISTS \(SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id\)/u);
});

test("member no-replace declaration independently closes the third UNIQUE", () => {
  const guard = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.find(sql => sql.startsWith("CREATE TRIGGER fleet_deployment_binding_members_no_replace"))!;
  assert.match(guard, /org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id/u);
});

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`retention correction: exact physical conflict-domain inventory: ${driver}`, () => {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite3(":memory:");
    try {
      installALocalBindingV4Schema(db);
      const expected: Record<string, { wr: number; keys: string[][] }> = {
        fleet_deployment_bindings: { wr: 0, keys: [["binding_id"], ["publication_epoch"], ["binding_id", "binding_digest"], ["binding_id", "binding_digest", "publication_epoch"]] },
        local_workspace_restore_operations: { wr: 0, keys: [["restore_operation_id"], ["expected_deployment_epoch"]] },
        platform_authority_state: { wr: 0, keys: [] },
        fleet_deployment_binding_members: { wr: 1, keys: [["binding_id", "binding_digest", "publication_epoch", "member_ordinal"],
          ["binding_id", "binding_digest", "publication_epoch", "slot_ordinal"], ["binding_id", "binding_digest", "publication_epoch", "org_id", "agent_id", "session_id"]] },
      };
      for (const [table, value] of Object.entries(expected)) {
        const metadata = db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as { wr: number; strict: number };
        assert.deepEqual({ ...metadata }, { wr: value.wr, strict: 1 });
        const indexes = db.prepare(`PRAGMA index_list(${table})`).all() as { name: string; unique: number; partial: number }[];
        assert.ok(indexes.every(index => index.unique === 1 && index.partial === 0));
        const keys = indexes.map(index => (db.prepare(`PRAGMA index_info(${index.name})`).all() as { name: string }[]).map(column => column.name));
        assert.deepEqual(keys.map(key => key.join(",")).sort(), value.keys.map(key => key.join(",")).sort());
      }
      for (const [table, trigger] of [["fleet_deployment_bindings", "fleet_deployment_bindings_no_replace"],
        ["local_workspace_restore_operations", "local_workspace_restore_operation_no_replace"]] as const) {
        const guard = db.prepare("SELECT sql FROM sqlite_schema WHERE name=? AND tbl_name=?").get(trigger, table) as { sql: string };
        assert.match(guard.sql, /rowid = NEW.rowid/u);
      }
      const singleton = db.prepare("PRAGMA table_info(platform_authority_state)").all() as { name: string; type: string; pk: number }[];
      assert.deepEqual(singleton.filter(column => column.pk).map(column => [column.name, column.type, column.pk]), [["singleton", "INTEGER", 1]]);
    } finally { db.close(); }
  });
  test(`A-local complete real-parent schema and exact C key: ${driver}`, () => {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite3(":memory:");
    try {
      db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
      for (const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS) db.exec(object.sql);
      for (const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, ...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
        PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, ...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS]) db.exec(sql);
      const before = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY name").all() as Record<string, unknown>[];
      installALocalBindingV4Schema(db);
      assert.equal(A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.length, 24);
      for (const sql of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) {
        const name = /^CREATE (?:TABLE|TRIGGER) (\w+)/u.exec(sql)![1]!;
        const row = db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(name) as { sql: string };
        assert.equal(row.sql, sql);
      }
      const after = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY name").all() as Record<string, unknown>[];
      const names = new Set(before.map(row => row.name));
      assert.deepEqual(after.filter(row => names.has(row.name)).map(row => ({ ...row })), before.map(row => ({ ...row })));
      assert.deepEqual(after.filter(row => !names.has(row.name)).map(row => row.name).sort(),
        A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.map(sql => /^CREATE (?:TABLE|TRIGGER) (\w+)/u.exec(sql)![1]!).sort());
      const fks = db.prepare("PRAGMA foreign_key_list(fleet_deployment_binding_members)").all() as { table: string; seq: number; from: string; to: string }[];
      const columns = ["org_id", "agent_id", "config_version", "configuration_digest", "resolved_bundle_digest"];
      assert.deepEqual(fks.filter(row => row.table === "platform_agent_config_versions").sort((a,b) => a.seq - b.seq).map(row => [row.from,row.to]),
        columns.map(column => [column,column]));
      // Schema-only check; committed nonempty R/P controls live in the authority test.
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
      const member = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT[0];
      assert.match(member, /length\(CAST\(resolved_bundle_digest AS BLOB\)\) = 64/u, "member must use the real C parent's bare domain");
      const guard = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.find(sql => sql.startsWith("CREATE TRIGGER fleet_deployment_binding_members_no_replace"))!;
      assert.match(guard, /EXISTS \(SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id\)/u);
      assert.match(guard, /org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id/u);
    } finally { db.close(); }
  });
}
````

## Literal postimage: skeleton/runtime/src/deployment-binding-v4-authority.test.ts

SHA-256: `7cfb3413b0902615c7c160f3b7a70a8ea2cc6dc2e859b7b8878ef42216280aa1`; LF / bytes: 1272 / 78504.

````ts
import { REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./platform/registry-admin-policy-v12-publication-contribution.ts";
import { createCanonicalFinalV12SandboxProfile, PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./platform/sandbox-profile-v1.ts";
import { loadCanonicalFinalV12ModelProfile, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./platform/canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT, installALocalBindingV4Schema } from "./deployment-binding-authority-v4-schema.ts";
import { createALocalDatabasePublicationPort } from "./deployment-binding-v4-authority.ts";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest } from "./deployment-binding-v4.ts";

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import type { AgentConfigurationV1 } from "./platform/agent-config-v1.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryAgentConfigurationOperationsFactoryInputV12,
  type RegistryPublishAgentConfigurationInputV12,
} from "./platform/registry-agent-configuration-v12-operations.ts";
import type { RegistryAgentAssetResolverPortV12 } from "./platform/registry-agent-assets-v12-operations.ts";
import {
  installRegistryAdminPolicyV12PublicationContribution,
} from "./platform/registry-admin-policy-v12-publication-contribution.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
} from "./platform/control-plane-publication-kernel.ts";
import {
  RegistryWriterErrorV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredConfigurationPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
} from "./platform/registry-admin-policy-v12.ts";

// Test-only fixture adapted from the frozen Stage-2 configuration operations test:
// SHA-256 5117fdc5fd14e6dd442b30a1d2ef30f71c4a77ab7898c553687ddec78f3fd2a1.
// Its source pin is reverified by the complete correction packet's input verifier.
interface RegistryAdminPolicyV12MainlineTestContext {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly issuer: string;
  readonly servicePrincipalId: string;
  readonly groupSubjectId: string;
  readonly roleSubjectId: string;
}

interface RegistryAdminPolicyV12MainlineTestDatabase {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
}

const MAINLINE_CONTEXT: RegistryAdminPolicyV12MainlineTestContext = Object.freeze({
  orgId: "org-stage2-configuration",
  applicationId: "application-stage2-configuration",
  installationId: "ins_CCCCCCCCCCCCCCCCCCCCCC",
  actorId: "act_CCCCCCCCCCCCCCCCCCCCCC",
  authSessionId: "was_CCCCCCCCCCCCCCCCCCCCCC",
  issuer: "https://identity.stage2-configuration.test",
  servicePrincipalId: "registry-stage2-configuration-test",
  groupSubjectId: "group-stage2-configuration",
  roleSubjectId: "role-stage2-configuration",
});

const createStage2SqlFacade = (database: DatabaseSync): PublicationMutationSql => {
  let savepointOrdinal = 0;
  const facade: PublicationMutationSql = {
    execute(sql: string, bindings: PublicationBindings = []): void {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    withSavepoint<Result>(_label: string, body: (sql: PublicationMutationSql) => Result): Result {
      const name = `stage2_configuration_fixture_${savepointOrdinal++}`;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(facade);
        database.exec(`RELEASE SAVEPOINT ${name}`);
        return result;
      } catch (cause) {
        try {
          database.exec(`ROLLBACK TO SAVEPOINT ${name}; RELEASE SAVEPOINT ${name}`);
        } catch (rollbackCause) {
          throw new AggregateError([cause, rollbackCause], "Stage-2 fixture savepoint cleanup failed");
        }
        throw cause;
      }
    },
  };
  return facade;
};

function seedStage2MainlineContext(database: DatabaseSync): void {
  const context = MAINLINE_CONTEXT;
  database.prepare("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)")
    .run(context.servicePrincipalId);
  database.prepare(
    `INSERT INTO web_application_installations(
       org_id, application_id, installation_id, identity_ingress_key_verifier,
       created_by_service_principal_id, created_trace_id, created_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  ).run(context.orgId, context.applicationId, context.installationId, new Uint8Array(32).fill(0x11), context.servicePrincipalId, "trc_CCCCCCCCCCCCCCCCCCCCCC");
  database.prepare(
    `INSERT INTO platform_actor_identities(
       org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.actorId, context.issuer, new Uint8Array(32).fill(0x22), context.servicePrincipalId, "trc_DDDDDDDDDDDDDDDDDDDDDD");
  const subject = database.prepare(
    `INSERT INTO web_auth_session_subjects(
       org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
     ) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "GROUP", context.groupSubjectId);
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "ROLE", context.roleSubjectId);
  database.prepare(
    `INSERT INTO web_auth_sessions(
       org_id, application_id, installation_id, auth_session_id,
       token_digest, csrf_digest, actor_id, issuer,
       provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
       group_subject_count, role_subject_count, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) - 1000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 600000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 300000,
       1, 1, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.applicationId, context.installationId, context.authSessionId, new Uint8Array(32).fill(0x33), new Uint8Array(32).fill(0x44), context.actorId, context.issuer, context.servicePrincipalId, "trc_EEEEEEEEEEEEEEEEEEEEEE");
  const insertGrant = database.prepare(
    `INSERT INTO platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id, current_revision
     ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
  );
  const insertRevision = database.prepare(
    `INSERT INTO platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id, changed_by_actor_id,
       changed_by_actor_assertion_id, changed_by_audit_event_id,
       seeded_by_service_principal_id, change_trace_id, changed_at_ms
     ) VALUES (?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL, NULL, NULL, NULL, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  );
  for (const [action, traceId] of [
    ["AGENT_CREATE", "trc_FFFFFFFFFFFFFFFFFFFFFF"],
    ["AGENT_ADMIN_GRANT_MANAGE", "trc_GGGGGGGGGGGGGGGGGGGGGG"],
  ] as const) {
    insertGrant.run(context.orgId, action, context.issuer, context.roleSubjectId);
    insertRevision.run(context.orgId, action, context.issuer, context.roleSubjectId, context.servicePrincipalId, traceId);
  }
}

function createStage2Agent(database: DatabaseSync): string {
  const context = MAINLINE_CONTEXT;
  const agentId = platformId("agt_", "D");
  const operationId = platformId("rwo_", "D");
  const assertionId = platformId("asn_", "D");
  const auditEventId = platformId("aud_", "D");
  const traceId = platformId("trc_", "H");
  const requestBytes = new TextEncoder().encode("stage2-configuration-agent-create-v1");
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(database, "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms").get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
         authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id, executor_service_principal_id,
         issued_at_ms, expires_at_ms, committed_at_ms, agent_id, agent_fact_assertion_id
       ) VALUES (?, ?, ?, ?, ?, ?, 'AGENT_CREATE', 'AGENT', ?, ?, ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?)`,
    ).run(operationId, context.orgId, context.applicationId, context.installationId, context.authSessionId, context.actorId, requestBytes, requestDigest, assertionId, auditEventId, traceId, context.servicePrincipalId, now, expiresAt, agentId, assertionId);
    const committedAt = bigintStatement(database, "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?").get(operationId)!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action, agent_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision, trace_id, expires_at_ms, created_at_ms
       ) VALUES (?, ?, ?, ?, ?, 'AGENT_CREATE', 'ORG_ADMIN', 'AGENT_CREATE', ?, 'ROLE', ?, ?, 1, ?, ?, ?)`,
    ).run(assertionId, context.orgId, context.authSessionId, context.actorId, operationId, agentId, context.issuer, context.roleSubjectId, traceId, expiresAt, committedAt);
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id, audit_action,
         org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms, agent_id
       ) VALUES (?, ?, ?, 'AGENT_CREATED', ?, ?, ?, ?, ?, ?)`,
    ).run(auditEventId, assertionId, operationId, context.orgId, context.actorId, context.servicePrincipalId, traceId, committedAt, agentId);
    database.prepare(
      `INSERT INTO main.platform_agents(
         org_id, agent_id, display_name, status, current_config_version, next_config_version,
         row_version, created_by_actor_id, created_by_actor_assertion_id,
         created_by_write_operation_id, created_trace_id, created_at_ms, updated_at_ms
       ) VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, ?, ?, ?)`,
    ).run(context.orgId, agentId, "Configuration Test Agent", context.actorId, assertionId, operationId, traceId, committedAt, committedAt);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw cause;
  }
  return agentId;
}

function createStage2MainlineTestDatabase(databasePath: string): RegistryAdminPolicyV12MainlineTestDatabase {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; PRAGMA trusted_schema = OFF; PRAGMA journal_mode = WAL;");
  database.exec("BEGIN IMMEDIATE");
  try {
    installRegistryAdminPolicyV12PublicationContribution(createStage2SqlFacade(database));
    seedStage2MainlineContext(database);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
    throw cause;
  }
  return Object.freeze({ database, databasePath, context: MAINLINE_CONTEXT });
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = Object.create(null) as Result;
  for (const [key, entry] of entries) {
    Object.defineProperty(value, key, { value: entry, enumerable: true });
  }
  return Object.freeze(value);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function platformId(prefix: string, character: string): string {
  return `${prefix}${character.repeat(22)}`;
}

function openFreshReadOnly(databasePath: string): DatabaseSync {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
    PRAGMA query_only = ON;
  `);
  return database;
}

function openFreshReopen(
  databasePath: string,
): BetterSqlite3.Database {
  const database = new BetterSqlite3(databasePath, {
    readonly: true,
    fileMustExist: true,
  });
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  database.pragma("synchronous = FULL");
  database.pragma("query_only = ON");
  return database;
}

function requestFor(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedRequestContextV12 {
  const row = bigintStatement(
    database,
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(context.authSessionId);
  assert.equal(typeof row?.expires_at_ms, "bigint");
  return exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", context.orgId],
    ["applicationId", context.applicationId],
    ["installationId", context.installationId],
    ["authSessionId", context.authSessionId],
    ["actorId", context.actorId],
    ["providerIssuer", context.issuer],
    ["expiresAtMs", row!.expires_at_ms],
  ]);
}

function serviceFor(
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedServiceContextV12 {
  return exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", context.servicePrincipalId],
  ]);
}

function seedConfigurationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
): void {
  const operationId = platformId("rwo_", "M");
  const assertionId = platformId("asn_", "N");
  const auditEventId = platformId("aud_", "O");
  const traceId = platformId("trc_", "P");
  const requestBytes = new Uint8Array([0x43, 0x46, 0x47]);
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(
    database,
    "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms",
  ).get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, authorizing_action, fact_kind,
         canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id,
         executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
         agent_id, target_admin_action,
         subject_kind, subject_issuer, subject_id, desired_status,
         expected_revision, resulting_revision, agent_grant_fact_operation_id
       ) VALUES (
         ?, ?, ?, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'AGENT_GRANT_REVISION',
         ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE', NULL, 1, ?
       ) RETURNING committed_at_ms`,
    ).get(
      operationId,
      context.orgId,
      context.applicationId,
      context.installationId,
      context.authSessionId,
      context.actorId,
      requestBytes,
      requestDigest,
      assertionId,
      auditEventId,
      traceId,
      context.servicePrincipalId,
      now - 1n,
      expiresAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
    ) as Readonly<{ readonly committed_at_ms: bigint }>;
    const committedAt = bigintStatement(
      database,
      "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?",
    ).get(operationId)!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action,
         agent_id, session_id, conversation_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision,
         conversation_revision, conversation_agent_revision, interaction_grant_revision,
         expected_target_revision, expected_agent_row_version,
         trace_id, expires_at_ms, created_at_ms
       ) VALUES (
         ?, ?, NULL, NULL, ?, ?, ?,
         'AGENT_ADMIN_GRANT_MANAGE', 'ORG_ADMIN', 'AGENT_ADMIN_GRANT_MANAGE',
         ?, NULL, NULL, 'ROLE', ?, ?, 1,
         NULL, NULL, NULL, NULL, NULL, ?, ?, ?
       )`,
    ).run(
      assertionId,
      context.orgId,
      context.authSessionId,
      context.actorId,
      operationId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      traceId,
      expiresAt,
      committedAt,
    );
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id,
         audit_action, org_id, actor_id, executor_service_principal_id,
         trace_id, created_at_ms, fact_revision,
         application_id, installation_id, conversation_id, agent_id, session_id,
         config_version, configuration_digest, resolved_bundle_digest,
         asset_version_id, asset_kind, asset_digest,
         policy_action, subject_kind, subject_issuer, subject_id, resulting_status
       ) VALUES (
         ?, ?, ?, 'AGENT_ADMIN_GRANT_CHANGED', ?, ?, ?, ?, ?, 1,
         NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL,
         NULL, NULL, NULL, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE'
       )`,
    ).run(
      auditEventId,
      assertionId,
      operationId,
      context.orgId,
      context.actorId,
      context.servicePrincipalId,
      traceId,
      committedAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
    );
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grants(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         current_revision
       ) VALUES (?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 1)`,
    ).run(context.orgId, agentId, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grant_revisions(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id, changed_by_actor_id,
         changed_by_actor_assertion_id, changed_by_audit_event_id,
         change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?,
         1, 'ACTIVE', ?, ?, ?, ?, ?, ?
       )`,
    ).run(
      context.orgId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
      context.actorId,
      assertionId,
      auditEventId,
      traceId,
      committedAt,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function emptyConfiguration(): AgentConfigurationV1 {
  return exactRecord<AgentConfigurationV1>([
    ["prompt", "You are exact."],
    ["tools", exactRecord([
      ["builtins", Object.freeze([])],
      ["manifests", Object.freeze([])],
    ])],
    ["skills", Object.freeze([])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"],
      ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"],
      ["agentInvocation", "none"],
    ])],
  ]);
}

type IdentifierOverrides = Readonly<Partial<Pick<
  RegistryWriteHandleIssueRequestV12,
  "operationId" | "assertionId" | "auditEventId" | "traceId"
>>>;

interface ConfigurationHandlePair {
  readonly issuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly recordFor: (operationHandle: string) => RegistryWriteHandleIssueRequestV12;
  readonly overrideIdentifiers: (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ) => void;
}

function createHandlePair(): Readonly<ConfigurationHandlePair> {
  const records = new Map<string, RegistryWriteHandleIssueRequestV12>();
  const identifierOverrides = new Map<string, IdentifierOverrides>();
  let ordinal = 0;
  const issuer = exactRecord<RegistryWriteHandleIssuerV12>([
    ["issue", function issue(value: RegistryWriteHandleIssueRequestV12) {
      ordinal += 1;
      const token = `configuration-handle-${ordinal}`;
      records.set(token, value);
      return exactRecord([
        ["operationHandle", token],
        ["expiresAtMs", value.expiresAtMs.toString()],
      ]);
    }],
  ]);
  const acceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([
    ["accept", function accept(
      value: unknown,
      requestCanonicalBytes: Uint8Array,
    ): RegistryVerifiedWriteHandleComparisonV12 {
      const record = typeof value === "string" ? records.get(value) : undefined;
      if (record === undefined || !Buffer.from(record.requestCanonicalBytes).equals(requestCanonicalBytes)) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "test handle mismatch");
      }
      const overrides = identifierOverrides.get(value as string);
      return exactRecord<RegistryVerifiedWriteHandleComparisonV12>([
        ["action", record.action],
        ["operationId", overrides?.operationId ?? record.operationId],
        ["assertionId", overrides?.assertionId ?? record.assertionId],
        ["auditEventId", overrides?.auditEventId ?? record.auditEventId],
        ["factKind", record.factKind],
        ["orgId", record.orgId],
        ["actorId", record.actorId],
        ["authSessionId", record.authSessionId],
        ["applicationId", record.applicationId],
        ["installationId", record.installationId],
        ["conversationId", record.conversationId],
        ["agentId", record.agentId],
        ["sessionId", record.sessionId],
        ["factIdentityCanonicalBytes", new Uint8Array(record.factIdentityCanonicalBytes)],
        ["requestCanonicalBytes", new Uint8Array(record.requestCanonicalBytes)],
        ["requestDigest", new Uint8Array(record.requestDigest)],
        ["traceId", overrides?.traceId ?? record.traceId],
        ["issuedAtMs", record.issuedAtMs],
        ["expiresAtMs", record.expiresAtMs],
      ]);
    }],
  ]);
  const recordFor = (operationHandle: string): RegistryWriteHandleIssueRequestV12 => {
    const record = records.get(operationHandle);
    if (record === undefined) throw new Error("unknown configuration test handle");
    return record;
  };
  const overrideIdentifiers = (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ): void => {
    recordFor(operationHandle);
    identifierOverrides.set(operationHandle, Object.freeze({ ...overrides }));
  };
  return Object.freeze({ issuer, acceptor, recordFor, overrideIdentifiers });
}

interface Harness {
  readonly database: DatabaseSync;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly agentId: string;
  readonly publication: RegistryPublishAgentConfigurationInputV12;
  readonly operations: ReturnType<typeof createRegistryAgentConfigurationOperationsV12>;
  readonly storedFacts: readonly RegistryStoredConfigurationPublicationFactV12[];
  readonly handlePair: ConfigurationHandlePair;
}

function createHarness(t: TestContext): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-configuration-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createStage2MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const request = requestFor(fixture.database, fixture.context);
  const service = serviceFor(fixture.context);
  const agentId = createStage2Agent(fixture.database);
  seedConfigurationGrant(fixture.database, fixture.context, agentId);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== request) throw new TypeError("request rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== service) throw new TypeError("service rejected");
      return service;
    }],
  ]);
  const handlePair = createHandlePair();
  const actorFactIntegrityPort = exactRecord<RegistryActorFactIntegrityPortV12>([
    ["assertExactActorFact", function assertExactActorFact(value: RegistryVerifiedWriteHandleComparisonV12) {
      assert.equal(value.action, "CONFIG_PUBLISH");
      assert.equal(value.factKind, "CONFIGURATION");
    }],
  ]);
  const storedFacts: RegistryStoredConfigurationPublicationFactV12[] = [];
  const storedActorFactIntegrityPort = exactRecord<RegistryStoredActorFactIntegrityPortV12>([
    ["assertStoredAssetPublication", function assertStoredAssetPublication() {
      throw new Error("configuration test must not verify an asset fact");
    }],
    ["assertStoredConfigurationPublication", function assertStoredConfigurationPublication(
      fact: RegistryStoredConfigurationPublicationFactV12,
    ) {
      storedFacts.push(fact);
    }],
  ]);
  const assetResolverPort = exactRecord<RegistryAgentAssetResolverPortV12>([
      ["resolveToolManifestReference", function resolveToolManifestReference(): never {
        throw new Error("zero-reference configuration must not resolve a Tool");
      }],
      ["resolveSkillVersionReference", function resolveSkillVersionReference(): never {
        throw new Error("zero-reference configuration must not resolve a Skill");
      }],
    ]);
  const factoryInput: RegistryAgentConfigurationOperationsFactoryInputV12 = {
    openConfiguredWriterConnection: () => fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshReopenConnection: () => openFreshReopen(databasePath),
    requestContextAcceptor: requestAcceptor,
    serviceContextAcceptor: serviceAcceptor,
    publishAgentConfigurationIssuer: handlePair.issuer,
    writeHandleAcceptor: handlePair.acceptor,
    actorFactIntegrityPort,
    storedActorFactIntegrityPort,
    assetResolverPort,
  };
  const operations = createRegistryAgentConfigurationOperationsV12(factoryInput);
  operations.lifetime.activateConfiguredWriter();
  t.after(() => {
    try {
      operations.lifetime.close();
    } catch {
      // Individual lifecycle tests assert any expected retained close failure.
    }
  });
  const publication = exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", emptyConfiguration()],
  ]);
  return Object.freeze({
    database: fixture.database,
    context: fixture.context,
    request,
    service,
    agentId,
    publication,
    operations,
    storedFacts,
    handlePair,
  });
}


type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, Value>;
const id = (prefix: string, character: string) => prefix + character.repeat(22);
const EMPTY = { bindingId: null, bindingDigest: null, publicationEpoch: null } as const;
const IMAGE = `registry.example/agent-runtime@sha256:${"a".repeat(64)}`;
const SAFE = "PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; PRAGMA query_only=OFF";

// Private structural restore tests exercise SQL only, not a restore workflow or a public port.
type RetentionDatabase = ReturnType<typeof setup>["db"];
const RESTORE_IDS = ["01234567-89ab-cdef-0123-456789abcdef", "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
  "cccccccc-cccc-cccc-cccc-cccccccccccc", "dddddddd-dddd-dddd-dddd-dddddddddddd"] as const;
function restoreRow(service: string, operationId: string, expected: number): Row {
  return { restore_operation_id: operationId, service_principal_id: service, trace_id: "restore-test",
    reason: "retention-test", canonical_backup_root: "/backup", canonical_target_root: "/target",
    canonical_fleet_spec_path: "/target/fleet.json", limits_digest: "sha256:" + "a".repeat(64),
    immutable_input_digest: "sha256:" + "b".repeat(64), expected_deployment_epoch: expected,
    claimed_deployment_epoch: expected + 1, created_at_ms: 123 };
}
function rawInsert(db: RetentionDatabase, table: string, row: Row, verb = "INSERT", suffix = ""): void {
  const keys = Object.keys(row);
  db.prepare(`${verb} INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")}) ${suffix}`)
    .run(...Object.values(row));
}
function retainedSnapshot(db: RetentionDatabase) {
  return ["platform_authority_state", "local_workspace_restore_operations", "fleet_deployment_bindings",
    "fleet_deployment_binding_members"].map(table => db.prepare(`SELECT ${table === "fleet_deployment_binding_members" ? "*" : "rowid AS __physical_rowid,*"} FROM ${table} ORDER BY 1,2`).all()
      .map(row => ({ ...row })));
}
function unchangedRejection(db: RetentionDatabase, action: () => void, message: RegExp): void {
  const before = retainedSnapshot(db);
  assert.throws(action, message);
  assert.deepEqual(retainedSnapshot(db), before);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`retention correction: singleton birth is epoch one: ${driver}`, t => {
    assert.throws(() => setup(t, driver, 9), /must begin at epoch one/);
  });
  test(`retention correction: writer transports a signed-64-bit deployment epoch losslessly: ${driver}`, t => {
    const { db, binding, attribution } = setup(t, driver);
    let observedEpoch = "0";
    // Fault-injected row boundary, not a claim of reaching this epoch through billions of real restores.
    const boundary = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const statement = db.prepare(sql);
      if (!sql.includes("AS deploymentEpoch FROM platform_authority_state")) return statement;
      return { ...statement, get: (...values) => ({ ...statement.get(...values), deploymentEpoch: observedEpoch }) };
    } });
    for (const invalid of ["0", "-1", "9223372036854775808", "not-an-integer"]) {
      observedEpoch = invalid;
      unchangedRejection(db, () => boundary.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /invalid deployment epoch|failed closed/);
    }
    observedEpoch = "9223372036854775806";
    assert.equal(boundary.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
    assert.equal(db.prepare("SELECT CAST(created_deployment_epoch AS TEXT) AS epoch FROM fleet_deployment_bindings").get()!.epoch, observedEpoch);
    // This explicitly proves the codec boundary, not schema-level creator/current-epoch equality.
    assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 1);
  });
  for (const recursion of [0, 1]) {
    test(`retention correction: physical allocation cannot retain nonpositive rowids: ${driver}/${recursion}`, t => {
      const { db, attribution, binding, port } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      for (const alias of ["rowid", "oid", "_rowid_"]) for (const physical of [-2, -1, 0]) {
        unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...first, [alias]: physical }), /storage rowid must be positive/);
        const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
          if (!sql.startsWith("INSERT INTO fleet_deployment_bindings ")) return db.prepare(sql);
          const statement = db.prepare(sql.replace("(binding_id,", `(${alias},binding_id,`).replace("VALUES (", "VALUES (?,"));
          return { ...statement, run: (...values) => statement.run(physical, ...values) };
        } });
        const before = retainedSnapshot(db);
        assert.throws(() => faulty.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), error => {
          assert.ok(error instanceof Error && error.cause instanceof Error);
          assert.match(error.cause.message, /binding storage rowid must be positive/);
          return true;
        });
        assert.deepEqual(retainedSnapshot(db), before);
      }
      rawInsert(db, "local_workspace_restore_operations", { ...first, rowid: 42 });
      rawInsert(db, "local_workspace_restore_operations", restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 2));
      assert.deepEqual(db.prepare("SELECT rowid AS n FROM local_workspace_restore_operations ORDER BY rowid").all().map(row => row.n), [42, 43]);
      assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
      assert.ok((db.prepare("SELECT rowid AS n FROM fleet_deployment_bindings").get()!.n as number) > 0);
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    });
    test(`retention correction: standalone epoch update is denied: ${driver}/${recursion}`, t => {
      const { db } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      for (const value of [2, 17, 0, -1]) {
        unchangedRejection(db, () => db.exec(`UPDATE platform_authority_state SET deployment_epoch=${value}`),
          /lacks offline restore authority/);
      }
      db.exec("UPDATE platform_authority_state SET deployment_epoch=deployment_epoch");
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 1);
    });
    test(`retention correction: singleton deletion and replacement are denied: ${driver}/${recursion}`, t => {
      const { db } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const row = db.prepare("SELECT * FROM platform_authority_state").get() as Row;
      unchangedRejection(db, () => db.exec("DELETE FROM platform_authority_state"), /singleton is retained/);
      const { singleton: _singleton, ...withoutPrimaryKey } = row;
      unchangedRejection(db, () => rawInsert(db, "platform_authority_state", withoutPrimaryKey), /singleton replacement is forbidden/);
      unchangedRejection(db, () => rawInsert(db, "platform_authority_state", { ...row, singleton: 2 }), /singleton replacement is forbidden/);
      for (const verb of ["INSERT", "REPLACE", "INSERT OR REPLACE"]) {
        unchangedRejection(db, () => rawInsert(db, "platform_authority_state", row, verb), /singleton replacement is forbidden/);
      }
      for (const alias of ["rowid", "oid", "_rowid_"]) {
        const { singleton: _unused, ...columns } = row;
        unchangedRejection(db, () => rawInsert(db, "platform_authority_state", { [alias]: 1, ...columns }, "REPLACE"), /singleton replacement is forbidden/);
        unchangedRejection(db, () => db.exec(`UPDATE OR REPLACE platform_authority_state SET ${alias}=2`), /singleton identity is immutable/);
      }
      unchangedRejection(db, () => rawInsert(db, "platform_authority_state", row, "INSERT",
        "ON CONFLICT(singleton) DO UPDATE SET deployment_epoch=excluded.deployment_epoch"), /singleton replacement is forbidden/);
      assert.equal(db.prepare("SELECT singleton FROM platform_authority_state").get()!.singleton, 1);
    });
    test(`retention correction: legal UUID restore owns exactly one epoch and rollback: ${driver}/${recursion}`, t => {
      const { db, attribution, port, binding } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const initial = retainedSnapshot(db);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      db.exec("BEGIN IMMEDIATE");
      rawInsert(db, "local_workspace_restore_operations", first);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 2);
      db.exec("ROLLBACK");
      assert.deepEqual(retainedSnapshot(db), initial);
      rawInsert(db, "local_workspace_restore_operations", first);
      assert.deepEqual({ ...db.prepare("SELECT deployment_epoch,updated_at_ms FROM platform_authority_state").get() },
        { deployment_epoch: 2, updated_at_ms: 123 });
      assert.deepEqual({ ...db.prepare("SELECT * FROM local_workspace_restore_operations").get() }, first);
      const after = retainedSnapshot(db);
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", first), /replacement is forbidden/);
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations",
        restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 7)), /CAS lost/);
      assert.deepEqual(retainedSnapshot(db), after);
      for (const epoch of [1, 3, 17]) unchangedRejection(db,
        () => db.exec(`UPDATE platform_authority_state SET deployment_epoch=${epoch}`), /lacks offline restore authority/);
      rawInsert(db, "local_workspace_restore_operations", restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 2));
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 3);
      assert.equal(db.prepare("SELECT count(*) AS n FROM local_workspace_restore_operations").get()!.n, 2);
      assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
      assert.equal(db.prepare("SELECT created_deployment_epoch FROM fleet_deployment_bindings").get()!.created_deployment_epoch, 3);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
      rawInsert(db, "local_workspace_restore_operations", restoreRow(attribution.servicePrincipalId, RESTORE_IDS[2], 3));
      assert.equal(port.beginBindingPublication({ binding, expectedPointer: { bindingId: binding.bindingId,
        bindingDigest: binding.bindingDigest, publicationEpoch: 1 }, attribution }).outcome, "ALREADY_ACTIVE");
      assert.equal(db.prepare("SELECT created_deployment_epoch FROM fleet_deployment_bindings").get()!.created_deployment_epoch, 3);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 4);
    });
    test(`retention correction: UUID and restore attribution negatives have a real positive control: ${driver}/${recursion}`, t => {
      const { db, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const valid = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      for (const uuid of [RESTORE_IDS[0].toUpperCase(), RESTORE_IDS[0] + "a", RESTORE_IDS[0].slice(1),
        "g" + RESTORE_IDS[0].slice(1), RESTORE_IDS[0].replace("-", "a"), RESTORE_IDS[0].slice(0, 35) + "\0",
        "é" + RESTORE_IDS[0].slice(2), "" ]) {
        unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...valid, restore_operation_id: uuid }), /CHECK constraint failed/);
      }
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...valid, service_principal_id: "absent-service" }), /FOREIGN KEY constraint failed/);
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...valid, claimed_deployment_epoch: 3 }), /restore epoch edge is invalid/);
      rawInsert(db, "local_workspace_restore_operations", valid);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 2);
    });
    test(`retention correction: all restore replacement domains and mutations retain bytes: ${driver}/${recursion}`, t => {
      const { db, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      const second = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 2);
      rawInsert(db, "local_workspace_restore_operations", first);
      rawInsert(db, "local_workspace_restore_operations", second);
      const occupied = db.prepare("SELECT rowid AS physical_id FROM local_workspace_restore_operations WHERE restore_operation_id=?").get(RESTORE_IDS[0])!.physical_id as number;
      const next = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[2], 3);
      const collisions: Row[] = [...["rowid", "oid", "_rowid_"].map(alias => ({ ...next, [alias]: occupied })),
        { ...next, restore_operation_id: RESTORE_IDS[0] },
        { ...next, expected_deployment_epoch: 1, claimed_deployment_epoch: 2 }];
      for (const row of collisions) for (const verb of ["REPLACE", "INSERT OR REPLACE", "INSERT"]) {
        unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", row, verb), /restore operation replacement is forbidden/);
      }
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...next, restore_operation_id: RESTORE_IDS[0] }, "INSERT",
        "ON CONFLICT(restore_operation_id) DO UPDATE SET reason=excluded.reason"), /restore operation replacement is forbidden/);
      for (const verb of ["UPDATE", "UPDATE OR REPLACE"]) {
        for (const assignment of ["reason=reason", "expected_deployment_epoch=1", "restore_operation_id='" + RESTORE_IDS[0] + "'",
          ...["rowid", "oid", "_rowid_"].map(alias => `${alias}=${occupied}`)]) {
          unchangedRejection(db, () => db.exec(`${verb} local_workspace_restore_operations SET ${assignment} WHERE restore_operation_id='${RESTORE_IDS[1]}'`), /immutable/);
        }
      }
      unchangedRejection(db, () => db.exec("DELETE FROM local_workspace_restore_operations"), /retained/);
      rawInsert(db, "local_workspace_restore_operations", next);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 4);
    });
    test(`retention correction: multi-row failure rolls back every restore CAS: ${driver}/${recursion}`, t => {
      const { db, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      const conflicting = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 1);
      const keys = Object.keys(first), placeholders = keys.map(() => "?").join(",");
      unchangedRejection(db, () => db.prepare(`INSERT INTO local_workspace_restore_operations (${keys.join(",")}) VALUES (${placeholders}),(${placeholders})`)
        .run(...Object.values(first), ...Object.values(conflicting)), /replacement is forbidden/);
      rawInsert(db, "local_workspace_restore_operations", first);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 2);
    });
    test(`retention correction: binding physical rowid conflict rejects before deferred constraints: ${driver}/${recursion}`, t => {
      const { db, port, binding, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
      const row = db.prepare("SELECT * FROM fleet_deployment_bindings").get() as Row;
      const physical = db.prepare("SELECT rowid AS physical_id FROM fleet_deployment_bindings").get()!.physical_id as number;
      for (const alias of ["rowid", "oid", "_rowid_"]) for (const verb of ["INSERT", "REPLACE", "INSERT OR REPLACE"]) {
        // Distinct logical keys isolate the physical conflict; the guard must fire before parent/member checks.
        const candidate = { ...row, binding_id: "bdg_" + "b".repeat(64), binding_digest: "sha256:" + "b".repeat(64), publication_epoch: 2, [alias]: physical };
        unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", candidate, verb), /binding replacement is forbidden/);
      }
      for (const alias of ["rowid", "oid", "_rowid_"]) unchangedRejection(db,
        () => db.exec(`UPDATE OR REPLACE fleet_deployment_bindings SET ${alias}=${physical}`), /immutable/);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
      const next = createCanonicalBindingV4({ ...binding.payload, fleet_owner: "e".repeat(32), scope_id: "e".repeat(32) });
      const pointer = { bindingId: binding.bindingId, bindingDigest: binding.bindingDigest, publicationEpoch: 1 };
      assert.equal(port.beginBindingPublication({ binding: next, expectedPointer: pointer, attribution }).outcome, "PUBLISHED");
    });
    test(`retention correction: binding and member logical domains reject replacement with both recursion policies: ${driver}/${recursion}`, t => {
      const { db, port, binding, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
      const parent = db.prepare("SELECT * FROM fleet_deployment_bindings").get() as Row;
      const member = db.prepare("SELECT * FROM fleet_deployment_binding_members WHERE member_ordinal=0").get() as Row;
      for (const verb of ["REPLACE", "INSERT OR REPLACE"]) {
        unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", parent, verb), /binding replacement is forbidden/);
        unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", { ...parent,
          binding_id: "bdg_" + "c".repeat(64), binding_digest: "sha256:" + "c".repeat(64) }, verb), /binding replacement is forbidden/);
        for (const row of [member, { ...member, member_ordinal: 2 }, { ...member, member_ordinal: 2, slot_ordinal: 2 }]) {
          unchangedRejection(db, () => rawInsert(db, "fleet_deployment_binding_members", row, verb), /binding member replacement is forbidden/);
        }
      }
      unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", parent, "INSERT",
        "ON CONFLICT(publication_epoch) DO UPDATE SET created_reason=excluded.created_reason"), /binding replacement is forbidden/);
      unchangedRejection(db, () => rawInsert(db, "fleet_deployment_binding_members", member, "INSERT",
        "ON CONFLICT(binding_id,binding_digest,publication_epoch,member_ordinal) DO UPDATE SET agent_key=excluded.agent_key"), /binding member replacement is forbidden/);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
    });
  }
}

// Test-only row seeding against complete, unchanged owner SQL. No parent fixture DDL.
function insert(db: DatabaseSync, table: string, row: Row, clock = false): void {
  const keys = Object.keys(row);
  const values = keys.map(() => "?");
  if (clock) { keys.push("committed_at_ms"); values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)"); }
  db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${values.join(",")})`).run(...Object.values(row));
}

function seedSession(h: ReturnType<typeof createHarness>, sessionCharacter: string): string {
  const db = h.database;
  const c = h.context;
  const namespace = { org_id: c.orgId, application_id: c.applicationId, installation_id: c.installationId };
  const conversation = { ...namespace, conversation_id: id("cnv_", "U") };
  const membership = { ...conversation, agent_id: h.agentId };
  const subject = { subject_kind: "ROLE", subject_issuer: c.issuer, subject_id: c.roleSubjectId };
  const config = db.prepare("SELECT config_version, configuration_digest, resolved_bundle_digest FROM platform_agent_config_versions WHERE agent_id=?").get(h.agentId) as Row;
  function event(character: string, action: string, fact: string, plane: string, link: string,
    target: Row, assertionFields: Row, auditAction: string, auditFields: Row): Row {
    const operationId = id("rwo_", character), assertionId = id("asn_", character), auditId = id("aud_", character), traceId = id("trc_", character);
    const now = db.prepare("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now").get()!.now as number;
    const request = Buffer.from(`binding-real-parent-test/${character}`);
    insert(db, "web_registry_write_operations", {
      ...namespace, operation_id: operationId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      authorizing_action: action, fact_kind: fact, canonical_request_bytes: request,
      canonical_request_digest: createHash("sha256").update(request).digest(), assertion_id: assertionId,
      audit_event_id: auditId, trace_id: traceId, executor_service_principal_id: c.servicePrincipalId,
      issued_at_ms: now, expires_at_ms: now + 60000, [link]: operationId, ...target,
    }, true);
    const committedAt = db.prepare("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?").get(operationId)!.committed_at_ms as number;
    insert(db, "platform_actor_assertions", {
      assertion_id: assertionId, org_id: c.orgId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      write_operation_id: operationId, action, authorization_plane: plane, authorizing_action: action,
      matched_subject_kind: "ROLE", matched_subject_issuer: c.issuer, matched_subject_id: c.roleSubjectId,
      authorization_revision: 1, trace_id: traceId, expires_at_ms: now + 60000, created_at_ms: committedAt,
      ...assertionFields,
    });
    insert(db, "platform_actor_audit_events", {
      audit_event_id: auditId, actor_assertion_id: assertionId, write_operation_id: operationId,
      audit_action: auditAction, org_id: c.orgId, actor_id: c.actorId,
      executor_service_principal_id: c.servicePrincipalId, trace_id: traceId, created_at_ms: committedAt,
      ...auditFields,
    });
    return { write_operation_id: operationId, changed_by_actor_id: c.actorId,
      changed_by_actor_assertion_id: assertionId, changed_by_audit_event_id: auditId,
      change_trace_id: traceId, changed_at_ms: committedAt };
  }
  db.exec("BEGIN IMMEDIATE");
  try {
    if (sessionCharacter === "V") {
      // CONVERSATION_MANAGE is the only service-seeded grant needed in addition to the real R context.
      insert(db, "platform_org_admin_action_grants", { org_id: c.orgId, action: "CONVERSATION_MANAGE", ...subject, current_revision: 1 });
      db.prepare(`INSERT INTO platform_org_admin_action_grant_revisions
        (org_id,action,subject_kind,subject_issuer,subject_id,revision,status,seeded_by_service_principal_id,change_trace_id,changed_at_ms)
        VALUES (?,'CONVERSATION_MANAGE','ROLE',?,?,1,'ACTIVE',?,?,CAST(unixepoch('subsec') * 1000 AS INTEGER))`)
        .run(c.orgId, c.issuer, c.roleSubjectId, c.servicePrincipalId, id("trc_", "R"));
      const grant = event("R", "AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION", "ORG_ADMIN", "agent_grant_fact_operation_id",
        { agent_id: h.agentId, target_admin_action: "INTERACTION_POLICY_MANAGE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { agent_id: h.agentId }, "AGENT_ADMIN_GRANT_CHANGED",
        { agent_id: h.agentId, fact_revision: 1, policy_action: "INTERACTION_POLICY_MANAGE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "platform_agent_admin_action_grants", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, current_revision: 1 });
      insert(db, "platform_agent_admin_action_grant_revisions", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, revision: 1, status: "ACTIVE", ...grant });
      const conversationFact = event("S", "CONVERSATION_MANAGE", "CONVERSATION_REVISION", "ORG_ADMIN", "conversation_fact_operation_id",
        { conversation_id: conversation.conversation_id, desired_status: "ACTIVE", resulting_revision: 1 }, conversation,
        "CONVERSATION_CHANGED", { ...conversation, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversations", { ...conversation, current_revision: 1 });
      insert(db, "web_conversation_revisions", { ...conversation, revision: 1, status: "ACTIVE", ...conversationFact });
      const membershipFact = event("T", "INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION", "AGENT_ADMIN", "conversation_agent_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1 }, "CONVERSATION_AGENT_CHANGED", { ...membership, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversation_agents", { ...membership, current_revision: 1 });
      insert(db, "web_conversation_agent_revisions", { ...membership, revision: 1, status: "ACTIVE", ...membershipFact });
      const interactionFact = event("U", "INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION", "AGENT_ADMIN", "interaction_grant_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, target_interaction_action: "SESSION_CREATE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1, conversation_agent_revision: 1 }, "INTERACTION_GRANT_CHANGED",
        { ...membership, fact_revision: 1, policy_action: "SESSION_CREATE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "web_interaction_action_grants", { ...membership, action: "SESSION_CREATE", ...subject, current_revision: 1 });
      insert(db, "web_interaction_action_grant_revisions", { ...membership, action: "SESSION_CREATE", ...subject, revision: 1, status: "ACTIVE", ...interactionFact });
    }
    const sessionId = id("ses_", sessionCharacter);
    // This is the frozen R-only Session attribution graph, not Stage-4 B1 genesis credit.
    const sessionFact = event(sessionCharacter, "SESSION_CREATE", "SESSION_BINDING", "INTERACTION", "session_binding_fact_operation_id",
      { conversation_id: conversation.conversation_id, agent_id: h.agentId, session_id: sessionId, ...config },
      { ...membership, session_id: sessionId, conversation_revision: 1, conversation_agent_revision: 1, interaction_grant_revision: 1 },
      "SESSION_CREATED", { ...membership, session_id: sessionId, ...config });
    insert(db, "platform_sessions", { org_id: c.orgId, agent_id: h.agentId, session_id: sessionId, status: "ACTIVE",
      created_config_version: config.config_version!, created_configuration_digest: config.configuration_digest!,
      created_resolved_bundle_digest: config.resolved_bundle_digest!, created_by_actor_id: c.actorId,
      created_by_actor_assertion_id: sessionFact.changed_by_actor_assertion_id!, created_trace_id: sessionFact.change_trace_id!, created_at_ms: sessionFact.changed_at_ms! });
    insert(db, "web_session_bindings", { ...membership, session_id: sessionId, write_operation_id: sessionFact.write_operation_id! });
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    db.exec("COMMIT");
    return sessionId;
  } catch (cause) { db.exec("ROLLBACK"); throw cause; }
}

function setup(t: TestContext, driver: "node:sqlite" | "better-sqlite3", initialEpoch = 1) {
  const h = createHarness(t);
  const prepared = h.operations.writer.preparePublishAgentConfigurationV2(h.request, h.service, h.publication);
  h.operations.writer.commitPublishAgentConfigurationV2(h.request, h.service, h.publication, prepared.operationHandle);
  const sessionIds = [seedSession(h, "V"), seedSession(h, "W")];
  const config = h.database.prepare("SELECT configuration_digest, resolved_bundle_digest FROM platform_agent_config_versions WHERE agent_id=?").get(h.agentId) as Record<string, string>;
  const path = (h.database.prepare("PRAGMA database_list").all().find(row => row.name === "main")!).file as string;
  h.operations.lifetime.close();
  const native = driver === "node:sqlite" ? new DatabaseSync(path) : new BetterSqlite3(path);
  t.after(() => { if (native instanceof DatabaseSync ? native.isOpen : native.open) native.close(); });
  native.exec(SAFE);
  // Inline native adapters, not a cast of one SQLite driver to the other.
  const db: Parameters<typeof createALocalDatabasePublicationPort>[0] = native instanceof DatabaseSync ? native : {
    exec: sql => { native.exec(sql); }, close: () => native.close(),
    prepare(sql) { const statement = native.prepare(sql); return {
      run: (...values) => statement.run(...values),
      get: (...values) => statement.get(...values) as Record<string, unknown> | undefined,
      all: (...values) => statement.all(...values) as Record<string, unknown>[],
    }; },
  };
  db.exec("BEGIN IMMEDIATE");
  for (const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, ...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
    PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, ...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS]) db.exec(sql);
  installALocalBindingV4Schema(db);
  const sandbox = createCanonicalFinalV12SandboxProfile({ configuredImageReference: IMAGE,
    resourceLimits: { commandDurationMs: 30000, cpuMillis: 1000, memoryBytes: 536870912, outputBytesMax: 1048576,
      pidsMax: 256, turnDurationMs: 120000, workspaceBytesMax: 1073741824, workspaceFilesMax: 100000 } });
  const model = loadCanonicalFinalV12ModelProfile({ CRS_BASE_URL: "https://relay.example.test/openai/v1", AGENT_MODEL: "gpt-5.6-sol", AGENT_EFFORT: "high" });
  db.prepare("INSERT INTO platform_sandbox_profiles VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").run(sandbox.sandboxProfileId, sandbox.sandboxProfileDigest,
    "DOCKER_PREVIEW", IMAGE, sandbox.baseImageDigest, sandbox.resourceLimitsDigest, sandbox.networkPolicyDigest, sandbox.guestContractDigest,
    sandbox.canonicalProfileBytes, h.context.servicePrincipalId, "seed", "real-parent-test", 0);
  db.prepare("INSERT INTO platform_authority_state_model_profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(model.profileDigest, model.canonicalBytes,
    model.source.provider, model.source.api, model.source.baseUrl, model.source.modelId, model.source.effort, 1, "text", 400000, 128000,
    h.context.servicePrincipalId, "seed", "real-parent-test", 0);
  db.prepare("INSERT INTO platform_authority_state(singleton,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,updated_at_ms) VALUES (1,?,?,?, ?,0)")
    .run(initialEpoch, model.profileDigest, sandbox.sandboxProfileId, sandbox.sandboxProfileDigest);
  db.exec("COMMIT");
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  for (const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS) {
    assert.equal(db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(object.name)!.sql, object.sql, object.name);
  }
  for (const sql of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) {
    const name = /^CREATE (?:TABLE|TRIGGER) (\w+)/u.exec(sql)![1]!;
    assert.equal(db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(name)!.sql, sql, name);
  }
  const members = sessionIds.map((sessionId, index) => ({ agent_id: h.agentId, agent_key: "agent-a", assets: [], config_version: 1,
    configuration_digest: `sha256:${config.configuration_digest}`, daemon_port: 4100 + index, org_id: h.context.orgId,
    resolved_bundle_digest: `sha256:${config.resolved_bundle_digest}`, session_id: sessionId, session_key: `session-${index}`,
    slot_id: `slot-${index}`, slot_ordinal: index, web_port: 5100 + index }));
  const binding = createCanonicalBindingV4({ configured_image_reference: IMAGE, daemon_container_port: 9090, document_version: 4,
    fleet_owner: "f".repeat(32), full_image_identity: `sha256:${"a".repeat(64)}`, immutable_product_set_digest: deploymentBindingV4ProductSetDigest(members),
    product_members: members, scope_id: "f".repeat(32) });
  const attribution = { servicePrincipalId: h.context.servicePrincipalId, traceId: "publish", reason: "real-parent-test" };
  return { db, binding, config, attribution, port: createALocalDatabasePublicationPort(db) };
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`foreign-key enforcement is checked on every use with zero DML: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    db.exec("PRAGMA foreign_keys=OFF");
    assert.equal(db.prepare("PRAGMA foreign_keys").get()!.foreign_keys, 0);
    const before = db.prepare("SELECT total_changes() AS n").get()!.n;
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /requires foreign_keys=1/);
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /requires foreign_keys=1/);
    assert.equal(db.prepare("SELECT total_changes() AS n").get()!.n, before);
    assert.equal(db.prepare("PRAGMA foreign_keys").get()!.foreign_keys, 0, "the port never configures the connection");
    db.exec("PRAGMA foreign_keys=ON");
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
    db.exec("PRAGMA foreign_keys=OFF");
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /requires foreign_keys=1/);
    db.exec("PRAGMA foreign_keys=ON");
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
  });

  test(`parent bytes are read back before pointer publication: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const s = db.prepare(sql);
      if (!sql.startsWith("INSERT INTO fleet_deployment_bindings")) return s;
      return { ...s, run: (...values) => { values[4] = Buffer.from("{}"); return s.run(...values); } };
    } });
    assert.throws(() => faulty.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /projection mismatch: canonical_payload_bytes/);
    for (const table of ["fleet_deployment_bindings", "fleet_deployment_binding_members"]) assert.equal(db.prepare(`SELECT count(*) AS n FROM ${table}`).get()!.n, 0);
    const state = db.prepare("SELECT active_binding_id,next_binding_publication_epoch FROM platform_authority_state").get()!;
    assert.equal(state.active_binding_id, null); assert.equal(state.next_binding_publication_epoch, 1);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
  });

  test(`A-local real-parent capability rejects stale pointers, reactivation and closed use: ${driver}`, t => {
    const { binding, attribution, port } = setup(t, driver);
    const first = port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /stale/);
    const second = createCanonicalBindingV4({ ...binding.payload, fleet_owner: "e".repeat(32), scope_id: "e".repeat(32) });
    const next = port.beginBindingPublication({ binding: second, expectedPointer: first.activePointer, attribution });
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: next.activePointer, attribution }), /reactivated/);
    port.close();
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /closed/);
  });

  test(`A-local real-parent capability rejects structural forgeries without DML: ${driver}`, t => {
    const { db, attribution, port } = setup(t, driver);
    const before = db.prepare("SELECT total_changes() AS n").get()!.n;
    assert.throws(() => port.beginBindingPublication({ binding: { payload: {} } as never, expectedPointer: EMPTY, attribution }), /invalid/);
    assert.equal(db.prepare("SELECT total_changes() AS n").get()!.n, before);
  });

  test(`A-local does not roll back a transaction it failed to begin: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    db.exec("BEGIN");
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /failed closed/);
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /failed closed/);
    db.exec("ROLLBACK");
  });
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`read rejects an unbacked canonical envelope independently of publication GREEN: ${driver}`, t => {
    const { db, binding } = setup(t, driver);
    const p = binding.payload;
    const raw = Object.fromEntries(Object.entries({ binding_id: binding.bindingId, binding_digest: binding.bindingDigest,
      scope_id: p.scope_id, fleet_owner: p.fleet_owner, configured_image_reference: p.configured_image_reference,
      full_image_identity: p.full_image_identity, immutable_product_set_digest: p.immutable_product_set_digest,
    }).map(([key, value]) => [key, Buffer.from(value)]));
    const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const s = db.prepare(sql);
      if (!sql.includes("FROM fleet_deployment_bindings WHERE binding_id")) return s;
      return { ...s, get: () => ({ ...raw, document_version: 4, publication_epoch: 1, declared_member_count: 2,
        canonical_payload_bytes: binding.payloadBytes, canonical_envelope_bytes: binding.envelopeBytes, envelopeBytes: binding.envelopeBytes }) };
    } });
    assert.throws(() => faulty.readCompleteBinding(binding.bindingId), /member count mismatch/);
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_bindings").get()!.n, 0);
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  });

  test(`real R/P binding digest projection and exact round trip: ${driver}`, t => {
    const { db, binding, config, attribution, port } = setup(t, driver);
    const published = port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    assert.equal(published.outcome, "PUBLISHED");
    const pointer = db.prepare("SELECT active_binding_id,active_binding_digest,active_binding_publication_epoch,next_binding_publication_epoch FROM platform_authority_state").get()!;
    assert.deepEqual({ ...pointer }, { active_binding_id: published.activePointer.bindingId,
      active_binding_digest: published.activePointer.bindingDigest, active_binding_publication_epoch: published.activePointer.publicationEpoch,
      next_binding_publication_epoch: published.activePointer.publicationEpoch + 1 });
    const rows = db.prepare("SELECT configuration_digest,resolved_bundle_digest FROM fleet_deployment_binding_members ORDER BY member_ordinal").all();
    assert.deepEqual(rows.map(row => ({ ...row })), [config, config].map(row => ({ ...row })));
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: published.activePointer, attribution }).outcome, "ALREADY_ACTIVE");
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  });
  test(`member domain and immediate exact C FK have real positive controls: ${driver}`, t => {
    const { db, binding, config } = setup(t, driver);
    const m = binding.payload.product_members[0]!;
    const statement = db.prepare(`INSERT INTO fleet_deployment_binding_members
      (binding_id,binding_digest,publication_epoch,member_ordinal,org_id,agent_id,agent_key,session_id,session_key,
       slot_id,slot_ordinal,config_version,configuration_digest,resolved_bundle_digest,daemon_port,web_port,asset_count,assets_canonical_bytes)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const values = [binding.bindingId, binding.bindingDigest, 1, 0, m.org_id, m.agent_id, m.agent_key, m.session_id,
      m.session_key, m.slot_id, 0, 1, config.configuration_digest!, config.resolved_bundle_digest!, m.daemon_port, m.web_port, 0, Buffer.from("[]")];
    db.exec("BEGIN IMMEDIATE");
    try {
      for (const bad of [`sha256:${config.resolved_bundle_digest}`, config.resolved_bundle_digest!.toUpperCase(),
        "g".repeat(64), "a".repeat(63), "a".repeat(65), "a".repeat(63) + "\0"]) {
        const altered = [...values]; altered[13] = bad;
        assert.throws(() => statement.run(...altered), /CHECK constraint failed/);
      }
      for (const [column, value] of [[4, "another-org"], [5, "agt_" + "Z".repeat(22)], [7, "ses_" + "Z".repeat(22)],
        [11, 2], [12, "b".repeat(64)], [13, "c".repeat(64)]] as const) {
        const altered = [...values]; altered[column] = value;
        assert.throws(() => statement.run(...altered), /FOREIGN KEY constraint failed/);
      }
      statement.run(...values);
      const sameSession = [...values]; sameSession[3] = 1; sameSession[10] = 1;
      assert.throws(() => statement.run(...sameSession), /replacement is forbidden/);
      const violations = db.prepare("PRAGMA foreign_key_check").all();
      assert.equal(violations.length, 1);
      assert.equal(violations[0]!.parent, "fleet_deployment_bindings", "only the intentionally deferred binding parent is absent");
      assert.throws(() => db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
    } finally { db.exec("ROLLBACK"); }
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_binding_members").get()!.n, 0);
  });

  test(`all raw member and parent fields are compared within one read snapshot: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    for (const field of ["binding_id", "binding_digest", "publication_epoch", "member_ordinal", "org_id", "agent_id", "agent_key",
      "session_id", "session_key", "slot_id", "slot_ordinal", "config_version", "configuration_digest", "resolved_bundle_digest",
      "daemon_port", "web_port", "asset_count", "assets_canonical_bytes"]) {
      const commands: string[] = [];
      const faulty = createALocalDatabasePublicationPort({ exec: sql => { commands.push(sql); db.exec(sql); }, close: () => db.close(), prepare(sql) {
        const s = db.prepare(sql);
        if (!sql.includes("FROM fleet_deployment_binding_members WHERE binding_id")) return s;
        return { ...s, all: (...values) => s.all(...values).map((row, index) => index !== 0 ? row :
          { ...row, [field]: typeof row[field] === "number" ? row[field] + 1 : Buffer.from("corrupt") }) };
      } });
      assert.throws(() => faulty.readCompleteBinding(binding.bindingId), /projection mismatch/, field);
      assert.deepEqual(commands, ["BEGIN", "ROLLBACK"]);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).payloadBytes, binding.payloadBytes);
    }
    for (const field of ["binding_id", "binding_digest", "scope_id", "fleet_owner", "document_version", "configured_image_reference",
      "full_image_identity", "immutable_product_set_digest", "declared_member_count", "canonical_payload_bytes", "canonical_envelope_bytes"]) {
      const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
        const s = db.prepare(sql);
        if (!sql.includes("FROM fleet_deployment_bindings WHERE binding_id")) return s;
        return { ...s, get: (...values) => {
          const row = s.get(...values)!;
          return { ...row, [field]: typeof row[field] === "number" ? row[field] + 1 : Buffer.from("corrupt") };
        } };
      } });
      assert.throws(() => faulty.readCompleteBinding(binding.bindingId), error => {
        assert.ok(error instanceof Error && "code" in error && error.code === "UNAVAILABLE");
        if (field === "canonical_envelope_bytes") assert.match(error.message, /binding read failed closed/);
        else assert.equal(error.message, `binding projection mismatch: ${field}`);
        return true;
      }, field);
    }
  });

  test(`second-member FK failure rolls back rows and epoch; exact retry succeeds: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    const members = binding.payload.product_members.map((m, index) => index === 1 ? { ...m, session_id: "ses_" + "Z".repeat(22) } : m);
    const invalid = createCanonicalBindingV4({ ...binding.payload, product_members: members, immutable_product_set_digest: deploymentBindingV4ProductSetDigest(members) });
    assert.throws(() => port.beginBindingPublication({ binding: invalid, expectedPointer: EMPTY, attribution }), /failed closed/);
    for (const table of ["fleet_deployment_bindings", "fleet_deployment_binding_members"]) assert.equal(db.prepare(`SELECT count(*) AS n FROM ${table}`).get()!.n, 0);
    const state = db.prepare("SELECT active_binding_id,next_binding_publication_epoch FROM platform_authority_state").get()!;
    assert.equal(state.active_binding_id, null); assert.equal(state.next_binding_publication_epoch, 1);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
  });

  test(`writer compares the actual projection before the parent seal: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const s = db.prepare(sql);
      if (!sql.startsWith("INSERT INTO fleet_deployment_binding_members")) return s;
      return { ...s, run: (...values) => { values[17] = Buffer.from("[1]"); return s.run(...values); } };
    } });
    assert.throws(() => faulty.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /projection mismatch: assets_canonical_bytes/);
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_bindings").get()!.n, 0);
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_binding_members").get()!.n, 0);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
    const wrongMembers = binding.payload.product_members.map(m => ({ ...m, resolved_bundle_digest: `sha256:${"c".repeat(64)}` }));
    const wrong = createCanonicalBindingV4({ ...binding.payload, product_members: wrongMembers,
      immutable_product_set_digest: deploymentBindingV4ProductSetDigest(wrongMembers) });
    assert.throws(() => port.beginBindingPublication({ binding: wrong, expectedPointer: { bindingId: binding.bindingId,
      bindingDigest: binding.bindingDigest, publicationEpoch: 1 }, attribution }), /failed closed/);
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).payloadBytes, binding.payloadBytes);
  });

  test(`sealed members and bindings reject replacement, mutation, deletion and late membership: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    for (const table of ["fleet_deployment_bindings", "fleet_deployment_binding_members"]) {
      assert.throws(() => db.exec(`INSERT OR REPLACE INTO ${table} SELECT * FROM ${table}`), /replacement is forbidden/);
      assert.throws(() => db.exec(`UPDATE ${table} SET binding_id=binding_id`), /immutable/);
      assert.throws(() => db.exec(`DELETE FROM ${table}`), /retained/);
    }
    const source = db.prepare("SELECT * FROM fleet_deployment_binding_members WHERE member_ordinal=0").get()!;
    const keys = Object.keys(source);
    const late: Record<string, unknown> = { ...source, member_ordinal: 2, slot_ordinal: 2, session_id: "ses_" + "Z".repeat(22) };
    assert.throws(() => db.prepare(`INSERT INTO fleet_deployment_binding_members (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`)
      .run(...keys.map(key => late[key] as string | number | Uint8Array)), /replacement is forbidden/);
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
  });
}
````
