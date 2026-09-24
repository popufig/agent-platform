/** Research fixture preparation, not a Stage5 joint reader or production API.
 * Real frozen asset writers and resolvers build two nonempty reference parents.
 * The inherited request/handle test doubles do not prove production identity.
 */
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import BetterSqlite from '../../skeleton/runtime/node_modules/better-sqlite3/lib/index.js';
import type {TestContext} from 'node:test';
import {createRegistryAgentAssetOperationsV12} from '../../skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts';
import {seedAssetPublishGrant} from './.stage-05-nonzero-reference-grant-20260918.ts';

const exact = (entries: readonly (readonly [string, unknown])[]): any => {
  const result = Object.create(null);
  for (const [key, value] of entries) Object.defineProperty(result, key, {value, enumerable: true});
  return Object.freeze(result);
};

export function prepareNonzeroReferenceAssets(t: TestContext, h: any) {
  const {database, databasePath, context, agentId, request, service,
    requestAcceptor, serviceAcceptor, handlePair} = h;
  seedAssetPublishGrant(database, context, agentId);
  const open = (readonly: boolean) => {
    const db = new DatabaseSync(databasePath, {readOnly: readonly,
      allowExtension: false, enableForeignKeyConstraints: true,
      enableDoubleQuotedStringLiterals: false});
    db.exec('PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF');
    if (readonly) db.exec('PRAGMA query_only=ON');
    return db;
  };
  const storedActorFactIntegrityPort = exact([
    ['assertStoredAssetPublication', function(fact: any) {
      assert.equal(fact.orgId, context.orgId);
      assert.equal(fact.agentId, agentId);
      const row = database.prepare(`SELECT o.operation_id FROM web_registry_write_operations o
        JOIN platform_actor_assertions a ON a.assertion_id=o.assertion_id AND a.write_operation_id=o.operation_id
        JOIN platform_actor_audit_events e ON e.audit_event_id=o.audit_event_id AND e.write_operation_id=o.operation_id
        WHERE o.assertion_id=? AND o.authorizing_action='ASSET_PUBLISH' AND o.org_id=? AND o.agent_id=?`)
        .get(fact.createdByActorAssertionId, context.orgId, agentId);
      assert.ok(row, 'real retained asset operation/assertion/audit parents');
    }],
    ['assertStoredConfigurationPublication', () => assert.fail('asset owner must not check CFG facts')],
  ]);
  const factory = (configured: boolean) => createRegistryAgentAssetOperationsV12(exact([
    ['openConfiguredWriterConnection', () => {
      assert.ok(configured, 'resolver-only fixture must never activate');
      return open(false);
    }],
    ['openFreshClassifierConnection', () => open(true)],
    ['openFreshReopenConnection', () => {
      const db = new BetterSqlite(databasePath, {readonly: true, fileMustExist: true});
      db.exec('PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; PRAGMA query_only=ON; PRAGMA synchronous=FULL');
      return db;
    }],
    ['requestContextAcceptor', requestAcceptor], ['serviceContextAcceptor', serviceAcceptor],
    ['publishToolManifestIssuer', handlePair.issuer], ['publishSkillVersionIssuer', handlePair.issuer],
    ['writeHandleAcceptor', handlePair.acceptor],
    ['actorFactIntegrityPort', exact([['assertExactActorFact', (fact: any) => {
      assert.equal(fact.action, 'ASSET_PUBLISH');
      assert.equal(fact.factKind, 'ASSET');
    }]])],
    ['storedActorFactIntegrityPort', storedActorFactIntegrityPort],
  ]));
  const assets = factory(true);
  let tool: any, skill: any;
  try {
    assets.lifetime.activateConfiguredWriter();
    const toolInput = exact([['agentId', agentId], ['toolManifest', {
      name: 'custom_tool', label: 'Custom Tool', description: 'Retained locator test Tool',
      parameters: {type: 'object', properties: {}}, run: {read: {path: 'README.md'}},
    }]]);
    const skillInput = exact([['agentId', agentId], ['files', [
      {path: 'SKILL.md', mode: 0o444, content: new TextEncoder().encode(
        '---\nname: helper\ndescription: Retained locator test Skill\nallowed-tools: custom_tool\n---\nPrivate body\n')},
      {path: 'lib/nested/data.txt', mode: 0o444, content: new TextEncoder().encode('Private nested content')},
    ]]]);
    const tp = assets.writer.preparePublishToolManifestV2(request, service, toolInput);
    tool = assets.writer.commitPublishToolManifestV2(request, service, toolInput, tp.operationHandle);
    const sp = assets.writer.preparePublishSkillVersionV2(request, service, skillInput);
    skill = assets.writer.commitPublishSkillVersionV2(request, service, skillInput, sp.operationHandle);
    assert.equal(tool.kind, 'PUBLISHED'); assert.equal(skill.kind, 'PUBLISHED');
  } finally {
    assets.lifetime.close();
  }
  // The asset writer is closed before the CFG writer is activated. This dormant
  // resolver opens ordinary predecessor read snapshots only during fixture setup.
  // No such opener is proposed for the Stage5 joint path.
  const reader = factory(false);
  t.after(() => reader.lifetime.close());
  return Object.freeze({resolver: reader.resolver, tool, skill});
}
