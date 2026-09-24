// Read-only verification of the complete literal packet and live preimages or postimages.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const postimages = process.argv.includes("--postimages");
const packetPath = process.argv.slice(2).find(arg => arg !== "--postimages") ?? "docs/research/stage-03-restore-retention-literal-packet-20260910.md";
const bytes = readFileSync(root + packetPath), packet = bytes.toString("utf8");
const hash = b => createHash("sha256").update(b).digest("hex");
assert.ok(Buffer.from(packet).equals(bytes));
assert.ok(!packet.includes("\r") && packet.endsWith("\n"));
const inputText = packet.split("## Frozen predecessor inputs\n")[1].split("## Exact application manifest\n")[0];
const inputRows = [...inputText.matchAll(/^\| `([^`]+)` \| `([a-f0-9]{64})` \| (\d+) \/ (\d+) \|$/gm)];
assert.ok(inputRows.length > 0);
for (const [, path, sha, lf, length] of inputRows) {
  const input = readFileSync(root + path);
  assert.equal(hash(input), sha, "frozen input: " + path);
  assert.equal(input.length, Number(length), path);
  assert.equal(input.filter(n => n === 10).length, Number(lf), path);
}
const manifestText = packet.split("## Exact application manifest\n")[1].split("## Literal postimage:")[0];
const rows = [...manifestText.matchAll(/^\| `([^`]+)` \| `([^`]+)` \| `([a-f0-9]{64})` \| (\d+) \/ (\d+) \|$/gm)];
const blocks = [...packet.matchAll(/^## Literal postimage: (skeleton\/runtime\/[^\n]+)\n\nSHA-256: `([a-f0-9]{64})`; LF \/ bytes: (\d+) \/ (\d+)\.\n\n````(?:ts|json)\n([\s\S]*?)^````\n/gm)];
assert.ok(rows.length > 0);
assert.equal(blocks.length, rows.length);
assert.equal(new Set(rows.map(row => row[1])).size, rows.length);
for (let i = 0; i < rows.length; i++) {
  const [, path, preimage, postimage, lf, length] = rows[i];
  const block = blocks[i], body = Buffer.from(block[5]);
  assert.equal(block[1], "skeleton/runtime/" + path);
  assert.equal(block[2], postimage);
  assert.equal(block[3], lf); assert.equal(block[4], length);
  assert.equal(hash(body), postimage, path);
  assert.equal(body.length, Number(length), path);
  assert.equal(body.filter(n => n === 10).length, Number(lf), path);
  const live = root + block[1];
  assert.equal(existsSync(live) ? hash(readFileSync(live)) : "ABSENT", postimages ? postimage : preimage,
    (postimages ? "applied postimage: " : "preserved preimage: ") + path);
}
console.log(JSON.stringify({ packet: packetPath, sha256: hash(bytes), lf: bytes.filter(n => n === 10).length,
  bytes: bytes.length, frozenInputs: inputRows.length, literalPostimages: blocks.length,
  verifiedLiveState: postimages ? "exact applied postimages" : "all preimages preserved" }));
