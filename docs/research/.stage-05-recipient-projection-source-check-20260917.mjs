// Read-only source evidence for the minimum-recipient proposal, not a source gate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const annex='docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json';
assert.equal(sha(annex),'e74c581e22be1519b4bc6d4161ad4b79a32c759a3fb85cc8a03b99787f357eac');
const pins=JSON.parse(readFileSync(annex));
for(const p of pins.candidate)assert.equal(sha('skeleton/runtime/'+p.path),p.sha256,p.path);
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
assert.equal(git('branch','--show-current'),pins.branch);
assert.equal(git('rev-parse','HEAD'),pins.head);
assert.equal(sha(git('rev-parse','--git-path','index')),pins.indexSha256);
function declaration(path,name){
  const source=readFileSync(path,'utf8'),ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
  const found=[];
  for(const s of ast.statements)if(ts.isVariableStatement(s))for(const d of s.declarationList.declarations)
    if(d.name.getText(ast)===name)found.push(d);
  assert.equal(found.length,1,name);
  return {source,ast,node:found[0],line:ast.getLineAndCharacterOfPosition(found[0].getStart(ast)).line+1};
}
const queries=[
  ['skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts','ASSET_ID_OCCUPANCY_SQL'],
  ['skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts','CONFIGURATION_ID_OCCUPANCY_SQL'],
].map(([path,name])=>{
  const {node,line}=declaration(path,name);assert.ok(ts.isNoSubstitutionTemplateLiteral(node.initializer));
  const sql=node.initializer.text;
  assert.equal(/\borg_id\b/u.test(sql),false);
  assert.equal((sql.match(/\?/gu)||[]).length,5);
  assert.equal((sql.match(/WHERE /gu)||[]).length,5);
  assert.equal((sql.match(/COLLATE BINARY = \? COLLATE BINARY/gu)||[]).length,5);
  return {path,sha256:sha(path),declaration:name,line,sql,binds:5,organizationFilter:false,
    meaning:'These existing local occupancy statements compare attempted IDs without a request-organization filter. This is not final Stage5 all-owner coverage.'};
});
const path='skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts';
const {node,line}=declaration(path,'OBJECT_016');assert.ok(ts.isCallExpression(node.initializer));
const literal=node.initializer.arguments[3];assert.ok(ts.isNoSubstitutionTemplateLiteral(literal));
const sql=literal.text;assert.match(sql,/^CREATE TABLE platform_sessions \(/u);
const primary=/PRIMARY KEY \(([^)]+)\)/u.exec(sql)[1].split(',').map(s=>s.trim());
assert.deepEqual(primary,['org_id','agent_id','session_id']);
assert.equal(/UNIQUE\s*\(session_id\)/u.test(sql),false);
const status=execFileSync('git',['status','--porcelain=v1','--untracked-files=all'],{encoding:'utf8'}).split('\n')
  .filter(l=>l.slice(3).startsWith('skeleton/runtime/')).sort();
const statusHash=createHash('sha256').update(status.join('\n')).digest('hex');
assert.equal(statusHash,'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
console.log(JSON.stringify({status:'PASS bounded AST/source observations only',typescript:ts.version,
  generator:{path:'docs/research/.stage-05-recipient-projection-source-check-20260917.mjs',sha256:sha('docs/research/.stage-05-recipient-projection-source-check-20260917.mjs')},
  frozenFilesVerified:pins.candidate.length,branch:pins.branch,head:pins.head,indexSha256:pins.indexSha256,
  runtimeStatus:{lines:status.length,sha256:statusHash},queries,
  sessionIdentity:{path,sha256:sha(path),declaration:'OBJECT_016',line,primaryKey:primary,sessionIdAloneUnique:false},
  limits:['No database or complete classifier executed.','No proof that copied same-Session IDs can be committed under every parent/cross-guard; only the inspected table declaration is asserted.','Global attempted-ID lookup does not authorize product disclosure of foreign organization or Session identities.','No final semantic-source/import closure, ABI selection, all-route classification, intended RED/GREEN or review credit.']},null,2));
