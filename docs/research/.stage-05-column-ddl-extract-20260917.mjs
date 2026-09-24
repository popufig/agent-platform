// Frozen SQL lexical extraction only; not SQL semantics or classifier generation.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=p=>({path:p,sha256:sha(readFileSync(p))});
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const mapPath='docs/research/stage-05-domain-position-map-20260917.json';
assert.equal(pin(mapPath).sha256,'a9a6452603247f7d093c750abb8c3671aed2136954ee767545e0103acbd0d12e');
const map=JSON.parse(readFileSync(mapPath)),manifest='skeleton/runtime/src/platform/final-v12-active-position-manifest.ts';
assert.equal(pin(manifest).sha256,'63b9a99728f3a1b4de3d83a6d6fbaa28192e4a7b88bb1f0da09874c617bf6e20');
const ast=ts.createSourceFile(manifest,readFileSync(manifest,'utf8'),ts.ScriptTarget.Latest,true);let positions;
for(const st of ast.statements)if(ts.isVariableStatement(st))for(const d of st.declarationList.declarations)if(d.name.getText(ast)==='literalPositions')positions=JSON.parse(d.initializer.getText(ast));
function lex(sql){const out=[];let i=0;
 while(i<sql.length){if(/\s/.test(sql[i])){i++;continue;}
  if(sql.startsWith('--',i)){const end=sql.indexOf('\n',i+2);i=end<0?sql.length:end+1;continue;}
  if(sql.startsWith('/*',i)){const end=sql.indexOf('*/',i+2);assert.ok(end>=0);i=end+2;continue;}
  const start=i,ch=sql[i];
  if(["'",'"','`','['].includes(ch)){const close=ch==='['?']':ch;let value='';i++;let closed=false;
   while(i<sql.length){if(sql[i]===close){if(ch!=='['&&sql[i+1]===close){value+=close;i+=2;continue;}i++;closed=true;break;}value+=sql[i++];}
   assert.ok(closed);out.push({kind:ch==="'"?'string':'identifier',value,start,end:i});continue;
  }
  const id=/^[A-Za-z_][A-Za-z_0-9]*/.exec(sql.slice(i));if(id){i+=id[0].length;out.push({kind:'identifier',value:id[0],start,end:i});continue;}
  i++;out.push({kind:'punctuation',value:ch,start,end:i});
 }
 return out;
}
function columns(sql,names){const toks=lex(sql),open=toks.findIndex(t=>t.value==='('&&t.kind==='punctuation');assert.ok(open>0);let depth=1,start=open+1;const segments=[];
 for(let i=open+1;i<toks.length;i++){const t=toks[i];if(t.kind==='punctuation'&&t.value==='(')depth++;if(t.kind==='punctuation'&&t.value===')')depth--;
  if(depth===0||(depth===1&&t.kind==='punctuation'&&t.value===',')){const part=toks.slice(start,i);assert.ok(part.length);segments.push({tokens:part,literal:sql.slice(part[0].start,part.at(-1).end)});start=i+1;if(depth===0)break;}}
 assert.equal(depth,0);const decl=segments.filter(s=>names.has(s.tokens[0].value)),constraints=segments.filter(s=>!names.has(s.tokens[0].value));assert.equal(decl.length,names.size);
 return {decl,constraints};
}
// Literal punctuation, quote escaping and comment delimiters must not split fields.
const check=columns("CREATE TABLE z(a TEXT CHECK(a IN ('x,y','it''s )')), /* , ) */ b TEXT GENERATED ALWAYS AS (CASE WHEN a='(' THEN a END) VIRTUAL, CHECK(a<>b))",new Set(['a','b']));
assert.equal(check.decl.length,2);assert.equal(check.constraints.length,1);
const outputTables=[];
for(const p of positions.filter(p=>p.record_kind==='PHYSICAL_TABLE')){
 assert.equal(pin(p.module_path).sha256,p.source_sha256);assert.equal(p.sql_statements.length,1);
 const members=map.columns.filter(c=>c.table===p.owned_export_or_operation),names=new Set(members.map(c=>c.column));
 const parsed=columns(p.sql_statements[0],names);
 const columnRows=parsed.decl.map(d=>{const name=d.tokens[0].value,c=members.find(c=>c.column===name);let generated=null;
  const index=d.tokens.findIndex(t=>t.kind==='identifier'&&t.value.toUpperCase()==='GENERATED');
  if(index>=0){assert.equal(d.tokens[index+1].value.toUpperCase(),'ALWAYS');assert.equal(d.tokens[index+2].value.toUpperCase(),'AS');assert.equal(d.tokens[index+3].value,'(');let depth=1,end=index+4;
   for(;end<d.tokens.length;end++){const t=d.tokens[end];if(t.kind==='punctuation'&&t.value==='(')depth++;if(t.kind==='punctuation'&&t.value===')')depth--;if(depth===0)break;}
   assert.equal(depth,0);const exprTokens=d.tokens.slice(index+4,end);
   generated={expression:p.sql_statements[0].slice(exprTokens[0].start,exprTokens.at(-1).end),sameTableColumnTokens:[...new Set(exprTokens.filter(t=>t.kind==='identifier'&&names.has(t.value)).map(t=>t.value))],stringLiterals:exprTokens.filter(t=>t.kind==='string').map(t=>t.value)};
  }
  assert.equal(!!generated,c.hidden!==0,c.key);
  return {key:c.key,column:name,type:c.declaredType,hidden:c.hidden,literal:d.literal,generated,tableConstraintTokenReferences:parsed.constraints.flatMap((x,i)=>x.tokens.some(t=>t.kind==='identifier'&&t.value===name)?[i]:[])};
 });
 outputTables.push({table:p.owned_export_or_operation,slot:p.slot_id,source:p.module_path,sourceSha256:p.source_sha256,sqlSha256:sha(p.sql_statements[0]),columns:columnRows,tableConstraints:parsed.constraints.map(x=>x.literal)});
}
assert.equal(outputTables.length,86);assert.equal(outputTables.reduce((n,t)=>n+t.columns.length,0),1908);
const all=outputTables.flatMap(t=>t.columns),candidates=map.uncoveredNames.map(n=>({key:n.key,hints:n.domains,physicalSource:n.source,ddl:all.find(c=>c.key===n.key)}));assert.equal(candidates.length,66);
const generated=all.filter(c=>c.generated);
const output={status:'EXACT FROZEN COLUMN/TABLE-CONSTRAINT LITERALS; LEXICAL REFERENCES ONLY, NOT SEMANTIC DISPOSITION',createdAt:new Date().toISOString(),input:pin(mapPath),manifest:pin(manifest),generator:pin('docs/research/.stage-05-column-ddl-extract-20260917.mjs'),counts:{tables:86,columns:1908,tableConstraints:outputTables.reduce((n,t)=>n+t.tableConstraints.length,0),generatedColumns:generated.length,disconnectedCandidates:66},tables:outputTables,disconnectedCandidates:candidates,generatedColumns:generated,limitations:['Token occurrence is not name resolution, dataflow, namespace membership or an owner classifier predicate.','Column literals and table constraints do not include all cross-table trigger/body or codec obligations.','No source bytes, DDL, aliases, compatibility, fixtures, parent tables, publication or semantic decisions are changed.','This prepares source inspection and generated-expression diagnostics, not F15 totality or selected referral arity.']};
const path='docs/research/stage-05-column-ddl-extract-20260917.json';assert.equal(existsSync(path),false);const s=JSON.stringify(output,null,2)+'\n';
const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:pin(path),counts:output.counts,candidates:candidates.map(c=>({key:c.key,literal:c.ddl.literal,generated:c.ddl.generated}))},null,2));
