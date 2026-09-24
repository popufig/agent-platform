/**
 * The rotate slice owns this trigger, but the scope-command exact-object
 * assertion must also know its one legal composed shape. Keeping the complete
 * definition here prevents the two structural assertions from drifting.
 */
export const ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT = Object.freeze({
  type: "trigger" as const,
  name: "fleet_scope_claim_rotate_release_reverse_guard",
  tableName: "fleet_scope_command_claim",
  sql: `
    CREATE TRIGGER fleet_scope_claim_rotate_release_reverse_guard
    BEFORE UPDATE OF state, release_reason, released_at_ms
    ON fleet_scope_command_claim
    WHEN OLD.state = 'RUNNING'
      AND NEW.state = 'RELEASED'
      AND OLD.kind = 'ROTATE'
      AND NOT EXISTS (
        SELECT 1 FROM fleet_rotate_operation o
        WHERE o.operation_id = OLD.rotate_operation_id
          AND o.scope_claim_id = OLD.claim_id
          AND o.scope_claim_epoch = OLD.claim_epoch
          AND o.immutable_request_digest = OLD.immutable_request_digest
          AND o.state = NEW.release_reason
          AND o.completed_at_ms = NEW.released_at_ms
      )
    BEGIN
      SELECT RAISE(ABORT, 'rotate claim release lacks terminal operation');
    END
  `,
} as const);

/**
 * These two claim-table guards are owned by the scope-claim-recovery slice.
 * They live in this dependency-free composition module because both the
 * scope-command exact assertion and the recovery installer must compare the
 * same complete SQL without importing one another.
 */
export const SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS = Object.freeze([
  Object.freeze({
    type: "trigger" as const,
    name: "fleet_scope_claim_recovery_owner_reverse_guard",
    tableName: "fleet_scope_command_claim",
    sql: `
      CREATE TRIGGER fleet_scope_claim_recovery_owner_reverse_guard
      BEFORE UPDATE OF owner_epoch, owner_deployment_epoch, lease_owner_id,
                       lease_verifier, lease_deadline_at_ms
      ON fleet_scope_command_claim
      WHEN NOT (
             NEW.owner_epoch = OLD.owner_epoch
             AND NEW.owner_deployment_epoch = OLD.owner_deployment_epoch
             AND NEW.lease_owner_id = OLD.lease_owner_id
             AND NEW.lease_verifier = OLD.lease_verifier
             AND NEW.lease_deadline_at_ms >= OLD.lease_deadline_at_ms
             AND OLD.state = 'RUNNING'
             AND OLD.owner_deployment_epoch = (
               SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1
             )
             AND OLD.lease_deadline_at_ms >
               CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
           )
       AND NOT EXISTS (
             SELECT 1 FROM fleet_scope_claim_recovery r
             WHERE r.action = 'RESUME' AND r.state = 'CLAIMED'
               AND r.scope_claim_id = OLD.claim_id
               AND r.expected_claim_epoch = OLD.claim_epoch
               AND r.expected_owner_epoch = OLD.owner_epoch
               AND r.expected_owner_deployment_epoch = OLD.owner_deployment_epoch
               AND r.expected_lease_owner_id = OLD.lease_owner_id
               AND r.expected_lease_verifier = OLD.lease_verifier
               AND r.expected_lease_deadline_at_ms = OLD.lease_deadline_at_ms
               AND r.claimed_owner_epoch = NEW.owner_epoch
               AND r.claimed_owner_deployment_epoch = NEW.owner_deployment_epoch
               AND r.claimed_lease_owner_id = NEW.lease_owner_id
               AND r.claimed_lease_verifier = NEW.lease_verifier
               AND r.claimed_lease_deadline_at_ms = NEW.lease_deadline_at_ms
           )
       AND NOT EXISTS (
             SELECT 1 FROM fleet_rotate_recovery r
             WHERE r.state = 'CLAIMED'
               AND r.expected_scope_claim_id = OLD.claim_id
               AND r.expected_scope_claim_epoch = OLD.claim_epoch
               AND r.expected_scope_claim_owner_epoch = OLD.owner_epoch
               AND r.expected_scope_claim_owner_deployment_epoch = OLD.owner_deployment_epoch
               AND r.expected_scope_claim_lease_owner_id = OLD.lease_owner_id
               AND r.expected_scope_claim_lease_verifier = OLD.lease_verifier
               AND r.expected_scope_claim_lease_deadline_at_ms = OLD.lease_deadline_at_ms
               AND r.claimed_scope_claim_owner_epoch = NEW.owner_epoch
               AND r.claimed_scope_claim_owner_deployment_epoch = NEW.owner_deployment_epoch
               AND r.claimed_scope_claim_lease_owner_id = NEW.lease_owner_id
               AND r.claimed_scope_claim_lease_verifier = NEW.lease_verifier
               AND r.claimed_scope_claim_lease_deadline_at_ms = NEW.lease_deadline_at_ms
           )
      BEGIN
        SELECT RAISE(ABORT, 'scope claim owner transition lacks recovery');
      END
    `,
  }),
  Object.freeze({
    type: "trigger" as const,
    name: "fleet_scope_claim_recovery_release_reverse_guard",
    tableName: "fleet_scope_command_claim",
    sql: `
      CREATE TRIGGER fleet_scope_claim_recovery_release_reverse_guard
      BEFORE UPDATE OF state, release_reason, released_at_ms
      ON fleet_scope_command_claim
      WHEN OLD.state = 'RUNNING' AND NEW.state = 'RELEASED'
       AND NEW.release_reason = 'EXPIRED_NO_EFFECT'
       AND NOT EXISTS (
         SELECT 1 FROM fleet_scope_claim_recovery r
         WHERE r.action = 'RELEASE_EXPIRED_NO_EFFECT'
           AND r.state = 'COMPLETED' AND r.outcome = 'RELEASED_NO_EFFECT'
           AND r.scope_claim_id = OLD.claim_id
           AND r.expected_claim_epoch = OLD.claim_epoch
           AND r.expected_owner_epoch = OLD.owner_epoch
           AND r.expected_owner_deployment_epoch = OLD.owner_deployment_epoch
           AND r.expected_lease_owner_id = OLD.lease_owner_id
           AND r.expected_lease_verifier = OLD.lease_verifier
           AND r.expected_lease_deadline_at_ms = OLD.lease_deadline_at_ms
       )
      BEGIN
        SELECT RAISE(ABORT, 'scope claim release lacks recovery');
      END
    `,
  }),
] as const);
