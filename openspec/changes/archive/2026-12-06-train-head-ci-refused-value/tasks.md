<!-- devkit-stage tasks result=passed attempt=1 commit=a9db51d8011664ad01d96c5d79d495f04c04a2df -->
# Tasks

Change: `train-head-ci-refused-value` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `design.md`, `specs/delivery-train/spec.md`, `release.md`). Plan base: `a9db51d8`.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
code, text and test is fixed in `design.md` D-1 to D-5. Not edited: `ciTrainHeadApart`,
`trainHeadOf`, `trainHeadProblemText`, `collectState`, `trainCheck`, `judgeBoarded`, `runSeveral`,
`testBranchPr` and every other function of `plugins/openspec/hooks/deliver-check.mjs` but `tasksItem`
and `checkOne` (and the new `trainHeadRefusal`, and the two comments of D-2);
`plugins/openspec/hooks/guard.mjs`; every test of `train-head-gate.test.mjs` but the one T16 case D-5
removes and the T14 pattern list; `scripts/test-map.json` (D-6: no file added or moved under the
suite's folders); every ADR; `CHANGELOG.md`. No task bumps a version, edits a `CHANGELOG.md` line or a
CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034). Run every test file through
`node scripts/test-suite.mjs`, never bare `node --test`, prefixed `env TMPDIR=/var/tmp/ds` and with
`--concurrency=3` (create `/var/tmp/ds` first); run each gate as a background command of the tool
(never with a shell `&`), with no other suite running on the machine, and save its output, as
printed, under `openspec/changes/train-head-ci-refused-value/proof/` (`gate-direct.txt`,
`gate-own-files.txt`). Each selective gate part is its own `pass` row in `evidence.md`, naming the
part as the gate writes it, its summary copying the run's `selected` lines (or naming the `proof/`
file that holds them) and its `suite:` line (`CLAUDE.md`). No whole-suite run and no real run
(`design.md` D-7). Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `ci-refused-fails` | 1.1, 1.2, 1.3, 1.4, 2.2 |
| AC-2 | `ci-unchanged` | 1.1, 1.2, 1.3, 1.4, 2.2 |
| AC-3 | `spec-and-test` | 1.1, 1.4, 2.1, 2.2 |

## 1. CI fails on a refused value

- [x] 1.1 Write the CLI tests of `design.md` D-5 first, in section T16 of `plugins/openspec/hooks/train-head-gate.test.mjs`: add the constants `REFUSED_QUOTE` and `REFUSED_PIPE` beside `CI_GATE`, remove the test `train-head-gate T16 CI judges a refused value as without the key, with and without an added record, and names it nowhere` (invariant: how CI judges a refused value; layer: `deliver-check.mjs --ci`; suite: train-head-gate), and add T1, T2 and T3 in its place, as D-5's table states. Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head-gate.test.mjs` fails on T1 and T2 only, T1 on `code` 0 where 1 is expected and T2 on item 1's `reason` lacking the refusal (its fixture has no gate row, so its exit is already 1), and T3 passes (the train-off case is today's behaviour, D-5); `rg -n "names it nowhere" plugins/` prints nothing. (AC-1, AC-2, AC-3)
- [x] 1.2 Add T4 of D-5 after T3, and `trainHeadRefusal` to the file's `import { ... } from './deliver-check.mjs'` line. Check: the same run fails before any test, its output naming `trainHeadRefusal` as an export `deliver-check.mjs` does not provide (the red of T4). (AC-1, AC-2)
- [x] 1.3 In `plugins/openspec/hooks/deliver-check.mjs`: add `trainHeadRefusal(root, schema)` right after `ciTrainHeadApart`, exactly as D-1 states; add the `refusal = null` option to `tasksItem` and `refusal ?? ''` as the first entry of its `reasons` array; pass `refusal: trainHeadRefusal(root, schema)` in `checkOne`'s `tasksItem` call; rewrite the two comments of D-2. Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head-gate.test.mjs` passes whole (T1 to T4, the `ciTrainHeadApart` test and the other T16 tests unedited); `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` touches only `tasksItem`, `checkOne`, the new function and the two comments; `git diff origin/main --stat` lists no file of `plugins/openspec/hooks/` but `deliver-check.mjs` and `train-head-gate.test.mjs`. (AC-1, AC-2)
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, its output saved as `proof/gate-direct.txt`; covers AC-1, AC-2 and the test half of AC-3.

## 2. The flow page and the evidence gate

- [x] 2.1 In `docs/openspec-flow.md`, "The simulated train head." paragraph, end the sentence `... is then refused with exit 3.` with the clause of `design.md` D-4, and add D-5's entry `what CI does with a refused value` to the pattern list of `train-head-gate T14 the flow page's delivery train section states the simulated train head` in `plugins/openspec/hooks/train-head-gate.test.mjs` (invariant: the flow page states what CI does with the key; layer: the doc; suite: train-head-gate). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head-gate.test.mjs` passes; with the clause removed again by hand, the same run fails on that T14 test naming `what CI does with a refused value`, then the clause is restored; `python3 scripts/check.py` exits 0; `git diff origin/main -- docs/openspec-flow.md` changes that one sentence. (AC-3)
- [x] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check` green; the evidence gate, its output saved as `proof/gate-own-files.txt`; covers AC-1 to AC-3 before the verifier's run.

## Workflow follow-up

- The verifier's `evidence.md` has one `pass` row per selective gate part (`node scripts/test-suite.mjs --own-files --direct`, `node scripts/test-suite.mjs --own-files`), each citing its `proof/` file's `selected` and `suite:` lines, plus the rows of `python3 scripts/check.py` and `python3 scripts/gen-catalog.py --check`.
- After any merge of `origin/main` that changes `deliver-check.mjs`, `train-head-gate.test.mjs` or `docs/openspec-flow.md`: both gates again before the next review round; a merge that moves one of these files moves the plan's names in `proposal.md` and `tasks.md` in the same commit (`CLAUDE.md`).
