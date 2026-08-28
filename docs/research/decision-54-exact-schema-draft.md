# Decision #54 exact-schema draft: identity ingress and installation root

**Status:** `[U] DRAFT FOR BOSS CONFIRMATION — DO NOT IMPLEMENT.` This document converts the recommended
four-table identity-ingress branch into one exact physical proposal. It is not an accepted decision,
buildable specification, implementation authorization, production schema, or global publication manifest.
The concrete sealed-source adapter that supplies the external root secret is a deployment input outside this
schema decision; this draft freezes only its opaque capture boundary.

The proposal depends on Decision #33's accepted Alpha rule that a provider identity lifetime must be
positive and no greater than 15 minutes, plus Decision #52's accepted composition-private identity
capability and installation-aware target semantics. It does not copy the historical Registry-v7 identity
tables or readers. In particular, it replaces the legacy unkeyed/text digest, organization-only auth-session
namespace, repeated child issuer, missing completeness seal, caller-time birth, and non-versioned revocation
shapes.

## 1. Product invariant and closed scope

This local unit answers only four durable questions:

1. Which exact `(org_id, application_id, installation_id)` owns the Web login?
2. Which retained Actor does the provider identity resolve to without storing its raw provider subject?
3. Which exact BINARY GROUP/ROLE set was sealed into one auth session?
4. Is that auth session structurally current, attributed, bounded by provider and local expiry, and rooted in
   an Actor that was ACTIVE at birth?

The interaction application still owns conversation membership. Conversation/Agent allowlists,
interaction and administrator grants, actor assertions and consumption, policy/action audit, Agent and
configuration state, Session binding, OIDC HTTP routes, operational readers/writers, the initializer,
global manifest, markers, and completed reopen are outside this fragment. A service-principal row supplies
attribution vocabulary only; it never authenticates its caller.

The proposal selects the following recommended branches **only as draft bytes**:

- one exact 32-byte external root secret, an opaque composition capture boundary, and the identity-ingress
  crypto-v2 key schedule; the concrete sealed-source adapter remains deployment input;
- no online rotation, previous key, key id, dual read, or repair path in Alpha;
- raw 32-byte keyed HMAC-v2 provider lookup, auth-token digest, CSRF digest, and installation verifier;
- exact bounded BINARY GROUP/ROLE spelling without normalization or subject HMAC;
- subject issuer derived from the sealed auth-session parent, so it is absent from child rows;
- an independent session-bound CSRF verifier with no UNIQUE domain; and
- only these four tables in this decision.

All TEXT identity comparisons are byte-exact BINARY. All four tables are `STRICT, WITHOUT ROWID`; there are
no defaults, generated columns, explicit indexes, rowid aliases, compatibility views, legacy tables, or
alternate digest columns. The statement-time expression used for every retained birth/revocation time is
exactly:

```text
CAST(unixepoch('subsec') * 1000 AS INTEGER)
```

Operational connections must have `foreign_keys = 1`, `recursive_triggers = 1`,
`ignore_check_constraints = 0`, and `defer_foreign_keys = 0` before any fragment operation.

## 2. Exact eighteen-object manifest

Application-owned objects are installed in exactly this order:

| Ordinal | Type | Name | Target table |
|---:|---|---|---|
| 1 | table | `web_application_installations` | `web_application_installations` |
| 2 | table | `platform_actor_identities` | `platform_actor_identities` |
| 3 | table | `web_auth_session_subjects` | `web_auth_session_subjects` |
| 4 | table | `web_auth_sessions` | `web_auth_sessions` |
| 5 | trigger | `web_application_installations_no_replace` | `web_application_installations` |
| 6 | trigger | `web_application_installations_immutable` | `web_application_installations` |
| 7 | trigger | `web_application_installations_retained` | `web_application_installations` |
| 8 | trigger | `platform_actor_identities_no_replace` | `platform_actor_identities` |
| 9 | trigger | `platform_actor_identities_revoke_only` | `platform_actor_identities` |
| 10 | trigger | `platform_actor_identities_retained` | `platform_actor_identities` |
| 11 | trigger | `web_auth_session_subjects_no_replace` | `web_auth_session_subjects` |
| 12 | trigger | `web_auth_session_subjects_immutable` | `web_auth_session_subjects` |
| 13 | trigger | `web_auth_session_subjects_retained` | `web_auth_session_subjects` |
| 14 | trigger | `web_auth_sessions_no_replace` | `web_auth_sessions` |
| 15 | trigger | `web_auth_sessions_revoke_only` | `web_auth_sessions` |
| 16 | trigger | `web_auth_sessions_retained` | `web_auth_sessions` |
| 17 | trigger | `web_auth_sessions_actor_scope` | `web_auth_sessions` |
| 18 | trigger | `web_auth_sessions_subjects_complete` | `web_auth_sessions` |

Each SQL statement is exactly its fence payload below, excluding the Markdown fence and its terminating
document line break. It has LF line endings, no leading/trailing blank line, and no semicolon. An installer
executes the eighteen strings individually, in manifest order, inside the caller-owned publication
transaction. The HTML extraction sentinels intentionally delimit only these eighteen proposal statements.

`[V]` On 2026-08-13, direct UTF-8 extraction of the sentinel-delimited proposal produced the following
byte counts and bare SHA-256 values. These identify research bytes only; they are not checked-in production
or test evidence.

| Ordinal | UTF-8 bytes | SHA-256 |
|---:|---:|---|
| 1 | 1,861 | `e3a36f57d30891a20576aadc4add616ead290c587ba08fc5e928a56053bc962f` |
| 2 | 3,356 | `83f68e607714712f19214883c5de242adb3767c2f2dc032817ae9c60fdd172a6` |
| 3 | 1,681 | `f9c942c83fdea86d7b4d991c7b869ec1c8f70690df2effbb0ce0e6133f4cd4f8` |
| 4 | 5,649 | `7d73811b7b7a28d753df94537ceb65a21be002ffd1313f69167a6124542d8a65` |
| 5 | 752 | `e181e6c3f9e659d92192d104eadce82e27c4f79e4a32f97691b0d0aa1cf3dcd7` |
| 6 | 190 | `c36e496f760b5e241b2962f2d788efe0fe96a1026d543368475ed4ff465fb2bb` |
| 7 | 188 | `3f18b9007ddf6d6f710018e89799a34b3a7431606ae56fb0807912c9c72230e3` |
| 8 | 899 | `2b11b0405176a7733481c0e1eff70d3a54dcfcc6644d5dd8c8d4a2922188fb7a` |
| 9 | 1,180 | `a7ce9c6c488f8cae542d229cb11c5e6fff805083e8281e0e46615b3877d323d4` |
| 10 | 167 | `41e4cd04459aea43bc0ab3ca679f4bf2bd003df9dd64f86cfb59e63206a16a37` |
| 11 | 1,116 | `4215d65755f6de61a6676cc4c65d9825be77cc202c2c3d22810d3a42601e5325` |
| 12 | 178 | `4e0d72689490015a51289f4387ae1a1a1b6c6e0928e71b1d019af9a9cfe64367` |
| 13 | 176 | `fc68a7a232d8a6d4be2eab28568c0153f82682959e2bbb534dc531de827bc644` |
| 14 | 1,081 | `4ab46fc1e6b421f1152a5674c655a81954d4628e8f905c3938bf694ea8c2d299` |
| 15 | 1,688 | `155496394116f31f9e4b57d4fea214589a9fc0d5cf2d6cc7f08b9a9fc813d082` |
| 16 | 152 | `8ec064fe13b63856704182d18a77aa0deedd474e198b57f44d316cdda13dcd52` |
| 17 | 797 | `b5a04c3683f1321d192f79dc498827ac40a43a15cd1b290640c4586c9d934d33` |
| 18 | 1,162 | `dc38301ad059e613cd2814d8901702b18ea83f00fb5808cd7c447b3768cea688` |

The proposal-manifest message is, for each statement in ordinal order,
`ASCII(decimal UTF-8 byte length) || ASCII(":") || statement_utf8`, with one LF between entries and no
final LF. Its bare SHA-256 digest is
`f96285591de26f83641ce7d85828c1bd82a842a45fa990751c20c81488a9f091`.

<!-- D54_EXACT_SQL_BEGIN -->

## 3. Exact table SQL

### 3.1 Object 1 — Web application installation

```sql
CREATE TABLE web_application_installations (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("application_id") = 'text'
    AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("application_id", char(0)) = 0
  ),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("installation_id") = 'text'
    AND length(CAST("installation_id" AS BLOB)) = 26
    AND instr("installation_id", char(0)) = 0
    AND substr("installation_id", 1, 4) = 'ins_'
    AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  identity_ingress_key_verifier BLOB NOT NULL CHECK (
    typeof(identity_ingress_key_verifier) = 'blob'
    AND length(identity_ingress_key_verifier) = 32
  ),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_service_principal_id") = 'text'
    AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("created_by_service_principal_id", char(0)) = 0
  ),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_trace_id") = 'text'
    AND length(CAST("created_trace_id" AS BLOB)) = 26
    AND instr("created_trace_id", char(0)) = 0
    AND substr("created_trace_id", 1, 4) = 'trc_'
    AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_at_ms INTEGER NOT NULL CHECK (
    typeof(created_at_ms) = 'integer'
    AND created_at_ms BETWEEN 0 AND 9007199254740991
  ),
  PRIMARY KEY (org_id, application_id, installation_id),
  UNIQUE (org_id, application_id),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id)
) STRICT, WITHOUT ROWID
```

The two declared conflict domains are the three-column primary key and the one-installation-per-
organization/application key. Exact-one installation across a completed Alpha database, deployment
`org_id/application_id` matching, and verifier recomputation are initializer/reopen assertions, not local
table claims.

### 3.2 Object 2 — Actor identity

```sql
CREATE TABLE platform_actor_identities (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("actor_id") = 'text'
    AND length(CAST("actor_id" AS BLOB)) = 26
    AND instr("actor_id", char(0)) = 0
    AND substr("actor_id", 1, 4) = 'act_'
    AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  issuer TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("issuer") = 'text'
    AND length(CAST("issuer" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("issuer", char(0)) = 0
  ),
  provider_subject_lookup_v2 BLOB NOT NULL CHECK (
    typeof(provider_subject_lookup_v2) = 'blob'
    AND length(provider_subject_lookup_v2) = 32
  ),
  status TEXT COLLATE BINARY NOT NULL CHECK (
    status IN ('ACTIVE', 'REVOKED')
  ),
  row_version INTEGER NOT NULL CHECK (
    typeof(row_version) = 'integer'
    AND row_version BETWEEN 1 AND 9223372036854775807
  ),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_service_principal_id") = 'text'
    AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("created_by_service_principal_id", char(0)) = 0
  ),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_trace_id") = 'text'
    AND length(CAST("created_trace_id" AS BLOB)) = 26
    AND instr("created_trace_id", char(0)) = 0
    AND substr("created_trace_id", 1, 4) = 'trc_'
    AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_at_ms INTEGER NOT NULL CHECK (
    typeof(created_at_ms) = 'integer'
    AND created_at_ms BETWEEN 0 AND 9007199254740991
  ),
  revoked_by_service_principal_id TEXT COLLATE BINARY CHECK (
    revoked_by_service_principal_id IS NULL
    OR (
      typeof("revoked_by_service_principal_id") = 'text'
      AND length(CAST("revoked_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
      AND instr("revoked_by_service_principal_id", char(0)) = 0
    )
  ),
  revoked_trace_id TEXT COLLATE BINARY CHECK (
    revoked_trace_id IS NULL
    OR (
      typeof("revoked_trace_id") = 'text'
      AND length(CAST("revoked_trace_id" AS BLOB)) = 26
      AND instr("revoked_trace_id", char(0)) = 0
      AND substr("revoked_trace_id", 1, 4) = 'trc_'
      AND substr("revoked_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
    )
  ),
  revoked_at_ms INTEGER CHECK (
    revoked_at_ms IS NULL
    OR (
      typeof(revoked_at_ms) = 'integer'
      AND revoked_at_ms BETWEEN 0 AND 9007199254740991
    )
  ),
  PRIMARY KEY (org_id, actor_id),
  UNIQUE (org_id, issuer, provider_subject_lookup_v2),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (revoked_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  CHECK (
    (
      status = 'ACTIVE'
      AND revoked_by_service_principal_id IS NULL
      AND revoked_trace_id IS NULL
      AND revoked_at_ms IS NULL
    )
    OR
    (
      status = 'REVOKED'
      AND revoked_by_service_principal_id IS NOT NULL
      AND revoked_trace_id IS NOT NULL
      AND revoked_at_ms IS NOT NULL
      AND revoked_at_ms >= created_at_ms
    )
  )
) STRICT, WITHOUT ROWID
```

The provider subject is never stored. `provider_subject_lookup_v2` is the raw 32-byte HMAC selected by the
crypto-v2 proposal. The Actor's exact structural interface is only its existing BINARY primary key
`(org_id, actor_id)`; no redundant Actor/issuer candidate key is added.

The ACTIVE interface is **not** a key containing `status` or `issuer`. Such a key would either block
`ACTIVE -> REVOKED` while retained auth sessions reference the Actor or add a redundant conflict authority.
Instead, the immediate FK fixes `(org_id, actor_id)`, and object 17 separately requires byte-exact issuer
equality plus `ACTIVE` at auth-session birth. Every operational auth read must re-evaluate current Actor
status and issuer binding, so later Actor revocation invalidates all of its sessions without mutating or
deleting retained history.

### 3.3 Object 3 — Auth-session subjects, born first

```sql
CREATE TABLE web_auth_session_subjects (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("application_id") = 'text'
    AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("application_id", char(0)) = 0
  ),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("installation_id") = 'text'
    AND length(CAST("installation_id" AS BLOB)) = 26
    AND instr("installation_id", char(0)) = 0
    AND substr("installation_id", 1, 4) = 'ins_'
    AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("auth_session_id") = 'text'
    AND length(CAST("auth_session_id" AS BLOB)) = 26
    AND instr("auth_session_id", char(0)) = 0
    AND substr("auth_session_id", 1, 4) = 'was_'
    AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (
    subject_kind IN ('GROUP', 'ROLE')
  ),
  subject_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("subject_id") = 'text'
    AND length(CAST("subject_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("subject_id", char(0)) = 0
  ),
  PRIMARY KEY (
    org_id, application_id, installation_id, auth_session_id,
    subject_kind, subject_id
  ),
  FOREIGN KEY (org_id, application_id, installation_id, auth_session_id)
    REFERENCES web_auth_sessions(
      org_id, application_id, installation_id, auth_session_id
    )
    DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID
```

There is one conflict domain and no issuer column. Issuer is derived by joining the exact sealed parent;
GROUP/ROLE grant matching must use the parent's issuer and this child's exact subject spelling. A child can
exist only inside the transaction that creates its parent; an orphan fails COMMIT.

### 3.4 Object 4 — Auth-session completeness seal, born last

```sql
CREATE TABLE web_auth_sessions (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("application_id") = 'text'
    AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("application_id", char(0)) = 0
  ),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("installation_id") = 'text'
    AND length(CAST("installation_id" AS BLOB)) = 26
    AND instr("installation_id", char(0)) = 0
    AND substr("installation_id", 1, 4) = 'ins_'
    AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("auth_session_id") = 'text'
    AND length(CAST("auth_session_id" AS BLOB)) = 26
    AND instr("auth_session_id", char(0)) = 0
    AND substr("auth_session_id", 1, 4) = 'was_'
    AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  token_digest BLOB NOT NULL CHECK (
    typeof(token_digest) = 'blob'
    AND length(token_digest) = 32
  ),
  csrf_digest BLOB NOT NULL CHECK (
    typeof(csrf_digest) = 'blob'
    AND length(csrf_digest) = 32
  ),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("actor_id") = 'text'
    AND length(CAST("actor_id" AS BLOB)) = 26
    AND instr("actor_id", char(0)) = 0
    AND substr("actor_id", 1, 4) = 'act_'
    AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  issuer TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("issuer") = 'text'
    AND length(CAST("issuer" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("issuer", char(0)) = 0
  ),
  provider_issued_at_ms INTEGER NOT NULL CHECK (
    typeof(provider_issued_at_ms) = 'integer'
    AND provider_issued_at_ms BETWEEN 0 AND 9007199254740991
  ),
  provider_expires_at_ms INTEGER NOT NULL CHECK (
    typeof(provider_expires_at_ms) = 'integer'
    AND provider_expires_at_ms BETWEEN 0 AND 9007199254740991
  ),
  expires_at_ms INTEGER NOT NULL CHECK (
    typeof(expires_at_ms) = 'integer'
    AND expires_at_ms BETWEEN 0 AND 9007199254740991
  ),
  group_subject_count INTEGER NOT NULL CHECK (
    typeof(group_subject_count) = 'integer'
    AND group_subject_count BETWEEN 0 AND 128
  ),
  role_subject_count INTEGER NOT NULL CHECK (
    typeof(role_subject_count) = 'integer'
    AND role_subject_count BETWEEN 0 AND 128
  ),
  status TEXT COLLATE BINARY NOT NULL CHECK (
    status IN ('ACTIVE', 'REVOKED')
  ),
  row_version INTEGER NOT NULL CHECK (
    typeof(row_version) = 'integer'
    AND row_version BETWEEN 1 AND 9223372036854775807
  ),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_service_principal_id") = 'text'
    AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("created_by_service_principal_id", char(0)) = 0
  ),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_trace_id") = 'text'
    AND length(CAST("created_trace_id" AS BLOB)) = 26
    AND instr("created_trace_id", char(0)) = 0
    AND substr("created_trace_id", 1, 4) = 'trc_'
    AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_at_ms INTEGER NOT NULL CHECK (
    typeof(created_at_ms) = 'integer'
    AND created_at_ms BETWEEN 0 AND 9007199254740991
  ),
  revoked_by_service_principal_id TEXT COLLATE BINARY CHECK (
    revoked_by_service_principal_id IS NULL
    OR (
      typeof("revoked_by_service_principal_id") = 'text'
      AND length(CAST("revoked_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
      AND instr("revoked_by_service_principal_id", char(0)) = 0
    )
  ),
  revoked_trace_id TEXT COLLATE BINARY CHECK (
    revoked_trace_id IS NULL
    OR (
      typeof("revoked_trace_id") = 'text'
      AND length(CAST("revoked_trace_id" AS BLOB)) = 26
      AND instr("revoked_trace_id", char(0)) = 0
      AND substr("revoked_trace_id", 1, 4) = 'trc_'
      AND substr("revoked_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
    )
  ),
  revoked_at_ms INTEGER CHECK (
    revoked_at_ms IS NULL
    OR (
      typeof(revoked_at_ms) = 'integer'
      AND revoked_at_ms BETWEEN 0 AND 9007199254740991
    )
  ),
  PRIMARY KEY (org_id, application_id, installation_id, auth_session_id),
  UNIQUE (auth_session_id),
  UNIQUE (token_digest),
  UNIQUE (
    org_id, application_id, installation_id, auth_session_id, actor_id
  ),
  FOREIGN KEY (org_id, application_id, installation_id)
    REFERENCES web_application_installations(
      org_id, application_id, installation_id
    ),
  FOREIGN KEY (org_id, actor_id)
    REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (revoked_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  CHECK (
    provider_issued_at_ms <= created_at_ms
    AND created_at_ms < provider_expires_at_ms
    AND provider_expires_at_ms - provider_issued_at_ms BETWEEN 1 AND 900000
    AND expires_at_ms - created_at_ms BETWEEN 1 AND 900000
    AND expires_at_ms <= provider_expires_at_ms
  ),
  CHECK (
    (
      status = 'ACTIVE'
      AND revoked_by_service_principal_id IS NULL
      AND revoked_trace_id IS NULL
      AND revoked_at_ms IS NULL
    )
    OR
    (
      status = 'REVOKED'
      AND revoked_by_service_principal_id IS NOT NULL
      AND revoked_trace_id IS NOT NULL
      AND revoked_at_ms IS NOT NULL
      AND revoked_at_ms >= created_at_ms
    )
  )
) STRICT, WITHOUT ROWID
```

There are exactly four parent conflict domains in declaration order: full namespace PK, global random
`auth_session_id`, global `token_digest`, and full namespace plus Actor. The last redundant-looking key is
the future actor-assertion parent interface. `csrf_digest` is intentionally not UNIQUE because it is checked
only after `token_digest` and the fixed composition namespace select one exact session.

Decision #33 requires the provider claim to have a positive lifetime of at most 900,000 ms; a longer claim
is rejected rather than clamped. It cannot be issued after database birth time or already be expired.
Effective expiry is positive, at most 900,000 ms after database birth, and no later than provider expiry. A
future trusted writer may choose a shorter configured lifetime.

## 4. Exact trigger SQL

### 4.1 Objects 5–7 — Installation birth and history

```sql
CREATE TRIGGER web_application_installations_no_replace
BEFORE INSERT ON web_application_installations
WHEN NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR EXISTS (
  SELECT 1
  FROM web_application_installations AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web application installation birth or conflict invalid');
END
```

```sql
CREATE TRIGGER web_application_installations_immutable
BEFORE UPDATE ON web_application_installations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web application installations are immutable');
END
```

```sql
CREATE TRIGGER web_application_installations_retained
BEFORE DELETE ON web_application_installations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web application installations are retained');
END
```

### 4.2 Objects 8–10 — Actor birth, revocation, and retention

```sql
CREATE TRIGGER platform_actor_identities_no_replace
BEFORE INSERT ON platform_actor_identities
WHEN NEW.status COLLATE BINARY IS NOT 'ACTIVE' COLLATE BINARY
OR NEW.row_version IS NOT 1
OR NEW.revoked_by_service_principal_id IS NOT NULL
OR NEW.revoked_trace_id IS NOT NULL
OR NEW.revoked_at_ms IS NOT NULL
OR NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR EXISTS (
  SELECT 1
  FROM platform_actor_identities AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.issuer COLLATE BINARY = NEW.issuer COLLATE BINARY
    AND existing.provider_subject_lookup_v2 IS NEW.provider_subject_lookup_v2
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Actor identity birth or conflict invalid');
END
```

```sql
CREATE TRIGGER platform_actor_identities_revoke_only
BEFORE UPDATE ON platform_actor_identities
WHEN NOT (
  OLD.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  AND NEW.status COLLATE BINARY IS 'REVOKED' COLLATE BINARY
  AND CAST(NEW.org_id AS BLOB) IS CAST(OLD.org_id AS BLOB)
  AND CAST(NEW.actor_id AS BLOB) IS CAST(OLD.actor_id AS BLOB)
  AND CAST(NEW.issuer AS BLOB) IS CAST(OLD.issuer AS BLOB)
  AND NEW.provider_subject_lookup_v2 IS OLD.provider_subject_lookup_v2
  AND OLD.row_version < 9223372036854775807
  AND NEW.row_version IS OLD.row_version + 1
  AND CAST(NEW.created_by_service_principal_id AS BLOB)
        IS CAST(OLD.created_by_service_principal_id AS BLOB)
  AND CAST(NEW.created_trace_id AS BLOB) IS CAST(OLD.created_trace_id AS BLOB)
  AND NEW.created_at_ms IS OLD.created_at_ms
  AND OLD.revoked_by_service_principal_id IS NULL
  AND OLD.revoked_trace_id IS NULL
  AND OLD.revoked_at_ms IS NULL
  AND NEW.revoked_by_service_principal_id IS NOT NULL
  AND NEW.revoked_trace_id IS NOT NULL
  AND NEW.revoked_at_ms IS CAST(unixepoch('subsec') * 1000 AS INTEGER)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Actor identities permit only terminal revocation');
END
```

```sql
CREATE TRIGGER platform_actor_identities_retained
BEFORE DELETE ON platform_actor_identities
BEGIN
  SELECT RAISE(ABORT, 'Registry Actor identities are retained');
END
```

The no-replace trigger is also the exact Actor birth-shape guard. The sole UPDATE is
`ACTIVE,row_version=n -> REVOKED,row_version=n+1` with exact immutable identity/creation bytes and a
statement-time revocation tuple. Same-value UPDATE, resurrection, second revocation, skipped/stale/overflowed
version, caller time, partial revocation attribution, and every identity rewrite fail.

### 4.3 Objects 11–13 — Subject child sealing and history

```sql
CREATE TRIGGER web_auth_session_subjects_no_replace
BEFORE INSERT ON web_auth_session_subjects
WHEN EXISTS (
  SELECT 1
  FROM web_auth_sessions AS sealed
  WHERE sealed.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND sealed.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND sealed.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND sealed.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
)
OR EXISTS (
  SELECT 1
  FROM web_auth_session_subjects AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are sealed or cannot be replaced');
END
```

```sql
CREATE TRIGGER web_auth_session_subjects_immutable
BEFORE UPDATE ON web_auth_session_subjects
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are immutable');
END
```

```sql
CREATE TRIGGER web_auth_session_subjects_retained
BEFORE DELETE ON web_auth_session_subjects
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are retained');
END
```

### 4.4 Objects 14–18 — Auth-session conflict, revocation, Actor scope, and completeness

```sql
CREATE TRIGGER web_auth_sessions_no_replace
BEFORE INSERT ON web_auth_sessions
WHEN EXISTS (
  SELECT 1
  FROM web_auth_sessions AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  )
  OR existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  OR existing.token_digest IS NEW.token_digest
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND existing.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth sessions cannot be replaced');
END
```

```sql
CREATE TRIGGER web_auth_sessions_revoke_only
BEFORE UPDATE ON web_auth_sessions
WHEN NOT (
  OLD.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  AND NEW.status COLLATE BINARY IS 'REVOKED' COLLATE BINARY
  AND CAST(NEW.org_id AS BLOB) IS CAST(OLD.org_id AS BLOB)
  AND CAST(NEW.application_id AS BLOB) IS CAST(OLD.application_id AS BLOB)
  AND CAST(NEW.installation_id AS BLOB) IS CAST(OLD.installation_id AS BLOB)
  AND CAST(NEW.auth_session_id AS BLOB) IS CAST(OLD.auth_session_id AS BLOB)
  AND NEW.token_digest IS OLD.token_digest
  AND NEW.csrf_digest IS OLD.csrf_digest
  AND CAST(NEW.actor_id AS BLOB) IS CAST(OLD.actor_id AS BLOB)
  AND CAST(NEW.issuer AS BLOB) IS CAST(OLD.issuer AS BLOB)
  AND NEW.provider_issued_at_ms IS OLD.provider_issued_at_ms
  AND NEW.provider_expires_at_ms IS OLD.provider_expires_at_ms
  AND NEW.expires_at_ms IS OLD.expires_at_ms
  AND NEW.group_subject_count IS OLD.group_subject_count
  AND NEW.role_subject_count IS OLD.role_subject_count
  AND OLD.row_version < 9223372036854775807
  AND NEW.row_version IS OLD.row_version + 1
  AND CAST(NEW.created_by_service_principal_id AS BLOB)
        IS CAST(OLD.created_by_service_principal_id AS BLOB)
  AND CAST(NEW.created_trace_id AS BLOB) IS CAST(OLD.created_trace_id AS BLOB)
  AND NEW.created_at_ms IS OLD.created_at_ms
  AND OLD.revoked_by_service_principal_id IS NULL
  AND OLD.revoked_trace_id IS NULL
  AND OLD.revoked_at_ms IS NULL
  AND NEW.revoked_by_service_principal_id IS NOT NULL
  AND NEW.revoked_trace_id IS NOT NULL
  AND NEW.revoked_at_ms IS CAST(unixepoch('subsec') * 1000 AS INTEGER)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth sessions permit only terminal revocation');
END
```

```sql
CREATE TRIGGER web_auth_sessions_retained
BEFORE DELETE ON web_auth_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth sessions are retained');
END
```

```sql
CREATE TRIGGER web_auth_sessions_actor_scope
BEFORE INSERT ON web_auth_sessions
WHEN NOT (
  NEW.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  AND NEW.row_version IS 1
  AND NEW.revoked_by_service_principal_id IS NULL
  AND NEW.revoked_trace_id IS NULL
  AND NEW.revoked_at_ms IS NULL
  AND NEW.created_at_ms IS CAST(unixepoch('subsec') * 1000 AS INTEGER)
  AND EXISTS (
    SELECT 1
    FROM platform_actor_identities AS actor
    WHERE actor.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND actor.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
      AND actor.issuer COLLATE BINARY = NEW.issuer COLLATE BINARY
      AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session Actor scope or birth mismatch');
END
```

```sql
CREATE TRIGGER web_auth_sessions_subjects_complete
BEFORE INSERT ON web_auth_sessions
WHEN NOT (
  (SELECT COUNT(*)
   FROM web_auth_session_subjects AS subject
   WHERE subject.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IS 'GROUP' COLLATE BINARY)
    IS NEW.group_subject_count
  AND
  (SELECT COUNT(*)
   FROM web_auth_session_subjects AS subject
   WHERE subject.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IS 'ROLE' COLLATE BINARY)
    IS NEW.role_subject_count
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are incomplete');
END
```

<!-- D54_EXACT_SQL_END -->

Children are inserted before the parent. Parent INSERT both seals exact cardinality and prevents later child
birth; retained/immutable guards make that snapshot permanent. The actor-scope trigger protects birth only.
It is intentionally not attached to UPDATE because Actor/session revocation must remain possible after the
other row is already revoked, and every ordinary authentication read has a stronger currentness obligation.

## 5. Exact fragment and assertion API

The proposed future module name is exactly
`skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts`. Its complete literal import surface is
exactly these two declarations, in this order:

```ts
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
```

`normalizeSqlStructure` is the sole runtime import and is used only by the local physical-shape assertion.
The three publication names are type-only: `PublicationMutationSql` is the exact internal `install` parameter,
`PublicationReadSql` is the exported assertion parameter, and `PublicationFragment` types the exported frozen
fragment. There is no other type-only, runtime, local, dynamic, aliased, `require`, `createRequire`, package,
driver, Registry, crypto, writer, reader, marker, initializer, catalog, filesystem, process, environment,
network, OIDC, HTTP, or Runtime import. Changing the paths, binding set/order, or declaration order is a
contract change.

Its public schema-only surface is:

```ts
export interface RegistryIdentityIngressV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export interface RegistryIdentityIngressV12TableObject
  extends RegistryIdentityIngressV12SchemaObject {
  readonly type: "table";
}

export interface RegistryIdentityIngressV12TriggerObject
  extends RegistryIdentityIngressV12SchemaObject {
  readonly type: "trigger";
}

export type RegistryIdentityIngressV12ObjectInventory = readonly [
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
];

export const REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS:
  RegistryIdentityIngressV12ObjectInventory;

export const REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT: PublicationFragment;

export class RegistryIdentityIngressV12SchemaError extends Error {
  constructor(message: string);
}

export function assertRegistryIdentityIngressV12Schema(
  read: PublicationReadSql,
): void;
```

The future exported inventory and every object record are runtime-frozen. The fragment is frozen, has exact
`name = "registry-identity-ingress-v12-schema"`, and executes each fixed SQL string once in order. It emits
no transaction, savepoint, marker, seed, DML, assertion, secret read, HMAC, or legacy import and retains no
facade. Its `install` method explicitly accepts `PublicationMutationSql`; the capability is used only for the
eighteen ordered DDL executions and is neither stored nor widened.

The read-only local assertion has this proposed exact contract:

1. Reject a case-insensitive main-schema object named `pragma_database_list`, then require
   `main.pragma_database_list()` to contain only `main` and `temp`.
2. Query non-internal, non-null-SQL main objects whose names case-insensitively match one of the eighteen
   names or whose target table case-insensitively matches one of the four owned tables.
3. Require one case-exact row per manifest object with exact type, target, and normalized SQL. Missing,
   altered, case-varied, duplicate, explicit index, extra table/trigger/view, or wrong target rejects.
4. Run the same protected-name/target-table query over `sqlite_temp_schema` and require no rows. Attachments,
   TEMP shadows, and TEMP triggers targeting owned main tables reject.
5. The local assertion does not infer trusted UTF-8, secret matching, exact-one installation, subject HMAC,
   expiry currentness, or operational authentication from SQL shape. Those are codec/opener/reader/global
   obligations.

SQLite-owned `sqlite_autoindex_*` rows have null SQL and are not application-owned objects. The executable
gate must still inspect their semantic domains, ordered key columns, BINARY collations, uniqueness,
ascending flags, and non-partial shape independently of unstable autoindex names.

## 6. Exact external interface and test-only fixture

This fragment has exactly one external parent interface:

- `platform_service_principals(service_principal_id)`: the Decision #49 deployment-global BINARY primary
  key. Creation/revocation references are immediate. Existence records attribution spelling only and is not
  proof that the current caller is that service.

There is deliberately no external ACTIVE-Actor fixture. `platform_actor_identities` is object 2 above. Its
exact auth-session FK interface is only the BINARY primary key `(org_id, actor_id)`; issuer equality and
current ACTIVE status are separate object-17 predicates explained in section 3.2.

An isolated two-driver schema gate may create only this unowned fixture before the eighteen objects:

```sql
CREATE TABLE platform_service_principals (
  service_principal_id TEXT COLLATE BINARY PRIMARY KEY
) STRICT, WITHOUT ROWID;
```

Fixture layout is test convenience and receives no object-manifest or implementation credit. The completed
global assertion must prove the real Decision #49 object and its BINARY parent key; a child-side BINARY
declaration cannot repair a NOCASE parent because SQLite FK equality uses the parent key's collation.

## 7. Proposed authentication assertion boundary

This schema does not authorize an HTTP request by itself. A later operational decision must freeze the
writer/reader API, but it may not weaken these minimum assertions:

- the identity callback accepts the matching Decision #52 `VerifiedWebIdentityAcceptor` capability **before**
  HMAC, id generation, time SQL, or any read/write;
- fixed composition context supplies organization and application; completed reopen supplies the sole
  retained installation id; browser/query/JSON values cannot select any of them;
- auth-session birth writes exact GROUP/ROLE children first and the parent last in one transaction, using
  database-time expressions rather than a caller time;
- token authentication strictly decodes/re-encodes the canonical `was2_` credential, computes the v2 HMAC,
  and selects by the fixed namespace plus raw `token_digest`—never by Actor/provider fields from the caller;
- every request then rechecks session `ACTIVE`, Actor `ACTIVE`, `database_now < expires_at_ms`,
  `database_now < provider_expires_at_ms`, exact issuer binding, installation ownership, and local
  revocation. A state-changing request additionally strictly verifies the independently derived,
  session-bound `csrf2_` digest after the session row is selected;
- the consumer receives a composition-private accepted-auth capability, not mutable row fields or key
  bytes. Raw token, raw CSRF, root secret, derived keys, and raw provider subject never enter SQLite; and
- logout, session revocation, Actor revocation, provider/effective expiry, missing key, or changed key fails
  closed immediately. No prior key or fallback lookup is attempted.

This section is an invariant boundary, not a frozen operational TypeScript API and earns zero reader/writer
credit.

## 8. Mandatory dual-driver gate after Boss confirmation

One future named gate, `registry-identity-ingress-v12-schema`, must run the same matrix against Node
`DatabaseSync` and `better-sqlite3`. Neither driver may be skipped and driver versions must be reported.
Independent test literals must prevent a production constant from becoming its own oracle.

`[V]` Research-only extraction on 2026-08-13 executed the current eighteen fence payloads, without editing
them, against Node `DatabaseSync` with SQLite `3.51.3` and `better-sqlite3 13.0.3` with SQLite `3.53.4`.
Both installed all 18 objects and rolled the fragment back to zero owned objects. Both then passed one
positive parent-last GROUP+ROLE seal; exact `7/12/6/21` column counts; `2/2/1/4` semantic index-domain
counts; the exact two-column Actor-PK FK; wrong-issuer and REVOKED-Actor birth negatives; retained-session
Actor revocation; second-revocation refusal; incomplete subject count; deferred-orphan COMMIT failure; late-
subject refusal; `OR IGNORE` conflict interception; and a clean `foreign_key_check`. This disposable probe is
evidence that the draft SQL parses and its critical correction behaves identically in the two current
drivers. It is not the future checked-in exhaustive gate and grants zero implementation credit.

### 8.1 Installation and physical shape

1. Extract and install all eighteen SQL payloads inside `BEGIN IMMEDIATE`; assert exact manifest/SQL order,
   then roll back to zero owned objects. Inject failure after every ordinal and prove exact-prefix visibility
   plus full rollback. Freeze the exact two-declaration import surface from section 5 through a resolved source
   graph and reject every additional static, dynamic, aliased, CommonJS, or transitive production dependency.
2. Freeze exact column counts/order: installation `7`, Actor `12`, subject `6`, auth session `21`; declared
   affinity, NOT NULL, no default/generated/hidden field, and exact PK ordinal. Require `strict=1`, `wr=1`,
   and no `rowid`, `_rowid_`, or `oid` surface.
3. Require no application index. Normalize all autoindexes to the exact domains: installation PK plus one
   UNIQUE; Actor PK plus provider-lookup UNIQUE; subject PK; auth PK plus auth-id,
   token-digest, and actor-binding UNIQUEs. Every TEXT key is BINARY, all are unique/non-partial/ascending.
4. Assert exact FK mappings/timing: subject four-column FK deferred; installation/Actor/service auth edges
   immediate; both nullable revocation-service edges immediate when populated. A subject orphan fails COMMIT;
   every other missing parent fails the statement.

### 8.2 Representation, birth, scope, and completeness

5. Exercise every TEXT/BLOB/integer min/max and off-by-one, embedded NUL, id prefix/body/forbidden byte,
   BLOB type/31/32/33 bytes, subject kind/count, status, row-version, timestamp safe-integer endpoints, and
   revocation nullity shape. Malformed UTF-8 cast to TEXT remains a required negative boundary control for
   the future fatal raw reader; SQL alone must not claim to reject it.
6. Freeze statement-time birth for installation, Actor, and auth session. Caller past/future time, born
   REVOKED, non-one version, partial revocation fields, provider issue in the future, provider already
   expired, zero/over-15-minute provider lifetime, zero/over-15-minute effective lifetime, and effective
   expiry after provider expiry all reject.
7. Vary Actor scope independently: missing Actor, wrong org/id/issuer/case, REVOKED Actor, malformed
   two-column parent key, and a decoy ACTIVE Actor. Prove an exact ACTIVE/issuer match succeeds, a later Actor
   revocation succeeds without FK mutation, and all its retained auth sessions become operationally
   unusable under the proposed reader assertion.
8. Positive zero/one/many GROUP and ROLE cases insert children first and parent last. Missing, extra,
   wrong-kind, wrong namespace, wrong application/installation, duplicate, count under/overstatement, and
   parent-first attempts reject or fail COMMIT as appropriate. Every late child fails the exact sealed
   message.

### 8.3 Complete conflict and history closure

9. Attack every declared PK/UNIQUE domain with plain INSERT, `OR ABORT`, `OR FAIL`, `OR IGNORE`,
   `OR REPLACE`, `REPLACE INTO`, conflict-target `DO NOTHING`, and conflict-target `DO UPDATE`. Preserve all
   original bytes and require the exact no-replace classification for a structurally valid collision.
10. Attack every immutable/retained column with plain UPDATE, same-value UPDATE, `UPDATE OR REPLACE`, and
    DELETE. Repeat with recursive triggers ON and OFF. Subject/installation writes always fail; neither
    REPLACE nor UPSERT may hide a victim delete.
11. For Actor and auth-session revocation, prove exactly one current CAS succeeds and every replay, stale or
    skipped row version, overflow, resurrection, second revoke, identity/claim/count/digest/creation rewrite,
    partial attribution, caller timestamp, missing service parent, and case mutation fails without DML.
12. Add one sacrificial UNIQUE to copied DDL without a corresponding conflict arm and require the
    inventory/conflict-domain assertion to fail. This is the positive control against silent schema growth.

### 8.4 Assertion, unsafe connection, crypto, and reopen boundary

13. The local assertion rejects missing/changed/extra/case-varied objects, explicit index, altered CHECK/FK
    timing/collation, rowid substitution, TEMP owned-name/target shadows, attachments, and a main-schema
    `pragma_database_list` shadow. A TEMP object with that pragma name cannot hide an attachment from the
    explicitly qualified `main.pragma_database_list()` authority query and is a required non-bypass control,
    not a separately rejected protected object.
14. Unsafe-pragma controls prove that disabled FK/CHECK or globally deferred immediate FKs can bypass this
    fragment. Those modes are rejected operational preconditions, not supported configurations.
15. A separate crypto gate must reproduce complete message bytes and goldens for the four HKDF/HMAC domains,
    canonical token/CSRF decode/re-encode, domain separation, changed/missing key refusal, and no previous-
    key path. This schema gate alone earns no crypto credit.
16. Completed reopen remains impossible to claim until a later global packet owns exact-one installation,
    secret capture implementation, verifier comparison, every retained consumer/reverse relation, service seed,
    canonical global manifest, markers, initializer transaction, unknown-COMMIT classification, and opener.

## 9. No compatibility path

Fresh final-v12 has no Registry-v7 identity/auth tables, `provider_subject_digest` text hex, unkeyed SHA-256,
`created_by_service_id`, `verified_at_ms`, `wat_` credential, organization-only auth namespace, repeated child
issuer, missing counts, mutable in-place repair, legacy read/import, migration, alias, fallback, or dual
read/write. A previously provisioned incompatible database is deliberately reprovisioned after the complete
final-v12 graph is accepted.

## 10. Boss confirmation still required

The concrete secret adapter is not a Decision #54 choice. It may be Vault/KMS unwrap, an inherited file
descriptor, a protected file, environment injection, or another deployment-owned sealed source. Every
adapter must deliver one exact 32-byte value into the same opaque capture boundary before the publication
transaction; raw and derived keys are never exported or retained in SQLite. Decision #54 implementation
remains blocked only on Boss confirming:

1. the external exact-32-byte root-secret and opaque capture boundary, with the concrete sealed-source
   adapter treated as deployment input outside this decision;
2. the proposed no-online-rotation/full-reprovision Alpha rule;
3. the crypto-v2 HKDF/HMAC domains and raw 32-byte storage;
4. literal BINARY GROUP/ROLE storage, omitted child issuer, and non-UNIQUE independent CSRF digest;
5. the four-table slice boundary and exact SQL/API/assertion/gate bytes in this draft.

A narrow capture/opener API must not change the table layout or expose raw/derived key bytes. A deployment
that requires key ids, online rotation, database-wrapped secrets, or multiple roots is a different
schema/operational decision and this draft must be revised before code.

## 11. Adversarial review

The draft was attacked against the core principles, accepted Decisions #33/#45/#49/#50/#52, the Decision
#54 preparation packet, the falsified-mechanism catalog, and the O12 specification. The preparation packet's
short summary omitted Decision #33's separate 15-minute provider-lifetime ceiling; the exact CHECK and test
matrix retain the accepted rule and this draft now cites its owner explicitly.

- **P0: 0 known.** Organization/application/installation and Actor identity are server/control-plane facts;
  browser fields cannot grant authority. Secret/key bytes and raw provider subjects are absent from SQLite,
  and sandbox state is not consulted.
- **P1: 0 known within the proposed local slice after correction.** The original ambiguous “FK to ACTIVE
  Actor” is replaced by the existing two-column Actor PK FK plus separate ACTIVE/issuer birth predicates and
  a mandatory current-status read. This avoids both revoked-Actor birth, a redundant identity key, and the
  revocation-blocking FK bug. Every declared
  conflict domain has a no-replace arm, parent-last subject completeness is total, and the normalizer plus
  three publication types now have one exact positive import allowlist rather than a blueprint-time choice.
- **P2: 0 known within the draft.** The concrete sealed-source adapter is correctly classified as a
  deployment input behind one frozen exact-32-byte opaque capture boundary, not a schema topology choice.
  Crypto/capture implementation, verifier-backed reopen, and product composition still have zero completion
  credit until their separately required gates pass.
- **P3: 0 known after editorial pass.** The manifest is `4 + 14 = 18`, column counts are `7/12/6/21`, all
  semantic TEXT columns explicitly declare BINARY, `created_by_service_principal_id` does not copy the legacy
  name, and status/time/version terminology is consistent.

The five likeliest future regressions the mandatory gate must keep red are: putting `status` in the Actor FK
and thereby blocking revocation; accepting an auth session whose Actor was already revoked; allowing a late
subject or wrong count after parent seal; adding a UNIQUE without a no-replace arm; expanding or aliasing the
two-declaration source boundary; and reporting a local schema pass as crypto, writer, reopen, policy, UI,
Stage 04, or O12 completion.

**Draft verdict:** `READY_FOR_BOSS/EXACT-BYTE REVIEW ONLY — DO NOT IMPLEMENT — P0:0 P1:0 P2:0 P3:0`.
