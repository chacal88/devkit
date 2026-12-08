<!-- devkit-stage evidence result=passed attempt=2 commit=821d873329d9b41e7c8fd1d4d451a705b19b2f08 -->
Commit: 821d873329d9b41e7c8fd1d4d451a705b19b2f08

# Evidence

Change: `refused-commit-auto-merge-on`. While a refused commit is held, `nextStep` returns `disable-auto-merge` for an open pull request (the change's, or the archive's after the merge) whose auto-merge is on; otherwise it keeps `blocked` with `why: refused-commit`. This is attempt 2, written after the review round 1 fixes (commit 169a753b: the delivery-train exception in `design.md` D-5, the proposal, the troubleshooting row and the R-8 pin; the full-chain test L-3) and the plan re-approval (`approval.md` attempt 2, plan digest `sha256:6ae9028739be`, commit 169a753b). The proof was gathered earlier and is read from `proof/`; the verifier ran no test suite, only the cheap checks listed under Gates. HEAD (71b982eb) differs from the code the fix gates ran on only by the fix commit's own files and the approval record.

No live GitHub real run is part of this change: `deliver-check` never writes to GitHub (design.md, Alternatives), so the proof is `nextStep`, `collectState` and `decide` on fixtures, plus the observed output of the real scripts with the suite's fake `gh` (`proof/observed-next.txt`).

### Gates

The runs below used `--concurrency=3` and `TMPDIR=/var/tmp/ds` (the `tasks.md` command has neither); `gate-1.txt` and `gate-2.txt` used the default or `--concurrency=3` as each file says.

| Gate | Command | Result |
|---|---|---|
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` (before the review fix; fake git, concurrency 6) | pass: 45 `selected` lines in `proof/gate-1.txt`; `suite: 45 files, 3633 tests, 3633 pass, 0 fail, 672.2s, concurrency 6`; exit 0 |
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` (after the review fix, `proof/gate-1-fix.txt`; `TMPDIR=/var/tmp/ds`, `--concurrency=3`, fake git) | pass: 45 `selected` lines in `proof/gate-1-fix.txt`; `suite: 45 files, 3673 tests, 3673 pass, 0 fail, 824.8s, concurrency 3`; exit 0; load average 2.03 at start, other sessions ran filtered tests during the run |
| 2.9 | `node scripts/test-suite.mjs --own-files` (before the review fix; after the merge of `origin/main` at 39107512; `--concurrency=3`) | pass: 73 `selected` lines in `proof/gate-2.txt`; `suite: 73 files, 4977 tests, 4977 pass, 0 fail, 1322.2s, concurrency 3`; exit 0 |
| 2.9 | `node scripts/test-suite.mjs --own-files` (after the review fix, `proof/gate-2-fix.txt`; `TMPDIR=/var/tmp/ds`, `--concurrency=3`, fake git) | pass: 73 `selected` lines in `proof/gate-2-fix.txt`; `suite: 73 files, 4978 tests, 4978 pass, 0 fail, 1358.7s, concurrency 3`; exit 0; load average 2.63 at start |
| 2.9 | `node scripts/test-suite.mjs --own-files` (after the second merge of `origin/main`, train 98 at c7207206, merge commit 574d56ec, and the review round 2 record; `proof/gate-3-post-merge.txt`; `TMPDIR=/var/tmp/ds`, `--concurrency=3`, fake git) | pass: 73 `selected` lines in `proof/gate-3-post-merge.txt`; `suite: 73 files, 5012 tests, 5012 pass, 0 fail, 1442.2s, concurrency 3`; `test-suite exit: 0`, `check.py exit: 0` |
| 1.9, 2.9 | `python3 scripts/check.py` | train: proven by the train record (the train's command has this part). It also ran green with the gates (`check.py exit: 0` in `proof/gate-1.txt`, `gate-2.txt`, `gate-1-fix.txt`, `gate-2-fix.txt`) and again in this verification: `all checks passed`, exit 0 |
| 2.2 | `openspec validate refused-commit-auto-merge-on --type change --strict` | pass: `Change 'refused-commit-auto-merge-on' is valid`, exit 0 (`proof/validate.txt`); run again in this verification at 71b982eb: valid, exit 0 |
| 2.2 | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/validate.txt`); not re-run in this verification |
| check | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (this verification) |
| check | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 agents match their templates`, exit 0 (this verification) |
| 1.1, 2.1 | `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` (alone) | pass: `suite: 1 files, 34 tests, 34 pass, 0 fail, 3.8s` (R-7 included), `proof/refused-commit-alone.txt` |

All six selective runs are read by their `selected` lines in the named proof files; each file has the `suite:` line and exit codes copied. The merge check (`merge-check.json`) was rewritten after the second merge of the base (574d56ec) and is green (0 reds); that merge touched `change-loop.mjs` outside `decide` and `docs/openspec-flow.md` away from the troubleshooting row, and the post-merge gate row above covers it.

### Acceptance criteria

Mutations M1 to M8 are in `proof/mutations.txt`, each restored (`Restored: yes`). Observed output is in `proof/observed-next.txt`: real `deliver-check.mjs --json` and `change-loop.mjs next` on scratch repos built from the suite's fixtures, with the suite's fake `gh`, auto-merge on then off.

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | `disable-when-held` | Observed: merge mode, change PR #12 with auto-merge on: `deliver-check --json` printed `next: {"step":"disable-auto-merge","number":12,"why":"refused-commit","sha":"bb30a49"}`, exit 2; the delivery-train project, PR #12 with auto-merge on, printed the same step, number 12, `why: refused-commit` (the refused rule before T1; the no-marker control still gives T1's `disable-auto-merge` without `why`). Tests: `R-1` (step, number, `why`, `sha`, `refused`, reason), `R-4` (train project), `T6`. Mutation M1 (delete the branch) turns red T6, R-1, R-4, R-5, R-6. | pass |
| AC-2 | `blocked-when-off` | Observed: the same repos with auto-merge off printed `next: {"step":"blocked","why":"refused-commit","sha":"bb30a49"}` (merge mode) and `{"step":"blocked","why":"refused-commit","sha":"2cbd52d"}` (train project), exit 2. Tests: `R-2` (`autoMerge` false, `pr: null`), `T7` to `T10`. Mutation M2 (`autoMerge !== false`) turns red T6..T10, `refused-marker-unwritable T5/T6`, R-2, R-3, R-5 (10 tests). | pass |
| AC-3 | `archive-pr` | Observed: after the merge, archive PR #13 with auto-merge on printed `{"step":"disable-auto-merge","number":13,"why":"refused-commit","sha":"edf5f9c"}`, exit 0; with it off, `{"step":"blocked","why":"refused-commit","sha":"da57a2b"}`. Test `R-5` (same cases plus `archive.pr: null` gives `blocked`). Mutation M5 (`const open = state.pr`) turns red R-5. The archive case through `change-loop next` was not observed: the fixture's change has no stage files and the loop ends it `previous-script` before the delivery part; the archive case is shown through `deliver-check` alone. | pass |
| AC-4 | `no-pr-no-step` | Test `R-3`: PR `MERGED` and `CLOSED` with `autoMerge: true`, and an `OPEN` PR with no `autoMerge` key (not read), all give `blocked`; `R-2`'s `pr: null` covers the missing PR. Mutation M3 (drop the `OPEN` test) turns red T7..T10, `refused-marker-unwritable T5/T6`, R-2, R-3, R-5; M4 turns red R-3 and T8. Not observed on a scripted run: only by tests. | pass |
| AC-5 | `next-carries-it` | Observed: `change-loop next --change feat --lang en`, merge mode, PR #12 auto-merge on: exit 0, action `{"kind":"session","step":"disable-auto-merge","stage":"delivery","number":12,"end":null,"why":"refused-commit","sha":"195ffe3"}`; with auto-merge off: exit 2, `devkit-end: feat blocked`, action `end` with `{"state":"blocked","why":"refused-commit"}`. Tests: `L-1` (a `unit-tests` next, a place not taken and `pmvFacts()` all give `session`, `disable-auto-merge`, `delivery`, number 12; M6 turns it red), `L-2` (a row without `why` keeps `unit-tests`; M7 turns it red), `L-3` (new in the fix: `collectState`, `deliveryRow` and `decide` together; on, then off gives blocked; M8, `deliveryRow` dropping `why`, turns it red: `actual [agent, unit-tests, unit-tests, undefined, 0]`), `R-6` (`collectState` on a real fixture; M1 turns it red). | pass |
| Fix | Review round 1 (commit 169a753b) and plan re-approval | The fix carries the delivery-train exception (a train's change PR keeps auto-merge off, so the row cannot fire there except as T1 says) in `design.md` D-5, `proposal.md`, the troubleshooting row of `docs/openspec-flow.md` and the R-8 pin, and adds L-3. Both gates were re-run after it (`gate-1-fix.txt`, `gate-2-fix.txt`, above) and the observed output was saved. `approval.md` attempt 2 (commit 169a753b) records the owner's delegate approving plan digest `sha256:6ae9028739be`; the ADR 0048 amendment words `aprovo a emenda como proposta` are in it. R-7 (ADR amendment) and R-8 (the `ship-change` row and the flow-page texts) are in the 34-test run (`proof/refused-commit-alone.txt`) and in gate 2. Not an AC of `requirements.md`; no mutation was recorded for R-7/R-8. | pass |

### Defects and notes

- No defect found.
- Known limits for the retro: a `pr`-mode change pull request without a train is not read for auto-merge (`tasks.md`); F4, the token budget of the state read, and F5, an archive PR on a test branch, are left as declared in the plan and not tested here; the archive case through `change-loop next` was not observed.
- The gates ran with `--concurrency=3` and `TMPDIR=/var/tmp/ds`, not the bare `tasks.md` commands; `observed-next.txt` ran on the working tree at e2ac407f plus the fix edits, before the fix was committed as 169a753b.
