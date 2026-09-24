// Research fixed locators against complete frozen parents; no classifier gate.
import assert from 'node:assert/strict';
import test from 'node:test';
import Better from '../../skeleton/runtime/node_modules/better-sqlite3/lib/index.js';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {currentAgentConfiguration, configurationByKey, configurationByCreator,
  sessionBirthConfiguration, decodeCurrentAgentConfiguration, decodeExactConfiguration}
  from './.stage-05-configuration-locators-20260918.mjs';
import {byConfiguration} from './.stage-05-reference-queries-20260918.mjs';
const bytes = (s: string) => new TextEncoder().encode(s);

for (const driver of ['node:sqlite', 'better-sqlite3'] as const) {
  test(`${driver}: exact current, creator and Session-birth locator queries`, async t => {
    const h = await createRealSessionGraphV12(t, driver, 2, 2);
    try {
      const scope = [bytes(h.S.org_id), bytes(h.S.agent_id)];
      const snapshots = ['platform_agents', 'platform_agent_config_versions', 'platform_agent_config_asset_refs', 'platform_sessions'];
      const before = snapshots.map(table => h.all('SELECT * FROM ' + table));
      await t.test('current Agent key resolves exact C; creator lookup preserves both historical versions', () => {
        const current = h.all(currentAgentConfiguration, scope);
        assert.equal(current.length, 1);
        const key = decodeCurrentAgentConfiguration(current[0]);
        assert.equal(key.config_version, 2n);
        for (const version of [1n, 2n]) {
          const rows = h.all(configurationByKey, [...scope, version]);
          assert.equal(rows.length, 1);
          const exact = decodeExactConfiguration(rows[0]);
          assert.equal(exact.config_version, version);
          const parent = h.all('SELECT created_by_actor_assertion_id FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? AND config_version=?', [h.S.org_id, h.S.agent_id, version])[0]!;
          const creators = h.all(configurationByCreator, [bytes(parent.created_by_actor_assertion_id as string)]);
          assert.equal(creators.length, 1);
          assert.deepEqual(decodeExactConfiguration(creators[0]), exact);
          assert.equal(h.all(byConfiguration, [...scope, version]).length, 0, 'this real fixture has zero asset refs; not nonzero-reference evidence');
        }
      });
      await t.test('Session birth uses all three scope coordinates and exact stored digests', () => {
        for (const session of h.sessions) {
          const bindings = [bytes(session.S.org_id), bytes(session.S.agent_id), bytes(session.S.session_id)];
          const rows = h.all(sessionBirthConfiguration, bindings);
          assert.equal(rows.length, 1);
          const c = decodeExactConfiguration(rows[0]);
          assert.deepEqual({...c}, {org_id: session.S.org_id, agent_id: session.S.agent_id, ...session.C});
          assert.deepEqual(c, decodeExactConfiguration(h.all(configurationByKey, [...scope, c.config_version])[0]));
          for (let index = 0; index < 3; index++) {
            const wrong = [...bindings]; wrong[index] = bytes('wrong-scope');
            assert.deepEqual(h.all(sessionBirthConfiguration, wrong), []);
          }
        }
        const mutant = sessionBirthConfiguration.replace(' AND CAST(s.session_id AS BLOB) = ?', '');
        assert.notEqual(mutant, sessionBirthConfiguration);
        assert.equal(h.all(mutant, scope).length, 2, 'dropping Session key is caught even when both Sessions share C');
      });
      await t.test('absence, NULL current pointer, malformed storage and lost digest are distinct', () => {
        assert.deepEqual(h.all(configurationByKey, [...scope, 99n]), []);
        assert.deepEqual(h.all(configurationByCreator, [bytes('aas_' + 'Z'.repeat(22))]), []);
        const current = h.all(currentAgentConfiguration, scope)[0]!;
        const nullable = {...current, config_version_storage: 'null', config_version_value: null};
        assert.equal(decodeCurrentAgentConfiguration(nullable).config_version, null);
        assert.throws(() => decodeCurrentAgentConfiguration({...nullable, config_version_value: 0n}), /null version/);
        assert.throws(() => decodeCurrentAgentConfiguration({...current, config_version_value: 2}), /lossless/);
        const exact = h.all(configurationByKey, [...scope, 1n])[0]!;
        const missing = {...exact}; delete missing.resolved_bundle_digest_value;
        assert.throws(() => decodeExactConfiguration(missing), /exact locator/);
        assert.throws(() => decodeExactConfiguration({...exact, config_version_storage: 'null', config_version_value: null}), /version storage/);
        // Deliberate native-row mutations test decoder behavior, not admitted DB corruption.
      });
      assert.deepEqual(snapshots.map(table => h.all('SELECT * FROM ' + table)), before);
      assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
    } finally { h.db.close(); }
  });
}

test('real publication advances current C without rewriting Session-birth C; both read drivers agree', async t => {
  // Only Node writers coexist. Better opens readonly after publication/Node close.
  const h = await createRealSessionGraphV12(t, 'node:sqlite', 1, 1, undefined, undefined, undefined, true);
  const scope = [bytes(h.S.org_id), bytes(h.S.agent_id)];
  const sessionScope = [...scope, bytes(h.S.session_id)];
  let nodeClosed = false;
  try {
    const birth = decodeExactConfiguration(h.all(sessionBirthConfiguration, sessionScope)[0]);
    assert.equal(birth.config_version, 1n);
    assert.ok(h.configurationPublisherForTestOnly);
    h.configurationPublisherForTestOnly.publishNext();
    assert.equal(decodeCurrentAgentConfiguration(h.all(currentAgentConfiguration, scope)[0]).config_version, 2n);
    assert.deepEqual(decodeExactConfiguration(h.all(sessionBirthConfiguration, sessionScope)[0]), birth);
    assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
    h.configurationPublisherForTestOnly.close();
    h.db.close(); nodeClosed = true;
    const db = new Better(h.databasePath, {readonly: true, fileMustExist: true});
    try {
      const all = (sql: string, bindings: Uint8Array[]) => db.prepare(sql).safeIntegers(true).all(...bindings);
      assert.equal(decodeCurrentAgentConfiguration(all(currentAgentConfiguration, scope)[0]).config_version, 2n);
      assert.deepEqual(decodeExactConfiguration(all(sessionBirthConfiguration, sessionScope)[0]), birth);
    } finally { db.close(); }
  } finally {
    if (!nodeClosed) { h.configurationPublisherForTestOnly?.close(); h.db.close(); }
  }
});
