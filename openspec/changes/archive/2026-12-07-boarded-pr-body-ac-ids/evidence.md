<!-- devkit-stage evidence result=passed attempt=1 commit=12a25ed1500d008d6f053a482a2a450dfed55798 -->
Commit: 12a25ed1500d008d6f053a482a2a450dfed55798

# Evidence: boarded-pr-body-ac-ids

Verified at HEAD `12a25ed1` (clean tree, last merge of `origin/main` is `fafbd922`; the two commits after it only add
proof files and `merge-check.json`, no code). The suite runs were taken from `proof/` (not re-run, as instructed); the
code and tests were read against the diff `git diff origin/main -- plugins docs`.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.6 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: 16 selected files (`delivery-train-next.test.mjs` by itself and `train-loop.mjs`, the other `delivery-train-*`, `git-seam`, `guard`, `refused-commit`, `status-line`, `test-suite`, `test-tmp`, `train-head-gate`, `train-head`, `review-round`; the `selected` lines are at the top of `proof/gate-direct.txt`), every file `pass`, none `FAIL` or `LEFT`; `suite: 16 files, 1168 tests, 1168 pass, 0 fail, 279.6s, concurrency 3` (`proof/gate-direct.txt`, load 1.21 at start) |
| 2.3 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: 16 selected files (the same list plus `git-seam.test.mjs` also by `train-loop.mjs`; the `selected` lines are at the top of `proof/gate-own-files.txt`), every file `pass`, none `FAIL` or `LEFT`; `suite: 16 files, 1171 tests, 1171 pass, 0 fail, 262.9s, concurrency 3` (`proof/gate-own-files.txt`, after the last merge `fafbd922`, load 1.42 at start) |
| 2.2 real git | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-ac-ids "` | pass: T1 and T2 ran on real git, `suite: 1 files, 2 tests, 2 pass, 0 fail, 11.7s, concurrency 3` (`proof/real-git.txt`) |
| 2.1 validate | `openspec validate boarded-pr-body-ac-ids --type change --strict` | pass: `Change 'boarded-pr-body-ac-ids' is valid`, exit 0 (run in this verification) |
| 1.6 / 2.3 check | `python3 scripts/check.py` | train: proven by the train record |

`python3 scripts/check.py` was also run in this verification: `all checks passed`, exit 0 (the train row above is the
gate's row, because the train's command has this part).

The red/green pair for AC-4 (task 1.4): `proof/red.txt` is the file run with the `boardedSet` edit reverted:
`suite: 1 files, 45 tests, 43 pass, 2 fail, 64.6s` and `FAIL` for exactly T1 and T2; `proof/green.txt` is the edit
restored: `suite: 1 files, 45 tests, 45 pass, 0 fail, 70.3s`.

### Acceptance criteria

| Id | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | A body lacking AC ids, the change id or the evidence link is not boarded, and `skipped` holds `{ number, branch, why }` naming `edit-pr-body` and each missing item as `bodyItem` reports it | Read `boardedSet` in `plugins/openspec/hooks/train-loop.mjs`: when `nextStep` gives `edit-pr-body` and the pull request is not a draft it pushes `{ number, branch, why: 'its next step is edit-pr-body: its body is missing ' + next.missing.join(', ') }`, and the loop still `continue`s for any step other than `boarded`. T1 (`delivery-train-next.test.mjs`) asserts `p.next('beta').missing` is `['AC-1']` and `p.next('delta').missing` is `['delta', 'AC-1', 'openspec/changes/delta/evidence.md']`, then deep-equals `skipped` to the exact entries with those items and `boarded` to `['alpha']`. Passes: `proof/green.txt` (45/45), `proof/real-git.txt`, `proof/gate-own-files.txt`. | pass |
| AC-2 | The train `next` readout and the departure's JSON (`skipped`, in a departure and in `nothing`) carry the entry | T2 asserts, with one change whose body lacks `AC-1`: `next` ends `train-nothing` and `action.detail.skipped` is the entry; `departIn` gives code 1, `result` `nothing`, `skipped` the entry, no record, no `train/*` branch. With `alpha` beside it, `next` is the session step `depart` with `detail.skipped` the entry, and the departure (code 0) has `skipped` the entry and `boarded` `['alpha']`. The code adds no new output path: the existing `skipped` field carries the entry. Passes in `proof/green.txt`, `proof/real-git.txt` (real git), `proof/gate-own-files.txt`. | pass |
| AC-3 | A complete body boards as before; a pull request stopping at another step adds no entry; a draft keeps its one draft entry even with an incomplete body | T1: `alpha` (complete) is boarded; `gamma` (failing `check`) has no entry; `epsilon` (draft, body lacks `AC-1`, `nextStep` gives `edit-pr-body`) has exactly one entry, `its pull request is a draft`. In the code the `draft` flag (`draft-pr`, or `edit-pr-body` with `state.pr.isDraft === true`) is tested first and the body entry is the `else if`, so a draft cannot get two entries. The existing cases that pin `skipped` (`delivery-train-depart.test.mjs` P9 set and T16, `train-head.test.mjs`) are in the selected files and pass in `proof/gate-direct.txt` and `proof/gate-own-files.txt`; the `docs/openspec-flow.md` sentence is pinned by `delivery-train-after.test.mjs`, which passes there too. | pass |
| AC-4 | `delivery-train-next.test.mjs` has a case with a body lacking an AC id that fails without the change and passes with it | Cases `boarded-pr-body-ac-ids T1` and `T2` exist in the file. `proof/red.txt` (edit reverted): 43 pass, 2 fail, the two failing are T1 and T2 (`FAIL` line, 45 tests). `proof/green.txt` (edit restored): 45 pass, 0 fail. T1 and T2 also pass on real git (`proof/real-git.txt`). | pass |

### Defects

None found. Read against the diff: only `boardedSet` and its comment, the test file (new cases and the `departIn` import) and one sentence of
`docs/openspec-flow.md` changed in code and docs; `deliver-check.mjs`, `bodyItem` and `nextStep` are untouched, as the plan states.
Note, not a defect: the real-git row runs a name-pattern subset (T1 and T2), as task 2.2 itself declares; the whole file ran on real git only
through the train, and on the fake git in the two gates.
