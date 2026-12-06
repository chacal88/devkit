<!-- devkit-stage tasks result=passed attempt=1 commit=e143d53b0b37d14975aad1bbaf699cfe8bd6ee72 -->
# Tasks

Change: `tick-firing-in-another-folder` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `design.md`, `requirements.md`, `specs/roadmap-conductor/spec.md`, `release.md`).
Plan base: `e143d53b`; `origin/main` at `a2dc26d0` touches none of the planned files but
`docs/openspec-flow.md`, at lines away from the paragraph **The conductor**.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed in `design.md` (D-1 to D-9, the test table F1 to F6) and below. Not edited: `CLAUDE.md`,
`guard.mjs`, `run-file.mjs`, `roadmap-loop.mjs`, `hooks.json`, `scripts/test-map.json` (design D-9),
every test file but `plugins/openspec/hooks/tick-gate.test.mjs`, and in that file every test but the
one design.md replaces. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an
ADR: `release.md` carries the release (ADR 0034).

**How every test run is made (this Mac).** Before each run: `df -h /` shows free space;
`/var/tmp/devkit-suite/whole-suite.lock` does not exist (while it exists, run no suite file at all and
wait; check it again after each run); the 1-minute load (`uptime`) is under 8. Run every test file
through `node scripts/test-suite.mjs`, always as
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 ...`, as a background
command of the tool, never with a shell `&`, with no other suite running on the machine. No
whole-suite run. Save each run's output, as printed, under
`openspec/changes/tick-firing-in-another-folder/proof/`. Scratch files go to the session's
scratchpad, never into the tree; end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-2 | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-3 | 1.2, 1.3, 1.9, 2.2, 2.9 |
| AC-4 | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-5 | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-6 | 1.2, 1.3, 1.9, 2.2, 2.9 |

## 1. The block in the hook, its tests and its documents

- [x] 1.1 Conductor: merge `origin/main` into the branch before the implementer starts and commit the
  merge. Before it, `git diff HEAD...origin/main -- plugins/openspec/hooks/tick-gate.mjs
  plugins/openspec/hooks/tick-gate.test.mjs plugins/openspec/hooks/guard.mjs docs/openspec-flow.md
  plugins/openspec/README.md openspec/specs/roadmap-conductor/spec.md`
  shows nothing for the hook, its test, `guard.mjs` and the spec; when it shows a change to one
  of them, the same commit corrects `proposal.md`, `design.md` and this file (`CLAUDE.md`, the
  base-merge rules). Check: `git status --short` is clean and `git merge-base --is-ancestor origin/main
  HEAD` exits 0.
- [x] 1.2 In `plugins/openspec/hooks/tick-gate.test.mjs`: add `findRoot` to the import from
  `./guard.mjs`; add the `processCwd` option of `fire`, `MISMATCH` and `otherProject` (design, Tests,
  Helpers); delete the test at line 427
  (`tick-gate AC-3 hook (${form}): a first line naming another root, or a project that is not opted in, prints nothing`);
  write F1, F2, F4 and F5 inside the three-form loop in its place and F3 and F6 after the loop, with the
  names, fixtures and assertions of the design's test table and an invariant comment above each, in
  the file's form (`// Invariant: <the rule>.`, then the layer `gate`, then "Suite: the hook's
  tests."). Check (the red half): the
  file alone, `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3
  plugins/openspec/hooks/tick-gate.test.mjs`, saved as `proof/red-1.txt`, fails exactly F1, F2 and F5
  (each of their three forms) and F3, and passes F4, F6 and every other test of the file.
- [x] 1.3 In `plugins/openspec/hooks/tick-gate.mjs`, function `gate` only: one local `cwd` (D-3) read by
  `findRoot`, and the split of line 112 (D-1) with the log (D-4) and the reason (D-2), its text exactly
  as design D-2 writes it; the D-33 branch (lines 107 to 111) and everything after line 112 unchanged.
  Check: the command of 1.2, saved as `proof/green-1.txt`, passes every test of the file; `git diff
  --stat` names only the two files of 1.2 and 1.3 among product and test files.
- [x] 1.4 The real hook on this repository's own config (AC-1, AC-2, AC-4, AC-5): build a payload
  with `node --input-type=module -e` importing `promptOf` from `./plugins/openspec/hooks/tick-gate.mjs`,
  with the prompt `promptOf(<this worktree's root>)`, `session_id` `real-1` and `cwd` `/private/tmp`
  (a folder in no project; first show `ls -d /private/tmp/openspec` fails), pipe it to
  `node plugins/openspec/hooks/tick-gate.mjs` with `DEVKIT_HOOK_LOG` set to a file in the session's
  scratchpad, then the same with the prompt naming a scratchpad folder that holds no
  `openspec/config.yaml` and session `real-2`. Save the commands, both outputs and the log under
  `proof/real-hook.txt`. Check: the first output is one JSON line with `"decision":"block"` and the
  reason of D-2 naming `/private/tmp` and the worktree's root; the second output is empty; the log
  holds one line, `real-1`, why `folder-mismatch`.
- [x] 1.5 Documents (design D-8; no test pins these sentences, design "Tests that pin the old
  behaviour"):
  `docs/openspec-flow.md`, paragraph **The conductor**: after the sentence ending "that says how to
  drive." insert, after one space, the sentence S-1 below.
  `plugins/openspec/README.md`, the `hooks/tick-gate.mjs` row: replace the text R-old with R-new.
  No ADR is edited (an accepted record is not edited by this change). The texts, each exactly as written
  between the double-backtick marks:
  S-1: `` A firing whose prompt names a project that chose devkit but that runs in another folder (a task runs in the folder of the session that created it) is refused there too, with one line naming both folders and telling you to delete the task in the app and type `/devkit roadmap` in a session of the project; a prompt naming a project that did not choose devkit gets no output. ``
  R-old: `` A prompt whose first line is not `devkit-roadmap-tick: <root>` of this project passes untouched; ``
  R-new: `` A firing whose prompt names a project that chose devkit, in a session outside that project, is refused with one line naming both folders; any other prompt whose first line is not `devkit-roadmap-tick: <root>` of this project passes untouched; ``
  Check: `python3 scripts/check.py` passes, and `grep -c
  "refused there too" docs/openspec-flow.md` and `grep -c "in a session outside that project"
  plugins/openspec/README.md` each print 1.
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct --concurrency=3 && python3 scripts/check.py`
  green (AC-1 to AC-6), saved as `proof/gate-1-direct.txt`; its `selected` lines and `suite:` line are
  one `pass` row of `evidence.md`.

## 2. Validation

- [x] 2.1 `openspec validate tick-firing-in-another-folder --type change --strict`, `claude plugin
  validate .` and `python3 scripts/gen-catalog.py --check` pass; outputs saved as
  `proof/validate.txt`.
- [x] 2.2 The touched test file alone on the final tree (AC-1 to AC-6): `env
  TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3
  plugins/openspec/hooks/tick-gate.test.mjs`, saved as `proof/tick-gate-alone.txt`. Check: every test
  passes, F1 to F6 among them.
- [x] 2.3 The proposed ADR (design D-8): `docs/adr/0051-tick-firing-in-another-folder.md` exists with the status `proposed`, `decisions.md` lists it, and `python3 scripts/check.py` passes; ADR 0004 and ADR 0044 are unedited (`git diff origin/main --stat -- docs/adr` names only the new file).
- [x] 2.4 Review round 1 nits: the `session` local in `gate` and a symlinked-alias test in `tick-gate.test.mjs`; the file alone passes (`proof/tick-gate-nits.txt`).
- [x] 2.9 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py`
  green (AC-1 to AC-6), saved as `proof/gate-own-files.txt`; its `selected` lines and `suite:` line are
  one `pass` row of `evidence.md` (the evidence gate, after the last base merge).

## Workflow follow-up

- The next real roadmap run whose task is created from a session outside the project shows the block
  in that session instead of silent ticks (dogfood; no criterion depends on it).
- Archive the change after the merge, as `ship-change` does in `merge` mode.
