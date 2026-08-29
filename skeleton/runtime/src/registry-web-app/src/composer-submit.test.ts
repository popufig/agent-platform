import assert from "node:assert/strict";
import test from "node:test";

import {
  canSubmitWhitespaceComposerValue,
  isWhitespaceComposerValue,
} from "./composer-submit.ts";

test("whitespace composer bypass preserves the exact message-domain boundary", () => {
  assert.equal(canSubmitWhitespaceComposerValue(" \t\n"), true);
  assert.equal(canSubmitWhitespaceComposerValue("　".repeat(2_730)), true);
  assert.equal(canSubmitWhitespaceComposerValue("　".repeat(2_731)), false);

  assert.equal(isWhitespaceComposerValue(""), false);
  assert.equal(isWhitespaceComposerValue("message"), false);
  assert.equal(canSubmitWhitespaceComposerValue("\0"), false);
  assert.equal(canSubmitWhitespaceComposerValue("\uD800"), false);
});
