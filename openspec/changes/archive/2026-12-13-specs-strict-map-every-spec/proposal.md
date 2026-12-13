<!-- devkit-stage proposal result=passed attempt=1 commit=c49e52b2806cea2e741c6787093f51981ab86f3e -->
# Proposal

Change: `specs-strict-map-every-spec` · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap lines `specs-strict-map-every-spec` of
`openspec/roadmaps/train.md`, `ship-change-skill-reader-map`, `nested-run-root-macos-tmpdir`,
`plan-tmpdir-folder-created` and `plan-rules-not-code` of `openspec/roadmaps/suite.md`,
`plan-names-not-line-numbers` and `evidence-writer-isolated-worktree` of `openspec/roadmaps/coordinator.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1
to H-9). Plan base: the branch at `c49e52b2`, opened on `main` at `9e941496` (train 136); no fetch was made
for this plan.

## Why

`scripts/test-map.json` maps 15 of the 29 canonical specs to `plugins/openspec/hooks/specs-strict.test.mjs`,
so a long requirement added to one of the other 14, or to a new spec, is caught only by a whole-suite run;
nothing pins that every spec stays mapped. The owner widened the change to six open lines on the same two
surfaces, the test map and the planner's text: the map key of the `ship-change` skill misses 12 of the
suite tests that read the skill (`guard.test.mjs` among them); `CONTRIBUTING.md` and the planner name a
short `TMPDIR` folder as fitting on macOS, where `/tmp` and `/var/tmp` resolve under `/private` and no
folder there fits the 11 bytes a nested run root leaves; the planner does not say a task creates its
`TMPDIR` folder first, nor that a predicate goes into a plan as a rule with test rows rather than code; the
tasks rules allow edits named by line number; and the evidence writer's brief carries no shell route when
the Write tool refuses `evidence.md`.

## What Changes

- `scripts/test-map.json` (H-1, H-2): the 15 exact keys `openspec/specs/<capability>/spec.md` become one
  folder key `openspec/specs/` listing only `specs-strict.test.mjs`; the key
  `plugins/openspec/skills/ship-change/SKILL.md` gains the 12 suite tests that read the skill and are not
  listed. No other key changes.
- `plugins/openspec/hooks/test-map-skills.test.mjs` (H-3): three tests fail, naming the spec and the tier,
  when a canonical spec, or the spec of a capability not yet made, does not select `specs-strict.test.mjs`,
  and when an edit of the map stops selecting this file.
- `plugins/openspec/hooks/test-map-documents.test.mjs` (H-4): two tests fail, naming the test, when a suite
  test reads the `ship-change` skill and the skill's key leaves it out. The file is one of the map's
  `scanners`, so a test file that starts reading the skill selects the pin too.
- `CONTRIBUTING.md` (H-5): the nested run root sentence says which folders fit on Linux and that on macOS no
  folder under `/tmp` or `/var/tmp` does, with the real bytes; the test `suite-tmpdir-nested-root AC-3 T-5`
  of `test-suite.test.mjs` pins it.
- `plugins/core/agents/change-planner.md`, its generated seat and its installed copy (H-6, H-7): the `TMPDIR`
  sentence says the task creates the folder before the command and that the real path counts, with the macOS
  bytes; a new bullet **A rule, not code.** asks for a predicate as a rule in words with its test rows, odd
  inputs included, never a code block to copy. Pinned in `deliver-check-records.test.mjs` (the existing
  `plan-short-tmpdir AC-1 AC-2 T1`, extended, and one new test).
- `plugins/openspec/skills/ship-change/SKILL.md` (H-8): the `verify` row's brief gives the evidence writer
  the shell route, one quoted heredoc to the same `evidence.md` path, never another folder, as the review
  writers' prompt does. Pinned by one new test in `guard.test.mjs`.
- `openspec/config.yaml` (H-9): one tasks rule, a task names an edit by `file#function`, message key or test
  name, never by line number.
- A spec delta for `stage-deliverables` (three ADDED requirements) and `release.md`.

Non-goals: no change to `scripts/test-suite.mjs` or to any canonical spec's text; no other map key; no
reader pin for the other skill keys (a follow-up the retro may propose); no new runner rule that would make a
folder fit on macOS; `plugins/core/agents/pr-verifier.md` keeps its text (the route goes in the brief, as the
line asks); the tick of each absorbed roadmap line at the archive is workflow, not a criterion.

## Acceptance criteria

- AC-1 `every-spec-selects-strict` — for every `openspec/specs/<capability>/spec.md` of the repository, and for the spec of a capability that does not exist yet, the selection of `--own-files` over the repository's map holds `plugins/openspec/hooks/specs-strict.test.mjs`.
- AC-2 `pin-names-the-left-out-spec` — a test of the suite fails and names the spec when a canonical spec no longer selects `specs-strict.test.mjs` (the folder key removed, or an exact key of that spec that lists other tests only), and an edit of `scripts/test-map.json` selects that test.
- AC-3 `no-other-selection-change` — the 15 specs mapped today select what they selected before, and no behaviour of `scripts/test-suite.mjs` changes.
- AC-4 `ship-change-skill-readers-selected` — `files["plugins/openspec/skills/ship-change/SKILL.md"]` of `scripts/test-map.json` lists `plugins/openspec/hooks/guard.test.mjs`, and a test of the suite fails when a suite test reads that skill (by its path, its two quoted parts, a call on its name, or a call of the exported helper `shipSkill(`) and the key leaves it out (line `ship-change-skill-reader-map`).
- AC-5 `no-macos-short-folder-claim` — the sentence of `CONTRIBUTING.md` on the nested run root and the short folder `plugins/core/agents/change-planner.md` names are true on macOS and Linux: a named folder has a real path within the 11 bytes on both, or the text says no such folder exists under `/var/tmp` on macOS (line `nested-run-root-macos-tmpdir`).
- AC-6 `planner-creates-the-tmpdir` — the `TMPDIR` sentence of `plugins/core/agents/change-planner.md` and its kit copies says the plan creates the folder before the command, pinned by the existing test (line `plan-tmpdir-folder-created`).
- AC-7 `planner-asks-rules-not-code` — the planner's text and its kit copy ask for a predicate as a rule with its test rows, odd inputs included, not as a code block, and a test asserts the text says so (line `plan-rules-not-code`).
- AC-8 `plan-names-edits-not-lines` — the tasks rules of `openspec/config.yaml` say a plan names an edit by `file#function`, message key or test name, never by line number (line `plan-names-not-line-numbers`).
- AC-9 `evidence-writer-shell-route` — the evidence writer's brief carries the shell route to the one path `evidence.md` for a session isolated in another worktree, with a test (line `evidence-writer-isolated-worktree`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stage-deliverables`: three ADDED requirements: the plan creates its `TMPDIR` folder before the command
  and counts the real path (AC-5, AC-6); the plan states a predicate as a rule with its test rows (AC-7);
  the evidence writer's brief names a shell route to the same `evidence.md` (AC-9). The capability already
  holds the planner's `TMPDIR` rule and the evidence stage's rules, so the new text of the planner and of
  the brief is spec-level behaviour. The requirements put a spec delta out of scope for the first line
  only; the owner's widening replaces that item where it disagrees (requirements.md, Assumptions).
  AC-1 to AC-4 and AC-8 change repository data and documents, which no capability specifies.

## Impact

- Surfaces: `scripts/test-map.json` (13 lines added, 43 removed); five suite test files
  (`test-map-skills`, `test-map-documents`, `deliver-check-records`, `test-suite`, `guard`); `CONTRIBUTING.md`;
  `openspec/config.yaml`; the `devkit-core` agent `change-planner`; the `devkit-compozy` seat
  `templates/agents/change-planner/AGENT.md`; the installed `.compozy/agents/change-planner/AGENT.md` and
  `.compozy/kit-manifest.json` (written by `gen-agents.mjs`); the `devkit-openspec` skill `ship-change`.
- Selection after the change: an edit of any file under `openspec/specs/` selects `specs-strict.test.mjs`
  (an archive PR that applies a delta now runs it for every spec); an edit of the `ship-change` skill
  selects 20 tests instead of 8, 10 of the 12 added being in `slow`.
- Gates: the phase 1 gate selects 7 test files, the evidence gate 54 (32 in `slow`), both read from the
  planned map (tasks.md, H-10).
- Decisions cited: ADR 0026 (one process per test file, the run root), ADR 0034 (the release note),
  ADR 0036 (the map and `--own-files`), ADR 0037 decision 5 (the direct tier and the scanners), ADR 0041
  (the fake git by default), ADR 0052 (the short script's plan approval). No ADR is written or changed.
- Dependencies: `specs-strict-validation` (archived 2026-12-12, brought the 15 keys and the test),
  `plan-short-tmpdir` (archived 2026-12-12, the `TMPDIR` sentence and its test),
  `review-writer-isolated-worktree` (archived 2026-12-07, the route the brief copies).
- Open decisions inherited: none.

Exit criteria: each part of both gates green, each its own `pass` row in `evidence.md`
(`env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --own-files --direct --concurrency=3` at phase 1,
the same without `--direct` at the evidence gate, each with `python3 scripts/check.py`,
`node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `python3 scripts/gen-catalog.py --check`);
the red runs and the mutation runs saved under `proof/`; `openspec validate specs-strict-map-every-spec
--type change --strict` passes.
