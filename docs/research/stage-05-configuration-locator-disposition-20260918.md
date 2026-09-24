# Stage5 configuration locators — current, historical creator and Session birth

[A] Full-packet research input under #69–#70. These literals are not selected
production source ownership, recipient authority, a whole owner postimage or
formal Stage5 gate completion.

## Concrete query/decoder cut

[V] `.stage-05-configuration-locators-20260918.mjs` contains four fixed SELECT
literals; none joins away a missing parent or substitutes another locator:

| Literal | Binds | Returned private coordinates |
|---|---|---|
| `currentAgentConfiguration` | org BLOB, Agent BLOB | org, Agent, nullable current version |
| `configurationByKey` | org BLOB, Agent BLOB, version bigint | org, Agent, version, configuration digest, resolved-bundle digest |
| `configurationByCreator` | creator assertion BLOB | same five coordinates; no current-version or request-org filter |
| `sessionBirthConfiguration` | org BLOB, Agent BLOB, Session BLOB | same five coordinates from the Session's `created_*` columns |

[V] Each logical field has a storage-class and raw-value coordinate. The two
fixed decoders enforce exact projection/data descriptors, original UTF-8 bytes,
lossless positive signed-64 versions and exact identity/digest domains. Only the
Agent current-pointer decoder accepts SQLite NULL; a missing Agent row, a NULL
pointer and malformed storage are distinct observations. The records are frozen
and null-prototype. No row or locator is a public token or CFG summary.

[V] Frozen sources inspected: `registry-configuration-c-v12-schema.ts:59,90`,
`registry-admin-policy-v12-schema.ts:566` and
`registry-agent-configuration-v12-operations.ts:372,1734` in
`skeleton/runtime/src/platform/`. They establish physical reference/C domains,
the exact Session birth C and the existing creator-assertion lookup. They do not
by themselves authorize AST to own another owner's locator SQL.

## Complete-parent experiment

[V] `.stage-05-configuration-locators-20260918.test.ts` uses the unchanged
`createRealSessionGraphV12` and its frozen complete Registry/P/A/B ancestry.
No abbreviated parent DDL, direct current-pointer mutation or fixture parent
is added. The existing helper supplies zero-reference configurations: this is
real locator ancestry, NOT evidence for nonzero Tool/Skill reference closure.

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --import ./skeleton/runtime/node_modules/tsx/dist/loader.mjs --test --test-reporter=spec docs/research/.stage-05-configuration-locators-20260918.test.ts
```

[V] Exit 0; nine tests/pass; zero fail/cancelled/skipped/todo. Two native-driver
groups each contain three nested controls; the ninth record is a retained-C
publication experiment. Both drivers execute all four fixed statements.

- [V] Current pointer selects v2 while creator lookup independently finds v1
  and v2; exact-C lookup returns their stored digests.
- [V] Both Sessions resolve their own complete birth-C relation. Changing any
  of org/Agent/Session yields absence; a query mutant dropping the Session key
  returns two rows even though both Sessions share a C.
- [V] Missing version/creator, NULL current pointer, malformed native numeric
  representation and missing digest are distinct. The latter decoder controls
  mutate private result records, not physical database state.
- [V] Actual configured publication advances the Agent from v1 to v2 after
  Session birth. The Session locator remains exactly v1 with unchanged digests.
  Node verifies this first; its writers/read handle close before Better opens
  the same file readonly and verifies the same result. This does not claim that
  mixed native writers are safe or that an in-flight joint snapshot was tested.
- [V] The SELECT-only groups preserve all four observed table snapshots;
  foreign-key checks remain empty. The final experiment intentionally publishes
  a new configuration in its disposable test database through the existing
  writer, rather than claiming that schedule is read-only.

[V] Literal/decoder SHA-256:
`b8829bed4bf8e2ae55c18235f22db5ccd58fd8f3e0bd3d150c7715e8ef532b9c`.
Test SHA-256:
`719fe370ccb1ba5e4d1275660c6198c37949e0e823f12b22049e6875fa1376ec`.

## Adversarial limits and next packet obligation

1. [U] A locator is not semantic evidence. The owning component still validates
   exact count, parent existence/correlation and all required owner predicates;
   the final F18 source vector must assign each imported locator explicitly.
2. [U] No new pre-CFG semantic pass, CFG-to-AST decoded reader, late R result,
   generic scanner or cross-owner rescan is authorized. AST-before-CFG selection
   must use the final fixed owner-local/source-approved locator plan.
3. [U] These four queries plus the three reference queries do not cover common
   operation/assertion/audit/trace collisions or every transitive selected graph.
   Next literalize those entry paths and all relevant five-column C arms,
   retaining current/target/retained versions and malformed/orphan observations.
4. [U] Positive zero-reference ancestry does not prove nonzero asset selection,
   immutable authenticated summaries, phase/F04 isolation, snapshot admission,
   error precedence or cleanup. No broad formal dual-driver credit is claimed.
5. [U] These are preparation fragments, not partial production implementation,
   full F15/F16/F18 closure, independent review PASS or Stage5 completion. The
   complete packet still precedes its single applicable Claude review and
   delegated exact selection, intended RED and smallest fresh-only GREEN.

[V] Original goal remains ACTIVE, #70 remains accepted and provider/root stay
unreadable. All 345 frozen runtime candidates and pinned branch/HEAD/index/
140-record runtime status replay unchanged. No new Boss authority is requested.
