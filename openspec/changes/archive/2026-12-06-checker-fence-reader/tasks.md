<!-- devkit-stage tasks result=passed attempt=1 commit=499c8ab2f0ba32ba7a1af7fc25d37eda250b489f -->
# Tasks

Change: `checker-fence-reader` · Date: 2026-12-06 · Owner: Kaue (chacal88) · Base: `origin/main` at
`0c9f6b57` (train 64) when the branch was cut · PRD / tech spec: n/a (`proposal.md`, `design.md` D-1
to D-8, `release.md`, spec delta `specs/change-delivery/spec.md`).

Every name, input, expected value and comment is in `design.md`; the implementer copies them and makes
no design choice. A case the design does not settle stops the task and goes to the coordinator. No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: the delivery writes them
from `release.md`. `CLAUDE.md`, the canonical specs under `openspec/specs/`, `plugins/panel/` and
`scripts/test-map.json` are never edited (no file is added or moved; D-7 leaves the panel to the
owner's choice). Every check reads the working tree (`git diff origin/main`, `git status --short`),
never a commit. End every task with `git status --short`.

Every suite command runs as a background command of the tool (never with a shell `&`), on the fake git,
prefixed `env TMPDIR=/var/tmp` on this machine (the gate tasks write the command without the prefix);
no other suite runs on the machine meanwhile. "Run alone" means `node scripts/test-suite.mjs <file>` for
one test file, never bare `node --test`. `openspec` runs with
`/home/kaue/.local/share/fnm/node-versions/v26.13.1/installation/bin` first on the `PATH`. Gate output
is saved under `openspec/changes/checker-fence-reader/proof/`; each gate part is its own `pass` row in
`evidence.md` (the verifier's), copying the run's `selected` lines and its `suite:` line.

| AC | Tasks |
| --- | --- |
| AC-1 `unclosed-runs-to-end` | 1.1, 1.2, 1.3, 1.5, 3.3 |
| AC-2 `closing-rules` | 1.1, 1.3, 1.5, 3.3 |
| AC-3 `opening-rules` | 1.1, 1.3, 1.5, 3.3 |
| AC-4 `one-rule` | 2.1, 2.2, 2.3, 2.4, 3.3 |
| AC-5 `kept-cases` | 1.1, 1.4, 1.5, 3.3 |

## 1. The rule in deliver-check.mjs (phase 1)

- [x] 1.1 Red: add cases F1 to F13 of `design.md` D-6 to `plugins/openspec/hooks/deliver-check-items.test.mjs`,
  with the invariant comment, the named imports `fencedLines`, `trainHeadRow`, `parseTrainRecord` and the
  namespace import `DC`. Check: run alone, the file loads and exactly F1, F2, F3, F5, F8, F9, F11, F12
  and F13 fail, each on its own assertion or on `DC.<name> is not a function`; F4, F6, F7 and F10 pass,
  since the base already reads those inputs so (F10 by the old unclosed reading), and every test that was
  in the file passes (AC-1, AC-2, AC-3, AC-5).
- [x] 1.2 Red: rewrite the seven tests of `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`
  `:935-979` as the D-6 table says (names, assertions, the section comment and the invariant comment;
  `UNCLOSED` kept; the test at `:927-933` untouched). Check: run alone, the file fails, and exactly those
  seven tests fail (AC-1).
- [x] 1.3 Green: in `plugins/openspec/hooks/deliver-check.mjs`, `fenceOpening`, `closesFence`, `fenceBlocks`
  and `fencedLines` with D-2's comments (D-1's rule), and `parseTrainRecord` on `fenceBlocks` with its
  `FENCE` constant removed and its error message unchanged (D-3). Check: `deliver-check-items.test.mjs`
  and `deliver-check-archive-summary.test.mjs`, each run alone, pass;
  `grep -nF 'const FENCE = ' plugins/openspec/hooks/deliver-check.mjs` prints nothing and
  `` grep -cF '(`{3,}|~{3,})' plugins/openspec/hooks/deliver-check.mjs `` prints `0` (it prints `2` at the
  base; `NOTE_FENCE` and `criteriaIds` do not match, D-8) (AC-1, AC-2, AC-3).
- [x] 1.4 Run alone `plugins/openspec/hooks/train-head-gate.test.mjs`, `plugins/openspec/hooks/delivery-train-boarding.test.mjs`,
  `plugins/openspec/hooks/delivery-train-after.test.mjs` and `plugins/openspec/hooks/flow-check.test.mjs`.
  Check: each passes, and `git diff origin/main -- plugins/openspec/hooks/train-head-gate.test.mjs`
  shows only the assertion at `:164`, now expecting `MISSING` (AC-5).
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; covers AC-1, AC-2, AC-3, AC-5.

## 2. The record's reader in train-loop.mjs (phase 2)

- [x] 2.1 Red: add A1 and A2 of `design.md` D-6 to `plugins/openspec/hooks/delivery-train-archives.test.mjs`,
  after the two indented-fence tests (`:929-933`), under their invariant comment. Check: run alone, A1
  fails naming `FENCE_LINE` or the pattern; A2's result is recorded in the task's note (it guards the
  writer, which does not change); every other test of the file passes (AC-4).
- [x] 2.2 Green: in `plugins/openspec/hooks/train-loop.mjs`, remove `FENCE_LINE` and `closeOf`, import
  `fenceBlocks`, move `namedChars` and `readFailureDetails` onto it, and replace the `fenceAround`
  comment with D-4's text, its code unchanged. Check: `delivery-train-archives.test.mjs` run alone passes;
  `grep -nE "FENCE_LINE|closeOf|\{3,\}" plugins/openspec/hooks/train-loop.mjs` prints nothing (AC-4).
- [x] 2.3 Run alone `plugins/openspec/hooks/delivery-train-depart.test.mjs` and
  `plugins/openspec/hooks/delivery-train-after.test.mjs`. Check: both pass (AC-4).
- [x] 2.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; covers AC-4.

## 3. Documentation, validation and the evidence gate (phase 3)

- [x] 3.1 Sentences: the comments of `design.md` "Sentences that state the rule" are as D-2 to D-4 give
  them. Check: `grep -rn "hides nothing\|opens no fence\|reads an indented fence line" plugins/openspec/hooks/deliver-check.mjs plugins/openspec/hooks/train-loop.mjs`
  prints nothing; `git diff origin/main --stat -- openspec/specs plugins/panel docs scripts/test-map.json CLAUDE.md`
  prints nothing.
- [x] 3.2 `openspec validate checker-fence-reader --type change --strict`. Check: it prints
  `Change 'checker-fence-reader' is valid`.
- [x] 3.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; covers AC-1, AC-2, AC-3, AC-4, AC-5.
- [x] 3.4 Spec delta `specs/devkit-panel/spec.md` (round 1 fix): the panel scenario states the window until `panel-fence-reader`; `openspec validate checker-fence-reader --type change --strict` prints `Change 'checker-fence-reader' is valid`.
