<!-- devkit-stage evidence result=passed attempt=3 commit=3cb837984b8ac5fa9617b0b6edc04c655f1bca5c -->
Commit: 3cb837984b8ac5fa9617b0b6edc04c655f1bca5c

# Evidence

Change: `ship-change-skill-reader-map`.

## Verification

No suite and no test file was run for this verification. The runs below are read from the files under
`proof/`. The verification ran only read-only checks at the commit above: `python3 scripts/check.py`,
`node --check`, greps, `sha256sum`, `git diff` and a read of `scripts/test-map.json`.

Facts about how the runs were taken:

- Review round 1 failed (`review.md`, at `747adca9`). `tasks.md` gained section 3 (tasks 3.1 to 3.5) and
  an H-6 bullet, and the fix is commit `013ee277`.
- Review round 2 failed with one open finding (F6, at `19e8e498`): most variants of the p4 reader form had
  no test. The fix is commit `abe2348b`, which changes only `guard.test.mjs` among the code files. The
  owner authorized a third round (`declared.json`, `review-round`, round 3).
- The phase 1 gate ran at `fbf17316` with uncommitted edits, before phase 2 and before every merge of
  `main`. The named runs and that gate ran beside another session's gate, by the coordinator's grant.
  The plan's "no other run" line did not foresee this.
- `main` was merged three times: `b95450bf` (train 142, `66a67a97`), after which the live-key test was run
  again (`proof/green-phase2.txt`, section 2.10), `b3470f61` (train 144, `ed923aa0`), and `0390a133`
  (train 148, `03fe0e3e`). `merge-check.json` records `green` for `03fe0e3e`. At the commit above
  `origin/main` as last fetched is `0390a133`, the merge base of the branch.
- The evidence gate was run again after the round-2 fix (`proof/gate-evidence.txt`, its last two
  sections) at `abe2348b`. The header of part 1 records uncommitted edits in the tree (it does not name
  them), load 3.43 and no other suite run at start. From `abe2348b` to the commit above,
  `git diff --stat` names only `declared.json`, `merge-check.json` and `proof/gate-evidence.txt` of this
  change's folder, so the code is the same.
- The green runs and the six mutations of the round-2 fix (`proof/green-phase4.txt`,
  `proof/mutations-phase4.txt`) ran at `03fe0e3e` with uncommitted edits. The `sha256` each mutation
  records for the restored `guard.test.mjs` equals that of the file at the commit above.
- The named runs and mutations of phases 1, 2 and 3 were not run again after the later fixes.

### Gates

The command cells hold each part as `tasks.md` writes it. The proof headers of the two suite parts show
the same flags with `--concurrency=3` placed before `--own-files`, and the evidence gate's header has
`TMPDIR=/var/tmp/d`. `python3 scripts/check.py` is also a
part of the train's command; it was run for this change, so its rows record those runs.

| Gate | Command | Result |
|---|---|---|
| 1.8 phase 1, part 1 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `suite: 7 files, 572 tests, 572 pass, 0 fail, 91.9s, concurrency 3`, exit 0; `tier: direct` and the 7 `selected` lines are in `proof/gate-phase1.txt` |
| 1.8 phase 1, part 2 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-phase1.txt`) |
| 2.11 evidence gate, part 1 (after the round-2 fix) | `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 8 files, 580 tests, 580 pass, 0 fail, 143.7s, concurrency 3`, exit 0; the 8 `selected` lines are in `proof/gate-evidence.txt`, section "gate part 1 after the round-2 fix" |
| 2.11 evidence gate, part 2 (after the round-2 fix) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-evidence.txt`, section "gate part 2 after the round-2 fix"; run again by the verification at the commit above) |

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
| F6 rows green | the named `guard.test.mjs` run with the new T-4 rows (`proof/green-phase4.txt`) | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail`, exit 0, and the same after the last mutation undo |
| F6 no-let-var | the `let` and `var` arms of p4 left out (`proof/mutations-phase4.txt`) | pass: red under the mutation (T-4a) |
| F6 no-var | the `var` arm left out | pass: red under the mutation (T-4a) |
| F6 no-async | the `async` arm left out | pass: red under the mutation (T-4a) |
| F6 no-bare-param | the bare-name parameter arm left out | pass: red under the mutation (T-4a) |
| F6 no-rest | the `...name` arm left out | pass: red under the mutation (T-4a) |
| F6 quoted-part | the "never a quoted part" rule left out | pass: red under the mutation (T-4b) |

Notes on the runs:

- MB-1 was run twice. The first run failed T-4b instead of T-4a: with p3 removed, a test with no other
  prefix got an empty group, which read every bare document string. The implementer changed the matching
  to one pattern per prefix and ran all the mutations again. The sections in
  `proof/mutations-phase2.txt` are the runs on the code with that change, and its closing note records
  the first run.
- Task 2.4: the diff check was taken against the merge base, because phase 1 was already committed. No
  proof file holds its output. At the commit above,
  `git diff -U0 origin/main...HEAD -- plugins/openspec/hooks/guard.test.mjs` has no removed line.
- The `sha256` that `proof/mutations-phase3.txt` records for the restored `test-map-documents.test.mjs`
  equals that of the file at the commit above. The one it records for `guard.test.mjs` is that of the
  file before the round-2 fix.

### Review round 1 findings and what the fix holds

This table records what is in the branch; whether a finding is closed is for review round 2.

| Finding | What the branch holds |
|---|---|
| Skill helpers through an unexported constant or an export list are not found | Not covered by code: both are named as limits in the `skillHelpers` comment and in the **Limit (AC-4)** item of `proposal.md` |
| No test for the `resolve(` arm, `export let` and `function*` | T-4a `x-inline-resolve` and the two new T-1 helpers, red under MB-12, MA-7 and MA-8 |
| Static one-line reads escape the live guard and no limit names them | T-4b pins them as non-reads; the guard's comment and `proposal.md` name them |
| ADR 0044 review trigger on `delivery.live` not acknowledged | The Non-goals of `proposal.md` state it, and the Workflow follow-up of `tasks.md` gives the follow-up to the retro |
| A reader function on an inline join (`repoFile`) is not seen | p4, proved by T-4a `x-inline-reader` (red at 3.2 and under MB-11); `release.md` names the covered read forms |

### Review round 2 finding and what the fix holds

Whether the finding is closed is for review round 3.

| Finding | What the branch holds |
|---|---|
| F6: of the p4 variants only a `const (path)` reader had a test | T-4a `x-inline-rest` (`const`, `...p`), `x-inline-let` (`let`, `async p =>`) and `x-inline-var` (`var`, `(path)`), and the T-4b row `x-inline-quoted-part`; the six mutations above are each red |

### Read-only checks at the commit above

- Outside the change folder, `git diff --name-only origin/main...HEAD` names exactly
  `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/test-map-documents.test.mjs`,
  `plugins/openspec/hooks/test-suite.test.mjs` and `scripts/test-map.json`.
- `git diff --numstat origin/main...HEAD` gives 137 lines added and none removed for `guard.test.mjs`,
  and 4 added and none removed for `scripts/test-map.json`. `files["openspec/config.yaml"]` holds 18
  entries in byte order. None of the four new ones is in `slow`.
- `python3 scripts/check.py` prints `all checks passed`, exit 0.
- `node --check` exits 0 for `test-map-documents.test.mjs`, `guard.test.mjs` and `test-suite.test.mjs`.
  The new test names count 3 and 1. The hardcoded `ship-change` folder form is gone.
- Neither this file nor any file under `proof/` holds a personal home path.
- `proposal.md` and `release.md` have no edit since `013ee277`, the commit of the last plan approval
  (`approval.md`, attempt 3, by the coordinator, delegated). `tasks.md` differs from it only in one tick,
  and no task box is open.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A suite test that calls an exported helper of a non-test module that reads the `ship-change` skill, directly or through another exported helper, and is not in the skill's key, fails a test that names it; a new helper of that kind is found without editing the test | Direct helper: T-1 finds `shipSkill` and `shipText`, T-2 `s3` counts a caller of `shipText` as a reader, E-1 and E-2 name a reader the key leaves out, T-3 finds `shipSkill` on the tree. Through another helper: T-1 (`shipRow`, `shipLines`), T-2 (`s1`, `s2`), MA-2. New helper without editing the test: MA-6 on the real tree, where E-2 names `archive-links.test.mjs`. Excluded cases (unexported, test file, module elsewhere, near name): T-1, T-2, MA-3 to MA-5. `export let` and `function*` helpers: T-1, MA-7, MA-8. Green in the evidence gate after the round-2 fix. The forms the skill guard does not see are stated as limits in its comment and in `proposal.md` | pass |
| AC-2 | A suite test outside the split families that reads `openspec/roadmap.md`, `openspec/config.yaml` or a `docs/adr` file and is missing from that document's key fails a test that names the test and the key; the two live files list slow tests too, and a `docs/adr` key lists none | `openspec/config.yaml`, fast reader: 2.3b on the base map names four tests and the key. Slow reader: MM-2, MB-9, T-4c r1. `openspec/roadmap.md`, fast and slow reader: T-4c r6; slow reader on the real map: MM-4. `docs/adr` file, fast reader: MM-3, T-4c r3. ADR slow reader not required: T-4c r2 and r5, MB-8. A `docs/adr` key lists no slow test: the `test-map-hub-links` pin of `test-suite.test.mjs`, green in 2.5 and in the evidence gate after the round-2 fix. Read forms and non-reads: T-4a, T-4b, MB-1 to MB-7, MB-10, and since the fix p4, `resolve(` and a fixtures module two imports away (T-4a, MB-11 to MB-13) and the static non-reads (T-4b). Since the round-2 fix, the p4 variants `...p`, `let`, `var`, `async` and the bare-name parameter (T-4a) and the quoted part that is no reader (T-4b), each red under its mutation (`proof/mutations-phase4.txt`) | pass |
| AC-3 | Every current reader found by AC-2 is listed in its key, so the guard is green on the tree (`openspec/config.yaml` gains at least `roadmap-board.test.mjs` and `specs-strict.test.mjs`) | The live-key test is green with the edited map (2.5) and after the merge of `b95450bf` (2.10). The evidence gate at `abe2348b`, after the merge of `0390a133`, selects `guard.test.mjs` and `test-suite.test.mjs` and passes 580 of 580, so the live-key test finds no reader of the merged tree missing from its key. The map holds `roadmap-board`, `specs-strict`, `compozy-driver` and `git-fake` in the config key, read at the commit above | pass |
| AC-4 | The limit on run-time-built reads is stated in the new test's comment and in `proposal.md` | New test's comment: `grep -n "built at run time"` finds the `Limits (AC-4)` line of the block in `guard.test.mjs`, and also the header and the `skillHelpers` comment of `test-map-documents.test.mjs`. `proposal.md`: the **Limit (AC-4)** item says neither guard sees a read built at run time | pass |
