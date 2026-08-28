# Mutation physical-layout sensitivity report

**Status:** repository-path report, added by this change, of a completed local experiment. This experiment
recommended a layout direction but did not select the ID codec or prove final DDL. Decision #43 subsequently
accepted the named-rowid direction and independently selected canonical UUIDv4. The experiment script and raw
results named below remain non-durable local artifacts; the final exact-DDL gate must rerun rather than rely
on their continued availability.

## Recommendation

- **Layout direction:** this experiment recommended candidate B—an ordinary `STRICT` rowid table with a named
  positive `INTEGER PRIMARY KEY`, global BINARY `UNIQUE(turn_id)`, and the two required Session-scoped BINARY
  UNIQUE interfaces—and Decision #43 subsequently accepted that direction. The exact final column/index/
  guard manifest must be remeasured before final-DDL implementation approval.
- **ID codec in this experiment: INCONCLUSIVE.** The 26/36/41-byte values and random/monotonic distributions
  are benchmark inputs only. Decision #43's later UUIDv4 choice is a semantic decision independent of this
  experiment.

Candidate B is the more robust direction because it avoids making table locality depend on an as-yet-unselected monotonic ID codec, remains better on owner-index scans and terminal status transitions even for narrow rows, and avoids the severe `WITHOUT ROWID` index-btree payload cliff observed between this experiment's 866-byte and 1,122-byte maximum row payloads. Candidate A wins some narrow point lookups and becomes competitive on insertion/size with monotonic 36-byte input, but that conditional win is not enough to make physical storage depend on an unfrozen codec.

## Original invocation and environment

Command:

```sh
cd <repository>/skeleton/runtime
MUTATION_BENCH_REPEATS=5 node <temporary-directory>/benchmark.mjs <temporary-directory>/final-results
```

The command is a path-normalized record of the original local run and is not a checked-in reproduction
command because its script and raw-output paths are temporary. Their hashes make accidental substitution
visible while they exist; they do not turn those files into repository evidence.

- Node `v24.15.0`; `node:sqlite` SQLite `3.51.3`.
- `better-sqlite3` `13.0.3`; SQLite `3.53.4`.
- 4 KiB pages, WAL, `synchronous=FULL`, `wal_autocheckpoint=0`, foreign keys ON, recursive triggers ON for the performance line.
- Five paired repetitions with layout order alternated each repeat; reported values are ratios of medians.
- Every main comparison installed equivalent single `BEFORE INSERT` all-domain no-replace, unconditional `BEFORE UPDATE` identity, and unconditional `BEFORE DELETE` retention guards. The narrow unguarded run exists only to quantify guard overhead.
- Raw integrity: 220 performance runs, 432 attacks, zero row-count/FK/terminal-state failures, zero PRAGMA mismatches, and zero owner-query plan mismatches.

Artifacts:

- `benchmark.mjs` SHA-256 `356de29ce5cae8a1eada9fa8a7c796c875682b7101e83c180304679bfdcd9478`
- `final-results/raw-results.json` SHA-256 `8b0ecda40d6482dacb11eca3e234c4ec654eb644538204523afa4fc9deb53e95`

## Paired results

Ratios are **candidate A (`WITHOUT ROWID`) / candidate B (named rowid)**. Above 1 favors B; below 1 favors A. `owner` is forced through the exact `(org_id, agent_id, session_id, turn_id)` index and its query plan was checked.

| Input | Driver | insert | logical-ID lookup | owner lookup | Session scan | lease update | COMMITTING→COMMITTED | DB bytes | insert WAL |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 36 random, +0 B | node | 1.051 | 0.906 | 1.114 | 1.293 | 0.911 | 2.023 | 1.007 | 1.010 |
| 36 random, +0 B | better | 1.059 | 0.937 | 1.183 | 1.465 | 0.926 | 2.067 | 1.007 | 1.010 |
| 36 monotonic-like, +0 B | node | 0.981 | 0.924 | 1.072 | 1.266 | 1.084 | 1.040 | 0.962 | 0.964 |
| 36 monotonic-like, +0 B | better | 0.967 | 0.925 | 1.102 | 1.255 | 1.092 | 1.048 | 0.962 | 0.964 |
| 36 random, +512 B | node | 1.161 | 1.015 | 1.180 | 1.579 | 0.960 | 1.689 | 1.133 | 1.143 |
| 36 random, +512 B | better | 1.134 | 1.014 | 1.163 | 1.637 | 0.952 | 1.677 | 1.133 | 1.143 |
| 36 random, +768 B | node | 2.166 | 4.159 | 3.935 | 10.518 | 1.567 | 3.381 | 3.039 | 3.035 |
| 36 random, +768 B | better | 2.047 | 4.648 | 4.443 | 12.582 | 1.574 | 3.604 | 3.039 | 3.035 |
| 36 random, +1024 B | node | 2.039 | 4.307 | 3.986 | 9.888 | 1.562 | 2.733 | 2.131 | 2.160 |
| 36 random, +1024 B | better | 1.967 | 4.765 | 4.489 | 11.570 | 1.588 | 2.873 | 2.131 | 2.160 |

At +768 B and 20,000 rows, candidate A used 92.754 MiB versus 30.520 MiB for B. Its table b-tree had about 71.2 MiB unused bytes. The experiment's maximum table payload moved from 866 bytes at +512 B to 1,122 bytes at +768 B, locating a shape-sensitive cliff between those points; exact final columns can move that cliff.

The rowid candidate's additional global `turn_id` index is real: at 30,000 narrow random-36 rows it occupied 1,490,944 bytes after insert. Even with that index, the whole rowid database was 18,006,016 bytes versus 18,194,432 bytes for `WITHOUT ROWID`. With monotonic-like input, A instead used about 3.8% less total space, which is why ID distribution and layout must not be conflated.

ID length changed storage but did not select a codec: against random 36-byte input, 26 bytes reduced final DB size by 6.4% for A and 6.1% for B; 41 bytes increased it by 1.9% and 2.6%, respectively. Insert timing changes were small compared with layout/distribution and the row-width cliff.

The complete local guards are not free. On the narrow random-36 control, they added about 29–36% to insert time; selected update paths added about 16–47%. Unguarded timings are not a production-valid alternative.

## Replacement attack result

Attacks covered every candidate conflict domain (B additionally includes the named storage rowid), four forms (`INSERT OR REPLACE`, `REPLACE`, conflict-update UPSERT, `UPDATE OR REPLACE`), both drivers, and actual `recursive_triggers` ON/OFF.

- Complete no-replace + immutable/status + retained guards: **144/144 blocked with bytes unchanged** (72 OFF, 72 ON); zero bypasses.
- No guards: **144/144 changed retained history**.
- DELETE retention only: OFF changed history in **72/72**; ON blocked 54 but **18 UPSERTs still changed history**.
- No attack failed after partially changing history.

This proves that mandatory `recursive_triggers=ON` and a DELETE guard are not sufficient. The all-conflict-domain insert guard and unconditional update closure remain required for either layout.

## Adversarial limits

1. The column set approximates the logical mutation projection; `benchmark_shape_padding` is artificial. Final parents, FKs, column order, exact indexes, transition guards, and purpose-specific columns remain unclosed, so this is not final-shape proof.
2. The run is hot-cache, single-process, single-writer macOS/APFS evidence. It does not measure cold I/O, concurrent writers/readers, crash recovery, checkpoint contention, or fleet capacity.
3. Results are pinned to 4 KiB SQLite pages and these two SQLite versions/VFS builds. Page size or a material SQLite upgrade requires rerun.
4. Session/lifecycle UNIQUE domains include globally unique `turn_id`, so implicit REPLACE collisions on those tuples cannot be physically isolated from the global conflict; explicit UPSERT targets and the complete guard predicate still exercised each declared domain.
5. ID generation, collision resistance, canonical validation, BLOB-versus-TEXT, trusted minting, and security semantics were not benchmarked. Those must be decided separately from layout.

## Adversarial review outcome

The first formal run was rejected because SQLite optimized the nominal owner-composite query through global `turn_id`; the benchmark now discovers and forces the exact four-column owner index, records its name, and verifies `EXPLAIN QUERY PLAN` in all 220 runs. It also records and checks the actual recursive-trigger PRAGMA in all attacks. The final run has no integrity, plan, PRAGMA, or complete-guard failures.
