<!-- devkit-stage proposal result=passed attempt=1 commit=34449c21f3372b87abd95204484aff04ff7b87f9 -->
# Proposal

Change: `loop-place-and-evidence-followups` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `decisions.md`, `release.md`, the retro
`openspec/changes/archive/2026-11-24-loop-place-and-evidence/retro.md`, rows 2, 5 and 6). Base: `origin/main` at
`6f03a57c`; the branch was opened on it (`34449c21`) and has merged nothing yet. Two sibling changes,
`fast-suite` (edits `scripts/test-suite.mjs` and `plugins/openspec/hooks/deliver-check.mjs`) and
`forced-merge-release-edit` (edits `deliver-check.mjs`), land before this one and have not merged; this plan is
written against the code at `6f03a57c`, and task 1.1 merges the base and checks the plan again when they have.

## Why

The loop-place-and-evidence retro found three gaps. A gate filtered with `--test-name-pattern` passed on a file whose
tests had moved away (`node --test` then reports the file itself as one passing test). The guard refused `sed -i` on a
test file while product code was closed, but let `patch -p1` write the same files. And on the `agents` path of
review-change the session retypes every reviewer's stage-1 answer as JSON for `review-round.mjs`, thousands of
characters per round.

## What Changes

- **Repository, `scripts/test-suite.mjs`**: on a run with `--test-name-pattern=` or `--test-skip-pattern=`, each file
  named on the command line, or chosen by an `--own-files` selection of files, in which no test passed or failed is
  `FAIL`, and its summary line says `no test ran under <the patterns>`. The run then exits 1, even when other files
  ran tests. A skipped or todo test does not count as run. An unfiltered run, a filtered run with no file argument
  and no `--own-files`, and an `--own-files` run that selects no test file or the whole suite keep today's exit
  code and lines. A small reporter module, `scripts/test-suite-ran.mjs`, counts the tests each such file ran.
- **devkit-openspec, `guard.mjs`**: a `patch` (or `gpatch`) through the shell is judged as a shell write to each file
  its diff writes. The guard reads those files from the diff file it is given, after `-p` and `-d`, or takes the file
  operand. A refusal starts `patch writes <path>:`. When the guard cannot read those files (a pipe, a here-document,
  a variable or quoted path, a diff it cannot read or that names no file), the command is refused wherever a write to
  product code would be refused, and the reason says so. `git apply`, `python -c`, `node -e`, `dd` and `ed` stay
  out.
- **devkit-core, review-change `agents` path**: `review-round.mjs stage1` takes an optional `answerDir` (an
  absolute folder in the scratch or temp folder). Each job then gets an `answerFile` and a prompt line asking the
  reviewer to write its stage-1 object there. `verify` and `outcomes` take `stage1Files` (reviewer to absolute
  path) instead of `stage1`, and give the same jobs, `failed` and outcomes. A missing or unparseable file gives
  `review stage failed: <reviewer> review`. `SKILL.md` and the six reviewer agents' stage-1 line say so. The
  Workflow script and the inline `stage1` input (which the CompozyOS review loop uses) are unchanged.
- **devkit-compozy**: the six reviewer seats under `plugins/compozy/kit/templates/agents/` are generated again
  from the edited Claude agents, and this repository's `.compozy/` is installed again from them.
- **Texts**: the `Gates:` line of `openspec/config.yaml`, the suite paragraph of `CONTRIBUTING.md`, the shell-write
  lines of `docs/openspec-flow.md` and `plugins/openspec/README.md`, the `agents` path line of
  `docs/openspec-flow.md`, and the stage-1 sentence of `SKILL.md` and of `docs/openspec-flow.md` (a stage-1 reviewer
  writes no file except its answer file on the `agents` path) state the new behaviour.

Non-goals: shell writers other than `patch`; making an unfiltered run, or a filtered run over the whole suite, fail on
a file with no test; the review nits of the old roadmap line (the three-path cap of deliver-check's `commit` reason,
the test of a dirty change folder with a stale reviewer); the Workflow path of review-change; any edit of
`plugins/openspec/hooks/deliver-check.mjs`.

## Acceptance criteria

- AC-1 `filtered-empty-file-fails`: `node scripts/test-suite.mjs --test-name-pattern=<re> <file>` where no test of `<file>` runs exits non-zero and names `<file>` as the file where no test ran; the same run with a pattern that matches a test of `<file>` exits 0.
- AC-2 `filtered-one-empty-among-many`: a filtered run over two files, where tests run in one and none in the other, exits non-zero and names only the empty file.
- AC-3 `skip-pattern-same-rule`: `--test-skip-pattern=<re>` that leaves no test to run in a named file fails the same way as AC-1.
- AC-4 `unfiltered-and-own-files-unchanged`: an unfiltered run and an `--own-files` run that selects no test file keep today's exit code and lines.
- AC-5 `guard-refuses-patch`: while product code is closed, the guard refuses `patch -p1 < x.diff` and `patch -p1 -i x.diff` when `x.diff` touches a product-code path, and its reason names the path; the same commands on a diff that touches only the change folder are allowed.
- AC-6 `guard-patch-unreadable-target`: while product code is closed, the guard refuses a `patch` whose diff it cannot read, with a reason saying so.
- AC-7 `stage1-from-files`: on the `agents` path, `review-round.mjs verify` and `outcomes` accept the stage-1 answers as file paths and give the same jobs, `failed` and outcomes as when the same objects are passed inline; a missing or unparseable file gives `review stage failed: <reviewer> review`.
- AC-8 `agents-path-real-run`: one real review round on the `agents` path, run in this change before its first review round, shows each stage-1 reviewer writing its file and the session passing only paths; its record is in `evidence.md` (CLAUDE.md: a change that alters what an agent writes has its real-run proof in `evidence.md` before the first review round).

## Capabilities

### New Capabilities

- `test-suite`: what the repository's one test command reports and when it fails, starting with the rule for a
  name-filtered run over named or selected files.
- `shell-writes`: how the guard reads the files a shell command writes, starting with `patch`.

### Modified Capabilities

- `review-round`: two ADDED requirements. On the `agents` path, `stage1` gives each reviewer an answer file, and
  `verify` and `outcomes` read the stage-1 answers from those files.

## Impact

- `scripts/`: `test-suite.mjs` (a judged-file check in `runFile` and its summary line), the new
  `test-suite-ran.mjs`, and `test-map.json` (a key for the new module).
- devkit-openspec: `plugins/openspec/hooks/guard.mjs` (the `patch` reader and one loop in `guardBash`),
  `plugins/openspec/README.md`. Tests: `plugins/openspec/hooks/test-suite.test.mjs`,
  `plugins/openspec/hooks/guard.test.mjs`.
- devkit-core: `plugins/core/skills/review-change/scripts/review-round.mjs`, `plugins/core/skills/review-change/SKILL.md`,
  the six `plugins/core/agents/*-reviewer.md`. Tests: `plugins/core/skills/review-change/scripts/review-round.test.mjs`.
- devkit-compozy and `.compozy/`: six generated seats, their six installed copies, `.compozy/kit-manifest.json`.
- Docs: `openspec/config.yaml`, `CONTRIBUTING.md`, `docs/openspec-flow.md`.
- Release: `release.md` (devkit-openspec, devkit-core and devkit-compozy, patch each). No ADR (`decisions.md`).

Dependencies: `fast-suite` and `forced-merge-release-edit` land first (coordinator's order, `requirements.md`). The
wave-3 sibling `review-writer-text` (`openspec/roadmap.md`) also edits the review round's scripts. This change
touches only the `stage1`, `verify` and `outcomes` input reading of `review-round.mjs`, not the writer prompt, but
the order on that file is the coordinator's to set.

Exit criteria: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green at each phase gate;
`node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check`,
`claude plugin validate .` and `openspec validate loop-place-and-evidence-followups --strict` green at the head;
the AC-8 real run recorded before the first review round.

Decisions cited: ADR 0026 (one test command), ADR 0036 (the selective mode and its no-selection pass), ADR 0011
decision 2 and ADR 0016 decision 2 (product writes refused through the shell too), ADR 0008 decisions 4 and 5 (the
round's files and its two paths). Open decisions inherited: none.
