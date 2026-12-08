<!-- devkit-stage evidence result=passed attempt=1 commit=3c6aa57949ede0537da24539448173a589a5419e -->
Commit: 3c6aa57949ede0537da24539448173a589a5419e

# Evidence: boarded-change-own-pr-path

Verified on branch `boarded-change-own-pr-path` at the commit above. The working tree also holds one
uncommitted file under `openspec/` only (`proof/gate-2.txt`); nothing outside `openspec/`. No test
suite or test file was run by this verification: the results below are the runs the session recorded
under `proof/` (extracted lines only), each read file by file. The cheap commands (`python3 scripts/check.py`,
`openspec validate ... --strict`) and a read of the diff were re-run here.

## Verification

### Gates

Every row is its own command; the exit line of its proof file decided. No proof file holds a
`selected the whole suite` line (counted at this commit: 0 in `proof/gate-1.txt`, 0 in `proof/gate-2.txt`).
The runs used `TMPDIR=/var/tmp/devkit-suite` and the fake git (the default).

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0; `suite: 43 files, 3111 tests, 3111 pass, 0 fail, 253.4s, concurrency 10`; its 43 `selected` lines are in `proof/gate-1.txt`; env `TMPDIR=/var/tmp/devkit-suite` |
| 2.4 | `node scripts/test-suite.mjs --own-files` | pass: exit 0; `suite: 73 files, 4967 tests, 4967 pass, 0 fail, 461.0s, concurrency 10`; its 73 `selected` lines are in `proof/gate-2.txt`; env `TMPDIR=/var/tmp/devkit-suite` |

### Task checks

| Task | Command | Result |
| --- | --- | --- |
| 1.4 | `node scripts/test-suite.mjs --concurrency=3` on `plugins/openspec/hooks/delivery-train-next.test.mjs` and `plugins/openspec/hooks/flow-check.test.mjs` | pass: exit 0; `pass` for both files; `suite: 2 files, 283 tests, 283 pass, 0 fail, 130.2s, concurrency 3`; T1 to T5 listed green in `proof/1.4-green.txt` |
| 1.5 | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/delivery-train-archives.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs` | pass: exit 0; both files `pass`; `suite: 2 files, 164 tests, 164 pass, 0 fail, 127.6s, concurrency 3`; `proof/1.5-pins.txt` |
| 1.6 | `python3 scripts/check.py` | pass: exit 0, "all checks passed"; `proof/1.6-check.txt` |
| 2.3 | `python3 scripts/check.py` | pass: exit 0, "all checks passed" (re-run here too, same result); `proof/2.3-check.txt` |
| 2.3 | `openspec validate boarded-change-own-pr-path --type change --strict` | pass: exit 0, "Change 'boarded-change-own-pr-path' is valid" (re-run here too); `proof/2.3-validate.txt` |

### Acceptance criteria

| AC | Criterion | Proof and where it is | Result |
| --- | --- | --- | --- |
| AC-1 | In a train project a change whose contract is met reads `boarded` with a reason naming the owner's train, `/devkit train` and the conductor's tick; an archive PR ready to board reads the same | Variant change: test T1 (`delivery-train boarded-change-own-pr-path T1`) asserts the reason of a boarded change, in and outside a conducted run; green in `proof/1.4-green.txt` and in both gate files. Variant archive PR: test T2 asserts the archive's `boarded` reason with its summary line unchanged; green likewise. Variant loop reply: T4 asserts the `waiting-train` reply in both languages; green. Variant flow-check readout: T5, both languages; green. Read of the diff: `deliver-check.mjs` adds `TRAIN_WAIT` ("the owner's train, departed by /devkit train typed by the owner or, in a conducted run, by the conductor's tick") and uses it in the change row and the archive row; `change-loop.mjs` rewords the two `waiting-train` lines; `flow-check.mjs` the two `boarded` lines | pass |
| AC-2 | The one-line readout of a `boarded` step says the owner's train waits and how it departs | T1 asserts the readout line (`boarded: waiting for ${TRAIN_WAIT}`) next to the report, in and outside a conducted run; T5 asserts the flow-check readout in English and Portuguese; both green in `proof/1.4-green.txt`. Variant no train: T3 asserts that with no train no text of a change or an archive names the departure; green | pass |
| AC-3 | Every step before and after `boarded` is unchanged: the existing tests of `delivery-train-next.test.mjs` and `delivery-train-boarding.test.mjs` stay green | `delivery-train-next.test.mjs` `pass` in `proof/1.4-green.txt` (283 tests, 0 fail) and in `proof/gate-1.txt`/`proof/gate-2.txt`; `delivery-train-boarding.test.mjs` `pass` in `proof/1.5-pins.txt` (164 tests, 0 fail) and in the gate files; `git diff origin/main` of `deliver-check.mjs` adds only the constant and changes only the three table lines (read at this commit) | pass |
| AC-4 | The `delivery-train` spec's scenario `Boarded with pending checks` says the run ends naming who departs the train, and `docs/openspec-flow.md` and the ship-change `boarded` row say the same | Spec delta read at this commit: `specs/delivery-train/spec.md` line 13 to 15, the scenario's THEN names the owner's train, `/devkit train` and the conductor's tick; `openspec validate ... --strict` exit 0. `git diff origin/main` shows the `**Boarding.**` line of `docs/openspec-flow.md` and the `boarded` row of `plugins/openspec/skills/ship-change/SKILL.md` changed, the row reading "waits for the owner's train, departed by `/devkit train` typed by the owner or, in a conducted run, by the conductor's tick". Language check `python3 scripts/check.py` exit 0 | pass |

### Defects

None found. Not proven here: nothing was left to reading that a test could exercise; the real-run
dogfood of a train departure is the next train's, not this change's.
