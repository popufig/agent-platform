import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-a-u13-database-evidence-20260922.json';assert.equal(sha(previous),'875039f3bc3793eaa427083e575ad95c444a25e10079fb34af2413e7c4e19512');
const previousCheck=root+'.stage-05-a-u13-database-evidence-20260922.mjs',preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-a-u13-file-render-20260922.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-a-u13-file-20260922.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const paths=[root+'.stage-05-a-u13-file-evidence-20260922.mjs',previous,previousCheck,render,rendered.path,test,root+'.stage-05-a-u13-file-body-20260922.ts','skeleton/runtime/src/deployment-binding-file-v4.ts','docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-a-u13-file-evidence-20260922.json';
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,868);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact private A final-file verification generation and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:868,pass:868,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS private exact validation-only A file mechanism; public F role/full U13/Stage5 INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],environment:'Approved execution outside the filesystem sandbox, so native special permission bits are retained by the test fixture.',exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:868,targeted:15,adjacent:853,pass:868,fail:0,cancelled:0,skipped:0,todo:0,executedNewMutants:3},
 initialDiagnostic:{testSourceSha256:'7a4b684acc118a07875bd6a195cf1f2628b758e64ecb2995772858a2d5fbfdaa',tests:15,pass:14,fail:1,reason:'The filesystem sandbox silently removed setuid from the temporary fixture: chmod 04600 followed by lstat observed 0600. A fixture assertion exposed actual 384 versus required 2432. The same focused permission test passed outside the sandbox after approval. No owner predicate was weakened; the full evidence command retains this native mode assertion and requires the approved environment. Not formal intended RED.'},
 evidence:[
  'Exact U13 database generation prefix is preserved. Appended native filesystem code, helpers, result and cleanup records are all private. No new public role/ledger or provider/B1/root reader is exported. No DB open/SQL, write/repair, chmod, fsync, mkdir, rename, link or fallback is performed by the owner body.',
  'Before filesystem work the helper authenticates canonical v4 binding origin, validates the absolute normalized non-root path and captures an owned envelope copy. Missing real uid fails closed. Native realpath equality excludes noncanonical ancestor aliases; root/bindings directories must be real, real-uid-owned and exactly mode 0700.',
  'Root/bindings handles use O_DIRECTORY and O_NOFOLLOW. The exact content-addressed v4 file must be regular, real-uid-owned, mode 0600 with no special bits, link count one and exactly the expected bounded size. O_NOFOLLOW and O_NONBLOCK avoid following a swapped symlink or blocking on a substituted FIFO.',
  'A fixed expected-size-plus-one buffer and positioned partial-read loop bound memory/read work and detect truncation/growth. Exact byte equality is against the genuine captured canonical envelope, not an alias or digest alone. Both opened and named identity/metadata are compared before/after, including nanosecond modification/change timestamps; atime is deliberately excluded.',
  'All acquired handles are attempted once in reverse file/bindings/root order. The original failure is preserved including undefined/null/false/zero/empty string; absent that, first close failure is primary. All cleanup failures retain their order in frozen owner-private records, with no retry or primary replacement.',
  'Real native temporary fixtures cover exact positive, missing file with alias present, modes/special bits, ancestor/directory/file symlinks, directory/FIFO/hardlink, empty/oversized/wrong-size/wrong-byte data, partial reads, premature EOF, growth sentinel and same-byte inode/directory replacement.',
  'Every observed native before/after failure cut except artificial post-open hidden-handle throws preserves exact primary and attempts all already-owned cleanup. Test-only handle release closes resources after injected pre-close failures; this is not a claim that a failed native close released its handle. Three executed mutants permit wrong bytes, noncanonical ancestor aliases or wrong real owner.',
 ],
 limits:[
  'The helper is private and not yet bound to the single-use A correlation/final role. Public F construction/authentication, B1 opaque local-ledger attachment, whole-operation source/Jdb/teardown-before-F/terminal integration and preflight admission remain unclosed.',
  'Native checks are validation at the observed boundaries, not openat2/descriptor-relative containment or atomic cross-medium publication. They do not defend against a malicious same-uid host process that can race and restore all state between observations. Control-plane owner-only placement and no tenant access to these paths remain architectural premises, not properties established by this test.',
  'The file is cache/handoff, never authority. A matching file cannot replace full DB and authenticated R product/currentness predicates, restore-input/material proof or the exact completed all-owner barrier. No final operational capability escapes in these tests.',
  'No Stage6 opener, Stage8/9 behavior, repair path, historical V3 acceptance or compatibility is added. The old v4 helper remains untouched and is not credited with this successor proof.',
  'The complete source/test packet, F15/F16/F18 and remaining material choices, single external Opus review and formal intended RED/GREEN are still pending. All 345 frozen runtime files, branch, HEAD, index and predecessor evidence remain unchanged; original goal active, Stage5 incomplete.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:15,adjacent:853,total:868}));
