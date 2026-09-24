// Research literals only: source ownership/authentication are not selected APIs.
import assert from 'node:assert/strict';

export const currentAgentConfiguration = `SELECT
  typeof(a.org_id) AS org_id_storage, CAST(a.org_id AS BLOB) AS org_id_value,
  typeof(a.agent_id) AS agent_id_storage, CAST(a.agent_id AS BLOB) AS agent_id_value,
  typeof(a.current_config_version) AS config_version_storage, a.current_config_version AS config_version_value
FROM main.platform_agents AS a
WHERE CAST(a.org_id AS BLOB) = ? AND CAST(a.agent_id AS BLOB) = ?`;

export const configurationByKey = `SELECT
  typeof(c.org_id) AS org_id_storage, CAST(c.org_id AS BLOB) AS org_id_value,
  typeof(c.agent_id) AS agent_id_storage, CAST(c.agent_id AS BLOB) AS agent_id_value,
  typeof(c.config_version) AS config_version_storage, c.config_version AS config_version_value,
  typeof(c.configuration_digest) AS configuration_digest_storage, CAST(c.configuration_digest AS BLOB) AS configuration_digest_value,
  typeof(c.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value
FROM main.platform_agent_config_versions AS c
WHERE CAST(c.org_id AS BLOB) = ? AND CAST(c.agent_id AS BLOB) = ? AND c.config_version = ?`;

export const configurationByCreator = `SELECT
  typeof(c.org_id) AS org_id_storage, CAST(c.org_id AS BLOB) AS org_id_value,
  typeof(c.agent_id) AS agent_id_storage, CAST(c.agent_id AS BLOB) AS agent_id_value,
  typeof(c.config_version) AS config_version_storage, c.config_version AS config_version_value,
  typeof(c.configuration_digest) AS configuration_digest_storage, CAST(c.configuration_digest AS BLOB) AS configuration_digest_value,
  typeof(c.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value
FROM main.platform_agent_config_versions AS c
WHERE CAST(c.created_by_actor_assertion_id AS BLOB) = ?`;

export const sessionBirthConfiguration = `SELECT
  typeof(s.org_id) AS org_id_storage, CAST(s.org_id AS BLOB) AS org_id_value,
  typeof(s.agent_id) AS agent_id_storage, CAST(s.agent_id AS BLOB) AS agent_id_value,
  typeof(s.created_config_version) AS config_version_storage, s.created_config_version AS config_version_value,
  typeof(s.created_configuration_digest) AS configuration_digest_storage, CAST(s.created_configuration_digest AS BLOB) AS configuration_digest_value,
  typeof(s.created_resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(s.created_resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value
FROM main.platform_sessions AS s
WHERE CAST(s.org_id AS BLOB) = ? AND CAST(s.agent_id AS BLOB) = ? AND CAST(s.session_id AS BLOB) = ?`;

const keyFields = Object.freeze(['org_id', 'agent_id', 'config_version']);
const exactFields = Object.freeze([...keyFields, 'configuration_digest', 'resolved_bundle_digest']);
const utf8 = new TextDecoder('utf-8', {fatal: true, ignoreBOM: true});
const bytes = value => new TextEncoder().encode(value);

function decode(row, fields, nullableVersion) {
  assert.deepEqual(Reflect.ownKeys(row), fields.flatMap(f => [f + '_storage', f + '_value']), 'exact locator projection');
  const d = Object.getOwnPropertyDescriptors(row), result = Object.create(null);
  for (const f of fields) {
    assert.ok(Object.hasOwn(d[f + '_storage'], 'value') && Object.hasOwn(d[f + '_value'], 'value'), 'native data only');
    const storage = d[f + '_storage'].value, value = d[f + '_value'].value;
    if (f === 'config_version') {
      if (nullableVersion && storage === 'null') {
        assert.equal(value, null, 'null version representation');
        result[f] = null;
      } else {
        assert.equal(storage, 'integer', 'version storage');
        assert.equal(typeof value, 'bigint', 'lossless version');
        assert.ok(value >= 1n && value < 1n << 63n, 'positive int64 version');
        result[f] = value;
      }
    } else {
      assert.equal(storage, 'text', f + ' storage');
      assert.ok(value instanceof Uint8Array, 'text bytes');
      result[f] = utf8.decode(value);
      assert.deepEqual(bytes(result[f]), new Uint8Array(value), 'exact UTF-8');
    }
  }
  assert.ok(bytes(result.org_id).length >= 1 && bytes(result.org_id).length <= 1024 && !result.org_id.includes('\0'), 'org domain');
  assert.equal(result.agent_id.length, 26, 'Agent domain');
  assert.match(result.agent_id, /^agt_[A-Za-z0-9_-]{22}$/u, 'Agent domain');
  for (const f of ['configuration_digest', 'resolved_bundle_digest']) if (fields.includes(f)) {
    assert.equal(result[f].length, 64, 'digest domain');
    assert.match(result[f], /^[0-9a-f]{64}$/u, 'digest domain');
  }
  return Object.freeze(result);
}

// NULL current pointer is distinct from absent Agent and malformed storage.
export const decodeCurrentAgentConfiguration = row => decode(row, keyFields, true);
export const decodeExactConfiguration = row => decode(row, exactFields, false);
