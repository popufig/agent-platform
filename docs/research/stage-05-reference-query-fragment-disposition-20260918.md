# Stage5 fixed reference query and decoder fragments

[A] Preparation input under Decisions #69–#70, not a selected production API,
complete owner postimage, independent review PASS or Stage5 RED/GREEN.

## Fixed statements and binds

[V] `.stage-05-reference-queries-20260918.mjs` contains three complete SELECT
literals over `main.platform_agent_config_asset_refs`, without generated SQL or
an INNER JOIN to an asset/configuration parent:

| Statement | Positional binds | Selection |
|---|---|---|
| `byConfiguration` | org UTF-8 BLOB, Agent UTF-8 BLOB, version bigint | All kinds for one exact configuration key |
| `byAssetReverse` | attempted asset-id UTF-8 BLOB | All sibling references of every configuration containing that asset id, across organizations |
| `byAgentReverse` | attempted Agent-id UTF-8 BLOB | All references retaining that Agent id, across organizations |

[V] Each projects exactly fourteen native coordinates: SQLite storage class
and raw value for org, Agent, configuration version, kind, ordinal, asset id and
digest. Text values are cast to BLOB; integer values remain lossless bigint.
The reverse sibling correlation uses NULL-safe `IS`, preserving malformed
direct occupants whose org, Agent or version is NULL. No kind filter silently
removes an unknown stored kind before decoding.

[V] `decodeReference` requires the exact ordered native projection and data
descriptors, validates storage classes before values, rejects malformed UTF-8
and lossy numeric representation, and checks each local domain. It preserves
an initial U+FEFF and signed-64 integer precision. Its result is a frozen,
null-prototype seven-field private record, NOT the authorized outward CFG
summary. Source-domain anchors: `registry-configuration-c-v12-schema.ts:59`
and `registry-agent-configuration-v12-operations.ts:1734` under
`skeleton/runtime/src/platform/`.

## Executed evidence

[V] Command from repository root:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --test --test-reporter=spec docs/research/.stage-05-reference-queries-20260918.test.mjs
```

[V] Result: exit 0; 36 tests/pass; zero fail/cancelled/skipped/todo, eighteen
per native driver (Node DatabaseSync and better-sqlite3). The test installs an
explicit in-memory child-projection VIEW, not a parent fixture or real owner
graph. Both drivers execute the unchanged fixed statements. Controls include
complete sibling selection, global reverse lookup, exact composite-key and
case separation, NULL/wrong-storage/domain/UTF-8 rejection, newline suffixes,
bigint precision, native projection shape and zero accessor reads. A mutant
using ordinary equality drops the NULL-org direct occupant; the candidate
retains it for rejection. This is an exhibited counterexample, not formal RED.

[V] Exact artifact SHA-256:

- SQL/decoder: `07a77a53d0797e860fb25e9429924976543682c273d19d93fd711b42738feb39`.
- Test: `32a043e714735a50363b1ba95937ece92115afc5027c88ef15fb5a0278f74486`.

## Adversarial disposition and remaining integration

1. [U] Row-domain validity is not configuration completeness. Final owner code
   must compare both per-kind vectors, counts, contiguous ordinals and exact
   canonical references; detect duplicates; and prove actual asset content,
   digest, scope and parent relations. No dedup may erase those observations.
2. [U] Three reference queries do not select every relevant configuration.
   The 25 direct C entrances, creator-assertion locators, retained/prestate C,
   common random-id collisions and transitive foreign graphs still require
   concrete route-fixed locators and complete selection proof. Exact-C lookup
   is not an independent detector of corrupt unassociated keys.
3. [U] An in-memory VIEW does not reproduce STRICT table affinity, full parent
   ancestry, constraints, WAL admission or same-session cleanup. These tests
   receive no real-graph, snapshot, full dual-driver or aggregate gate credit.
4. [U] Descriptor checks apply only to private native rows. They are not public
   token/Proxy authentication. Final AST/CFG recipient and F04 binding must
   protect the accepted minimum summary; provider/root stay unreadable. SQL
   location and source imports still require the atomic F18 ownership vector.
5. [U] Research assertions are not final error mapping. Final code must preserve
   stored-corruption versus read-failure outcomes and reference-before-policy
   precedence without exceptions escaping the operation contract. No second
   opener, lazy AST re-entry, compatibility adapter or generic scanner is added.

[A] Continue by integrating the fixed reference statements with the remaining
route-specific imported locators and authenticated AST-before-CFG selection,
then complete F15/F16/F18 and the full source/test packet for one applicable
Claude review. Do not repeat the physical FK census or count these fragments as
runtime implementation. No new material choice or routine Boss confirmation
is requested; the original goal remains ACTIVE.

[V] Preservation replay verified all 345 frozen runtime candidates, the pinned
branch/HEAD/index and 140-record runtime status. No runtime source or existing
unrelated modification was changed by this fragment continuation.
