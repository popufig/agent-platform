import { test } from "node:test";
import assert from "node:assert/strict";
import { StreamRedactor, redactResult, type Redactor } from "./redact.ts";

const SECRET = "s3cr3t-VALUE-123";
const r: Redactor = {
  redact: (t) => t.split(SECRET).join("[secret:K]"),
  values: () => [SECRET],
};

test("a value split across any chunk boundary never reaches the output", () => {
  const text = `before ${SECRET} middle ${SECRET}${SECRET} after`;
  for (let size = 1; size <= text.length; size++) {
    const s = new StreamRedactor(r);
    let out = "";
    for (let i = 0; i < text.length; i += size) out += s.push(text.slice(i, i + size));
    out += s.flush();
    assert.equal(out, "before [secret:K] middle [secret:K][secret:K] after", `chunk size ${size}`);
  }
});

test("without secrets the stream passes through at once", () => {
  const s = new StreamRedactor({ redact: (t) => t, values: () => [] });
  assert.equal(s.push("abc"), "abc");
  assert.equal(s.flush(), "");
});

test("final results: text, details and diagnostics are redacted; images untouched", () => {
  const out = redactResult(r, {
    content: [{ type: "text", text: `x ${SECRET}` }, { type: "image", data: "AAAA", mimeType: "image/png" }],
    details: { echoed: SECRET },
    diagnostics: [{ severity: "info", message: `spilled ${SECRET}` }],
  });
  assert.equal(JSON.stringify(out).includes(SECRET), false);
  assert.deepEqual(out.details, { echoed: "[secret:K]" });
  assert.equal((out.content?.[1] as { data: string }).data, "AAAA");
});
