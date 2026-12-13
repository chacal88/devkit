<!-- devkit-stage evidence result=passed attempt=1 commit=b8afcacf236696ea51b986621f3b76db7c1ca3b3 -->
Commit: b8afcacf236696ea51b986621f3b76db7c1ca3b3

# Evidence

Change: `ship-change-skill-reader-map`.

## Verification

No suite and no test file was run for this verification. The runs below are read from the files under
`proof/`. The verification ran only read-only checks at the commit above: `python3 scripts/check.py`,
`node --check`, greps, `git diff` and a read of `scripts/test-map.json`.

Facts about how the runs were taken:

- The named runs and the phase 1 gate ran beside another session's gate, by the coordinator's grant.
  The plan's "no other run" line did not foresee this. The proof headers record the other runs on the
  machine at start and the load.
- `main` at `b95450bf` (train 142) was merged (`66a67a97`) before the evidence gate. The live-key test
  was run again after the merge (`proof/green-phase2.txt`, section 2.10).
- The evidence gate ran at `bf0e193e`. From there to the commit above, `git diff --stat` names only
  `merge-check.json`, `proof/gate-evidence.txt` and `tasks.md` of this change's folder.
- The phase 1 gate ran at `fbf17316` with uncommitted edits, before phase 2 and before that merge.

### Gates

The command cells hold each part as `tasks.md` writes it. The proof headers of the two suite parts show
the same flags with `--concurrency=3` placed before `--own-files`. `python3 scripts/check.py` is also a
part of the train's command; it was run here, so its rows record that run.

| Gate | Command | Result |
|---|---|---|
| 1.8 phase 1, part 1 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `suite: 7 files, 572 tests, 572 pass, 0 fail, 91.9s, concurrency 3`, exit 0; `tier: direct` and the 7 `selected` lines are in `proof/gate-phase1.txt` |
| 1.8 phase 1, part 2 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-phase1.txt`) |
| 2.11 evidence gate, part 1 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 8 files, 579 tests, 579 pass, 0 fail, 91.9s, concurrency 3`, exit 0; the 8 `selected` lines are in `proof/gate-evidence.txt` |
| 2.11 evidence gate, part 2 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-evidence.txt`; run again by the verification at the commit above) |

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

Notes on the runs:

- MB-1 was run twice. The first run failed T-4b instead of T-4a: with p3 removed, a test with no other
  prefix got an empty group, which read every bare document string. The implementer changed the matching
  to one pattern per prefix and ran all the mutations again. The sections in
  `proof/mutations-phase2.txt` are the runs on the final code, and its closing note records the first
  run.
- Task 2.4: the diff check was taken against the merge base, because phase 1 was already committed. No
  proof file holds its output. At the commit above,
  `git diff -U0 origin/main...HEAD -- plugins/openspec/hooks/guard.test.mjs` has no removed line.

### Read-only checks at the commit above

- Outside the change folder, `git diff --name-only origin/main` names exactly
  `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/test-map-documents.test.mjs`,
  `plugins/openspec/hooks/test-suite.test.mjs` and `scripts/test-map.json`.
- `scripts/test-map.json` has 4 lines added and none removed. `files["openspec/config.yaml"]` holds 18
  entries in byte order. None of the four new ones is in `slow`.
- `node --check` exits 0 for `test-map-documents.test.mjs` and `guard.test.mjs`. The new test names
  count 3 and 1. The hardcoded `ship-change` folder form is gone.
- No file under `proof/` holds a personal home path. The only hits of that grep in the change folder are
  the two lines of `tasks.md` that quote the grep command.
- `proposal.md`, `release.md` and `.openspec.yaml` have no edit since the plan approval commit
  `fbf17316`; `tasks.md` differs from it only in ticks. Every task box is ticked.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A suite test that calls an exported helper of a non-test module that reads the `ship-change` skill, directly or through another exported helper, and is not in the skill's key, fails a test that names it; a new helper of that kind is found without editing the test | Direct helper: T-1 finds `shipSkill` and `shipText`, T-2 `s3` counts a caller of `shipText` as a reader, E-1 and E-2 name a reader the key leaves out, T-3 finds `shipSkill` on the tree. Through another helper: T-1 (`shipRow`, `shipLines`), T-2 (`s1`, `s2`), MA-2. New helper without editing the test: MA-6 on the real tree, where E-2 names `archive-links.test.mjs`. Excluded cases (unexported, test file, module elsewhere, near name): T-1, T-2, MA-3 to MA-5. Green in the evidence gate | pass |
| AC-2 | A suite test outside the split families that reads `openspec/roadmap.md`, `openspec/config.yaml` or a `docs/adr` file and is missing from that document's key fails a test that names the test and the key; the two live files list slow tests too, and a `docs/adr` key lists none | `openspec/config.yaml`, fast reader: 2.3b on the base map names four tests and the key. Slow reader: MM-2, MB-9, T-4c r1. `openspec/roadmap.md`, fast and slow reader: T-4c r6; slow reader on the real map: MM-4. `docs/adr` file, fast reader: MM-3, T-4c r3. ADR slow reader not required: T-4c r2 and r5, MB-8. A `docs/adr` key lists no slow test: the `test-map-hub-links` pin of `test-suite.test.mjs`, green in 2.5 and in the evidence gate. Read forms and non-reads: T-4a, T-4b, MB-1 to MB-7, MB-10 | pass |
| AC-3 | Every current reader found by AC-2 is listed in its key, so the guard is green on the tree (`openspec/config.yaml` gains at least `roadmap-board.test.mjs` and `specs-strict.test.mjs`) | The live-key test is green with the edited map (2.5) and after the merge of `b95450bf` (2.10); the evidence gate selects `guard.test.mjs` and `test-suite.test.mjs` and passes. The map holds `roadmap-board`, `specs-strict`, `compozy-driver` and `git-fake` in the config key, read at the commit above | pass |
| AC-4 | The limit on run-time-built reads is stated in the new test's comment and in `proposal.md` | New test's comment: `grep -n "built at run time"` finds the `Limits (AC-4)` line of the block in `guard.test.mjs`, and also the header and the `skillHelpers` comment of `test-map-documents.test.mjs`. `proposal.md`: the **Limit (AC-4)** item says neither guard sees a read built at run time | pass |
