// Preparation only: emit JSON; materialize the complete packet with apply_patch.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const draft = "/tmp/agent-platform-stage3-profile-key-20260910.MT7cdi/skeleton/runtime/";
const paths = ["src/platform/sandbox-profile-v1.ts", "src/platform/final-v12-p-parent-schema.test.ts",
  "src/platform/sandbox-profile-v1.test.ts"];
const oldPath = "docs/research/stage-03-restore-retention-literal-packet-20260910.md";
const old = readFileSync(root + oldPath, "utf8");
const hash = b => createHash("sha256").update(b).digest("hex");
const describe = b => `${b.filter(n => n === 10).length} / ${b.length}`;
const inputText = old.split("## Frozen predecessor inputs\n")[1].split("## Exact application manifest\n")[0];
const rows = [...inputText.matchAll(/^\| `([^`]+)` \| `([a-f0-9]{64})` \| (\d+) \/ (\d+) \|$/gm)];
assert.equal(rows.length, 28);
const inputs = new Set();
for (const [,path,sha,lf,bytes] of rows) {
  const b=readFileSync(root+path);
  assert.equal(hash(b),sha,path); assert.equal(describe(b),`${lf} / ${bytes}`,path);
  if(path!=="skeleton/runtime/"+paths[0])inputs.add(path);
}
for (const path of [oldPath,
  "docs/research/stage-03-sandbox-profile-parent-key-gap-20260910.md",
  "docs/reviews/internal-alpha/execution-stage-03-restore-retention-correction-completion-20260910.md",
  "docs/handoffs/stage-03-restore-retention-to-stage-04-20260910.md",
  "skeleton/runtime/package.json", "skeleton/runtime/package-lock.json",
  "skeleton/runtime/tsconfig.json", "skeleton/runtime/tsconfig.stages-03-04.json",
  "skeleton/runtime/src/deployment-binding-authority-v4-schema.ts",
  "skeleton/runtime/src/deployment-binding-v4-authority.ts",
  "skeleton/runtime/src/deployment-binding-authority-v4-schema.test.ts",
  "skeleton/runtime/src/deployment-binding-v4-authority.test.ts",
  "skeleton/runtime/src/platform/final-v12-active-position-manifest.ts",
  "skeleton/runtime/src/platform/final-v12-active-position-manifest.test.ts"])inputs.add(path);
// Include every static relative TypeScript dependency of the replacement test (also type-only edges).
const visited=new Set();
function visit(path) {
  if(visited.has(path))return;visited.add(path);
  const source=readFileSync(paths.includes(path)?draft+path:root+"skeleton/runtime/"+path,"utf8");
  for(const match of source.matchAll(/\b(?:from\s*|import\s*)["'](\.[^"']+)["']/gu)) {
    const child=relative(root+"skeleton/runtime/",resolve(root+"skeleton/runtime/"+dirname(path),match[1]));
    assert.ok(child.startsWith("src/")&&child.endsWith(".ts"),child);
    if(!paths.includes(child))inputs.add("skeleton/runtime/"+child);
    visit(child);
  }
}
visit(paths[1]);
let out=readFileSync(new URL(".stage-03-profile-parent-key-preface.md",import.meta.url),"utf8");
out+="\n## Frozen predecessor inputs\n\n| Path | SHA-256 | LF / bytes |\n|---|---|---:|\n";
for(const path of inputs) {const b=readFileSync(root+path);out+=`| \`${path}\` | \`${hash(b)}\` | ${describe(b)} |\n`;}
out+="\n## Exact application manifest\n\n| Runtime-relative path | Preimage SHA-256 | Postimage SHA-256 | LF / bytes |\n|---|---|---|---:|\n";
for(const path of paths) {const pre=readFileSync(root+"skeleton/runtime/"+path),post=readFileSync(draft+path);
  out+=`| \`${path}\` | \`${hash(pre)}\` | \`${hash(post)}\` | ${describe(post)} |\n`;}
for(const path of paths) {const bytes=readFileSync(draft+path),source=bytes.toString("utf8");
  assert.ok(Buffer.from(source).equals(bytes)&&!source.includes("\r")&&source.endsWith("\n")&&!source.includes("````"));
  out+=`\n## Literal postimage: skeleton/runtime/${path}\n\nSHA-256: \`${hash(bytes)}\`; LF / bytes: ${describe(bytes)}.\n\n\`\`\`\`ts\n${source}\`\`\`\`\n`;}
process.stdout.write(JSON.stringify(out));
