// Candidate private SQL/decoder fragments only. No production reader or authority.
import assert from 'node:assert/strict';

export const byConfiguration = `SELECT
  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,
  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,
  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,
  typeof(r.asset_kind) AS asset_kind_storage, CAST(r.asset_kind AS BLOB) AS asset_kind_value,
  typeof(r.asset_ordinal) AS asset_ordinal_storage, r.asset_ordinal AS asset_ordinal_value,
  typeof(r.asset_version_id) AS asset_version_id_storage, CAST(r.asset_version_id AS BLOB) AS asset_version_id_value,
  typeof(r.asset_digest) AS asset_digest_storage, CAST(r.asset_digest AS BLOB) AS asset_digest_value
FROM main.platform_agent_config_asset_refs AS r
WHERE CAST(r.org_id AS BLOB) = ?
  AND CAST(r.agent_id AS BLOB) = ?
  AND r.config_version = ?
ORDER BY CAST(r.asset_kind AS BLOB), r.asset_ordinal`;

export const byAssetReverse = `SELECT
  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,
  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,
  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,
  typeof(r.asset_kind) AS asset_kind_storage, CAST(r.asset_kind AS BLOB) AS asset_kind_value,
  typeof(r.asset_ordinal) AS asset_ordinal_storage, r.asset_ordinal AS asset_ordinal_value,
  typeof(r.asset_version_id) AS asset_version_id_storage, CAST(r.asset_version_id AS BLOB) AS asset_version_id_value,
  typeof(r.asset_digest) AS asset_digest_storage, CAST(r.asset_digest AS BLOB) AS asset_digest_value
FROM main.platform_agent_config_asset_refs AS r
WHERE EXISTS (
  SELECT 1 FROM main.platform_agent_config_asset_refs AS selected
  WHERE CAST(selected.asset_version_id AS BLOB) = ?
    AND CAST(selected.org_id AS BLOB) IS CAST(r.org_id AS BLOB)
    AND CAST(selected.agent_id AS BLOB) IS CAST(r.agent_id AS BLOB)
    AND selected.config_version IS r.config_version
)
ORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), r.config_version,
  CAST(r.asset_kind AS BLOB), r.asset_ordinal`;

export const byAgentReverse = `SELECT
  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,
  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,
  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,
  typeof(r.asset_kind) AS asset_kind_storage, CAST(r.asset_kind AS BLOB) AS asset_kind_value,
  typeof(r.asset_ordinal) AS asset_ordinal_storage, r.asset_ordinal AS asset_ordinal_value,
  typeof(r.asset_version_id) AS asset_version_id_storage, CAST(r.asset_version_id AS BLOB) AS asset_version_id_value,
  typeof(r.asset_digest) AS asset_digest_storage, CAST(r.asset_digest AS BLOB) AS asset_digest_value
FROM main.platform_agent_config_asset_refs AS r
WHERE CAST(r.agent_id AS BLOB) = ?
ORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), r.config_version,
  CAST(r.asset_kind AS BLOB), r.asset_ordinal`;

const fields = Object.freeze(['org_id', 'agent_id', 'config_version', 'asset_kind',
  'asset_ordinal', 'asset_version_id', 'asset_digest']);
const columns = fields.flatMap(name => [name + '_storage', name + '_value']);
const textDecoder = new TextDecoder('utf-8', {fatal: true, ignoreBOM: true});
const textEncoder = new TextEncoder();

// Input is a private native row, never a public token/DTO/callback result.
export function decodeReference(row) {
  assert.deepEqual(Reflect.ownKeys(row), columns, 'exact 14 native coordinates');
  const descriptors = Object.getOwnPropertyDescriptors(row);
  for (const column of columns) assert.ok(Object.hasOwn(descriptors[column], 'value'), 'native data descriptor');
  const result = Object.create(null);
  for (const name of fields) {
    const storage = descriptors[name + '_storage'].value;
    const value = descriptors[name + '_value'].value;
    if (name === 'config_version' || name === 'asset_ordinal') {
      assert.equal(storage, 'integer', name + ': integer storage');
      assert.equal(typeof value, 'bigint', name + ': lossless bigint');
      assert.ok(value >= -(1n << 63n) && value < (1n << 63n), name + ': int64');
      result[name] = value;
    } else {
      assert.equal(storage, 'text', name + ': text storage');
      assert.ok(value instanceof Uint8Array, name + ': original text bytes');
      const decoded = textDecoder.decode(value);
      assert.deepEqual(textEncoder.encode(decoded), new Uint8Array(value), name + ': exact UTF-8');
      result[name] = decoded;
    }
  }
  const org = textEncoder.encode(result.org_id);
  assert.ok(org.length >= 1 && org.length <= 1024 && !result.org_id.includes('\0'), 'org domain');
  assert.match(result.agent_id, /^agt_[A-Za-z0-9_-]{22}$/u, 'Agent domain');
  assert.ok(result.config_version >= 1n, 'configuration version domain');
  assert.ok(result.asset_kind === 'TOOL_MANIFEST' || result.asset_kind === 'SKILL', 'asset kind domain');
  assert.ok(result.asset_ordinal >= 0n && result.asset_ordinal <= 127n, 'ordinal domain');
  assert.match(result.asset_version_id,
    result.asset_kind === 'TOOL_MANIFEST' ? /^tmv_[A-Za-z0-9_-]{22}$/u : /^skv_[A-Za-z0-9_-]{22}$/u,
    'asset identity domain');
  assert.match(result.asset_digest, /^[0-9a-f]{64}$/u, 'digest domain');
  return Object.freeze(result);
}
