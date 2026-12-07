<!-- devkit-stage tasks result=passed attempt=1 commit=292674cc396d76c43ee300561a9763c6b41911d7 -->
# Tasks

Change: `train-record-list-budget` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md` attempt 1, `design.md`, `specs/delivery-train/spec.md`, `release.md`).
Plan base: `292674cc` on `main` `a272fc01`. Script: `devkit-lite`, flow 3.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed in `design.md` (D-1 to D-6, T-1 to T-7). Not edited: `bodyOf` and every other limit, `namedWithin`,
`namedChars`, `readFailureDetails`, `parseTrainRecord`, `updateTrain`, `openspec/specs/` (the delta goes
in at the archive), `scripts/test-map.json`, `CLAUDE.md`, `openspec/standing-answers.md`, `CHANGELOG.md`,
and every existing test but T-5's fixture. No task bumps a version, edits a `CHANGELOG.md` line or a CI
pin, or numbers an ADR: `release.md` carries the release (ADR 0034).

**How every test run is made.** Only with a slot from the coordinator; through
`node scripts/test-suite.mjs`, never bare `node --test`, as `env TMPDIR=/var/tmp node scripts/test-suite.mjs ...`,
as a background command of the tool, never with a shell `&`, with no other suite running on the machine,
its output saved as printed under `openspec/changes/train-record-list-budget/proof/`. No whole-suite run.
Scratch files go to the session's scratchpad, never into the tree; end every task with
`git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.4, 1.8, 2.2 |
| AC-2 | 1.2, 1.4, 1.8, 2.2 |
| AC-3 | 1.2, 1.4, 1.8, 2.2 |
| AC-4 | 1.2, 1.3, 1.4, 1.5, 1.8, 2.2 |
| AC-5 | 1.6, 1.7, 2.1, 2.2 |
| AC-6 | 1.2, 1.4, 1.8, 2.2 |

## 1. The record's names budget

- [x] 1.1 Merge `origin/main` when it moved past `a272fc01` and, when the merge moves or changes a line `design.md` names (`train-loop.mjs` `:56`, `:267`-`:306`, `:320`-`:352`; the T-5 test at `delivery-train-next.test.mjs:107`; `train-record-failures-first` landing), correct `proposal.md`, `design.md` and `tasks.md` in the same commit; check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `git status --short` is empty after the merge commit.
- [x] 1.2 Write T-1 to T-4, T-6 and T-7 (design, Tests) in a new section at the end of `plugins/openspec/hooks/delivery-train-archives.test.mjs`, each with its invariant, layer and suite comment, and run the file (the red half, AC-1, AC-2, AC-3, AC-4, AC-6); check: the saved output under `proof/` names T-1, T-2, T-3 and T-4 failing and no other test failing.
- [x] 1.3 Edit T-5's fixture in `plugins/openspec/hooks/delivery-train-next.test.mjs` (each tail line gains ` ${'x'.repeat(100)}`; no assertion changes) and run the file (AC-4); check: the saved output shows the file passing at the base, the premise `text.length > 65536` among its assertions.
- [x] 1.4 Add `NAMES_TEXT_CHARS` and `listedChars`, give `namesWithin`, `restOfList`, `tapsNotKept` and `reportsNotRead` the record's budget, have `renderDetails` pass it and `writeTrainRecord` build its `names` field, in `plugins/openspec/hooks/train-loop.mjs` (D-1, D-2, D-3; AC-1, AC-2, AC-3, AC-4, AC-6); check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs` passes, the D-5, D-6 and D-9 tests of the design's grep table among them unchanged, output saved.
- [x] 1.5 Run `plugins/openspec/hooks/delivery-train-next.test.mjs` and `plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` on the changed module (AC-4: the T-5 premise and the AC-7/AC-8 departure lists hold); check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` passes, output saved.
- [x] 1.6 Edit the sentence of "A red train" in `docs/openspec-flow.md` as D-5 states (AC-5); check: `python3 scripts/check.py` passes and `grep -rn "characters per list" plugins scripts --include=*.test.mjs` finds no test that pins the old sentence.
- [x] 1.7 Amend `docs/adr/0047-train-failure-record.md` decision 5 in place and add its header line `Amended`, as D-6 states; the owner accepted this form on 2026-12-07 (`Sim, no lugar`, relayed by the coordinator): no new ADR, no edit to ADR 0046 or any other accepted ADR (AC-5); check: `python3 scripts/check.py` passes and the decision's text names the 12,000-character budget and the kept raw text.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2, AC-3, AC-4, AC-6); the run's `selected` lines and `suite:` line saved under `proof/`.

## 2. Validation

- [x] 2.1 Run `openspec validate train-record-list-budget --type change --strict` (AC-5); check: it exits 0, output saved under `proof/`.
- [x] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-record-list-budget --type change --strict` (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6), after the last merge of the base; each selective part is its own `pass` row in `evidence.md` with its `selected` lines and `suite:` line. No real-git part: the change is a pure text function and the T-5 test's git steps are unchanged.

## Workflow follow-up

- No real run of a stage agent: the change alters text the hook-less script `train-loop.mjs` writes into a
  train record, not what an agent writes, and no plan rule reacts to an agent's failure (CLAUDE.md's
  real-run rules do not apply).
- The pr-verifier writes `evidence.md` after 2.2; the review bench follows; archive after the train merges
  the change (the delta goes into `openspec/specs/delivery-train/spec.md` then).
- Review round 1 nits, not fixed here (test-coverage-reviewer F2, F3; code-quality-reviewer F3, F4):
  `delivery-train-next.test.mjs` body-bound test: show it still goes red when `bodyOf` breaks, now that its
  fixture lines are padded; a `depart --update` case that reads a real record through `readFailureDetails`
  into `listedChars`; a comment pinning `listedChars` to the wording of `tapsNotKept` and `reportsNotRead`;
  `namesWithin` joins its slice again at every step (quadratic, capped at 4,000 characters, an old pattern).
