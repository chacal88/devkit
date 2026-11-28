<!-- devkit-stage tasks result=passed attempt=1 commit=34449c21f3372b87abd95204484aff04ff7b87f9 -->
# Tasks

Change: `loop-place-and-evidence-followups` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `specs/`, `release.md`). Four phases. Each phase ends with a task whose line starts
`Gate:`, and each `&&` part of a gate runs on its own and exits 0 when the phase is done. No task bumps a version,
edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` states the release, and the delivery
writes it at the merge.

## 1. Setup and the suite's filtered rule (phase 1)

- [x] 1.1 Conductor: the base check of design D-12, before any code. Run `git fetch origin` and
  `git log --oneline HEAD..origin/main`. If `fast-suite` or `forced-merge-release-edit` has merged, merge
  `origin/main` (no rebase). Then re-read, against D-1 to D-4 and D-10: `runFile`, `finish`, `summary`, `main`
  and `parseArgs` of `scripts/test-suite.mjs`, and `tree()`, T-26 and the pattern tests of
  `plugins/openspec/hooks/test-suite.test.mjs`. When the merge moved or renamed what the plan names, edit
  `proposal.md`, `design.md` and `tasks.md` in the merge's commit, and take the plan back to its gates (ADR 0032).
  When `fast-suite` no longer runs one `node --test` child per file, stop and send the plan back to the planner.
  Check: the commit message, or a line in the hand-off to phase 1, says which siblings were found merged and that
  the plan's line numbers and names hold at the new head.
- [x] 1.2 The reporter module and its map key (D-1, D-2). Create `scripts/test-suite-ran.mjs`: no imports, a default
  async generator that yields one `{ name, nesting }` JSON line per counted `test:pass` or `test:fail` event. Add
  `"scripts/test-suite-ran.mjs": ["plugins/openspec/hooks/test-suite.test.mjs"]` to the `files` of
  `scripts/test-map.json`, in the same commit. Check, from the worktree root:
  `node --test --test-reporter=./scripts/test-suite-ran.mjs --test-name-pattern=^nothing plugins/openspec/hooks/test-tmp.test.mjs`
  prints exactly one line, named `plugins/openspec/hooks/test-tmp.test.mjs` with nesting 0. Also
  `node scripts/test-suite.mjs --own-files` refuses no map entry (no `refused:` line).
- [x] 1.3 The judged-file rule in `scripts/test-suite.mjs` (D-1, D-3, D-4). Add the exported `testsRan(text, file)`,
  `runFile`'s `judged` parameter and its two reporter arguments, the `.ran` read and the `FAIL` status in `finish`,
  the `no test ran under <patterns>` reason in `summary`, and the judged choice in `main` (`options.only`, or a
  `files` selection, and only with a pattern). Update the header comment's exit-code line. Check: the 1.4 tests pass.
- [x] 1.4 The suite's tests (D-10, the rows on `test-suite.test.mjs`) in `plugins/openspec/hooks/test-suite.test.mjs`.
  `tree()` copies `scripts/test-suite-ran.mjs`. There are nine new tests, AC-1 to AC-4, and T-26's `skipped` run
  now expects exit 1 and `E_A`'s line ending `no test ran under --test-name-pattern=beta`. Before editing T-26,
  write its invariant, layer and suite in its comment (CLAUDE.md). Check:
  `env GITHUB_HEAD_REF=probe-branch GITHUB_BASE_REF=main node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
  exits 0. `suite-speed AC-1 ...` (line 239) and `selective-tests-by-map-2 AC-5 T-30 the config names ...` pass
  unchanged.
- [x] 1.5 The suite's texts (D-5): the last parenthesis of the `Gates:` line of `openspec/config.yaml`, and one
  sentence in the suite paragraph of `CONTRIBUTING.md`. Check: `python3 scripts/check.py` passes. T-30, and
  `suite-speed AC-7 the docs and the agents context name the one command ...` (`test-suite.test.mjs`, which reads
  both files), pass.
- [x] 1.6 AC-1 and AC-3 on the real repository. Run
  `node scripts/test-suite.mjs --test-name-pattern="^no test has this name$" plugins/openspec/hooks/test-tmp.test.mjs`:
  it exits 1, and its summary line for `test-tmp.test.mjs` ends
  `no test ran under --test-name-pattern=^no test has this name$`. Run the same file with a pattern that is the
  start of one of its real test names: it exits 0. Run it with `--test-skip-pattern=.`: it exits 1 with the
  skip-pattern reason. Check: the three exit codes and summary lines are kept in the hand-off for the verifier.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1, AC-2, AC-3, AC-4).

## 2. The guard reads `patch` (phase 2)

- [x] 2.1 `patchWrites(cmd, cwd)` in `plugins/openspec/hooks/guard.mjs` (D-6): finding the calls, the word table,
  the `unreadable` reasons, the paired header reading and the strip readings. It is exported next to `bashWrites`,
  which does not change. Check: the two `patchWrites` tests of D-10 (AC-5 reading, AC-6 marking) in
  `plugins/openspec/hooks/guard.test.mjs` pass, and `bashWrites finds redirections, tee, sed -i, cp/mv` passes
  unchanged.
- [x] 2.2 `guardBash` judges the calls (D-7). `writeViolation` becomes a call of `violationFor`. The body of the
  `bashWrites` loop becomes `judge(t, prefix)`. The patch loop gives readable targets the `patch writes <path>: `
  prefix, and unreadable calls follow the run rule, the several-changes rule and `violationFor` with
  `{ kind: 'code' }`. Check: the four hook tests of D-10 (AC-5, AC-5 implementer, AC-6, AC-6 several changes) pass,
  and so does every existing test of `guard.test.mjs`. Then
  `env GITHUB_HEAD_REF=probe-branch GITHUB_BASE_REF=main node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs`
  exits 0.
- [x] 2.3 The guard's texts (D-8): `docs/openspec-flow.md` line 917 and `plugins/openspec/README.md` line 58. Check:
  `python3 scripts/check.py` passes. `grep -n "patch" docs/openspec-flow.md plugins/openspec/README.md` shows both
  lines, and `review-round.test.mjs` and `status-line.test.mjs`, which read `docs/openspec-flow.md`, pass.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-5, AC-6).

## 3. The review round reads stage-1 answers from files (phase 3)

- [x] 3.1 `plugins/core/skills/review-change/scripts/review-round.mjs` (D-9): `stage1`'s `answerDir` and each job's
  `answerFile` and answer line, plus `readStage1Files` and the `stage1Files` input of `verify` and `outcomes`, with
  their three input errors. Update the CLI comment (lines 41-47). `review-round.workflow.js` does not change. Check:
  the AC-7 script tests of D-10 in `plugins/core/skills/review-change/scripts/review-round.test.mjs` pass, and so do
  the existing `write no file` and `cli` tests. `git diff --stat -- plugins/core/skills/review-change/scripts/review-round.workflow.js`
  prints nothing.
- [x] 3.2 The texts of the `agents` path (D-9): `plugins/core/skills/review-change/SKILL.md` lines 94-100, the
  stage-1 line of the six `plugins/core/agents/*-reviewer.md` (adr, spec, code-quality, test-coverage, security,
  architecture), and the `agents` path line of `docs/openspec-flow.md` (line 452), which gains that the answers are
  files. The two stage-1 sentences that say the reviewer writes no file, `SKILL.md` line 67 and
  `docs/openspec-flow.md` line 445, become ``It writes no file except its stage-1 answer file on the `agents` path.``
  (D-9). Check: the AC-7 text test of D-10 passes,
  `review round: text review-change names the script, the two paths and check-file` passes unchanged, and
  `grep -n "It writes no file\." plugins/core/skills/review-change/SKILL.md docs/openspec-flow.md` prints nothing.
- [x] 3.3 The generated seats and the installed kit. Run `node plugins/compozy/kit/scripts/gen-agents.mjs`, then
  `node plugins/compozy/kit/scripts/install-kit.mjs .` in the worktree root. Check:
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, and
  `env GITHUB_HEAD_REF=probe-branch GITHUB_BASE_REF=main node scripts/test-suite.mjs plugins/compozy/kit/scripts/gen-agents.test.mjs plugins/compozy/kit/scripts/adoption.test.mjs`
  passes. `git status --short` lists, for the kit, only the six seats under `plugins/compozy/kit/templates/agents/`,
  their six copies under `.compozy/agents/` and `.compozy/kit-manifest.json`.
- [x] 3.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green (AC-7).

## 4. Validation: the last merge, the real run and the head (phase 4)

- [x] 4.1 Conductor: the last merge of the base before the evidence and the review. Ask the coordinator first
  whether sibling merges to `main` should pause. Then run `git fetch origin` and merge `origin/main`. Do the D-12
  check again for any sibling that merged since 1.1, and when a merge supersedes a claim of the plan, edit
  `proposal.md` and `tasks.md` in the same commit. Run each test file the merge touched alone. Check:
  `git log --oneline HEAD..origin/main` prints nothing after the merge.
- [x] 4.2 Conductor: the AC-8 real run of design D-11, on the head after 4.1 with every file committed: steps 1 to
  5, both the success path and the failure path, saved under
  `openspec/changes/loop-place-and-evidence-followups/proof/agents-path/`. Check: that folder holds the `stage1`
  input and output, the answer folder's listing with two files, the `verify` and `outcomes` inputs with
  `stage1Files` and no `stage1` key, their outputs, the two `check-file` results, the `init` event line that
  names the plugin source, and the three failure-path `verify` outputs (a missing file, `not json`, the re-run). The
  scratch clone is removed afterwards. `git status --short` shows nothing under `reviews/` and no `review.md`.
- [x] 4.3 Conductor: AC-4's whole-suite half at the head. Run `node scripts/test-suite.mjs` once as a background
  command of the tool, with no other suite on the machine (`df -h /` checked first). Check: it exits 0, its `suite:`
  line is kept for the verifier, and no file line is `FAIL` or `LEFT`.
- [ ] 4.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate loop-place-and-evidence-followups --strict` green at the head (AC-1 to AC-8).

## Workflow follow-up

- `pr-verifier` writes `evidence.md` from 1.6, 4.2 and 4.3 and the gate runs, before the first review round. The
  `--own-files` gate part is a row of its own, with its `selected` lines and `suite:` line (CLAUDE.md).
- The review round (`review-change`) runs after the evidence.
- The train runs the whole suite. CI's `check` on the change's pull request runs `--own-files`.
- Archive after the merge. Then remove the worktree and the local branches (memory "clean the worktree when a
  change is archived").
