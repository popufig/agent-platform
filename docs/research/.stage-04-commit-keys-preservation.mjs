// Read-only preservation check and append-only incomplete-draft archive via apply_patch.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const run=(command,args)=>execFileSync(command,args,{encoding:'utf8'}).trim();
const list=directory=>run('rg',['--files','--hidden',directory,'-g','!node_modules','-g','!dist']).split('\n').sort();
const pins=directory=>list(directory).map(p=>({path:p.slice(directory.length+1),sha256:sha(readFileSync(p))}));
const {draft,previousDraft,sourceArchive}=JSON.parse(readFileSync('docs/research/stage-04-commit-keys-draft-location-20260911.json','utf8'));
const prior=JSON.parse(readFileSync(sourceArchive,'utf8'));
assert.equal(sha(readFileSync(sourceArchive)),'2c4c7cff462074cf1bfe658cf6b3e0977355c1ba4cac6878013e88a56e463715');
for(const pin of prior.draftFiles)assert.equal(sha(readFileSync(previousDraft+'/'+pin.path)),pin.sha256,pin.path);
assert.equal(run('git',['branch','--show-current']),'feat/assistant-ui-agent-messaging');
assert.equal(run('git',['rev-parse','HEAD']),'0d6c56d9bf17a468300880ee98086d32f1b72a3d');
const indexSha256=sha(readFileSync(run('git',['rev-parse','--git-path','index'])));
assert.equal(indexSha256,'405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b');
const runtimeFiles=list('skeleton/runtime'),runtimeHash=createHash('sha256');
for(const p of runtimeFiles)runtimeHash.update(p).update('\0').update(readFileSync(p));
const repositoryRuntimeSha256=runtimeHash.digest('hex');
assert.equal(repositoryRuntimeSha256,'4b4dd72cd9084d17d414d6d88c6ca78bac79bbb5f7ce037fffcd43ee559ee939');
assert.equal(runtimeFiles.length,261);
const previousFiles=pins(previousDraft),draftFiles=pins(draft);
const postimages=draftFiles.filter(p=>previousFiles.find(old=>old.path===p.path)?.sha256!==p.sha256)
  .map(p=>({...p,bytes:readFileSync(draft+'/'+p.path).length,source:readFileSync(draft+'/'+p.path,'utf8')}));
const destination=process.argv[2];
assert.match(destination??'',/^docs\/research\/stage-04-commit-keys-draft-archive-20260912-r[1-9][0-9]*\.json$/u);
assert.equal(existsSync(destination),false);
const artifact={status:'INCOMPLETE ISOLATED DRAFT; NOT REVIEWED, IMPLEMENTED OR STAGE COMPLETE',
  draft,previousDraft,sourceArchive,sourceArchiveSha256:sha(readFileSync(sourceArchive)),
  branch:run('git',['branch','--show-current']),head:run('git',['rev-parse','HEAD']),indexSha256,
  repositoryRuntimeFiles:runtimeFiles.length,repositoryRuntimeSha256,previousFiles,draftFiles,postimages};
const bytes=JSON.stringify(artifact,null,2)+'\n';
const result=spawnSync('apply_patch',[],{encoding:'utf8',input:'*** Begin Patch\n*** Add File: '+destination+'\n'+bytes.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n'});
assert.equal(result.status,0,result.stderr);
console.log(JSON.stringify({destination,sha256:sha(readFileSync(destination)),bytes:readFileSync(destination).length,
  draftFiles:draftFiles.length,changedPostimages:postimages.length},null,2));
