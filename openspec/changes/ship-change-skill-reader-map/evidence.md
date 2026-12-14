<!-- devkit-stage evidence result=passed attempt=2 commit=ee8f6e695cab140ab4971ac7ebed831863643345 -->
Commit: ee8f6e695cab140ab4971ac7ebed831863643345

# Evidence

Change: `ship-change-skill-reader-map`.

## Verification

No suite and no test file was run for this verification. The runs below are read from the files under
`proof/`. The verification ran only read-only checks at the commit above: `python3 scripts/check.py`,
`node --check`, greps, `git diff` and a read of `scripts/test-map.json`.

Facts about how the runs were taken:

- Review round 1 failed (`review.md`, at `747adca9`). `tasks.md` gained section 3 (tasks 3.1 to 3.5) and
  an H-6 bullet, and the fix is commit `013ee277`.
- The phase 1 gate ran at `fbf17316` with uncommitted edits, before phase 2 and before both merges of
  `main`. The named runs and that gate ran beside another session's gate, by the coordinator's grant.
  The plan's "no other run" line did not foresee this.
- `main` was merged twice: `b95450bf` (train 142, `66a67a97`), after which the live-key test was run
  again (`proof/green-phase2.txt`, section 2.10), and `b3470f61` (train 144, `ed923aa0`), before the
  fix.
- `origin/main` is now at `7937b0e0` (train 145), which is not merged. The files it changes since
  `b3470f61` are under `openspec/`, outside this change's folder, and none is a file of the branch.
- The red and green runs of the fix (`proof/red-phase3.txt`, `proof/green-phase3.txt`) and its
  mutations (`proof/mutations-phase3.txt`) ran at `2038dd2a` with uncommitted edits. The phase 1 and
  phase 2 named runs and mutations are from before the fix and were not run again.
- The evidence gate was run again at `013ee277` (`proof/gate-evidence.txt`, task 3.5). Its header
  records load 1.80 and one other suite run on the machine at start. From `013ee277` to the commit
  above, `git diff --stat` names only `approval.md`, `merge-check.json`, `proof/gate-evidence.txt` and
  `tasks.md` of this change's folder.

### Gates

The command cells hold each part as `tasks.md` writes it. The proof headers of the two suite parts show
the same flags with `--concurrency=3` placed before `--own-files`, and the evidence gate's header has
`TMPDIR=/var/tmp/d`. `python3 scripts/check.py` is also a
part of the train's command; it was run here, so its rows record that run.

| Gate | Command | Result |
|---|---|---|
| 1.8 phase 1, part 1 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `suite: 7 files, 572 tests, 572 pass, 0 fail, 91.9s, concurrency 3`, exit 0; `tier: direct` and the 7 `selected` lines are in `proof/gate-phase1.txt` |
| 1.8 phase 1, part 2 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-phase1.txt`) |
| 2.11 evidence gate, part 1 (run again, task 3.5) | `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 8 files, 580 tests, 580 pass, 0 fail, 91.0s, concurrency 3`, exit 0; the 8 `selected` lines are in `proof/gate-evidence.txt` |
| 2.11 evidence gate, part 2 (run again, task 3.5) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-evidence.txt`; run again by the verification at the commit above) |

### Red runs, green runs and mutations

None of these is a gate.

| Task | What ran | Result |
|---|---|---|
| 1.3 | red half of phase 1, before the helper derivation (`proof/red-phase1.txt`) | pass: red on the base as the plan expects, `suite: 1 files, 5 tests, 2 pass, 3 fail`, exit 1; the failing tests are T-1 to T-3 (the output shows `skillHelpers is not defined` and a deep-equal failure) |
| 1.5 | green half of phase 1 (`proof/green-phase1.txt`) | pass: `suite: 1 files, 5 tests, 5 pass, 0 fail`, exit 0, and the same after the last mutation undo |
| 1.6 MA-1 | `skillReaders` without the helper call forms (`proof/mutations-phase1.txt`) | pass: red under MA-1 as the plan expects (T-2, T-3, E-1, E-2; 4 fail) |
| 1.6 MA-2 | `skillHelpers` stops after the direct pass | pass: red under MA-2 as the plan expects (T-1, T-2) |
| 1.6 MA-3 | unexported statements count as helpers | pass: red under MA-3 as the plan expects (T-1, T-2) |
| 1.6 MA-4 | `.test.mjs` files scanned as modules | pass: red under MA-4 as the plan expects (T-1) |
| 1.6 MA-5 | `docs` added as a folder of modules | pass: red under MA-5 as the plan expects (T-1) |
| 1.6 MA-6 | real tree: a `shipLines` helper calling `shipSkill`, and a call of it in `archive-links.test.mjs` | pass: red under MA-6 as the plan expects (only E-2; its message names `plugins/openspec/hooks/archive-links.test.mjs`) |
| 2.3a | live-key test with no function bodies (`proof/red-phase2-tests.txt`) | pass: red on the base as the plan expects, `suite: 1 files, 1 tests, 0 pass, 1 fail`, error `not written` |
| 2.3b | live-key test on the base map (`proof/red-phase2-map.txt`) | pass: red on the base as the plan expects, `suite: 1 files, 1 tests, 0 pass, 1 fail`; T-4d names exactly four problems, `compozy-driver`, `git-fake`, `roadmap-board`, `specs-strict` |
| 2.5 | live-key test, then the two pins of `test-suite.test.mjs`, with the map edited (`proof/green-phase2.txt`) | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail`, then `suite: 1 files, 2 tests, 2 pass, 0 fail`; green again after the per-prefix matching and after the last mutation undo |
| 2.6 MB-1 | p3 left out (`proof/mutations-phase2.txt`) | pass: red under MB-1 as the plan expects (T-4a) |
| 2.6 MB-2 | d1 left out | pass: red under MB-2 as the plan expects (T-4a) |
| 2.6 MB-3 | d2 left out | pass: red under MB-3 as the plan expects (T-4a) |
| 2.6 MB-4 | d3 left out | pass: red under MB-4 as the plan expects (T-4a) |
| 2.6 MB-5 | d4 left out | pass: red under MB-5 as the plan expects (T-4a) |
| 2.6 MB-6 | d5 left out | pass: red under MB-6 as the plan expects (T-4a) |
| 2.6 MB-7 | `exists` check left out | pass: red under MB-7 as the plan expects (T-4b) |
| 2.6 MB-8 | slow exception for an ADR left out | pass: red under MB-8 as the plan expects (T-4c r2) |
| 2.6 MB-9 | slow exception also skips the live files | pass: red under MB-9 as the plan expects (T-4c r1) |
| 2.6 MB-10 | d1 and d2 without the closing quote | pass: red under MB-10 as the plan expects (T-4b) |
| 2.6 MM-2 | `stage-models-spend.test.mjs` removed from the config key | pass: red under MM-2 as the plan expects (T-4d names the test and the key) |
| 2.6 MM-3 | the key of ADR 0046 removed | pass: red under MM-3 as the plan expects (T-4d names `train-head-gate.test.mjs` and the key) |
| 2.6 MM-4 | `change-loop-post-merge.test.mjs` removed from the roadmap key | pass: red under MM-4 as the plan expects (T-4d names the test and the key) |
| 2.9 | the whole `test-map-documents.test.mjs` (`proof/green-phase2.txt`) | pass: `suite: 1 files, 15 tests, 15 pass, 0 fail`, exit 0 |
| 2.10 | live-key test after merging `b95450bf` (`proof/green-phase2.txt`) | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail`, exit 0 |

| 3.2 red, guard | live-key test with the new T-4 rows, before p4 (`proof/red-phase3.txt`) | pass: red as the plan expects, `suite: 1 files, 1 tests, 0 pass, 1 fail`, exit 1; T-4a, and the diff shows the `x-inline-reader` row missing |
| 3.2 skill tests | the 1.3 command with the new T-1 rows (`proof/red-phase3.txt`) | pass: green as the plan expects (the rows pin behaviour the code already had), `suite: 1 files, 5 tests, 5 pass, 0 fail`, exit 0 |
| 3.3 green | the 2.3 command, the 1.3 command, then the whole `test-map-documents.test.mjs` (`proof/green-phase3.txt`) | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail`, `suite: 1 files, 5 tests, 5 pass, 0 fail` and `suite: 1 files, 15 tests, 15 pass, 0 fail`, each exit 0 |
| 3.4 MB-11 | p4 left out (`proof/mutations-phase3.txt`) | pass: red under MB-11 as the plan expects (T-4a, `x-inline-reader` missing) |
| 3.4 MB-12 | the `resolve` arm left out | pass: red under MB-12 as the plan expects (T-4a, `x-inline-resolve` missing) |
| 3.4 MB-13 | the fixtures closure cut to direct imports | pass: red under MB-13 as the plan expects (T-4a, `x-two-hop` missing) |
| 3.4 MA-7 | the `export let` arm left out | pass: red under MA-7 as the plan expects (T-1, `#shipLet` missing) |
| 3.4 MA-8 | the `function*` arm left out | pass: red under MA-8 as the plan expects (T-1, `#shipEach` missing) |
| 3.4 MA-9 | `const` left out of the statement starts | pass: red under MA-9 as the plan expects (T-1, `#plain` found) |

Notes on the runs:

- MB-1 was run twice. The first run failed T-4b instead of T-4a: with p3 removed, a test with no other
  prefix got an empty group, which read every bare document string. The implementer changed the matching
  to one pattern per prefix and ran all the mutations again. The sections in
  `proof/mutations-phase2.txt` are the runs on the code with that change, and its closing note records
  the first run.
- Task 2.4: the diff check was taken against the merge base, because phase 1 was already committed. No
  proof file holds its output. At the commit above,
  `git diff -U0 origin/main...HEAD -- plugins/openspec/hooks/guard.test.mjs` has no removed line.
- The `sha256` that each section of `proof/mutations-phase3.txt` records for the restored file equals
  that of `guard.test.mjs` and of `test-map-documents.test.mjs` at the commit above.

### Review round 1 findings and what the fix holds

This table records what is in the branch; whether a finding is closed is for review round 2.

| Finding | What the branch holds |
|---|---|
| Skill helpers through an unexported constant or an export list are not found | Not covered by code: both are named as limits in the `skillHelpers` comment and in the **Limit (AC-4)** item of `proposal.md` |
| No test for the `resolve(` arm, `export let` and `function*` | T-4a `x-inline-resolve` and the two new T-1 helpers, red under MB-12, MA-7 and MA-8 |
| Static one-line reads escape the live guard and no limit names them | T-4b pins them as non-reads; the guard's comment and `proposal.md` name them |
| ADR 0044 review trigger on `delivery.live` not acknowledged | The Non-goals of `proposal.md` state it, and the Workflow follow-up of `tasks.md` gives the follow-up to the retro |
| A reader function on an inline join (`repoFile`) is not seen | p4, proved by T-4a `x-inline-reader` (red at 3.2 and under MB-11); `release.md` names the covered read forms |

### Read-only checks at the commit above

- Outside the change folder, `git diff --name-only origin/main...HEAD` names exactly
  `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/test-map-documents.test.mjs`,
  `plugins/openspec/hooks/test-suite.test.mjs` and `scripts/test-map.json`.
- `scripts/test-map.json` has 4 lines added and none removed. `files["openspec/config.yaml"]` holds 18
  entries in byte order. None of the four new ones is in `slow`.
- `python3 scripts/check.py` prints `all checks passed`, exit 0.
- `node --check` exits 0 for `test-map-documents.test.mjs`, `guard.test.mjs` and `test-suite.test.mjs`. The new test names
  count 3 and 1. The hardcoded `ship-change` folder form is gone.
- No file under `proof/` holds a personal home path. The only hits of that grep in the change folder are
  the two lines of `tasks.md` that quote the grep command.
- `proposal.md` and `release.md` were edited after the first plan approval (`fbf17316`) for the round 1
  fixes. `approval.md` records a re-approval (attempt 3, at `013ee277`, by the coordinator, delegated).
  Since `013ee277`, `proposal.md`, `release.md` and `.openspec.yaml` have no edit, and `tasks.md` differs
  only in the tick of 3.5. Every task box is ticked.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A suite test that calls an exported helper of a non-test module that reads the `ship-change` skill, directly or through another exported helper, and is not in the skill's key, fails a test that names it; a new helper of that kind is found without editing the test | Direct helper: T-1 finds `shipSkill` and `shipText`, T-2 `s3` counts a caller of `shipText` as a reader, E-1 and E-2 name a reader the key leaves out, T-3 finds `shipSkill` on the tree. Through another helper: T-1 (`shipRow`, `shipLines`), T-2 (`s1`, `s2`), MA-2. New helper without editing the test: MA-6 on the real tree, where E-2 names `archive-links.test.mjs`. Excluded cases (unexported, test file, module elsewhere, near name): T-1, T-2, MA-3 to MA-5. `export let` and `function*` helpers: T-1, MA-7, MA-8. Green in the evidence gate. The forms the skill guard does not see are stated as limits in its comment and in `proposal.md` | pass |
| AC-2 | A suite test outside the split families that reads `openspec/roadmap.md`, `openspec/config.yaml` or a `docs/adr` file and is missing from that document's key fails a test that names the test and the key; the two live files list slow tests too, and a `docs/adr` key lists none | `openspec/config.yaml`, fast reader: 2.3b on the base map names four tests and the key. Slow reader: MM-2, MB-9, T-4c r1. `openspec/roadmap.md`, fast and slow reader: T-4c r6; slow reader on the real map: MM-4. `docs/adr` file, fast reader: MM-3, T-4c r3. ADR slow reader not required: T-4c r2 and r5, MB-8. A `docs/adr` key lists no slow test: the `test-map-hub-links` pin of `test-suite.test.mjs`, green in 2.5 and in the evidence gate. Read forms and non-reads: T-4a, T-4b, MB-1 to MB-7, MB-10, and since the fix p4, `resolve(` and a fixtures module two imports away (T-4a, MB-11 to MB-13) and the static non-reads (T-4b) | pass |
| AC-3 | Every current reader found by AC-2 is listed in its key, so the guard is green on the tree (`openspec/config.yaml` gains at least `roadmap-board.test.mjs` and `specs-strict.test.mjs`) | The live-key test is green with the edited map (2.5) and after the merge of `b95450bf` (2.10); the live-key test is green with p4 (3.3); the evidence gate at `013ee277`, after the merge of `b3470f61`, selects `guard.test.mjs` and `test-suite.test.mjs` and passes. The map holds `roadmap-board`, `specs-strict`, `compozy-driver` and `git-fake` in the config key, read at the commit above | pass |
| AC-4 | The limit on run-time-built reads is stated in the new test's comment and in `proposal.md` | New test's comment: `grep -n "built at run time"` finds the `Limits (AC-4)` line of the block in `guard.test.mjs`, and also the header and the `skillHelpers` comment of `test-map-documents.test.mjs`. `proposal.md`: the **Limit (AC-4)** item says neither guard sees a read built at run time | pass |
