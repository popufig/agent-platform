// Preparation only: emit a complete literal packet to stdout; never write runtime paths.
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const draft = "/tmp/agent-platform-stage3-c-correction-20260910/compact/";
const paths = [
  "src/deployment-binding-authority-v4-schema.ts",
  "src/deployment-binding-v4-authority.ts",
  "src/deployment-binding-authority-v4-schema.test.ts",
  "src/deployment-binding-v4-authority.test.ts",
];
const inputs = [
  "AGENTS.md", "docs/core-principles.md", "docs/falsified.md",
  "docs/specs/route-turn-authority.md",
  "docs/research/stage-03-material-choice-packet-20260904.md",
  "docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md",
  "docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md",
  "docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md",
  "docs/handoffs/stage-03-to-stage-04-20260904.md",
  "docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md",
  "docs/research/stage-04-frozen-a-local-c-domain-gap-20260909.md",
  "skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts",
  "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
  "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
  "skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts",
  "skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.test.ts",
  "skeleton/runtime/src/platform/registry-admin-policy-v12-publication-contribution.ts",
  "skeleton/runtime/src/platform/sandbox-profile-v1.ts",
  "skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts",
  "skeleton/runtime/src/deployment-binding-v4.ts",
  "skeleton/runtime/src/deployment-binding-file-v4.ts",
  "skeleton/runtime/src/deployment-binding-repair-v4.ts",
];
const hash = b => createHash("sha256").update(b).digest("hex");
const describe = b => `${b.filter(n => n === 10).length} / ${b.length}`;
let out = readFileSync(new URL(".stage-03-c-correction-preface.md", import.meta.url), "utf8");
out += "\n## Frozen input bytes\n\n| Input | SHA-256 | LF / bytes |\n|---|---|---:|\n";
for (const path of inputs) {
  const bytes = readFileSync(root + path);
  out += `| \`${path}\` | \`${hash(bytes)}\` | ${describe(bytes)} |\n`;
}
out += "\n## Exact application manifest\n\n[V] Four replacements, zero new paths and zero deletions. No package, typecheck or Stage-1 inventory change.\n\n";
out += "| Runtime-relative path | Preimage SHA-256 | Postimage SHA-256 | LF / bytes |\n|---|---|---|---:|\n";
for (const path of paths) {
  const bytes = readFileSync(draft + path);
  const pre = root + "skeleton/runtime/" + path;
  out += `| \`${path}\` | \`${existsSync(pre) ? hash(readFileSync(pre)) : "ABSENT"}\` | \`${hash(bytes)}\` | ${describe(bytes)} |\n`;
}
for (const path of paths) {
  const bytes = readFileSync(draft + path), source = bytes.toString("utf8");
  if (!Buffer.from(source).equals(bytes) || source.includes("\r") || !source.endsWith("\n") || source.includes("````")) throw new Error(path);
  out += `\n## Literal postimage: skeleton/runtime/${path}\n\nSHA-256: \`${hash(bytes)}\`; LF / bytes: ${describe(bytes)}.\n\n\`\`\`\`${path.endsWith(".json") ? "json" : "ts"}\n${source}\`\`\`\`\n`;
}
process.stdout.write(JSON.stringify(out));
