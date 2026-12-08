<!-- devkit-stage evidence result=passed attempt=1 commit=911bb0b4599d26bbe725bffad3c531aa4645135e -->
Commit: 911bb0b4599d26bbe725bffad3c531aa4645135e

# Evidence

Change: `refused-commit-auto-merge-on`. While a refused commit is held, `nextStep` returns `disable-auto-merge` for an open pull request (the change's, or the archive's after the merge) whose auto-merge is on; otherwise it keeps `blocked` with `why: refused-commit`. The proof was gathered earlier and is read from `proof/`; the verifier ran no test suite. HEAD after the evidence gate differs from the code the gate ran on only by `proof/gate-2.txt`, `merge-check.json` and one `tasks.md` tick (`git diff 57373004 HEAD --stat`).

No live GitHub real run is part of this change: `deliver-check` never writes to GitHub (design.md, Alternatives: "The loop runs `gh pr merge --disable-auto` itself" is rejected, "`deliver-check` never writes to GitHub; the session runs the `ship-change` row, as for every other reason"), and the proof is `nextStep` and `collectState` on fixtures (R-1 to R-6) plus `decide` (L-1, L-2). design.md has no sentence that names a live run as out of scope; this line is the verifier's reading of D-1 to D-3 and of that Alternatives row.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` (before the merge of `origin/main`, fake git) | pass: 45 `selected` lines in `proof/gate-1.txt`; `suite: 45 files, 3633 tests, 3633 pass, 0 fail, 672.2s, concurrency 6`; exit 0; load average 2.43 on 8 cores at start |
| 1.9 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-1.txt`); run again by the verifier at 911bb0b4: `all checks passed`, exit 0 |
| 2.9 | `node scripts/test-suite.mjs --own-files` (after the merge of `origin/main` at 39107512; run as `--own-files --concurrency=3`) | pass: 73 `selected` lines in `proof/gate-2.txt`; `suite: 73 files, 4977 tests, 4977 pass, 0 fail, 1322.2s, concurrency 3`; exit 0 |
| 2.9 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-2.txt`) |
| 2.2 | `openspec validate refused-commit-auto-merge-on --type change --strict` | pass: `Change 'refused-commit-auto-merge-on' is valid`, exit 0 (`proof/validate.txt`); run again by the verifier: valid |
| 2.2 | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/validate.txt`) |
| check | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (verifier run) |
| check | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 agents match their templates`, exit 0 (verifier run) |
| 1.1, 2.1 | `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` (alone, after task 2.1) | pass: `suite: 1 files, 34 tests, 34 pass, 0 fail, 3.8s` (R-7 included), as reported by the implementer; not in `proof/` |
| merge check | `change-loop.mjs merge-check` | pass: 0 reds, `merge-check.json` |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | `disable-when-held` | Code: `deliver-check.mjs` R0 returns `disable-auto-merge` with `number: open.number` when `open.state === 'OPEN' && open.autoMerge === true`. Tests `refused-commit-auto-merge-on R-1` (merge mode, PR #12, contract met; step, number, `why`, `sha`, `refused`, reason naming `refused commit a1b2c3d`), `R-4` (train project: refused rule answers before T1) and `push-after-refused-commit T6` (its `disable-auto-merge` state). Mutation M1 (delete the branch) turns red T6, R-1, R-4, R-5, R-6 (`proof/mutations.txt`). | pass |
| AC-2 | `blocked-when-off` | Code: the fall-through keeps `step('blocked', ..., held)` with `why: refused-commit`. Test `R-2` (auto-merge `false`; `pr: null`) asserts the unchanged reason, sha and `refused`. Mutation M2 (`autoMerge !== false`) turns red T6..T10, `refused-marker-unwritable T5/T6`, R-2, R-3, R-5 (10 tests). Existing `push-after-refused-commit T7 to T10` pin `blocked`. | pass |
| AC-3 | `archive-pr` | Code: `const open = state.archive ? state.archive.pr : state.pr`. Test `R-5` (`onArchiveBranch()` state, change PR `MERGED`, archive PR #13 `OPEN` with auto-merge on gives `disable-auto-merge` number 13; auto-merge off gives `blocked`; `archive.pr: null` gives `blocked`). Mutation M5 (`const open = state.pr`) turns red R-5 only. | pass |
| AC-4 | `no-pr-no-step` | Test `R-3`: PR `MERGED` and `CLOSED` with `autoMerge: true`, and an `OPEN` PR with no `autoMerge` key (not read), all give `blocked`. Mutation M3 (drop the `OPEN` test) turns red T7 to T10, `refused-marker-unwritable T5/T6`, R-2, R-3, R-5; M4 (`autoMerge !== false`) turns red R-3 and T8. R-2's `pr: null` covers the missing PR. | pass |
| AC-5 | `next-carries-it` | `change-loop.mjs#decide` sets `refusedOff` (step `disable-auto-merge` and `why === 'refused-commit'`) so the test stage is skipped and the row goes to the session. Test `L-1` (`change-loop-next.test.mjs`): with a `unit-tests` next, with a place not taken and with `pmvFacts()`, each gives `kind` `session`, `step` `disable-auto-merge`, `stage` `delivery`, `detail.number` 12, exit 0; M6 (drop `\|\| refusedOff`) turns red L-1. `L-2`: a `disable-auto-merge` row without `why` keeps the `unit-tests` hand-off; M7 (`refusedOff` keyed on the step alone) turns red L-2. `R-6` (`collectState` on a real fixture repo: marker above `origin/feat`, `pr-view` with `autoMergeRequest` set gives `disable-auto-merge` number 12, then `null` gives `blocked`, marker bytes unchanged); M1 turns it red. After the step, the existing blocked row ends the run `refused-commit`. | pass |
| Record | ADR 0048 and docs (task 1.4, 2.1) | `R-7` pins the ADR 0048 amendment (header line, Note, mitigated bullet; the owner's words `aprovo a emenda como proposta`, 2026-12-08) and `R-8` pins the `ship-change` row and the two flow-page texts; both are in the 34-test run above and in gate 2 (`refused-commit.test.mjs` selected). Not an AC of `requirements.md`; mutations for R-7/R-8 are by reverting a text and were not recorded in `proof/mutations.txt`. | pass |

Mutations M1 to M7 are each restored (`Restored: yes`), file by file in `proof/mutations.txt`.

### Defects and notes

- No defect found. Notes for the reader: the 34-test run of `refused-commit.test.mjs` is a figure the implementer reported and is in no `proof/` file; gate 2 ran with `--concurrency=3` (the `tasks.md` command has no flag). The known limit of `tasks.md` (a `pr`-mode pull request without a train is not read for auto-merge) is left to the retro.
