<!-- devkit-stage proposal result=passed attempt=1 commit=e143d53b0b37d14975aad1bbaf699cfe8bd6ee72 -->
# Proposal

Change: `tick-firing-in-another-folder` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: `requirements.md`; the roadmap line in `openspec/roadmaps/coordinator.md`; the real run
of `helper-conductor`, round 5, 2026-11-30; `release.md`). Script: `devkit-lite`; the how is in
`design.md` (D-1 to D-9) and the steps in `tasks.md`. Plan base: `e143d53b` (the open commit, on
`0c9f6b57`); `origin/main` is at `a2dc26d0` (train 65), which touches none of the files this plan
edits but `docs/openspec-flow.md`, and that file only at lines 452 to 818, away from the paragraph
**The conductor** (line 310) (checked with `git diff HEAD...origin/main`); task 1.1 merges it before
phase 1.

## Why

A scheduled task runs in the folder of the session that created it. When that session was opened
outside the project, every firing of the roadmap's task reaches `plugins/openspec/hooks/tick-gate.mjs`
in the wrong folder, and `gate` returns nothing (its `sameFolder` check is false), so the prompt
reaches the model every five minutes, the tick does nothing, and no line says why. helper-conductor's
real run found this in round 5.

## What Changes

- `plugins/openspec/hooks/tick-gate.mjs`, function `gate`: the one condition
  `found === null || !sameFolder(found, root) || !optedIn(root)` is split. When the prompt's root is
  opted in (`optedIn(root)`) and the session's folder is not inside it (`found === null`, or
  `!sameFolder(found, root)`), the hook logs `block` with the reason `folder-mismatch` and prints
  `{"decision":"block","reason":...}` with one line naming the session's folder (`payload.cwd`, else
  `process.cwd()`) and the prompt's root, and saying to delete the task in the app and type
  `/devkit roadmap` in a session of the project. A root that is not opted in stays silent from any
  folder. The envelope, the real firing and the bare stored prompt take the same path. The D-33
  branch (a tag whose name is no task id of its root, reason `task-id-unread`) is not touched.
- `plugins/openspec/hooks/tick-gate.test.mjs`: the test that pins the old silence
  (`a first line naming another root, or a project that is not opted in, prints nothing`) is replaced
  by one test per condition (AC-1 to AC-6), negatives included; the helper `fire` gains an option for
  the hook process's own folder.
- `docs/openspec-flow.md`: one sentence in the paragraph **The conductor**.
- `plugins/openspec/README.md`: the row of `hooks/tick-gate.mjs` says a prompt naming another
  project "passes untouched", which this change makes false; the sentence is corrected.
- `docs/adr/0051-tick-firing-in-another-folder.md`: a new record, status `proposed` (accepted by the owner on 2026-12-06), no number (the delivery numbers it at the merge); written by the `adr-author` after the first review round, listed by `decisions.md`.
- `docs/adr/0004-devkit-per-project.md` is not edited (an accepted record). Its 2026-11-23 note says
  every other hook "still blocks nothing outside a devkit project"; this change makes that Context
  untrue for the tick's prompt hook, so the new ADR below records the exception. The Decision
  is unchanged.

Non-goals: the scheduled task's creation, its stored prompt and the task id rules; the D-33 branch,
including its own firing from another folder (it stays silent; see design D-6); any other hook,
`guard.mjs`, `run-file.mjs` and the project's `CLAUDE.md`; `scripts/test-map.json` (no file is added or
moved, design D-9).

## Acceptance criteria

- AC-1: a firing whose prompt names an opted-in root, fired from a folder inside another project, prints a block whose reason contains both folders and `/devkit roadmap`.
- AC-2: the same firing fired from a folder in no project prints that block too, naming the folder it fired in.
- AC-3: the block is the same for the envelope form and the bare form of the prompt.
- AC-4: a prompt naming a root that is not opted in prints nothing, from any folder.
- AC-5: with `DEVKIT_HOOK_LOG` set, the block writes one line with decision `block` and reason `folder-mismatch`.
- AC-6: a firing from the project's own folder, and a firing of a tag whose name is no task id of the root, behave as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: one ADDED requirement, "A firing in another folder is refused naming both
  folders", beside "A firing is read by its task's id or that id with the app's suffix", with one
  scenario per acceptance criterion (`specs/roadmap-conductor/spec.md`). It states that, for such a
  firing, it takes precedence over the sentence "Every other prompt, and any error, SHALL pass with no
  output" of "An empty tick is refused before the model", as D-33's requirement already narrows it.

## Impact

- Code: `plugins/openspec/hooks/tick-gate.mjs`, function `gate` only (one local `cwd`, the split
  condition, one new reason). No export, signature or other branch changes.
- Tests: `plugins/openspec/hooks/tick-gate.test.mjs` only. The tests that pin the old silence are
  listed in `design.md` ("Tests that pin the old behaviour"): one test is rewritten; every other
  test of the file and of `roadmap-loop-conductor.test.mjs` stays green unedited.
- Docs: `docs/openspec-flow.md`, `plugins/openspec/README.md`. No test pins the edited sentences (grep in `design.md`).
- Gate cost: the README and the flow page select their mapped tests in `--own-files` (the three
  `change-loop-compozy*` files, `test-suite.test.mjs`, `guard.test.mjs` and four more), so the
  evidence gate runs longer than the hook's tests alone (design, estimate).
- Release: `devkit-openspec` patch (`release.md`); no version, changelog line, CI pin or ADR number
  is edited by hand (ADR 0034).

## Dependencies

- Change `helper-conductor`, archived (`openspec/changes/archive/2026-11-30-helper-conductor/`):
  `tick-gate.mjs`, D-4 and D-33.
- No open decision is touched; no sibling in flight names `tick-gate.mjs` or its test at plan time.

## Exit criteria

- Phase 1 gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct --concurrency=3 && python3 scripts/check.py`, and `tick-gate.test.mjs` alone green.
- Evidence gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py`.
- `openspec validate tick-firing-in-another-folder --type change --strict` and `claude plugin validate .` pass.

## Decisions cited

- ADR 0044 (`docs/adr/0044-helper-conductor.md`), decision 2 (the tick's prompt hook recognises only
  its envelope) and its amendment of ADR 0004 (the hook acts only on its own envelope).
- ADR 0004 (`docs/adr/0004-devkit-per-project.md`), opt-in per project.
- ADR 0034 (release note at the merge), ADR 0036 and ADR 0037 (the selective gates).
- One new ADR, status `proposed` (accepted by the owner on 2026-12-06), `docs/adr/0051-tick-firing-in-another-folder.md`: it amends ADR 0004's note of 2026-11-23 and ADR 0044 decision 2 and records that the real run disproved the envelope-only-in-the-project premise (design D-8). The owner accepts it; the accepted records are not edited.

## Plan revision

Revision 2 (after review round 1): the plan gains the proposed ADR above (accepted by the owner on 2026-12-06) and drops "no new ADR" (design D-8). The coordinator approved it through the owner's delegation, in the words `siga com a opção 1, o ADR novo` (2026-12-06). The owner's acceptance of the ADR was still to come when this revision was written.
