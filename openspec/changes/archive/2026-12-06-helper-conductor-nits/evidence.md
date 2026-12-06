<!-- devkit-stage evidence result=passed attempt=1 commit=e6e9fc892566e574e22f8fd6991a91f11455b8e2 -->
Commit: e6e9fc892566e574e22f8fd6991a91f11455b8e2

# Evidence: helper-conductor-nits

The commit above is the merge of `origin/main` (`5cd90fd8`) into the branch. `git merge-base --is-ancestor origin/main HEAD`
exits 0. The proof files named below are under `openspec/changes/helper-conductor-nits/proof/` and were
saved by the runs of the plan's tasks; this verification read each one and re-ran only the cheap checks
(see the last section). Every count below was read from the saved files at this commit.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `proof/gate-1.txt`, `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`, 26 `selected` lines (the own tests of the seven edited files, among them `test-slots.test.mjs`, `roadmap-loop-conductor.test.mjs`, `test-suite.test.mjs`, `guard.test.mjs`, `git-seam.test.mjs`, `change-loop-next.test.mjs`), 26 `pass` lines, no `FAIL` and no `LEFT` file; `suite: 26 files, 1664 tests, 1664 pass, 0 fail, 438.2s, concurrency 3` |
| 1.7 | `python3 scripts/check.py` | pass: `proof/gate-1.txt` ends `all checks passed`, exit 0 |
| 2.8 | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `proof/gate-own-files.txt` (the same bytes as `proof/gate-2.txt`), run at the merge head after the base merge, 53 `selected` lines, 53 `pass` lines, no `FAIL` and no `LEFT` file, no `selected the whole suite` line; `suite: 53 files, 3588 tests, 3588 pass, 0 fail, 1095.2s, concurrency 3` |
| 2.8 | `python3 scripts/check.py` | pass: `proof/gate-own-files.txt` ends `all checks passed`, exit 0 |

Neither gate part ran with `DEVKIT_SUITE_GIT=real`; both ran on the fake git, as the plan's run rules say.
`delivery.train` is not consulted here: the change does not add, edit or remove that key, and every gate
part above was run.

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `readSlots` and `tryTakeSlot` drop an entry whose pid is alive but whose `at` is more than 2 hours old, and keep one 2 hours old or less, one with an empty `at` and one with an unparsable `at`, for each of the three entry kinds | Red before the code (`proof/red-ac1.txt`): S0 to S10 plus the conductor test T1, `suite: 2 files, 12 tests, 6 pass, 6 fail`; S1, S5, S9, S10 and T1 fail, S2 to S4 and S6 to S8 pass on the base, as they pin the keep side. `proof/red-ac1-file.txt`: `test-slots.test.mjs` on the base code, `36 tests, 31 pass, 5 fail`. Green after the code (`proof/green-ac1.txt`): `suite: 2 files, 12 tests, 12 pass, 0 fail`. `test-slots.test.mjs` alone (`proof/alone-1-test-slots.txt`, `proof/alone-2-test-slots.txt`): `36 tests, 36 pass`. Mutations (`proof/mutations.txt`): M-AC1a (`return true`) fails S1 S5 S9 S10 T1, M-AC1b (`<=` to `<`) fails S2 S6, M-AC1c (drop the unparsable-`at` guard) fails S3 S4 S7 S8, M-AC1d (`readSlots` without the clock) fails S6; each ends exit 1 and the file is restored (shasum MATCH). The same tests are inside both gates | pass |
| AC-2 | A task whose text starts `gate:` or `Gate :` ends a no-progress re-hand `gate-form`; `Gate: x` does not; `Gatehouse` is unchanged; neither near-miss is accepted as a gate | Red before the code (`proof/red-ac2.txt`): `5 tests, 4 pass, 1 fail`, only G1 (`gate:` or `GATE:`) fails; G2 to G5 pass on the base. Green (`proof/green-ac2.txt`): `5 tests, 5 pass, 0 fail`, which holds G1 (`gate:`), G2 (`Gate :`), G3 (`Gate:` ends no-progress), G4 (`Gatehouse` ends no-progress) and G5 (the checker's `parseTasks` reads neither near-miss as a gate). `change-loop-next.test.mjs` alone: `108 tests, 108 pass` (`proof/alone-1-change-loop-next.txt`, `proof/alone-2-change-loop-next.txt`). Mutations: M-AC2a (the base's `/^Gate\b(?!:)/`) fails G1, M-AC2b (drop the `Gate:` exclusion) fails G3, M-AC2c (`\b` removed) fails G4; each exit 1, file restored (MATCH) | pass |
| AC-3 | Each reworded skill test passes on today's text, names its invariant in `tasks.md`, and goes red under one mutation of that invariant; no test is dropped | Reworded conductor tests C1 and C3 to C8 on today's text (`proof/reworded-conductor.txt`): `suite: 1 files, 10 tests, 10 pass, 0 fail`, the same 10 `conductor skill` tests as before. Reworded review-round tests R6 to R10 (`proof/reworded-review-round.txt`): `suite: 1 files, 5 tests, 5 pass, 0 fail`. `tasks.md` H-6 names the invariant, layer and suite of each (rows C1 to C8, R1 to R10; C2 and R1 to R5 are listed and not edited). Mutations on the `SKILL.md` text (`proof/mutations.txt`): M-C1, M-C3, M-C4, M-C5, M-C6, M-C7 and M-C8 each end `10 tests, 9 pass, 1 fail`, exit 1, and M-R6, M-R7, M-R8, M-R9 and M-R10 each end `5 tests, 4 pass, 1 fail`, exit 1; every `SKILL.md` is restored (shasum MATCH). The two controls, a wording change that keeps the invariant (K-ctl on the conductor skill, V-ctl on the review skill), end `10 pass, 0 fail` and `5 pass, 0 fail`, exit 0, so a reword stays green. `roadmap-loop-conductor.test.mjs` alone: `161 tests, 161 pass` (`proof/alone-1-roadmap-loop-conductor.txt`, `proof/alone-2-roadmap-loop-conductor.txt`); `review-round.test.mjs` alone: `131 tests, 131 pass` (`proof/alone-2-review-round.txt`) | pass |
| AC-4 | The ceiling-1 case fails when two files run at once under `DEVKIT_TEST_CONCURRENCY=1` and passes when they run one after the other, whatever the load, with no wait on a deadline | The case reads start and end marks from one marks file (`proof/ceiling.txt`): `1 tests, 1 pass`, `suite: 1 files, 1 tests, 1 pass, 0 fail, 3.9s`. Mutation M-AC4 (`Math.min` to `Math.max` on the ceiling in `scripts/test-suite.mjs`, `proof/mutations.txt`): `1 tests, 0 pass, 1 fail`, the failing assertion shows the order `start b, start a, end a, end b` against the expected `start a, end a, start b, end b`, exit 1, file restored. `test-suite.test.mjs` alone: `118 tests, 118 pass` (`proof/alone-2-test-suite.txt`). The gate at the merge head selects this file and passes it. The order assertion decides, not a deadline; steadiness under heavy load was not exercised by a separate run | pass |
| AC-5 | No other behaviour changes | `proof/diff-scope.txt`: the change's own scope against the merge-base lists 7 files, `267 insertions(+), 44 deletions(-)`: `review-round.test.mjs`, `change-loop-next.test.mjs`, `change-loop.mjs`, `roadmap-loop-conductor.test.mjs`, `test-slots.mjs`, `test-slots.test.mjs`, `test-suite.test.mjs`; no `SKILL.md`, no `.md` under `plugins/`, no file under `docs/` or `scripts/`. At this commit `git diff --stat origin/main HEAD -- plugins scripts docs` gives the same 7 files and the same totals, so the base merge added nothing to the scope. Product code edited: `change-loop.mjs` (the `readsAsGate` line) and `test-slots.mjs` (`liveOnly`, `SLOT_MAX_AGE_MS`). The 53-file own-files gate passes 3588 of 3588 | pass |

### Run rules and the one slip

The runs of the plan ran under the load rule (start only at a load of 8 or less, one suite at a time,
`env TMPDIR=/var/tmp/devkit-suite`, `--concurrency=3`). The alone-2 files and the mutation rows record
`load at start` lines between 7.66 and 7.91 on the one-minute figure.

One slip: `proof/alone-1-roadmap-loop-conductor.txt` was started at a one-minute load of 10.56, above the
rule of 8. It passed (`suite: 1 files, 161 tests, 161 pass, 0 fail, 179.0s`). The same file passes again
under the rule: in the evidence gate (`proof/gate-own-files.txt`, `roadmap-loop-conductor.test.mjs`
selected and `pass`) and in `proof/alone-2-roadmap-loop-conductor.txt` (`161 tests, 161 pass, 0 fail`,
`load at start: 7.85`). The slip changes no result: a run over the rule that passes is still a pass, and
the rule-abiding runs agree. The saved `alone-1-*` files carry no `load at start` line, so the figure of
10.56 is the one reported by the run's operator, not one this verification could read in the file.

### Cheap checks re-run at this commit

| Check | Command | Result |
| --- | --- | --- |
| Catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0 |
| CompozyOS agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` |
| Plan | `openspec validate helper-conductor-nits --type change --strict` | pass: `Change 'helper-conductor-nits' is valid` |
| Marketplace | `claude plugin validate .` | pass: exit 0, one warning (`plugins[5] plugin.json -> types: Unknown field 'types'`), a manifest field of another pack that this change does not touch |
| Base join | `git merge-base --is-ancestor origin/main HEAD` | pass: exit 0, `origin/main` is `5cd90fd8` |
| Names and language | `python3 scripts/check.py` | pass: `all checks passed` |

### Defects

None. No test file or suite was run by this verification; the gates and runs above are the saved ones.
