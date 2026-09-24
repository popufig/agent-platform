# Corrected Stage 2 checkpoint — 2026-09-03

Status: `[U] PRE-IMPLEMENTATION CHECKPOINT / EXTERNAL REVIEW AUTHORITY REQUIRED`

This checkpoint records the exact Stage-2 candidate before any Stage-2 implementation change. The packet is
`docs/research/stage-02-operations-configuration-assets-literal-postimage-20260903.md`, repair revision SHA-256
`4e5c1fedf110cc2bffc19d88d448e9120fe2dcc739ffe71f2f22f51b873afd6e`, `270` LF / `17,964` bytes.

## Frozen boundary

- Branch: `feat/assistant-ui-agent-messaging`
- HEAD: `0d6c56d9bf17a468300880ee98086d32f1b72a3d`
- Stage-1 predecessor API: `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8`
- Stage-1 predecessor schema: `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f`
- Stage-2 scope: Assets Operations, Configuration Operations, the three cross-guard triggers, and the
  Asset → Configuration → R aggregate-reopen glue only.
- `HOLD-OP-01` realized shared digest and `HOLD-OP-04` deployable-root/direct-importer inventory remain
  open external P2 boundaries.
- No production opener, configured/global classifier, R concrete provider/assembly, B parent, root/shared
  record, publisher, product route, compatibility alias, migration, fallback, fixture parent, second opener,
  or partial publisher is authorized.

## Intended RED preserved

The exact pre-GREEN command was run against the current Stage-1 API. Aggregate-reopen passed `4/4`. The
Assets and Configuration suites failed during module instantiation with:

```text
SyntaxError: The requested module './registry-admin-policy-v12.ts' does not provide an export named
'createRegistryAgentCreateVerticalV12'
```

That symbol belongs to the deferred Stage-5 provider and is intentionally absent from the frozen Stage-1
API. The eventual smallest GREEN is a new test-only dual-driver adapter injecting the frozen typed ports;
re-exporting or aliasing the deferred provider is forbidden.

## Required continuation gate

Before implementation, the exact Stage-2 packet and all bound source/test bytes require the one high-effort
Claude review selected by Boss (`claude-opus-5`), followed by explicit Boss whole-SHA confirmation. The single
Opus pass on 2026-09-04 returned `FINDINGS`; its ordinary packet/document findings are repaired in the packet's
2026-09-04 revision above. Boss directed that future reviews use one Claude model once, so no Fable pass or
second review is run. No Stage-2 implementation has started; Boss whole-SHA confirmation remains pending.

No reset, clean, checkout, commit, or overwrite was performed. All existing Stage-1 dirty and untracked
paths remain preserved.
