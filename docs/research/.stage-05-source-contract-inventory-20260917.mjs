// Read-only current-byte inventory; output is research evidence, not selected F18.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {resolve,dirname,relative} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const parser='/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript';
const ts=require(parser);assert.equal(require(parser+'/package.json').version,'5.9.3');
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=path=>{const b=readFileSync(path);return {path,sha256:sha(b),bytes:b.length,lf:b.filter(x=>x===10).length};};
const baseline=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
const runtime='skeleton/runtime';
function verify(){for(const p of baseline.candidate)assert.equal(pin(runtime+'/'+p.path).sha256,p.sha256,p.path);
 assert.equal(execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),baseline.branch);
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),baseline.head);
 assert.equal(sha(readFileSync(execFileSync('git',['rev-parse','--git-path','index'],{encoding:'utf8'}).trim())),baseline.indexSha256);
}
verify();
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
 const p=dir+'/'+e.name;assert.equal(e.isSymbolicLink(),false,'source symlink requires explicit disposition: '+p);
 return e.isDirectory()?walk(p):/\.tsx?$/.test(p)?[p]:[];
}).sort();}
const sources=walk(runtime+'/src');assert.equal(sources.length,326);
for(const p of sources)assert.ok(baseline.candidate.some(x=>runtime+'/'+x.path===p),p);
const manifestPath=runtime+'/src/platform/final-v12-active-position-manifest.ts';
const ms=readFileSync(manifestPath,'utf8'),mast=ts.createSourceFile(manifestPath,ms,ts.ScriptTarget.Latest,true);
let positions;
for(const st of mast.statements)if(ts.isVariableStatement(st))for(const d of st.declarationList.declarations)if(d.name.getText(mast)==='literalPositions')positions=JSON.parse(d.initializer.getText(mast));
assert.equal(positions.length,1823);assert.equal(new Set(positions.map(p=>p.slot_id)).size,1823);
const manifestOwners=[...new Set(positions.map(p=>p.module_path))].sort();assert.equal(manifestOwners.length,44);
const rFamilies=sources.filter(p=>p.includes('/platform/registry-admin-policy-v12')&&!p.endsWith('.test.ts')&&!p.includes('-stage-1-'));
const selected=new Set([...manifestOwners,...rFamilies,runtime+'/src/platform/control-plane-publication-catalog-v12.ts',runtime+'/src/platform/control-plane-publication-kernel.ts']);
const compilerOptions={moduleResolution:ts.ModuleResolutionKind.Bundler,module:ts.ModuleKind.ESNext,allowImportingTsExtensions:true,jsx:ts.JsxEmit.ReactJSX};
const modules=[];
for(const path of sources){
 const source=readFileSync(path,'utf8'),ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,path.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 assert.equal(ast.parseDiagnostics.length,0,path);
 const loc=node=>ast.getLineAndCharacterOfPosition(node.getStart(ast)).line+1;
 const imports=[],exports=[],nativeSyntaxObservations=[];
 function imported(node,kind,specifier,typeOnly=false,bindings=[]){
  const resolution=ts.resolveModuleName(specifier,resolve(path),compilerOptions,ts.sys).resolvedModule;
  imports.push({kind,line:loc(node),specifier,typeOnly,bindings,resolved:resolution?relative(process.cwd(),resolution.resolvedFileName):null});
 }
 for(const st of ast.statements){
  if(ts.isImportDeclaration(st)&&ts.isStringLiteral(st.moduleSpecifier)){
   const clause=st.importClause,bindings=[];
   if(clause?.name)bindings.push({imported:'default',local:clause.name.text,typeOnly:!!clause.isTypeOnly});
   if(clause?.namedBindings){if(ts.isNamespaceImport(clause.namedBindings))bindings.push({imported:'*',local:clause.namedBindings.name.text,typeOnly:!!clause.isTypeOnly});
    else for(const b of clause.namedBindings.elements)bindings.push({imported:b.propertyName?.text??b.name.text,local:b.name.text,typeOnly:!!clause.isTypeOnly||b.isTypeOnly});}
   imported(st,'import',st.moduleSpecifier.text,!!clause?.isTypeOnly,bindings);
  }
  if(ts.isExportDeclaration(st)&&st.moduleSpecifier&&ts.isStringLiteral(st.moduleSpecifier))imported(st,'re-export',st.moduleSpecifier.text,st.isTypeOnly);
  if(!selected.has(path)||!st.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))continue;
  if(ts.isInterfaceDeclaration(st)||ts.isTypeAliasDeclaration(st))exports.push({name:st.name.text,kind:ts.SyntaxKind[st.kind],line:loc(st),literal:st.getText(ast)});
  else if(ts.isFunctionDeclaration(st))exports.push({name:st.name?.text??'default',kind:'function',line:loc(st),literal:source.slice(st.getStart(ast),st.body?.getStart(ast)??st.end).trim()});
  else if(ts.isClassDeclaration(st))exports.push({name:st.name?.text??'default',kind:'class',line:loc(st),literal:source.slice(st.getStart(ast),st.members.pos).trim(),memberNames:st.members.map(m=>m.name?.getText(ast)??'constructor')});
  else if(ts.isVariableStatement(st))for(const d of st.declarationList.declarations)exports.push({name:d.name.getText(ast),kind:'variable',line:loc(d),type:d.type?.getText(ast)??null,initializerKind:d.initializer?ts.SyntaxKind[d.initializer.kind]:null});
 }
 function visit(n){
  if(ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword)imports.push({kind:'dynamic-import',line:loc(n),expression:n.getText(ast)});
  if(ts.isImportTypeNode(n))imports.push({kind:'import-type',line:loc(n),expression:n.getText(ast)});
  if(selected.has(path)&&(ts.isCallExpression(n)||ts.isNewExpression(n))){
   const expr=n.expression.getText(ast),first=n.arguments?.[0];
   if(/(open|adopt|prepare|DatabaseSync|create.*Roles|create.*Role|createTemporal|exec$|\.close$)/i.test(expr))nativeSyntaxObservations.push({line:loc(n),expression:expr,firstLiteral:first&&(ts.isStringLiteral(first)||ts.isNoSubstitutionTemplateLiteral(first))?first.text.slice(0,180):null});
  }
  ts.forEachChild(n,visit);
 }visit(ast);
 modules.push({...pin(path),selectedContractInventory:selected.has(path),imports,exports,nativeSyntaxObservations});
}
const selectedModules=modules.filter(m=>m.selectedContractInventory);
const importsToSelected=[];
for(const m of modules)for(const e of m.imports)if(e.resolved&&selected.has(e.resolved))importsToSelected.push({importer:m.path,...e});
const groups={};
for(const p of positions){const g=groups[p.owner_group]??={positions:0,modules:{},recordKinds:{}};g.positions++;g.modules[p.module_path]=(g.modules[p.module_path]??0)+1;g.recordKinds[p.record_kind]=(g.recordKinds[p.record_kind]??0)+1;assert.equal(p.root_sha256,'');assert.equal(pin(p.module_path).sha256,p.source_sha256,p.slot_id);}
const futureNames=['registry-joint-database-session-v12-provider.ts','registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts','registry-admin-policy-v12-configured-provider.ts','session-execution-v12-operations.ts','control-plane-publication-structural-role-v12.ts','final-v12-control-plane-composition.ts'];
const futurePaths=futureNames.map(n=>({path:runtime+'/src/platform/'+n,exists:existsSync(runtime+'/src/platform/'+n),status:'previously selected future path; not current implementation or full F18'}));
const runtimeStatus=execFileSync('git',['status','--porcelain=v1','--untracked-files=all'],{encoding:'utf8'}).split('\n').filter(l=>l.slice(3).startsWith(runtime+'/')).sort().join('\n');
const output={status:'CURRENT-BYTE RESEARCH INVENTORY; NOT F18 SELECTION, ROUTE ARITY, ROOT CLOSURE OR IMPLEMENTATION',createdAt:new Date().toISOString(),parser:{version:ts.version,path:parser},branch:baseline.branch,head:baseline.head,indexSha256:baseline.indexSha256,runtimeStatusSha256:sha(runtimeStatus),frozenRuntimePins:baseline.candidate.length,sourceUniverse:sources.length,selectedContractModules:selectedModules.length,manifest:{...pin(manifestPath),positions:positions.length,ownerModules:manifestOwners.length,groups,positionIndex:positions.map(p=>({slot:p.slot_id,group:p.owner_group,module:p.module_path,kind:p.record_kind,owned:p.owned_export_or_operation,recordDigest:p.record_digest}))},futurePaths,modules,importsToSelected,limitations:['TS compiler module resolution is diagnostic, not complete realpath/launch/root proof.','Native observations are syntax-name matches, not authority or transitive dataflow analysis.','Manifest slots mix physical objects, exports, methods and predicates; do not treat 1823 as referral arity or semantic call count.','Current export literals are preimages, not selected future interface postimages.','No imported application code is executed; no database, tests, review, root/slot or digest publication occurs.']};
verify();
const target='docs/research/stage-05-source-contract-inventory-20260917.json';assert.equal(existsSync(target),false);
const s=JSON.stringify(output,null,2)+'\n';const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+target+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:pin(target),sourceUniverse:sources.length,selectedContractModules:selectedModules.length,selectedExports:selectedModules.reduce((n,m)=>n+m.exports.length,0),directImportEdges:importsToSelected.length,futurePaths,groups}));
