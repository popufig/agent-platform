// Read-only verification plus an append-only draft archive written through apply_patch.
// Never a Stage completion receipt, runtime implementation or publisher.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root=process.cwd();
const {draft}=JSON.parse(readFileSync('docs/research/stage-04-claim-purpose-draft-location-20260911.json','utf8'));
const old='/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime';
const sha=b=>createHash('sha256').update(b).digest('hex');
const run=(command,args,cwd=root)=>execFileSync(command,args,{cwd,encoding:'utf8'}).trim();
const list=directory=>run('rg',['--files','--hidden',directory,'-g','!node_modules','-g','!dist']).split('\n').sort();
assert.equal(run('git',['branch','--show-current']),'feat/assistant-ui-agent-messaging');
assert.equal(run('git',['rev-parse','HEAD']),'0d6c56d9bf17a468300880ee98086d32f1b72a3d');
const index=run('git',['rev-parse','--git-path','index']);
assert.equal(sha(readFileSync(index)),'405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b');
const runtimeHash=createHash('sha256'),runtimeFiles=list('skeleton/runtime');
for(const p of runtimeFiles)runtimeHash.update(p).update('\0').update(readFileSync(p));
assert.equal(runtimeFiles.length,261);
assert.equal(runtimeHash.digest('hex'),'4b4dd72cd9084d17d414d6d88c6ca78bac79bbb5f7ce037fffcd43ee559ee939');
const previousFiles=list(old).map(p=>({path:p.slice(old.length+1),sha256:sha(readFileSync(p))}));
const previousEvidencePath='docs/research/stage-04-mutation-birth-authority-verified-drafting-evidence-20260910.json';
assert.equal(sha(readFileSync(previousEvidencePath)),'eacb7719857700d5f8ea721af76b1ba69d89846d50ff543a13b48b0ce1705bd5');
const previousEvidence=JSON.parse(readFileSync(previousEvidencePath,'utf8'));
assert.equal(sha(readFileSync(previousEvidence.inventory.path)),previousEvidence.inventory.sha256);
for(const pin of [...previousEvidence.files,...previousEvidence.inventory.sources]){
 assert.equal(sha(readFileSync(old+'/'+pin.path)),pin.sha256,'Frozen previous source changed: '+pin.path);
}
const draftFiles=list(draft).map(p=>({path:p.slice(draft.length+1),sha256:sha(readFileSync(p))}));
const postimages=draftFiles.filter(p=>previousFiles.find(o=>o.path===p.path)?.sha256!==p.sha256)
 .map(p=>({...p,bytes:readFileSync(draft+'/'+p.path).length,source:readFileSync(draft+'/'+p.path,'utf8')}));
const acceptedInputs=['docs/decisions.md','docs/core-principles.md','docs/specs/route-turn-authority.md',
 'docs/specs/lifecycle.md','docs/research/stage-04-claim-purpose-parent-scope-successor-20260910.md']
 .map(path=>({path,sha256:sha(readFileSync(path))}));
assert.equal(acceptedInputs.at(-1).sha256,'1461b209dec61d01f6b12751af86bf21f4b126db6c01f414d82b0cb0e6c30544');
const destination=process.argv[2];
assert.match(destination??'',/^docs\/research\/stage-04-claim-purpose-draft-archive-20260911-r[1-9][0-9]*\.json$/u);
assert.equal(existsSync(destination),false,'Never overwrite an archived generation');
const artifact={status:'ISOLATED INCOMPLETE DRAFT; NOT REVIEWED OR IMPLEMENTED',draft,previousDraft:old,
 branch:run('git',['branch','--show-current']),head:run('git',['rev-parse','HEAD']),indexSha256:sha(readFileSync(index)),
 repositoryRuntimeFiles:runtimeFiles.length,repositoryRuntimeSha256:'4b4dd72cd9084d17d414d6d88c6ca78bac79bbb5f7ce037fffcd43ee559ee939',
 acceptedInputs,previousFiles,draftFiles,postimages};
const bytes=JSON.stringify(artifact,null,2)+'\n';
const patch='*** Begin Patch\n*** Add File: '+destination+'\n'+bytes.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
const result=spawnSync('apply_patch',[],{input:patch,encoding:'utf8'});assert.equal(result.status,0,result.stderr);
console.log(JSON.stringify({destination,sha256:sha(readFileSync(destination)),bytes:readFileSync(destination).length,
 previousFiles:previousFiles.length,draftFiles:draftFiles.length,changedPostimages:postimages.map(p=>({path:p.path,sha256:p.sha256}))},null,2));
