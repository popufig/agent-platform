// Read-only predecessor-supersession verifier; never modifies a packet or runtime file.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root=fileURLToPath(new URL("../../",import.meta.url));
const post=process.argv.includes("--postimages");
const packetPath="docs/research/stage-03-profile-parent-key-literal-packet-20260910.md";
const hash=b=>createHash("sha256").update(b).digest("hex");
const packet=readFileSync(root+packetPath,"utf8");
const manifest=[...packet.split("## Exact application manifest\n")[1].split("## Literal postimage:")[0]
  .matchAll(/^\| `([^`]+)` \| `([a-f0-9]{64})` \| `([a-f0-9]{64})` \| (\d+) \/ (\d+) \|$/gm)];
const p=manifest.find(row=>row[1]==="src/platform/sandbox-profile-v1.ts");assert.ok(p);
const oldPath="docs/research/stage-03-restore-retention-literal-packet-20260910.md";
const oldBytes=readFileSync(root+oldPath),old=oldBytes.toString("utf8");
assert.equal(hash(oldBytes),"28b7a2dc88f4defcd06d12c447139b583dafaac8bcd5d1ef5771b46fa972a58b");
const inputs=[...old.split("## Frozen predecessor inputs\n")[1].split("## Exact application manifest\n")[0]
  .matchAll(/^\| `([^`]+)` \| `([a-f0-9]{64})` \| (\d+) \/ (\d+) \|$/gm)];
assert.equal(inputs.length,28);
let substitutions=0;
for(const [,path,sha,lf,length] of inputs){
  const b=readFileSync(root+path);
  if(path==="skeleton/runtime/"+p[1]){
    substitutions++;assert.equal(sha,p[2]);assert.equal(hash(b),post?p[3]:sha,path);
    assert.equal(b.length,Number(post?p[5]:length),path);
    assert.equal(b.filter(n=>n===10).length,Number(post?p[4]:lf),path);
  }else{
    assert.equal(hash(b),sha,path);assert.equal(b.length,Number(length),path);
    assert.equal(b.filter(n=>n===10).length,Number(lf),path);
  }
}
assert.equal(substitutions,1);
const oldOutputs=[...old.split("## Exact application manifest\n")[1].split("## Literal postimage:")[0]
  .matchAll(/^\| `([^`]+)` \| `([a-f0-9]{64})` \| `([a-f0-9]{64})` \| (\d+) \/ (\d+) \|$/gm)];
assert.equal(oldOutputs.length,4);
for(const [,path,,sha,lf,length]of oldOutputs){const b=readFileSync(root+"skeleton/runtime/"+path);
  assert.equal(hash(b),sha,path);assert.equal(b.length,Number(length),path);
  assert.equal(b.filter(n=>n===10).length,Number(lf),path);}
const literal=[...packet.matchAll(/^## Literal postimage: skeleton\/runtime\/src\/platform\/sandbox-profile-v1\.ts\n\n[^\n]+\n\n````ts\n([\s\S]*?)^````\n/gm)];
assert.equal(literal.length,1);
const key="  UNIQUE (sandbox_profile_id, sandbox_profile_digest, base_image_digest),\n";
assert.equal(literal[0][1].split(key).length,2);
assert.equal(hash(Buffer.from(literal[0][1].replace(key,""))),p[2],"production delta must be exactly one key line");
const generic=JSON.parse(execFileSync(process.execPath,[root+"docs/research/.verify-stage-03-restore-retention.mjs",
  ...(post?["--postimages"]:[]),packetPath],{cwd:root,encoding:"utf8"}));
console.log(JSON.stringify({current:generic,historicalPacket:hash(oldBytes),unchangedHistoricalInputs:27,
  preservedAOutputs:4,pSubstitution:{pre:p[2],post:p[3],applied:post},productionDelta:"exactly one normative UNIQUE line"}));
