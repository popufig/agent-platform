// Source-only audit: no database opens, semantic verdicts or runtime authority.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { sessionByKey, membersByBinding } from './.stage-05-b1-a-discovery-literals-20260919.mjs';

const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const read = path => readFileSync(path, 'utf8');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sha = path => hash(readFileSync(path));
const self = 'docs/research/.stage-05-a-b1-boundary-audit-20260920.mjs';
const output = 'docs/research/stage-05-a-b1-boundary-audit-20260920.json';
const checker = 'docs/research/.stage-05-b3-parent-obligation-audit-20260920.mjs';
const previous = 'docs/research/stage-05-b3-parent-obligation-audit-20260920.json';
assert.equal(sha(previous), 'fcd1fc3ddd2a94cd6db2e4cd1fa2a9a18d7d93c8d7d823582b39f410aedb35e0');
assert.equal(sha(checker), JSON.parse(read(previous)).generator.sha256);
const locator = 'docs/research/.stage-05-b1-a-discovery-literals-20260919.mjs';
assert.equal(sha(locator), '136b766753679aa7fdece8e4d106e06caf664d4518f70d84cab566477f3ed139');
const preservation = JSON.parse(execFileSync(process.execPath, [checker, '--check'], {
  encoding: 'utf8', maxBuffer: 5_000_000,
}));
assert.equal(preservation.frozenRuntimeFiles, 345);
const files = {
  A: 'skeleton/runtime/src/deployment-binding-v4-authority.ts',
  AS: 'skeleton/runtime/src/deployment-binding-authority-v4-schema.ts',
  R: 'skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts',
  B1: 'skeleton/runtime/src/platform/session-genesis-v12.ts',
};
function extract(path, name, predicate) {
  const ast = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
  const matches = [];
  function visit(node) {
    if (predicate(node, ast)) matches.push(node);
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.equal(matches.length, 1, `${path}: ${name}`);
  const node = matches[0], source = node.getText(ast);
  return { path, name, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1, sha256: hash(source), source };
}
const fn = (path, name) => extract(path, name, n => ts.isFunctionDeclaration(n) && n.name?.text === name);
const sql = (path, prefix) => extract(path, prefix, n => ts.isNoSubstitutionTemplateLiteral(n) && n.text.startsWith(prefix));
const functions = [fn(files.A, 'readStored'), fn(files.A, 'assertMembers'),
  fn(files.A, 'requireForeignKeys'), fn(files.A, 'createALocalDatabasePublicationPort'),
  fn(files.B1, 'validateCompleteGraph')];
const tablesAndGuards = [sql(files.AS, 'CREATE TABLE fleet_deployment_binding_members ('),
  sql(files.R, 'CREATE TABLE platform_sessions ('), sql(files.R, 'CREATE TRIGGER platform_sessions_birth_exact\n'),
  sql(files.R, 'CREATE TRIGGER web_session_bindings_session_authority_complete\n')];
const a = read(files.A);
assert.equal(/platform_sessions|platform_agents|platform_agent_config_versions|platform_transcript_versions|route_generations/.test(a), false);
for (const term of ['parseCanonicalBindingV4Envelope', 'assertMembers(database, binding, epoch)']) assert.ok(functions[0].source.includes(term));
for (const term of ['database.exec("BEGIN")', 'database.exec("COMMIT")']) assert.ok(functions[3].source.includes(term));
assert.ok(functions[2].source.includes('PRAGMA foreign_keys'));
for (const term of ['lifecycle_state: "NEW"', 'transcript_version: 0n', 'workspace_version: 0n',
  'row_version: 0n', 'next_generation: 1n', 'next_manifest_generation: 1n']) assert.ok(functions[4].source.includes(term));
assert.deepEqual(sessionByKey.fields, ['org_id', 'agent_id', 'session_id']);
assert.deepEqual(sessionByKey.binds, sessionByKey.fields);
const memberTargets = [...tablesAndGuards[0].source.matchAll(/REFERENCES ([a-z_]+)\(/g)].map(m => m[1]);
assert.deepEqual(memberTargets, ['fleet_deployment_bindings', 'platform_sessions', 'platform_agent_config_versions']);
const sessionTargets = [...tablesAndGuards[1].source.matchAll(/REFERENCES ([a-z_]+)\(/g)].map(m => m[1]);
assert.deepEqual(sessionTargets, ['platform_agents', 'platform_agent_config_versions', 'platform_actor_identities', 'platform_actor_assertions', 'web_session_bindings']);

function block(path, startText, endText) {
  const text = read(path), start = text.indexOf(startText);
  assert.ok(start >= 0, startText);
  const end = text.indexOf(endText, start + startText.length);
  assert.ok(end > start, endText);
  const source = text.slice(start, end);
  return { path, line: text.slice(0, start).split('\n').length, sha256: hash(source), source };
}
const authority = [
  block('docs/decisions.md', '**Retained limits, not normative waivers.**', '**Mandatory implementation and continuation.**'),
  block('docs/specs/route-turn-authority.md', 'Canonical retained payload/envelope bytes are the **sole content authority**.', 'Before the first binding-file write,'),
];
const report = {
  status: 'PASS source-only A/B1 boundary audit; not parent-closure, native-test or formal Stage5 credit',
  generator: { path: self, sha256: sha(self), typescript: ts.version }, preservation,
  inputs: [previous, checker, locator, ...Object.values(files)].map(path => ({ path, sha256: sha(path) })),
  functions, tablesAndGuards, authority,
  locators: { sessionByKey, membersByBinding }, memberTargets, sessionTargets,
  conclusions: [
    'The v4 port validates canonical binding/projection equality but has no product Session, Agent or C-table read; Decision #61 retains that currentness gap.',
    'Its public read owns BEGIN/COMMIT and cannot be called inside the Stage5 admitted joint snapshot.',
    'sessionByKey projects only S. Neither existence nor these keys prove complete birth attribution, current status or configuration.',
    'Registry Session has exact birth-C/actor/assertion/web-binding parents, not a direct route-history FK.',
    'The genesis graph validator requires mutable execution/allocator birth values and cannot validate arbitrary progressed Sessions unchanged.',
    'Absence of a direct route FK is a source fact, not a proof that all lifecycle/PSE obligations can be omitted.',
  ],
  limits: [
    'No new A/B peer reader, changed owner assignment, currentness waiver or selected Stage5 implementation.',
    'Proposed parent-only versus operation-root separation needs the full F15/F16/F18 packet and independent annex review.',
    'No new native execution or test count. The recursive checker verifies the frozen 345-file baseline and repository pins.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--check')) {
  assert.equal(read(output), rendered);
  console.log(JSON.stringify({ status: report.status, functions: functions.length, tablesAndGuards: tablesAndGuards.length,
    authorityBlocks: authority.length, frozenRuntimeFiles: 345, sha256: sha(output) }));
} else console.log(rendered.trimEnd());
