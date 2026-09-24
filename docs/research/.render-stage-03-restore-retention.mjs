// Emit JSON-encoded full literal packet; materialize only with apply_patch.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const draft = "/tmp/agent-platform-stage3-retention-20260910.t0lSGm/runtime/";
const paths = ["src/deployment-binding-authority-v4-schema.ts", "src/deployment-binding-v4-authority.ts",
  "src/deployment-binding-authority-v4-schema.test.ts", "src/deployment-binding-v4-authority.test.ts"];
const oldRenderer = readFileSync(new URL(".render-stage-03-c-correction.mjs", import.meta.url), "utf8");
const inputsBlock = /const inputs = \[([\s\S]*?)\];/u.exec(oldRenderer)[1];
const inputs = [...inputsBlock.matchAll(/"([^"]+)"/gu)].map(match => match[1]);
inputs.push("docs/specs/durable-store.md", "docs/research/stage-03-c-projection-correction-literal-packet-20260910.md",
  "docs/research/stage-03-restore-retention-gap-20260910.md",
  "docs/research/stage-03-restore-retention-gap-evidence-20260910.json",
  "docs/reviews/internal-alpha/execution-stage-03-c-projection-correction-completion-20260910.md",
  "docs/handoffs/stage-03-c-correction-to-stage-04-20260910.md");
const hash = b => createHash("sha256").update(b).digest("hex");
const describe = b => `${b.filter(n => n === 10).length} / ${b.length}`;
let out = readFileSync(new URL(".stage-03-restore-retention-preface.md", import.meta.url), "utf8");
out += "\n## Frozen predecessor inputs\n\n| Path | SHA-256 | LF / bytes |\n|---|---|---:|\n";
for (const path of inputs) {
  const bytes = readFileSync(root + path);
  out += `| \`${path}\` | \`${hash(bytes)}\` | ${describe(bytes)} |\n`;
}
out += "\n## Exact application manifest\n\n| Runtime-relative path | Preimage SHA-256 | Postimage SHA-256 | LF / bytes |\n|---|---|---|---:|\n";
for (const path of paths) {
  const pre = readFileSync(root + "skeleton/runtime/" + path), post = readFileSync(draft + path);
  out += `| \`${path}\` | \`${hash(pre)}\` | \`${hash(post)}\` | ${describe(post)} |\n`;
}
for (const path of paths) {
  const bytes = readFileSync(draft + path), source = bytes.toString("utf8");
  if (!Buffer.from(source).equals(bytes) || source.includes("\r") || !source.endsWith("\n") || source.includes("````")) throw Error(path);
  out += `\n## Literal postimage: skeleton/runtime/${path}\n\nSHA-256: \`${hash(bytes)}\`; LF / bytes: ${describe(bytes)}.\n\n\`\`\`\`ts\n${source}\`\`\`\`\n`;
}
process.stdout.write(JSON.stringify(out));
