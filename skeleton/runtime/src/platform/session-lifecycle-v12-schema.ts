/**
 * Isolated Stage-4 lifecycle physical-owner draft; five complete table declarations.
 * Birth, state/owner CAS, terminal/reverse and exact-set guards remain coupled-annex work.
 * No operational writer, takeover API, digest authority or external effect is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export interface SessionLifecycleSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionLifecycleSchemaObjectV12["type"], name: string, table: string,
  sql: string): SessionLifecycleSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const REF_ARMS = ["lazy_startup_id", "lazy_recovery_operation_id", "route_startup_route_id",
  "workspace_operation_id", "prepared_cleanup_operation_id", "prepared_cleanup_route_id",
  "restore_crash_recovery_operation_id", "startup_orphan_recovery_operation_id", "failed_recovery_operation_id"] as const;
const REF_PAYLOAD = ["evidence_kind", "observed_role", "observed_state", "child_evidence_digest", ...REF_ARMS];
const sameSession = (a: string, b: string) => ["org_id", "agent_id", "session_id"].map(k=>`${a}.${k} IS ${b}.${k}`).join(" AND ");

// The closed nine-arm projection is local ledger SQL, not a polymorphic authority table.
function refProjection(rank: number, kind: string, role: string, state: string, digest: string,
  ids: Readonly<Partial<Record<typeof REF_ARMS[number], string>>>, key1: string, key2 = "''"): string {
  return `${rank} AS kind_rank, ${key1} AS key1, ${key2} AS key2, '${kind}' AS evidence_kind,
    '${role}' AS observed_role, ${state} AS observed_state, ${digest} AS child_evidence_digest,
    ${REF_ARMS.map(k=>`${ids[k]??"NULL"} AS ${k}`).join(", ")}`;
}
const RAW_REF_PARENTS = [
  `SELECT ${refProjection(0,"LAZY_STARTUP","ATTEMPT","p.state","p.immutable_input_digest",{lazy_startup_id:"p.lazy_startup_id"},"p.lazy_startup_id")}
    FROM platform_session_lazy_startups p WHERE ${sameSession("p","NEW")} AND p.lazy_startup_id IS NEW.lazy_startup_id`,
  `SELECT ${refProjection(1,"LAZY_RECOVERY","RECOVERY","p.state||':'||p.outcome","p.immutable_input_digest",{lazy_recovery_operation_id:"p.recovery_operation_id"},"p.recovery_operation_id")}
    FROM platform_session_lazy_startup_recoveries p WHERE ${sameSession("p","NEW")} AND p.recovery_operation_id IS NEW.lazy_recovery_operation_id`,
  `SELECT ${refProjection(2,"ROUTE_STARTUP","ATTEMPT","p.phase","p.immutable_input_digest",{route_startup_route_id:"p.route_id"},"p.route_id")}
    FROM prepared_route_startups p WHERE ${sameSession("p","NEW")} AND p.route_id IS NEW.route_startup_route_id`,
  ...(["RESTORE","CAPTURE"] as const).map((kind,i)=>`SELECT ${refProjection(3+i,"WORKSPACE_"+kind,kind,"p.state","p.immutable_input_digest",{workspace_operation_id:"p.operation_id"},"p.operation_id")}
    FROM workspace_operations p WHERE ${sameSession("p","NEW")} AND p.operation_id IS NEW.workspace_operation_id AND p.kind='${kind}'`),
  `SELECT ${refProjection(5,"PREPARED_CLEANUP_ROUTE","CLEANUP","p.state","o.immutable_input_digest",{prepared_cleanup_operation_id:"p.recovery_operation_id",prepared_cleanup_route_id:"p.route_id"},"p.recovery_operation_id","p.route_id")}
    FROM prepared_route_startup_cleanup_routes p JOIN prepared_route_startup_cleanup_operations o ON o.recovery_operation_id IS p.recovery_operation_id
    WHERE ${sameSession("p","NEW")} AND p.recovery_operation_id IS NEW.prepared_cleanup_operation_id AND p.route_id IS NEW.prepared_cleanup_route_id AND o.state='COMPLETED'`,
  `SELECT ${refProjection(6,"RESTORE_CRASH_RECOVERY","RECOVERY","p.state||':'||p.terminal_restore_result","p.immutable_input_digest",{restore_crash_recovery_operation_id:"p.restore_recovery_operation_id"},"p.restore_recovery_operation_id")}
    FROM prepared_restore_crash_recoveries p WHERE ${sameSession("p","NEW")} AND p.restore_recovery_operation_id IS NEW.restore_crash_recovery_operation_id`,
  `SELECT ${refProjection(7,"STARTUP_ORPHAN_TOMBSTONE","ORPHAN","p.state","p.immutable_input_digest",{startup_orphan_recovery_operation_id:"p.orphan_recovery_operation_id"},"p.orphan_recovery_operation_id")}
    FROM startup_orphan_recovery p WHERE ${sameSession("p","NEW")} AND p.orphan_recovery_operation_id IS NEW.startup_orphan_recovery_operation_id`,
  `SELECT ${refProjection(8,"FAILED_RECOVERY","RECOVERY","p.state","p.immutable_input_digest",{failed_recovery_operation_id:"p.recovery_operation_id"},"p.recovery_operation_id")}
    FROM platform_session_lifecycle_recovery_operations p WHERE ${sameSession("p","NEW")} AND p.recovery_operation_id IS NEW.failed_recovery_operation_id`,
].join("\nUNION ALL\n");

const BOUNDARY_CONTEXT = `SELECT m.org_id,m.agent_id,m.session_id,m.turn_id AS publisher,
  NEW.source_lifecycle_state AS source_state, lr.recovery_operation_id AS lazy_recovery_id,
  l.lazy_startup_id, f.recovery_operation_id AS failed_recovery_id,
  CASE WHEN NEW.source_lifecycle_state='RESTORING' THEN l.route_id ELSE f.prepared_route_id END AS route_id,
  CASE WHEN NEW.source_lifecycle_state='RESTORING' THEN l.workspace_restore_operation_id ELSE f.workspace_restore_operation_id END AS restore_id,
  CASE WHEN NEW.source_lifecycle_state='RESTORING' THEN l.source_workspace_version ELSE f.source_workspace_version END AS source_workspace_version
FROM mutations m
LEFT JOIN platform_session_lazy_startup_recoveries lr ON ${sameSession("lr","m")} AND lr.admin_operation_id IS m.turn_id
LEFT JOIN platform_session_lazy_startups l ON ${sameSession("l","lr")} AND l.lazy_startup_id IS lr.lazy_startup_id
LEFT JOIN platform_session_lifecycle_recovery_operations f ON ${sameSession("f","m")} AND f.admin_operation_id IS m.turn_id
WHERE ${sameSession("m","NEW")} AND m.turn_id IS NEW.reconciliation_id`;
const EXPECTED_REFS = [
  `SELECT ${refProjection(0,"LAZY_STARTUP","ATTEMPT","p.state","p.immutable_input_digest",{lazy_startup_id:"p.lazy_startup_id"},"p.lazy_startup_id")}
    FROM context c JOIN platform_session_lazy_startups p ON ${sameSession("p","c")} AND p.lazy_startup_id IS c.lazy_startup_id WHERE c.source_state='RESTORING'`,
  `SELECT ${refProjection(1,"LAZY_RECOVERY","RECOVERY","p.state||':'||p.outcome","p.immutable_input_digest",{lazy_recovery_operation_id:"p.recovery_operation_id"},"p.recovery_operation_id")}
    FROM context c JOIN platform_session_lazy_startup_recoveries p ON ${sameSession("p","c")} AND p.recovery_operation_id IS c.lazy_recovery_id WHERE c.source_state='RESTORING'`,
  `SELECT ${refProjection(2,"ROUTE_STARTUP","ATTEMPT","p.phase","p.immutable_input_digest",{route_startup_route_id:"p.route_id"},"p.route_id")}
    FROM context c JOIN prepared_route_startups p ON ${sameSession("p","c")} AND p.route_id IS c.route_id`,
  `SELECT ${refProjection(3,"WORKSPACE_RESTORE","RESTORE","p.state","p.immutable_input_digest",{workspace_operation_id:"p.operation_id"},"p.operation_id")}
    FROM context c JOIN workspace_operations p ON ${sameSession("p","c")} AND p.operation_id IS c.restore_id AND p.kind='RESTORE'`,
  `SELECT ${refProjection(4,"WORKSPACE_CAPTURE","CAPTURE","p.state","p.immutable_input_digest",{workspace_operation_id:"p.operation_id"},"p.operation_id")}
    FROM context c JOIN platform_session_workspace_versions v ON ${sameSession("v","c")} AND v.workspace_version IS c.source_workspace_version
    JOIN workspace_operations p ON ${sameSession("p","c")} AND p.mutation_id IS v.publication_mutation_id AND p.kind='CAPTURE'`,
  `SELECT ${refProjection(5,"PREPARED_CLEANUP_ROUTE","CLEANUP","p.state","o.immutable_input_digest",{prepared_cleanup_operation_id:"p.recovery_operation_id",prepared_cleanup_route_id:"p.route_id"},"p.recovery_operation_id","p.route_id")}
    FROM context c JOIN prepared_route_startup_cleanup_routes p ON ${sameSession("p","c")} AND p.route_id IS c.route_id
    JOIN prepared_route_startup_cleanup_operations o ON o.recovery_operation_id IS p.recovery_operation_id WHERE c.source_state='RESTORING'`,
  `SELECT ${refProjection(6,"RESTORE_CRASH_RECOVERY","RECOVERY","p.state||':'||p.terminal_restore_result","p.immutable_input_digest",{restore_crash_recovery_operation_id:"p.restore_recovery_operation_id"},"p.restore_recovery_operation_id")}
    FROM context c JOIN prepared_restore_crash_recoveries p ON ${sameSession("p","c")} AND p.route_id IS c.route_id WHERE c.source_state='RESTORING'`,
  `SELECT ${refProjection(7,"STARTUP_ORPHAN_TOMBSTONE","ORPHAN","p.state","p.immutable_input_digest",{startup_orphan_recovery_operation_id:"p.orphan_recovery_operation_id"},"p.orphan_recovery_operation_id")}
    FROM context c JOIN startup_orphan_recovery p ON ${sameSession("p","c")} AND p.route_id IS c.route_id WHERE c.source_state='RESTORING'`,
  `SELECT ${refProjection(8,"FAILED_RECOVERY","RECOVERY","p.state","p.immutable_input_digest",{failed_recovery_operation_id:"p.recovery_operation_id"},"p.recovery_operation_id")}
    FROM context c JOIN platform_session_lifecycle_recovery_operations p ON ${sameSession("p","c")} AND p.recovery_operation_id IS c.failed_recovery_id WHERE c.source_state='FAILED'`,
].join("\nUNION ALL\n");
const EXACT_REFS_CTE = `WITH context AS (${BOUNDARY_CONTEXT}), expected AS (${EXPECTED_REFS}),
  numbered AS (SELECT row_number() OVER (ORDER BY kind_rank,key1 COLLATE BINARY,key2 COLLATE BINARY)-1 AS ordinal,
    ${REF_PAYLOAD.join(",")} FROM expected)`;
const ACTUAL_REFS = `SELECT ordinal,${REF_PAYLOAD.join(",")} FROM platform_session_lifecycle_reconciliation_refs r
  WHERE ${sameSession("r","NEW")} AND r.reconciliation_id IS NEW.reconciliation_id`;
const SAME_SOURCE = ["cwd","agent_env_json","workspace_version","workspace_manifest_id","transcript_version","committed_transcript_head"];

const RECONCILIATION_REF_BIRTH = object("trigger","platform_session_lifecycle_reconciliation_ref_birth","platform_session_lifecycle_reconciliation_refs",`CREATE TRIGGER platform_session_lifecycle_reconciliation_ref_birth
BEFORE INSERT ON platform_session_lifecycle_reconciliation_refs
WHEN EXISTS (SELECT 1 FROM platform_session_lifecycle_reconciliations a WHERE ${sameSession("a","NEW")} AND a.reconciliation_id IS NEW.reconciliation_id)
  OR EXISTS (SELECT 1 FROM platform_session_lifecycle_reconciliation_refs r WHERE ${sameSession("r","NEW")} AND r.reconciliation_id IS NEW.reconciliation_id AND r.ordinal IS NEW.ordinal)
  OR NOT EXISTS (SELECT 1 FROM platform_session_execution p WHERE ${sameSession("p","NEW")} AND p.last_lifecycle_reconciliation_id IS NEW.reconciliation_id)
  OR (SELECT count(*) FROM (${RAW_REF_PARENTS}) parent WHERE ${REF_PAYLOAD.map(k=>`parent.${k} IS NEW.${k}`).join(" AND ")}) IS NOT 1
BEGIN SELECT RAISE(ABORT,'reconciliation ref is sealed, replaced or differs from its exact typed parent'); END`);

const RECONCILIATION_BIRTH = object("trigger","platform_session_lifecycle_reconciliation_birth","platform_session_lifecycle_reconciliations",`CREATE TRIGGER platform_session_lifecycle_reconciliation_birth
BEFORE INSERT ON platform_session_lifecycle_reconciliations
WHEN EXISTS (SELECT 1 FROM platform_session_lifecycle_reconciliations a WHERE a.rowid IS NEW.rowid
  OR a.reconciliation_id IS NEW.reconciliation_id OR (${sameSession("a","NEW")} AND a.target_row_version IS NEW.target_row_version))
  OR NEW.created_at_ms IS NOT ${NOW}
  OR NOT EXISTS (
    SELECT 1 FROM platform_session_execution p JOIN mutations m ON ${sameSession("m","p")} AND m.turn_id IS NEW.reconciliation_id
    JOIN platform_authority_state authority ON authority.singleton=1
    WHERE ${sameSession("p","NEW")} AND p.last_lifecycle_reconciliation_id IS NEW.reconciliation_id
      AND p.lifecycle_state IS NEW.target_lifecycle_state AND p.row_version IS NEW.target_row_version
      AND m.kind='ADMIN' AND m.phase='EXCLUSIVE' AND m.status='RUNNING' AND m.scope_claim_id IS NULL
      AND m.expected_lifecycle_state IS NEW.source_lifecycle_state AND m.expected_row_version IS NEW.source_row_version
      AND m.expected_previous_reconciliation_id IS NEW.previous_reconciliation_id
      AND m.lease_deadline_at_ms>${NOW} AND p.current_turn_id IS NULL AND p.current_route_id IS NULL
      AND p.workspace_version IS m.workspace_base_version AND p.workspace_manifest_id IS m.workspace_base_manifest_id
      AND p.transcript_version IS m.transcript_base_version AND p.committed_transcript_head IS m.transcript_base_head
      AND (
        (NEW.source_lifecycle_state='RESTORING' AND m.purpose='SESSION_LAZY_RECOVERY'
          AND p.current_admin_operation_id IS NULL AND p.prepared_route_id IS NULL AND p.admission_state='OPEN'
          AND EXISTS (SELECT 1 FROM platform_session_lazy_startup_recoveries recovery
            JOIN platform_session_lazy_startups lazy ON ${sameSession("lazy","recovery")} AND lazy.lazy_startup_id IS recovery.lazy_startup_id
            JOIN mutations source_turn ON ${sameSession("source_turn","lazy")} AND source_turn.turn_id IS lazy.turn_id
            JOIN route_generations g ON ${sameSession("g","lazy")} AND g.route_id IS lazy.route_id
            JOIN route_batches b ON b.batch_id IS lazy.batch_id
            JOIN route_scopes scope ON scope.scope_id IS lazy.scope_id
            JOIN prepared_route_startups startup ON ${sameSession("startup","lazy")} AND startup.route_id IS lazy.route_id
            JOIN workspace_operations w ON ${sameSession("w","lazy")} AND w.operation_id IS lazy.workspace_restore_operation_id
            WHERE ${sameSession("recovery","m")} AND recovery.admin_operation_id IS m.turn_id
              AND recovery.source_turn_id IS lazy.turn_id AND lazy.current_recovery_operation_id IS recovery.recovery_operation_id
              AND recovery.expected_restoring_row_version IS m.expected_row_version
              AND recovery.expected_prepared_route_id IS lazy.route_id AND recovery.expected_route_generation IS lazy.generation
              AND recovery.expected_batch_id IS lazy.batch_id AND recovery.owner_deployment_epoch IS authority.deployment_epoch
              AND recovery.lease_verifier IS m.lease_verifier AND recovery.lease_deadline_at_ms IS m.lease_deadline_at_ms
              AND recovery.state='COMPLETED' AND recovery.outcome='RECONCILED_FAILED' AND lazy.state='RECONCILED_FAILED'
              AND source_turn.kind='TURN' AND source_turn.status NOT IN ('RUNNING','COMMITTING')
              AND g.state='FAILED' AND startup.phase='FAILED' AND b.state='ABORTED'
              AND scope.scope_kind='SESSION_LAZY' AND scope.epoch=lazy.scope_epoch+1 AND scope.state='IDLE' AND scope.current_batch_id IS NULL
              AND w.kind='RESTORE' AND w.state IN ('SUCCEEDED','FAILED','EXPIRED','ABORTED')
              AND p.cwd IS lazy.source_cwd AND p.agent_env_json IS lazy.source_agent_env_json
              AND p.workspace_version IS lazy.source_workspace_version AND p.workspace_manifest_id IS lazy.source_workspace_manifest_id
              AND NOT EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_routes child
                JOIN prepared_route_startup_cleanup_operations parent ON parent.recovery_operation_id IS child.recovery_operation_id
                WHERE ${sameSession("child","lazy")} AND child.route_id IS lazy.route_id AND (child.state<>'COMPLETED' OR parent.state<>'COMPLETED'))))
        OR (NEW.source_lifecycle_state='FAILED' AND m.purpose='RESTORE'
          AND p.current_admin_operation_id IS m.turn_id AND p.admission_state='DRAINING'
          AND EXISTS (SELECT 1 FROM platform_session_lifecycle_recovery_operations recovery
            JOIN route_generations g ON ${sameSession("g","recovery")} AND g.route_id IS recovery.prepared_route_id
            JOIN route_batches b ON b.batch_id IS recovery.batch_id
            JOIN route_scopes scope ON scope.scope_id IS recovery.scope_id
            JOIN prepared_route_startups startup ON ${sameSession("startup","recovery")} AND startup.route_id IS recovery.prepared_route_id
            JOIN workspace_operations w ON ${sameSession("w","recovery")} AND w.operation_id IS recovery.workspace_restore_operation_id
            JOIN platform_session_lifecycle_reconciliations previous ON ${sameSession("previous","recovery")} AND previous.reconciliation_id IS recovery.expected_previous_reconciliation_id
            WHERE ${sameSession("recovery","m")} AND recovery.admin_operation_id IS m.turn_id
              AND recovery.state='RUNNING' AND recovery.expected_failed_row_version IS m.expected_row_version
              AND recovery.expected_previous_reconciliation_id IS m.expected_previous_reconciliation_id
              AND previous.target_lifecycle_state='FAILED' AND previous.target_row_version<m.expected_row_version
              AND recovery.owner_deployment_epoch IS authority.deployment_epoch
              AND recovery.lease_verifier IS m.lease_verifier AND recovery.lease_deadline_at_ms IS m.lease_deadline_at_ms
              AND p.prepared_route_id IS recovery.prepared_route_id AND p.current_generation IS NULL
              AND p.cwd IS recovery.source_cwd AND p.agent_env_json IS recovery.source_agent_env_json
              AND p.workspace_version IS recovery.source_workspace_version AND p.workspace_manifest_id IS recovery.source_workspace_manifest_id
              AND scope.scope_kind='SESSION_LAZY' AND scope.state='PREPARING' AND scope.epoch IS recovery.scope_epoch AND scope.current_batch_id IS recovery.batch_id
              AND b.batch_kind='FAILED_RECOVERY' AND b.state='PREPARED' AND b.declared_member_count=1
              AND g.state='PREPARED' AND g.batch_member_ordinal=0 AND g.failed_recovery_operation_id IS recovery.recovery_operation_id
              AND (SELECT count(*) FROM route_generations member WHERE member.batch_id IS b.batch_id)=1
              AND startup.phase='INTENDED' AND startup.failed_recovery_operation_id IS recovery.recovery_operation_id
              AND w.kind='RESTORE' AND w.state='RUNNING' AND w.mutation_id IS m.turn_id))
      ))
  OR NEW.declared_ref_count IS NOT (SELECT count(*) FROM platform_session_lifecycle_reconciliation_refs r WHERE ${sameSession("r","NEW")} AND r.reconciliation_id IS NEW.reconciliation_id)
  OR EXISTS (${EXACT_REFS_CTE} SELECT * FROM numbered EXCEPT ${ACTUAL_REFS})
  OR EXISTS (${EXACT_REFS_CTE} ${ACTUAL_REFS} EXCEPT SELECT * FROM numbered)
BEGIN SELECT RAISE(ABORT,'reconciliation aggregate is not the selected exact FAILED boundary'); END`);

const RECONCILIATION_TERMINALIZE = object("trigger","platform_session_lifecycle_reconciliation_enter_terminalize_admin","platform_session_lifecycle_reconciliations",`CREATE TRIGGER platform_session_lifecycle_reconciliation_enter_terminalize_admin
AFTER INSERT ON platform_session_lifecycle_reconciliations
BEGIN
  SELECT CASE WHEN NEW.rowid<=0 THEN RAISE(ABORT,'reconciliation storage rowid must be positive') END;
  UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW}
    WHERE ${sameSession("mutations","NEW")} AND turn_id IS NEW.reconciliation_id AND kind='ADMIN'
      AND purpose='SESSION_LAZY_RECOVERY' AND status='RUNNING' AND NEW.source_lifecycle_state='RESTORING';
  SELECT CASE WHEN NEW.source_lifecycle_state='RESTORING' AND changes()<>1 THEN RAISE(ABORT,'reconciliation Admin terminal CAS failed') END;
END`);
const RECONCILIATION_SELECTOR = object("trigger","platform_session_lifecycle_reconciliation_selector_chain","platform_session_execution",`CREATE TRIGGER platform_session_lifecycle_reconciliation_selector_chain
BEFORE UPDATE ON platform_session_execution
WHEN CASE WHEN (OLD.lifecycle_state='FAILED') IS NOT (NEW.lifecycle_state='FAILED') THEN NOT (
  OLD.lifecycle_state IN ('RESTORING','FAILED') AND NEW.lifecycle_state IN ('RESTORING','FAILED')
  AND OLD.current_turn_id IS NULL AND NEW.current_turn_id IS NULL AND OLD.current_admin_operation_id IS NOT NULL
  AND NEW.last_lifecycle_reconciliation_id IS OLD.current_admin_operation_id AND NEW.last_lifecycle_reconciliation_id IS NOT OLD.last_lifecycle_reconciliation_id
  AND OLD.row_version<9223372036854775807 AND NEW.row_version=OLD.row_version+1
  AND ${SAME_SOURCE.map(k=>`NEW.${k} IS OLD.${k}`).join(" AND ")}
  AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL
  AND NOT EXISTS (SELECT 1 FROM platform_session_lifecycle_reconciliations a WHERE ${sameSession("a","OLD")} AND a.reconciliation_id IS NEW.last_lifecycle_reconciliation_id)
  AND EXISTS (SELECT 1 FROM mutations m WHERE ${sameSession("m","OLD")} AND m.turn_id IS OLD.current_admin_operation_id
    AND m.kind='ADMIN' AND m.phase='EXCLUSIVE' AND m.status='RUNNING' AND m.scope_claim_id IS NULL
    AND m.expected_lifecycle_state IS OLD.lifecycle_state AND m.expected_row_version IS OLD.row_version
    AND m.expected_previous_reconciliation_id IS OLD.last_lifecycle_reconciliation_id AND m.lease_deadline_at_ms>${NOW}
    AND ((OLD.lifecycle_state='RESTORING' AND m.purpose='SESSION_LAZY_RECOVERY' AND NEW.admission_state='OPEN'
      AND NEW.current_admin_operation_id IS NULL AND NEW.prepared_route_id IS NULL AND NEW.next_generation IS OLD.next_generation)
    OR (OLD.lifecycle_state='FAILED' AND m.purpose='RESTORE' AND NEW.admission_state='DRAINING'
      AND NEW.current_admin_operation_id IS OLD.current_admin_operation_id
      AND EXISTS (SELECT 1 FROM platform_session_lifecycle_recovery_operations r WHERE ${sameSession("r","OLD")}
        AND r.admin_operation_id IS m.turn_id AND NEW.prepared_route_id IS r.prepared_route_id
        AND NEW.next_generation IS OLD.next_generation AND OLD.next_generation=r.route_generation+1))))
) ELSE NEW.last_lifecycle_reconciliation_id IS NOT OLD.last_lifecycle_reconciliation_id END
BEGIN SELECT RAISE(ABORT,'reconciliation selector chain is not an exact FAILED boundary'); END`);

export const SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS: readonly SessionLifecycleSchemaObjectV12[] = Object.freeze([
  object("table", "platform_session_lazy_startups", "platform_session_lazy_startups", `CREATE TABLE platform_session_lazy_startups (
  lazy_startup_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(lazy_startup_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(lazy_startup_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  turn_id TEXT COLLATE BINARY NOT NULL,
  source_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (source_lifecycle_state IN ('NEW', 'WARM', 'COLD', 'EXPIRED')),
  source_row_version INTEGER NOT NULL CHECK (source_row_version >= 0),
  restoring_row_version INTEGER NOT NULL CHECK (restoring_row_version >= 1),
  source_workspace_version INTEGER NOT NULL CHECK (source_workspace_version >= 0),
  source_workspace_manifest_id TEXT COLLATE BINARY,
  source_cwd TEXT COLLATE BINARY NOT NULL,
  source_agent_env_json TEXT COLLATE BINARY NOT NULL,
  source_context_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_context_digest AS BLOB)) = 64 AND source_context_digest NOT GLOB '*[^0-9a-f]*' AND instr(source_context_digest, char(0)) = 0),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY NOT NULL,
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*' AND instr(base_image_digest, char(0)) = 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind = 'SESSION_LAZY'),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind = 'SESSION_LAZY'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count >= 1),
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  workspace_restore_operation_id TEXT COLLATE BINARY NOT NULL,
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  current_recovery_operation_id TEXT COLLATE BINARY,
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'ATTACHED', 'RECOVERY_REQUIRED', 'RECOVERING', 'RECOVERED_SOURCE', 'RECONCILED_FAILED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  recovery_required_at_ms INTEGER CHECK (recovery_required_at_ms IS NULL OR recovery_required_at_ms >= 0),
  terminal_at_ms INTEGER CHECK (terminal_at_ms IS NULL OR terminal_at_ms >= 0),
  required_running_turn_status TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN 'RUNNING' END
  ) VIRTUAL,
  required_restoring_lifecycle_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state IN ('RUNNING','RECOVERY_REQUIRED','RECOVERING') THEN 'RESTORING' END
  ) VIRTUAL,
  required_current_turn_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN turn_id END
  ) VIRTUAL,
  required_terminal_turn_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state NOT IN ('RUNNING','ATTACHED') THEN turn_id END
  ) VIRTUAL,
  required_ownerless_restoring_session_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RECOVERY_REQUIRED' THEN session_id END
  ) VIRTUAL,
  required_running_recovery_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RECOVERING' THEN current_recovery_operation_id END
  ) VIRTUAL,
  required_completed_recovery_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state IN ('RECOVERED_SOURCE','RECONCILED_FAILED') THEN current_recovery_operation_id END
  ) VIRTUAL,
  FOREIGN KEY (turn_id, required_running_turn_status)
    REFERENCES mutations(turn_id, status) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_restoring_lifecycle_state)
    REFERENCES platform_session_execution(org_id, agent_id, session_id, lifecycle_state)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (required_terminal_turn_id)
    REFERENCES mutations(terminal_turn_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_current_turn_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id, current_turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_ownerless_restoring_session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id, ownerless_restoring_session_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_running_recovery_id)
    REFERENCES platform_session_lazy_startup_recoveries(org_id, agent_id, session_id, running_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_completed_recovery_id)
    REFERENCES platform_session_lazy_startup_recoveries(org_id, agent_id, session_id, completed_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (org_id, agent_id, session_id, lazy_startup_id, state),
  UNIQUE (org_id, agent_id, session_id, turn_id),
  UNIQUE (org_id, agent_id, session_id, lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, base_image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version, source_workspace_manifest_id)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version, workspace_manifest_id),
  FOREIGN KEY (org_id, agent_id, session_id, turn_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation),
  FOREIGN KEY (scope_id, scope_kind, org_id, agent_id, session_id)
    REFERENCES route_scopes(scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, lazy_startup_id, current_recovery_operation_id)
    REFERENCES platform_session_lazy_startup_recoveries(org_id, agent_id, session_id, lazy_startup_id, recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, lazy_startup_id)
    REFERENCES route_batches(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, session_lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    REFERENCES route_generations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, workspace_restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (source_row_version < 9223372036854775807 AND restoring_row_version = source_row_version + 1),
  CHECK (declared_member_count = 1 AND batch_member_ordinal = 0),
  CHECK (
    (source_lifecycle_state IN ('NEW', 'EXPIRED') AND source_workspace_manifest_id IS NULL)
    OR (source_lifecycle_state IN ('WARM', 'COLD') AND source_workspace_manifest_id IS NOT NULL)
  ),
  CHECK (
    (state IN ('RUNNING', 'ATTACHED', 'RECOVERY_REQUIRED') AND current_recovery_operation_id IS NULL)
    OR (state IN ('RECOVERING', 'RECOVERED_SOURCE', 'RECONCILED_FAILED') AND current_recovery_operation_id IS NOT NULL)
  ),
  CHECK (
    (state = 'RUNNING' AND recovery_required_at_ms IS NULL AND terminal_at_ms IS NULL)
    OR (state = 'ATTACHED' AND recovery_required_at_ms IS NULL AND terminal_at_ms IS NOT NULL)
    OR (state IN ('RECOVERY_REQUIRED', 'RECOVERING') AND recovery_required_at_ms IS NOT NULL AND terminal_at_ms IS NULL)
    OR (state IN ('RECOVERED_SOURCE', 'RECONCILED_FAILED') AND recovery_required_at_ms IS NOT NULL AND terminal_at_ms IS NOT NULL)
  ),
  CHECK (recovery_required_at_ms IS NULL OR recovery_required_at_ms >= created_at_ms),
  CHECK (terminal_at_ms IS NULL OR (terminal_at_ms >= created_at_ms AND (recovery_required_at_ms IS NULL OR terminal_at_ms >= recovery_required_at_ms)))
) STRICT`),
  object("table", "platform_session_lazy_startup_recoveries", "platform_session_lazy_startup_recoveries", `CREATE TABLE platform_session_lazy_startup_recoveries (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(recovery_operation_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  lazy_startup_id TEXT COLLATE BINARY NOT NULL,
  source_turn_id TEXT COLLATE BINARY NOT NULL,
  admin_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_restoring_row_version INTEGER NOT NULL CHECK (expected_restoring_row_version >= 1),
  expected_prepared_route_id TEXT COLLATE BINARY NOT NULL,
  expected_route_generation INTEGER NOT NULL CHECK (expected_route_generation >= 1),
  expected_batch_id TEXT COLLATE BINARY NOT NULL,
  service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(service_principal_id, char(0)) = 0),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(reason, char(0)) = 0),
  owner_epoch INTEGER NOT NULL CHECK (owner_epoch >= 1),
  owner_deployment_epoch INTEGER NOT NULL CHECK (owner_deployment_epoch >= 1),
  lease_owner_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(lease_owner_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(lease_owner_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  outcome TEXT COLLATE BINARY CHECK (outcome IS NULL OR outcome IN ('RECOVERED_SOURCE', 'RECONCILED_FAILED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  running_admin_operation_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN admin_operation_id END
  ) VIRTUAL,
  required_admin_status TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN 'RUNNING' ELSE 'COMMITTED' END
  ) VIRTUAL,
  required_lazy_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN 'RECOVERING' ELSE outcome END
  ) VIRTUAL,
  running_recovery_operation_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN recovery_operation_id END
  ) VIRTUAL,
  completed_recovery_operation_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='COMPLETED' THEN recovery_operation_id END
  ) VIRTUAL,
  UNIQUE (org_id, agent_id, session_id, running_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, completed_recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, lazy_startup_id, required_lazy_state)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, lazy_startup_id, state)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (org_id, agent_id, session_id, lazy_startup_id, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, admin_operation_id, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, running_admin_operation_id),
  FOREIGN KEY (admin_operation_id, required_admin_status)
    REFERENCES mutations(turn_id, status) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id, lease_verifier, lease_deadline_at_ms)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id, lease_verifier, lease_deadline_at_ms)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (org_id, agent_id, session_id, lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, source_turn_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, expected_prepared_route_id, expected_route_generation)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation),
  FOREIGN KEY (org_id, agent_id, session_id, expected_batch_id)
    REFERENCES route_batches(org_id, agent_id, session_id, batch_id),
  CHECK ((state = 'RUNNING' AND outcome IS NULL AND completed_at_ms IS NULL) OR (state = 'COMPLETED' AND outcome IS NOT NULL AND completed_at_ms IS NOT NULL)),
  CHECK (completed_at_ms IS NULL OR completed_at_ms >= created_at_ms)
) STRICT`),
  object("table", "platform_session_lifecycle_reconciliations", "platform_session_lifecycle_reconciliations", `CREATE TABLE platform_session_lifecycle_reconciliations (
  reconciliation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reconciliation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(reconciliation_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  previous_reconciliation_id TEXT COLLATE BINARY,
  source_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (source_lifecycle_state IN ('RESTORING', 'FAILED')),
  source_row_version INTEGER NOT NULL CHECK (source_row_version >= 0),
  target_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (target_lifecycle_state IN ('FAILED', 'RESTORING')),
  target_row_version INTEGER NOT NULL CHECK (target_row_version >= 1),
  reason_code TEXT COLLATE BINARY NOT NULL CHECK (reason_code IN ('SESSION_LAZY_NO_HONEST_SOURCE', 'TRUSTED_RECOVERY_SOURCE_ACCEPTED')),
  declared_ref_count INTEGER NOT NULL CHECK (declared_ref_count >= 1),
  evidence_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(evidence_digest AS BLOB)) = 64 AND evidence_digest NOT GLOB '*[^0-9a-f]*' AND instr(evidence_digest, char(0)) = 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  UNIQUE (org_id, agent_id, session_id, reconciliation_id),
  UNIQUE (org_id, agent_id, session_id, target_row_version),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),
  FOREIGN KEY (org_id, agent_id, session_id, reconciliation_id, source_lifecycle_state, source_row_version)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id, expected_lifecycle_state, expected_row_version),
  CHECK (previous_reconciliation_id IS NULL OR previous_reconciliation_id <> reconciliation_id),
  CHECK (source_row_version < 9223372036854775807 AND target_row_version = source_row_version + 1),
  CHECK (
    (source_lifecycle_state = 'RESTORING' AND target_lifecycle_state = 'FAILED' AND reason_code = 'SESSION_LAZY_NO_HONEST_SOURCE')
    OR (source_lifecycle_state = 'FAILED' AND target_lifecycle_state = 'RESTORING' AND reason_code = 'TRUSTED_RECOVERY_SOURCE_ACCEPTED')
  )
) STRICT`),
  object("table", "platform_session_lifecycle_reconciliation_refs", "platform_session_lifecycle_reconciliation_refs", `CREATE TABLE platform_session_lifecycle_reconciliation_refs (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  reconciliation_id TEXT COLLATE BINARY NOT NULL,
  ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
  evidence_kind TEXT COLLATE BINARY NOT NULL,
  observed_role TEXT COLLATE BINARY NOT NULL,
  observed_state TEXT COLLATE BINARY NOT NULL,
  child_evidence_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(child_evidence_digest AS BLOB)) = 64 AND child_evidence_digest NOT GLOB '*[^0-9a-f]*' AND instr(child_evidence_digest, char(0)) = 0),
  lazy_startup_id TEXT COLLATE BINARY,
  lazy_recovery_operation_id TEXT COLLATE BINARY,
  route_startup_route_id TEXT COLLATE BINARY,
  workspace_operation_id TEXT COLLATE BINARY,
  prepared_cleanup_operation_id TEXT COLLATE BINARY,
  prepared_cleanup_route_id TEXT COLLATE BINARY,
  restore_crash_recovery_operation_id TEXT COLLATE BINARY,
  startup_orphan_recovery_operation_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id, reconciliation_id, ordinal),
  FOREIGN KEY (org_id, agent_id, session_id, reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, lazy_startup_id),
  FOREIGN KEY (org_id, agent_id, session_id, lazy_recovery_operation_id)
    REFERENCES platform_session_lazy_startup_recoveries(org_id, agent_id, session_id, recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_startup_route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, prepared_cleanup_operation_id, prepared_cleanup_route_id)
    REFERENCES prepared_route_startup_cleanup_routes(org_id, agent_id, session_id, recovery_operation_id, route_id),
  FOREIGN KEY (prepared_cleanup_operation_id)
    REFERENCES prepared_route_startup_cleanup_operations(recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_crash_recovery_operation_id)
    REFERENCES prepared_restore_crash_recoveries(org_id, agent_id, session_id, restore_recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, startup_orphan_recovery_operation_id)
    REFERENCES startup_orphan_recovery(org_id, agent_id, session_id, orphan_recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, recovery_operation_id),
  CHECK (
    (evidence_kind = 'LAZY_STARTUP' AND observed_role = 'ATTEMPT'
      AND observed_state IN ('RECONCILED_FAILED')
      AND lazy_startup_id IS NOT NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'LAZY_RECOVERY' AND observed_role = 'RECOVERY'
      AND observed_state IN ('COMPLETED:RECONCILED_FAILED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NOT NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'ROUTE_STARTUP' AND observed_role = 'ATTEMPT'
      AND observed_state IN ('FAILED', 'INTENDED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NOT NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'WORKSPACE_RESTORE' AND observed_role = 'RESTORE'
      AND observed_state IN ('SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED', 'RUNNING')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NOT NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'WORKSPACE_CAPTURE' AND observed_role = 'CAPTURE'
      AND observed_state IN ('SUCCEEDED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NOT NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'PREPARED_CLEANUP_ROUTE' AND observed_role = 'CLEANUP'
      AND observed_state IN ('COMPLETED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NOT NULL
      AND prepared_cleanup_route_id IS NOT NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'RESTORE_CRASH_RECOVERY' AND observed_role = 'RECOVERY'
      AND observed_state IN ('COMPLETED:FINISHED', 'COMPLETED:TRUSTED_ABORTED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NOT NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'STARTUP_ORPHAN_TOMBSTONE' AND observed_role = 'ORPHAN'
      AND observed_state IN ('REMOVED', 'ABSENT')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NOT NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'FAILED_RECOVERY' AND observed_role = 'RECOVERY'
      AND observed_state IN ('RUNNING')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NOT NULL)
  )
) STRICT, WITHOUT ROWID`),
  object("table", "platform_session_lifecycle_recovery_operations", "platform_session_lifecycle_recovery_operations", `CREATE TABLE platform_session_lifecycle_recovery_operations (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(recovery_operation_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  admin_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_failed_row_version INTEGER NOT NULL CHECK (expected_failed_row_version >= 1),
  expected_previous_reconciliation_id TEXT COLLATE BINARY NOT NULL,
  source_workspace_version INTEGER NOT NULL CHECK (source_workspace_version >= 0),
  source_workspace_manifest_id TEXT COLLATE BINARY,
  source_cwd TEXT COLLATE BINARY NOT NULL,
  source_agent_env_json TEXT COLLATE BINARY NOT NULL,
  source_context_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_context_digest AS BLOB)) = 64 AND source_context_digest NOT GLOB '*[^0-9a-f]*' AND instr(source_context_digest, char(0)) = 0),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY NOT NULL,
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*' AND instr(base_image_digest, char(0)) = 0),
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind = 'SESSION_LAZY'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind = 'FAILED_RECOVERY'),
  batch_id TEXT COLLATE BINARY NOT NULL,
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count >= 1),
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  prepared_route_id TEXT COLLATE BINARY NOT NULL,
  route_generation INTEGER NOT NULL CHECK (route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  startup_deployment_epoch INTEGER NOT NULL CHECK (startup_deployment_epoch >= 1),
  workspace_restore_operation_id TEXT COLLATE BINARY NOT NULL,
  service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(service_principal_id, char(0)) = 0),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(reason, char(0)) = 0),
  owner_epoch INTEGER NOT NULL CHECK (owner_epoch >= 1),
  owner_deployment_epoch INTEGER NOT NULL CHECK (owner_deployment_epoch >= 1),
  lease_owner_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(lease_owner_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(lease_owner_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  outcome TEXT COLLATE BINARY CHECK (outcome IS NULL OR outcome = 'RESTORED_HOT'),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  running_admin_operation_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN admin_operation_id END
  ) VIRTUAL,
  required_admin_status TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN 'RUNNING' ELSE 'COMMITTED' END
  ) VIRTUAL,
  UNIQUE (org_id, agent_id, session_id, running_admin_operation_id),
  FOREIGN KEY (admin_operation_id, required_admin_status)
    REFERENCES mutations(turn_id, status) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id, lease_verifier, lease_deadline_at_ms)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id, lease_verifier, lease_deadline_at_ms)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, admin_operation_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, base_image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version, source_workspace_manifest_id)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version, workspace_manifest_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (scope_id, scope_kind, org_id, agent_id, session_id)
    REFERENCES route_scopes(scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, recovery_operation_id)
    REFERENCES route_batches(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, failed_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id)
    REFERENCES route_generations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, workspace_restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (declared_member_count = 1 AND batch_member_ordinal = 0),
  CHECK ((state = 'RUNNING' AND outcome IS NULL AND completed_at_ms IS NULL) OR (state = 'COMPLETED' AND outcome IS NOT NULL AND outcome = 'RESTORED_HOT' AND completed_at_ms IS NOT NULL)),
  CHECK (completed_at_ms IS NULL OR completed_at_ms >= created_at_ms)
) STRICT`),
  object("trigger", "platform_session_lazy_startups_no_replace", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_no_replace
BEFORE INSERT ON platform_session_lazy_startups
WHEN EXISTS (SELECT 1 FROM platform_session_lazy_startups AS existing WHERE
  (existing.rowid IS NEW.rowid)
  OR (existing.lazy_startup_id IS NEW.lazy_startup_id)
  OR (existing.org_id IS NEW.org_id AND existing.agent_id IS NEW.agent_id AND existing.session_id IS NEW.session_id AND existing.turn_id IS NEW.turn_id))
BEGIN SELECT RAISE(ABORT, 'lifecycle occupied identity cannot be replaced'); END`),
  object("trigger", "platform_session_lazy_startups_storage_positive", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_storage_positive
AFTER INSERT ON platform_session_lazy_startups
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'lifecycle private storage rowid must be positive'); END`),
  object("trigger", "platform_session_lazy_startups_identity_immutable", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_identity_immutable
BEFORE UPDATE ON platform_session_lazy_startups
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.lazy_startup_id IS NOT OLD.lazy_startup_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.turn_id IS NOT OLD.turn_id
  OR NEW.source_lifecycle_state IS NOT OLD.source_lifecycle_state
  OR NEW.source_row_version IS NOT OLD.source_row_version
  OR NEW.restoring_row_version IS NOT OLD.restoring_row_version
  OR NEW.source_workspace_version IS NOT OLD.source_workspace_version
  OR NEW.source_workspace_manifest_id IS NOT OLD.source_workspace_manifest_id
  OR NEW.source_cwd IS NOT OLD.source_cwd
  OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json
  OR NEW.source_context_digest IS NOT OLD.source_context_digest
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.declared_member_count IS NOT OLD.declared_member_count
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.workspace_restore_operation_id IS NOT OLD.workspace_restore_operation_id
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'lifecycle source identity is immutable'); END`),
  object("trigger", "platform_session_lazy_startups_retained", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_retained
BEFORE DELETE ON platform_session_lazy_startups
BEGIN SELECT RAISE(ABORT, 'lifecycle authority is retained'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_no_replace", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_no_replace
BEFORE INSERT ON platform_session_lazy_startup_recoveries
WHEN EXISTS (SELECT 1 FROM platform_session_lazy_startup_recoveries AS existing WHERE
  (existing.rowid IS NEW.rowid)
  OR (existing.recovery_operation_id IS NEW.recovery_operation_id))
BEGIN SELECT RAISE(ABORT, 'lifecycle occupied identity cannot be replaced'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_storage_positive", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_storage_positive
AFTER INSERT ON platform_session_lazy_startup_recoveries
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'lifecycle private storage rowid must be positive'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_identity_immutable", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_identity_immutable
BEFORE UPDATE ON platform_session_lazy_startup_recoveries
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.lazy_startup_id IS NOT OLD.lazy_startup_id
  OR NEW.source_turn_id IS NOT OLD.source_turn_id
  OR NEW.admin_operation_id IS NOT OLD.admin_operation_id
  OR NEW.expected_restoring_row_version IS NOT OLD.expected_restoring_row_version
  OR NEW.expected_prepared_route_id IS NOT OLD.expected_prepared_route_id
  OR NEW.expected_route_generation IS NOT OLD.expected_route_generation
  OR NEW.expected_batch_id IS NOT OLD.expected_batch_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'lifecycle source identity is immutable'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_retained", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_retained
BEFORE DELETE ON platform_session_lazy_startup_recoveries
BEGIN SELECT RAISE(ABORT, 'lifecycle authority is retained'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_no_replace", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_no_replace
BEFORE INSERT ON platform_session_lifecycle_recovery_operations
WHEN EXISTS (SELECT 1 FROM platform_session_lifecycle_recovery_operations AS existing WHERE
  (existing.rowid IS NEW.rowid)
  OR (existing.recovery_operation_id IS NEW.recovery_operation_id)
  OR (existing.org_id IS NEW.org_id AND existing.agent_id IS NEW.agent_id AND existing.session_id IS NEW.session_id AND existing.admin_operation_id IS NEW.admin_operation_id))
BEGIN SELECT RAISE(ABORT, 'lifecycle occupied identity cannot be replaced'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_storage_positive", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_storage_positive
AFTER INSERT ON platform_session_lifecycle_recovery_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'lifecycle private storage rowid must be positive'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_identity_immutable", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_identity_immutable
BEFORE UPDATE ON platform_session_lifecycle_recovery_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.admin_operation_id IS NOT OLD.admin_operation_id
  OR NEW.expected_failed_row_version IS NOT OLD.expected_failed_row_version
  OR NEW.expected_previous_reconciliation_id IS NOT OLD.expected_previous_reconciliation_id
  OR NEW.source_workspace_version IS NOT OLD.source_workspace_version
  OR NEW.source_workspace_manifest_id IS NOT OLD.source_workspace_manifest_id
  OR NEW.source_cwd IS NOT OLD.source_cwd
  OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json
  OR NEW.source_context_digest IS NOT OLD.source_context_digest
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.declared_member_count IS NOT OLD.declared_member_count
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.prepared_route_id IS NOT OLD.prepared_route_id
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.startup_deployment_epoch IS NOT OLD.startup_deployment_epoch
  OR NEW.workspace_restore_operation_id IS NOT OLD.workspace_restore_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'lifecycle source identity is immutable'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_retained", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_retained
BEFORE DELETE ON platform_session_lifecycle_recovery_operations
BEGIN SELECT RAISE(ABORT, 'lifecycle authority is retained'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_immutable", "platform_session_lifecycle_reconciliations", `CREATE TRIGGER platform_session_lifecycle_reconciliation_immutable
BEFORE UPDATE ON platform_session_lifecycle_reconciliations
BEGIN SELECT RAISE(ABORT, 'sealed reconciliation is immutable'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_retained", "platform_session_lifecycle_reconciliations", `CREATE TRIGGER platform_session_lifecycle_reconciliation_retained
BEFORE DELETE ON platform_session_lifecycle_reconciliations
BEGIN SELECT RAISE(ABORT, 'sealed reconciliation is retained'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_ref_immutable", "platform_session_lifecycle_reconciliation_refs", `CREATE TRIGGER platform_session_lifecycle_reconciliation_ref_immutable
BEFORE UPDATE ON platform_session_lifecycle_reconciliation_refs
BEGIN SELECT RAISE(ABORT, 'reconciliation evidence is immutable'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_ref_retained", "platform_session_lifecycle_reconciliation_refs", `CREATE TRIGGER platform_session_lifecycle_reconciliation_ref_retained
BEFORE DELETE ON platform_session_lifecycle_reconciliation_refs
BEGIN SELECT RAISE(ABORT, 'reconciliation evidence is retained'); END`),
  object('trigger','platform_session_lazy_startups_birth','platform_session_lazy_startups',`CREATE TRIGGER platform_session_lazy_startups_birth
BEFORE INSERT ON platform_session_lazy_startups
WHEN NEW.state IS NOT 'RUNNING' OR NEW.current_recovery_operation_id IS NOT NULL
 OR NEW.recovery_required_at_ms IS NOT NULL OR NEW.terminal_at_ms IS NOT NULL OR NEW.created_at_ms IS NOT ${NOW}
 OR EXISTS (SELECT 1 FROM fleet_scope_command_claim WHERE state='RUNNING')
 OR NOT EXISTS (
  SELECT 1 FROM platform_session_execution p JOIN platform_sessions product ON ${sameSession('product','p')} AND product.status='ACTIVE'
  JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'
  JOIN mutations turn ON ${sameSession('turn','p')} AND turn.turn_id IS NEW.turn_id
  JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.deployment_epoch
  JOIN platform_sandbox_profiles profile ON profile.sandbox_profile_id IS a.active_sandbox_profile_id
    AND profile.sandbox_profile_digest IS a.active_sandbox_profile_digest
  JOIN route_scopes scope ON ${sameSession('scope','p')} AND scope.scope_id IS NEW.scope_id
  JOIN route_batches b ON b.batch_id IS NEW.batch_id
  JOIN route_generations g ON ${sameSession('g','p')} AND g.route_id IS NEW.route_id
  JOIN prepared_route_startups startup ON ${sameSession('startup','p')} AND startup.route_id IS NEW.route_id
  JOIN workspace_operations w ON ${sameSession('w','p')} AND w.operation_id IS NEW.workspace_restore_operation_id
  WHERE ${sameSession('p','NEW')} AND p.current_turn_id IS turn.turn_id AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
    AND p.lifecycle_state IS NEW.source_lifecycle_state AND p.lifecycle_state IN ('NEW','WARM','COLD','EXPIRED')
    AND p.row_version IS NEW.source_row_version AND p.next_generation IS NEW.generation
    AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL
    AND p.workspace_version IS NEW.source_workspace_version AND p.workspace_manifest_id IS NEW.source_workspace_manifest_id
    AND p.cwd IS NEW.source_cwd AND p.agent_env_json IS NEW.source_agent_env_json
    AND turn.kind='TURN' AND turn.status='RUNNING' AND turn.admission_deployment_epoch IS a.deployment_epoch
    AND turn.lease_deadline_at_ms>${NOW} AND turn.route_id IS NULL AND turn.generation IS NULL AND turn.sandbox_instance_id IS NULL
    AND turn.config_version IS NEW.config_version AND turn.configuration_digest IS NEW.configuration_digest AND turn.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND profile.sandbox_profile_id IS NEW.sandbox_profile_id AND profile.sandbox_profile_digest IS NEW.sandbox_profile_digest
    AND profile.base_image_digest IS NEW.base_image_digest
    AND scope.scope_kind='SESSION_LAZY' AND scope.state='IDLE' AND scope.current_batch_id IS NULL
    AND scope.epoch<9223372036854775807 AND NEW.scope_epoch=scope.epoch+1
    AND b.state='PREPARED' AND b.batch_kind='SESSION_LAZY' AND b.session_lazy_startup_id IS NEW.lazy_startup_id
    AND b.declared_member_count=1 AND b.scope_id IS NEW.scope_id AND b.scope_epoch IS NEW.scope_epoch
    AND g.state='PREPARED' AND g.batch_id IS b.batch_id AND g.batch_member_ordinal=0 AND g.generation IS NEW.generation
    AND g.sandbox_instance_id IS NEW.sandbox_instance_id AND g.sandbox_profile_id IS NEW.sandbox_profile_id
    AND g.sandbox_profile_digest IS NEW.sandbox_profile_digest
    AND startup.phase='INTENDED' AND startup.batch_id IS b.batch_id AND startup.session_lazy_startup_id IS NEW.lazy_startup_id
    AND startup.image_digest IS NEW.base_image_digest AND startup.workspace_revision IS NEW.source_workspace_version
    AND startup.workspace_manifest_id IS NEW.source_workspace_manifest_id
    AND w.kind='RESTORE' AND w.state='RUNNING' AND w.mutation_id IS turn.turn_id AND w.target_route_id IS NEW.route_id
    AND w.session_lazy_startup_id IS NEW.lazy_startup_id AND w.expected_workspace_revision IS NEW.source_workspace_version
    AND w.expected_manifest_id IS NEW.source_workspace_manifest_id AND w.restore_destination_root IS startup.workspace_mount_source
    AND (SELECT count(*) FROM route_generations member WHERE member.batch_id IS b.batch_id)=1
 )
BEGIN SELECT RAISE(ABORT,'lazy birth requires its exact current Turn, source and complete prepared graph'); END`),
  object('trigger','platform_session_lazy_startup_recoveries_birth','platform_session_lazy_startup_recoveries',`CREATE TRIGGER platform_session_lazy_startup_recoveries_birth
BEFORE INSERT ON platform_session_lazy_startup_recoveries
WHEN NEW.state IS NOT 'RUNNING' OR NEW.outcome IS NOT NULL OR NEW.completed_at_ms IS NOT NULL
 OR NEW.owner_epoch IS NOT 1 OR NEW.created_at_ms IS NOT ${NOW} OR NEW.lease_deadline_at_ms IS NOT ${NOW}+60000
 OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.admin_operation_id)
 OR EXISTS (SELECT 1 FROM fleet_scope_command_claim WHERE state='RUNNING')
 OR NOT EXISTS (
  SELECT 1 FROM platform_session_execution p JOIN platform_sessions product ON ${sameSession('product','p')} AND product.status='ACTIVE'
  JOIN platform_session_lazy_startups lazy ON ${sameSession('lazy','p')} AND lazy.lazy_startup_id IS NEW.lazy_startup_id
  JOIN mutations source_turn ON ${sameSession('source_turn','lazy')} AND source_turn.turn_id IS lazy.turn_id
  JOIN route_generations g ON ${sameSession('g','lazy')} AND g.route_id IS lazy.route_id
  JOIN route_batches b ON b.batch_id IS lazy.batch_id
  JOIN route_scopes scope ON scope.scope_id IS lazy.scope_id
  JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.owner_deployment_epoch
  WHERE ${sameSession('p','NEW')} AND p.lifecycle_state='RESTORING' AND p.current_turn_id IS NULL
    AND p.current_admin_operation_id IS NEW.admin_operation_id AND p.admission_state='DRAINING'
    AND p.row_version IS NEW.expected_restoring_row_version AND p.prepared_route_id IS NEW.expected_prepared_route_id
    AND p.current_route_id IS NULL AND p.current_generation IS NULL
    AND lazy.state='RECOVERING' AND lazy.current_recovery_operation_id IS NEW.recovery_operation_id
    AND lazy.turn_id IS NEW.source_turn_id AND lazy.route_id IS NEW.expected_prepared_route_id
    AND lazy.generation IS NEW.expected_route_generation AND lazy.batch_id IS NEW.expected_batch_id
    AND source_turn.kind='TURN' AND source_turn.status NOT IN ('RUNNING','COMMITTING')
    AND p.workspace_version IS lazy.source_workspace_version AND p.workspace_manifest_id IS lazy.source_workspace_manifest_id
    AND p.cwd IS lazy.source_cwd AND p.agent_env_json IS lazy.source_agent_env_json
    AND g.state='PREPARED' AND g.generation IS lazy.generation AND g.sandbox_instance_id IS lazy.sandbox_instance_id
    AND g.config_version IS lazy.config_version AND g.configuration_digest IS lazy.configuration_digest AND g.resolved_bundle_digest IS lazy.resolved_bundle_digest
    AND b.state IN ('PREPARED','CLEANING') AND b.batch_kind='SESSION_LAZY' AND b.declared_member_count=1
    AND scope.scope_kind='SESSION_LAZY' AND scope.state='PREPARING' AND scope.epoch IS lazy.scope_epoch AND scope.current_batch_id IS lazy.batch_id
 )
BEGIN SELECT RAISE(ABORT,'lazy recovery birth requires the exact terminal-Turn handoff before Admin birth'); END`),
  RECONCILIATION_REF_BIRTH,
  object('trigger','platform_session_lifecycle_recovery_operations_birth','platform_session_lifecycle_recovery_operations',`CREATE TRIGGER platform_session_lifecycle_recovery_operations_birth
BEFORE INSERT ON platform_session_lifecycle_recovery_operations
WHEN NEW.state IS NOT 'RUNNING' OR NEW.outcome IS NOT NULL OR NEW.completed_at_ms IS NOT NULL OR NEW.owner_epoch IS NOT 1
 OR NEW.created_at_ms IS NOT ${NOW} OR NEW.lease_deadline_at_ms IS NOT ${NOW}+60000
 OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.admin_operation_id)
 OR EXISTS (SELECT 1 FROM fleet_scope_command_claim WHERE state='RUNNING')
 OR NOT EXISTS (
  SELECT 1 FROM platform_session_execution p JOIN platform_sessions product ON ${sameSession('product','p')} AND product.status='ACTIVE'
  JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'
  JOIN platform_agent_config_versions config ON config.org_id IS agent.org_id AND config.agent_id IS agent.agent_id
    AND config.config_version IS agent.current_config_version
  JOIN route_scopes scope ON ${sameSession('scope','p')} AND scope.scope_id IS NEW.scope_id
  JOIN platform_session_lifecycle_reconciliations previous ON ${sameSession('previous','p')} AND previous.reconciliation_id IS p.last_lifecycle_reconciliation_id
  JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.owner_deployment_epoch AND a.deployment_epoch IS NEW.startup_deployment_epoch
  JOIN platform_sandbox_profiles profile ON profile.sandbox_profile_id IS a.active_sandbox_profile_id AND profile.sandbox_profile_digest IS a.active_sandbox_profile_digest
  WHERE ${sameSession('p','NEW')} AND p.lifecycle_state='FAILED' AND p.current_admin_operation_id IS NEW.admin_operation_id
    AND p.current_turn_id IS NULL AND p.admission_state='DRAINING' AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL
    AND p.row_version IS NEW.expected_failed_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id
    AND NEW.route_generation<9223372036854775807 AND p.next_generation=NEW.route_generation+1
    AND previous.target_lifecycle_state='FAILED' AND previous.target_row_version<p.row_version
    AND p.cwd IS NEW.source_cwd AND p.agent_env_json IS NEW.source_agent_env_json
    AND p.workspace_version IS NEW.source_workspace_version AND p.workspace_manifest_id IS NEW.source_workspace_manifest_id
    AND config.config_version IS NEW.config_version AND config.configuration_digest IS NEW.configuration_digest AND config.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND profile.sandbox_profile_id IS NEW.sandbox_profile_id AND profile.sandbox_profile_digest IS NEW.sandbox_profile_digest
    AND profile.base_image_digest IS NEW.base_image_digest
    AND scope.scope_kind='SESSION_LAZY' AND scope.state='PREPARING' AND scope.epoch IS NEW.scope_epoch AND scope.current_batch_id IS NEW.batch_id
 )
BEGIN SELECT RAISE(ABORT,'FAILED recovery birth requires the exact post-admission source before Admin and child birth'); END`),
  object('trigger','platform_session_lifecycle_recovery_operations_state_lease','platform_session_lifecycle_recovery_operations',`CREATE TRIGGER platform_session_lifecycle_recovery_operations_state_lease
BEFORE UPDATE ON platform_session_lifecycle_recovery_operations
WHEN OLD.state IS NOT 'RUNNING'
 OR NOT EXISTS (SELECT 1 FROM mutations m WHERE ${sameSession('m','OLD')} AND m.turn_id IS OLD.admin_operation_id
   AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.status='RUNNING' AND m.scope_claim_id IS NULL
   AND m.lease_verifier IS OLD.lease_verifier AND m.lease_deadline_at_ms IS OLD.lease_deadline_at_ms)
 OR NOT (
  (NEW.state='RUNNING' AND NEW.outcome IS NULL AND NEW.completed_at_ms IS NULL
   AND NEW.owner_deployment_epoch IS (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
   AND NEW.lease_deadline_at_ms IS ${NOW}+60000
   AND EXISTS (SELECT 1 FROM platform_session_execution p WHERE ${sameSession('p','OLD')}
     AND p.current_admin_operation_id IS OLD.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND ((p.lifecycle_state='FAILED' AND p.row_version IS OLD.expected_failed_row_version
       AND p.last_lifecycle_reconciliation_id IS OLD.expected_previous_reconciliation_id AND p.prepared_route_id IS NULL)
      OR (p.lifecycle_state='RESTORING' AND p.row_version=OLD.expected_failed_row_version+1
       AND p.last_lifecycle_reconciliation_id IS OLD.admin_operation_id AND p.prepared_route_id IS OLD.prepared_route_id)))
   AND ((NEW.owner_epoch IS OLD.owner_epoch AND NEW.owner_deployment_epoch IS OLD.owner_deployment_epoch
     AND NEW.lease_owner_id IS OLD.lease_owner_id AND NEW.lease_verifier IS OLD.lease_verifier
     AND OLD.lease_deadline_at_ms>${NOW} AND NEW.lease_deadline_at_ms>OLD.lease_deadline_at_ms)
    OR (OLD.owner_epoch<9223372036854775807 AND NEW.owner_epoch=OLD.owner_epoch+1
     AND (OLD.lease_deadline_at_ms<=${NOW} OR OLD.owner_deployment_epoch<NEW.owner_deployment_epoch)
     AND NEW.lease_verifier IS NOT OLD.lease_verifier)))
  OR (NEW.state='COMPLETED' AND NEW.outcome='RESTORED_HOT' AND NEW.completed_at_ms IS ${NOW}
   AND NEW.owner_epoch IS OLD.owner_epoch AND NEW.owner_deployment_epoch IS OLD.owner_deployment_epoch
   AND NEW.lease_owner_id IS OLD.lease_owner_id AND NEW.lease_verifier IS OLD.lease_verifier AND NEW.lease_deadline_at_ms IS OLD.lease_deadline_at_ms
   AND OLD.lease_deadline_at_ms>${NOW} AND OLD.owner_deployment_epoch IS (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
   AND EXISTS (SELECT 1 FROM platform_session_execution p
     JOIN route_generations g ON ${sameSession('g','p')} AND g.route_id IS OLD.prepared_route_id
     JOIN prepared_route_startups s ON ${sameSession('s','p')} AND s.route_id IS g.route_id
     JOIN route_batches b ON b.batch_id IS OLD.batch_id JOIN route_scopes scope ON scope.scope_id IS OLD.scope_id
     JOIN workspace_operations w ON ${sameSession('w','p')} AND w.operation_id IS OLD.workspace_restore_operation_id
     JOIN platform_session_lifecycle_reconciliations ledger ON ${sameSession('ledger','p')} AND ledger.reconciliation_id IS OLD.admin_operation_id
     WHERE ${sameSession('p','OLD')} AND p.lifecycle_state='HOT' AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS NULL
       AND p.admission_state='OPEN' AND p.prepared_route_id IS NULL AND p.current_route_id IS OLD.prepared_route_id AND p.current_generation IS OLD.route_generation
       AND p.row_version=OLD.expected_failed_row_version+2 AND p.last_lifecycle_reconciliation_id IS ledger.reconciliation_id
       AND ledger.source_lifecycle_state='FAILED' AND ledger.target_lifecycle_state='RESTORING'
       AND ledger.source_row_version IS OLD.expected_failed_row_version
       AND p.cwd IS OLD.source_cwd AND p.agent_env_json IS OLD.source_agent_env_json
       AND p.workspace_version IS OLD.source_workspace_version AND p.workspace_manifest_id IS OLD.source_workspace_manifest_id
       AND g.state='ACTIVE' AND g.failed_recovery_operation_id IS OLD.recovery_operation_id AND s.phase='ACTIVE'
       AND b.state='ACTIVE' AND b.declared_member_count=1 AND scope.state='ACTIVE' AND scope.epoch IS OLD.scope_epoch AND scope.current_batch_id IS OLD.batch_id
       AND w.kind='RESTORE' AND w.state='SUCCEEDED' AND w.mutation_id IS OLD.admin_operation_id))
 )
BEGIN SELECT RAISE(ABORT,'FAILED recovery state/lease transition lacks its exact current owner or HOT graph'); END`),
  object('trigger','platform_session_lazy_startups_state_authority','platform_session_lazy_startups',`CREATE TRIGGER platform_session_lazy_startups_state_authority
BEFORE UPDATE ON platform_session_lazy_startups
WHEN NOT (
  (OLD.state='RUNNING' AND NEW.state='RECOVERY_REQUIRED' AND NEW.recovery_required_at_ms IS ${NOW}
    AND NEW.terminal_at_ms IS NULL AND NEW.current_recovery_operation_id IS NULL
    AND EXISTS (SELECT 1 FROM platform_session_execution p WHERE ${sameSession('p','OLD')}
      AND p.lifecycle_state='RESTORING' AND p.prepared_route_id IS OLD.route_id
      AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'))
  OR (OLD.state='RECOVERY_REQUIRED' AND NEW.state='RECOVERING'
    AND NEW.recovery_required_at_ms IS OLD.recovery_required_at_ms AND NEW.terminal_at_ms IS NULL
    AND NEW.current_recovery_operation_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM platform_session_lazy_startup_recoveries WHERE recovery_operation_id IS NEW.current_recovery_operation_id)
    AND EXISTS (SELECT 1 FROM platform_session_execution p JOIN mutations turn ON ${sameSession('turn','p')} AND turn.turn_id IS OLD.turn_id
      WHERE ${sameSession('p','OLD')} AND p.lifecycle_state='RESTORING' AND p.prepared_route_id IS OLD.route_id
        AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS NOT NULL AND p.admission_state='DRAINING'
        AND turn.kind='TURN' AND turn.status NOT IN ('RUNNING','COMMITTING')
        AND NOT EXISTS (SELECT 1 FROM mutations admin WHERE admin.turn_id IS p.current_admin_operation_id)))
  OR (OLD.state='RUNNING' AND NEW.state='ATTACHED' AND NEW.terminal_at_ms IS ${NOW}
    AND NEW.recovery_required_at_ms IS NULL AND NEW.current_recovery_operation_id IS NULL
    AND EXISTS (SELECT 1 FROM platform_session_execution p JOIN mutations turn ON ${sameSession('turn','p')} AND turn.turn_id IS OLD.turn_id
      JOIN route_generations g ON g.route_id IS OLD.route_id JOIN prepared_route_startups s ON s.route_id IS g.route_id
      JOIN route_batches b ON b.batch_id IS OLD.batch_id JOIN route_scopes scope ON scope.scope_id IS OLD.scope_id
      JOIN workspace_operations w ON w.operation_id IS OLD.workspace_restore_operation_id
      JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS OLD.deployment_epoch
      WHERE ${sameSession('p','OLD')} AND p.lifecycle_state='HOT' AND p.current_turn_id IS OLD.turn_id
        AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN' AND p.current_route_id IS OLD.route_id
        AND p.current_generation IS OLD.generation AND p.prepared_route_id IS NULL AND p.row_version=OLD.restoring_row_version+1
        AND turn.status='RUNNING' AND turn.lease_deadline_at_ms>${NOW} AND turn.route_id IS OLD.route_id
        AND turn.generation IS OLD.generation AND turn.sandbox_instance_id IS OLD.sandbox_instance_id
        AND turn.route_deployment_epoch IS OLD.deployment_epoch AND g.state='ACTIVE' AND s.phase='ACTIVE'
        AND b.state='ACTIVE' AND scope.state='ACTIVE' AND scope.epoch IS OLD.scope_epoch AND scope.current_batch_id IS OLD.batch_id
        AND w.kind='RESTORE' AND w.state='SUCCEEDED' AND w.mutation_id IS OLD.turn_id))
  OR (OLD.state='RECOVERING' AND NEW.state IN ('RECOVERED_SOURCE','RECONCILED_FAILED')
    AND NEW.current_recovery_operation_id IS OLD.current_recovery_operation_id
    AND NEW.recovery_required_at_ms IS OLD.recovery_required_at_ms AND NEW.terminal_at_ms IS ${NOW}
    AND EXISTS (SELECT 1 FROM platform_session_execution p
      JOIN platform_session_lazy_startup_recoveries r ON ${sameSession('r','p')} AND r.recovery_operation_id IS OLD.current_recovery_operation_id
      JOIN mutations m ON ${sameSession('m','p')} AND m.turn_id IS r.admin_operation_id
      WHERE ${sameSession('p','OLD')} AND r.state='RUNNING' AND m.status='RUNNING' AND m.purpose='SESSION_LAZY_RECOVERY'
        AND r.owner_deployment_epoch IS (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
        AND r.lease_verifier IS m.lease_verifier AND r.lease_deadline_at_ms IS m.lease_deadline_at_ms AND r.lease_deadline_at_ms>${NOW}
        AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
        AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.row_version=r.expected_restoring_row_version+1
        AND p.cwd IS OLD.source_cwd AND p.agent_env_json IS OLD.source_agent_env_json
        AND p.workspace_version IS OLD.source_workspace_version AND p.workspace_manifest_id IS OLD.source_workspace_manifest_id
        AND ((NEW.state='RECONCILED_FAILED' AND p.lifecycle_state='FAILED' AND p.last_lifecycle_reconciliation_id IS m.turn_id)
          OR (NEW.state='RECOVERED_SOURCE' AND p.lifecycle_state IS OLD.source_lifecycle_state))))
)
BEGIN SELECT RAISE(ABORT,'lazy child state transition lacks its exact Turn or recovery authority'); END`),
  object('trigger','platform_session_lazy_startup_recoveries_state_lease','platform_session_lazy_startup_recoveries',`CREATE TRIGGER platform_session_lazy_startup_recoveries_state_lease
BEFORE UPDATE ON platform_session_lazy_startup_recoveries
WHEN OLD.state IS NOT 'RUNNING'
 OR NOT EXISTS (SELECT 1 FROM mutations m WHERE ${sameSession('m','OLD')} AND m.turn_id IS OLD.admin_operation_id
   AND m.kind='ADMIN' AND m.purpose='SESSION_LAZY_RECOVERY' AND m.status='RUNNING'
   AND m.lease_verifier IS OLD.lease_verifier AND m.lease_deadline_at_ms IS OLD.lease_deadline_at_ms)
 OR NOT (
   (NEW.state='RUNNING' AND NEW.completed_at_ms IS NULL AND NEW.outcome IS NULL
    AND EXISTS (SELECT 1 FROM platform_session_execution p JOIN platform_session_lazy_startups lazy ON ${sameSession('lazy','p')}
      WHERE ${sameSession('p','OLD')} AND p.current_admin_operation_id IS OLD.admin_operation_id
        AND p.lifecycle_state='RESTORING' AND p.admission_state='DRAINING' AND p.current_turn_id IS NULL
        AND p.prepared_route_id IS OLD.expected_prepared_route_id AND p.row_version IS OLD.expected_restoring_row_version
        AND lazy.lazy_startup_id IS OLD.lazy_startup_id AND lazy.state='RECOVERING'
        AND lazy.current_recovery_operation_id IS OLD.recovery_operation_id)
    AND NEW.owner_deployment_epoch IS (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
    AND NEW.lease_deadline_at_ms IS ${NOW}+60000
    AND ((NEW.owner_epoch IS OLD.owner_epoch AND NEW.owner_deployment_epoch IS OLD.owner_deployment_epoch
      AND NEW.lease_owner_id IS OLD.lease_owner_id AND NEW.lease_verifier IS OLD.lease_verifier
      AND OLD.lease_deadline_at_ms>${NOW} AND NEW.lease_deadline_at_ms>OLD.lease_deadline_at_ms)
     OR (OLD.owner_epoch<9223372036854775807 AND NEW.owner_epoch=OLD.owner_epoch+1
      AND (OLD.lease_deadline_at_ms<=${NOW} OR OLD.owner_deployment_epoch<NEW.owner_deployment_epoch)
      AND NEW.lease_verifier IS NOT OLD.lease_verifier)))
   OR (NEW.state='COMPLETED' AND NEW.completed_at_ms IS ${NOW}
    AND NEW.owner_epoch IS OLD.owner_epoch AND NEW.owner_deployment_epoch IS OLD.owner_deployment_epoch
    AND NEW.lease_owner_id IS OLD.lease_owner_id AND NEW.lease_verifier IS OLD.lease_verifier
    AND NEW.lease_deadline_at_ms IS OLD.lease_deadline_at_ms AND OLD.lease_deadline_at_ms>${NOW}
    AND OLD.owner_deployment_epoch IS (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
    AND EXISTS (SELECT 1 FROM platform_session_execution p JOIN platform_session_lazy_startups lazy ON ${sameSession('lazy','p')}
      WHERE ${sameSession('p','OLD')} AND lazy.lazy_startup_id IS OLD.lazy_startup_id
        AND lazy.current_recovery_operation_id IS OLD.recovery_operation_id AND lazy.state IS NEW.outcome
        AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
        AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL
        AND p.row_version=OLD.expected_restoring_row_version+1
        AND p.workspace_version IS lazy.source_workspace_version AND p.workspace_manifest_id IS lazy.source_workspace_manifest_id
        AND p.cwd IS lazy.source_cwd AND p.agent_env_json IS lazy.source_agent_env_json
        AND ((NEW.outcome='RECONCILED_FAILED' AND p.lifecycle_state='FAILED' AND p.last_lifecycle_reconciliation_id IS OLD.admin_operation_id)
         OR (NEW.outcome='RECOVERED_SOURCE' AND p.lifecycle_state IS lazy.source_lifecycle_state))))
 )
BEGIN SELECT RAISE(ABORT,'lazy recovery state/lease transition lacks its exact current owner or settled source'); END`),
  RECONCILIATION_BIRTH,
  RECONCILIATION_TERMINALIZE,
  RECONCILIATION_SELECTOR,
]);
export const SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-lifecycle-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
