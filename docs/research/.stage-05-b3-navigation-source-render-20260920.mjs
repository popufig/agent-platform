// Render one exact B3-owned inverse selector. Research only, no production API.
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {actionByKey} from './.stage-05-b3-discovery-literals-20260918.mjs';
const predecessor='docs/research/.stage-05-b3-discovery-literals-20260918.mjs';
assert.equal(createHash('sha256').update(readFileSync(predecessor)).digest('hex'),
  '53d3ab187fd2bd75670ce652228ec64e456ebc259c3f1287c38037c2b10cc378');
const binds=['org_id','agent_id','session_id','navigation_request_id'];
const fields=actionByKey.fields;
const column=f=>`CAST(r.${f} AS BLOB)`;
const literal={table:actionByKey.table,fields,binds,sql:
  'SELECT\n'+fields.map(f=>`  typeof(r.${f}) AS ${f}_storage, ${column(f)} AS ${f}_value`).join(',\n')+
  '\nFROM main.platform_transcript_actions AS r\nWHERE '+binds.map(f=>column(f)+' = ?').join('\n  AND ')+
  '\nORDER BY '+fields.map(column).join(', ')};
const target='docs/research/.stage-05-b3-navigation-source-literal-20260920.mjs';
const text='// Fixed inverse Request -> Action selector; research only, not a new recipient grant.\n'+
  'export const actionByNavigationRequest = Object.freeze('+JSON.stringify(literal,null,2)+');\n';
if(!process.argv.includes('--check')&&!existsSync(target))console.log(execFileSync('apply_patch',[],{input:
  '*** Begin Patch\n*** Add File: '+target+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8'}));
assert.equal(readFileSync(target,'utf8'),text,'exact source-selector rendering');
console.log(JSON.stringify({path:target,sha256:createHash('sha256').update(text).digest('hex')}));
