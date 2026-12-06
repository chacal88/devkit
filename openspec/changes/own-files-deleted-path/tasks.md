<!-- devkit-stage tasks result=passed attempt=2 commit=5292b090dcff077f393848517ff376f8790cb3c4 -->
# Tasks

Change: `own-files-deleted-path` · Date: 2026-12-05 · Owner: Kaue (chacal88) · Base: `origin/main` at
`2f9ea4b7` (train 56), where the branch was cut · PRD / tech spec: n/a (`proposal.md`, `design.md`,
`requirements.md`, `decisions.md`, `release.md`, `specs/test-suite/spec.md`). The record is
`docs/adr/own-files-deleted-path.md`, cited `ADR [own-files-deleted-path]`; no task numbers it, bumps a
version, writes a `CHANGELOG.md` line, moves a CI pin or edits the `ADRs:` list of
`openspec/config.yaml`: the delivery writes the release from `release.md` at the merge (ADR 0034).

Work only in this change's worktree, on its branch. Every name, rule, text and test is in `design.md`
(D-1 to D-9; the tests DP-1 to DP-24 of D-8; the proof cases P-1 to P-13 of D-9); the implementer copies
them and makes no design choice, and a case the design does not settle stops the task and goes to the
coordinator. Test first: write each task's tests before its code and run them on the code before the
task, then make them pass. Before a test is changed, name its invariant, the layer that owns it and the
suite it lives in (CLAUDE.md); this plan changes no existing test (`design.md` Context lists the
searches), and only the `pick` helper of `test-suite.test.mjs` gains an optional `base` field. Run test
files through `node scripts/test-suite.mjs <file>`, never a bare `node --test`, always as
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs ...`, and run no test file while
`/var/tmp/devkit-suite/whole-suite.lock` exists. No whole-suite run. The implementer never commits:
every check reads the working tree (`git diff origin/main`, `git status --short`), never a commit. Leave
no scratch file in the tree, and end every task with `git status --short`.

**The functions this plan edits or adds.** `scripts/test-suite.mjs`: adds `parseTestMap` (private),
`baseReader` (exported) and `deletedLines` (private); edits `readTestMap` (calls `parseTestMap`, same
answers), `selectTests` (the `base` input and the rule DP at S4-empty and S7), `selectOwn` (imports
`guard.mjs`, passes the reader), `selectionLines` (the `deleted` lines), the import line of `node:path`
(`dirname`), the header comment and the comment above `selectTests`. `main`, `mapProblems`,
`trackedSuitePaths`, `parseArgs` and `coveringKey` are not touched. No script or test is added or
moved, so `scripts/test-map.json` is not edited.

## 1. The deleted-path rule (phase 1)

Files: `scripts/test-suite.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`,
`plugins/openspec/hooks/git-fake.test.mjs`; `scripts/git-fake.mjs` only under task 1.2.

- [x] 1.1 The pure rule: `parseTestMap` and `readTestMap` on it (D-4); the `base` input of `selectTests` and the rule DP with its `deleted` entries and the two reason forms (D-1); `deletedLines` and its place in `selectionLines` (D-2); the `pick` helper's optional `base` and the stub `reader(...)` (D-8). DP-1 to DP-14 in `test-suite.test.mjs` under one section comment naming invariant, layer (`selectTests`) and suite, written first. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` green, with every `selective-tests-by-map-2`, `fast-suite` and `test-map-hub-links` test of the file unchanged (`git diff origin/main -- plugins/openspec/hooks/test-suite.test.mjs` shows only added lines and the `pick` helper's new field). (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 The fake git's case: DP-24 in `plugins/openspec/hooks/git-fake.test.mjs` after the magic-pathspec grep test (D-6), with its invariant, layer and suite comment. When the fake answers a form unlike real git, add that form to `cmdShow` or `cmdGrep` of `scripts/git-fake.mjs` and nothing else. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/git-fake.test.mjs` green; `git diff origin/main --stat` names `scripts/git-fake.mjs` only if a form was added. (AC-1, AC-2)
- [x] 1.3 The reader and its wiring: `baseReader(root, base, seam)` (D-3), `selectOwn` importing `guard.mjs` from the folder of the real path of `deliver-check.mjs` and passing `base: baseReader(root, own.base, seam)` (D-3). DP-15 to DP-17 (the reader on fixture repositories, the seam given as `execFileSync`/`spawnSync` of `node:child_process`, `execFileSync` added to the file's `node:child_process` import; no import of `guard.mjs`) and DP-18 to DP-23 (the script in `tree()` trees), each block with its invariant, layer and suite comment, written first. DP-17 and DP-22 build the unreadable object as D-3's probe did and expect the classification of D-3 (any stderr line is `{ error }`, whatever git's status); every tree whose branch edits the map keys `scripts/test-map.json` as D-8 says (B-1). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` green; `grep -c "execFileSync('git'\|spawnSync('git'" scripts/test-suite.mjs` unchanged from `origin/main` (the new reads use the seam). (AC-1, AC-2, AC-3, AC-4)
- [x] 1.4 The runner's header (lines 12 to 17) and the comment above `selectTests` name the rule in the words of D-5. Check: `grep -n "own-files-deleted-path" scripts/test-suite.mjs` shows the header sentence, and `grep -n "deleted <path>:" scripts/test-suite.mjs` shows it in the header; `python3 scripts/check.py` exits 0. (AC-5)
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (run as `env TMPDIR=/var/tmp/devkit-suite ...`, as a background command of the tool, never with a shell `&`; its `selected` lines and `suite:` line saved in `openspec/changes/own-files-deleted-path/proof/gate-direct.txt`); covers AC-1 to AC-4 at the runner's level.

## 2. Documents, real-run proof and the evidence gate (phase 2)

Files: `CONTRIBUTING.md`, `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`; the
conducting session's files under `openspec/changes/own-files-deleted-path/proof/`.

- [x] 2.1 `CONTRIBUTING.md`: the S7 sentence and the sentence after the printed lines, as D-5 words them; ADR 0036's header gains `- Amended by ADR [own-files-deleted-path] (own-files-deleted-path.md)` after its ADR 0037 line (D-5). Tests that read these files and stay green unchanged: `selective-tests-by-map-2 AC-5 T-30` and `fast-suite AC-3 the config and the documents ...` in `test-suite.test.mjs`, and the `CONTRIBUTING.md` readers of `guard.test.mjs` (its map key). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` and `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` green; `python3 scripts/check.py` exits 0; `grep -c "deleted <path>: named by tests at origin/<base>" CONTRIBUTING.md` is 1; `grep -c "Amended by ADR \[own-files-deleted-path\]" docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md` is 1. (AC-5)
- [x] 2.2 Conductor: the real-run proof of `design.md` D-9 after the conducting session has committed phases 1 and 2: write `proof/deleted-runs.mjs`, run it with `env TMPDIR=/var/tmp/devkit-suite node openspec/changes/own-files-deleted-path/proof/deleted-runs.mjs` as a background command of the tool, and save every case P-1 to P-12 (command, exit code, output) in `proof/deleted-runs.txt` and P-13 in `proof/own-map-run.txt`; no scratch tree or clone is left under `/var/tmp/devkit-suite/`. Check: each case's lines are the expected ones of D-9's table; P-8 and P-9 start every probe file; P-13 (its clone with `origin/HEAD` set to `origin/main`, B-3) holds the `deleted plugins/openspec/hooks/standing-answers.mjs: the entry ...` line, the `test-suite.test.mjs` line by `scripts/test-map.json` and no `selected the whole suite` line; every case whose branch edits the map shows `scripts/test-map.json` in the expected `by` list (B-1). (AC-1, AC-2, AC-3, AC-4)
- [x] 2.3 Conductor: the simulated train head (ADR 0046; this change adds an ADR), after the last commit outside `openspec/` and with no uncommitted file outside `openspec/`: `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/own-files-deleted-path/proof/train-head.txt` from the worktree, as a background command of the tool, its JSON saved in `proof/train-head-run.txt`; the pr-verifier writes the `train head` row of `evidence.md` from it. Run it again after any later commit outside `openspec/`. Check: the JSON's `result` is `passed` with exit 0 and `numbered` names `docs/adr/<number>-own-files-deleted-path.md`. (AC-5)
- [ ] 2.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (run as `env TMPDIR=/var/tmp/devkit-suite ...`, as a background command of the tool; its `selected` lines and `suite:` line saved in `proof/gate-own-files.txt`); the evidence gate, its own `pass` row in `evidence.md`; covers AC-1 to AC-5.

## Workflow follow-up

- The delivery numbers `ADR [own-files-deleted-path]` and writes the release of `release.md` at the merge.
- The pull request's own `check` job runs `--own-files` on the fake git; the train and `main` run the
  whole suite on real git (ADR 0036, ADR 0041).
- The `ADRs:` list of `openspec/config.yaml` lacks ADR 0047 and this record; the owner decides whether a
  later change adds them (`design.md` Open Questions).
