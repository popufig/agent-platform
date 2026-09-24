import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',output=root+'.stage-05-native-prefix-draft-20260921.ts';
const dependencies=[
 ['.stage-05-joint-cleanup-draft-20260921.ts','b25ff0b946fd6122aa6a9e02a8430501704d58a9a37a8c59c7bb91260964126a'],
 ['.stage-05-joint-start-draft-20260921.ts','e10ae546b815ee588621cb94470a18dce6c1c0bb0577f38a52be46eb292045a1'],
 ['.stage-05-native-metadata-draft-20260921.ts','4f96ce3e85f56e639adda226e56df0a2deec6ea3f3d520e9b080bcbfa1afedd5'],
];
const seenImports=new Set();
let result='// Research-only native prefix composition. Frozen private bodies below are\n// copied unchanged except duplicate type imports; no public provider is exported.\n';
for(const [file,sha]of dependencies){const text=readFileSync(root+file,'utf8');assert.equal(createHash('sha256').update(text).digest('hex'),sha);result+='\n'+text.split('\n').filter(line=>{if(!line.startsWith('import '))return true;if(seenImports.has(line))return false;seenImports.add(line);return true;}).join('\n');}
const fields=[['databases','database_list'],['queryOnly','query_only'],['busyTimeout','busy_timeout'],['foreignKeys','foreign_keys'],['recursiveTriggers','recursive_triggers'],['ignoreChecks','ignore_check_constraints'],['deferForeignKeys','defer_foreign_keys'],['trustedSchema','trusted_schema'],['journalMode','journal_mode'],['synchronous','synchronous']];
const policies=['query_only=ON','busy_timeout=0','foreign_keys=ON','recursive_triggers=ON','ignore_check_constraints=OFF','defer_foreign_keys=OFF','trusted_schema=OFF','synchronous=FULL'];
for(const [driver,property]of [['Node','isTransaction'],['Better','inTransaction']]){
 result+=`\n// Own connection policy, BEGIN and metadata gate only. Owner acquisition follows\n// in the future full provider. No table/marker read or semantic callback here.\nfunction prepare${driver}JointNativePrefixCandidate(s: ${driver}CleanupStateCandidate): void {\n  if (s.raw === null || s.cleanupStarted || s.startDispatched) throw new TypeError('${driver} native prefix is not available');\n  const raw = s.raw;\n  const incoming = raw.${property};\n  if (incoming !== false) throw new TypeError('${driver} incoming transaction state must be false');\n`;
 for(const policy of policies)result+=`  raw.exec('PRAGMA ${policy}');\n`;
 result+=`  start${driver}JointSessionCandidate(s);\n`;
 for(const [field,pragma]of fields){result+=`  const ${field}Statement = raw.prepare('PRAGMA ${pragma}');\n  ${field}Statement.${driver==='Node'?'setReadBigInts':'safeIntegers'}(true);\n  const ${field} = ${field}Statement.all();\n`;}
 result+='  assertJointNativeMetadataCandidate({\n    '+fields.map(([field])=>field).join(', ')+'\n  });\n}\n';
}
if(process.argv.includes('--check'))assert.equal(readFileSync(output,'utf8'),result);
else{assert(!existsSync(output),'append-only rendered source');execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+output+'\n'+result.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);}
console.log(JSON.stringify({output,sha256:createHash('sha256').update(result).digest('hex'),bytes:Buffer.byteLength(result)}));
