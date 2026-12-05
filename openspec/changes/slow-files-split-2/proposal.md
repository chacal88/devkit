<!-- devkit-stage proposal result=passed attempt=1 commit=129ed55dc1a170c1ddae03980884ca8e33054a81 -->
# Proposal

Change: `slow-files-split-2` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); the how is in [tasks.md](tasks.md), H-1 to H-9:
`devkit-lite` has no design stage). Plan base: the branch at `129ed55d`, opened on `origin/main` at
`d71e7644` (train 47); no fetch was made for this plan, so a sibling merged since is not seen here
(the conductor merges `origin/main` before the readiness round, `openspec/config.yaml`, proposal rules).

## Why

The direct tier of a change on `plugins/openspec/hooks/change-loop.mjs`
(`node scripts/test-suite.mjs --own-files --direct`) cannot end before its largest selected test file,
and four files of `plugins/openspec/hooks/` are the largest it selects: run alone today on an idle
14-core machine on the fake git, `change-loop-compozy.test.mjs` takes 214.1 s (219 tests),
`change-loop-declared.test.mjs` 124.4 s (74), `change-loop-remote-state.test.mjs` 107.3 s (243) and
`change-loop-remote.test.mjs` 107.5 s (40), and under the load of a second gate they took 380 to 289 s
(`openspec/changes/archive/2026-11-29-fast-suite/proof/gate-pair.txt`, closing section). Splitting them
at their section headings into parts of about 75 s alone lets the pool run the parts side by side, so
the phase gates of such a change get shorter with no test added, removed or changed.

## What Changes

- The four files are split at their section headings into nine parts (H-2), each run alone expected at
  47 to 78 s from the per-test durations of today's runs: `change-loop-compozy.test.mjs` (kept: it holds
  the pin test `change-loop docs: the design records the answers`), `change-loop-compozy-record.test.mjs`,
  `change-loop-compozy-triage.test.mjs`, `change-loop-declared-ends.test.mjs`,
  `change-loop-declared-rounds.test.mjs`, `change-loop-remote-state-budget.test.mjs`,
  `change-loop-remote-state-locate.test.mjs`, `change-loop-remote-worker.test.mjs` and
  `change-loop-remote-jira.test.mjs`. The other three original files are deleted. No section is above
  120 s alone, so no section is cut between two tests.
- The top-level helpers two parts of one file share move, unchanged but for `export`, into three new
  modules: `change-loop-compozy-fixtures.mjs`, `change-loop-declared-fixtures.mjs` and
  `change-loop-remote-state-fixtures.mjs` (H-3). The two parts of `change-loop-remote.test.mjs` share no
  helper of the file; the existing `change-loop-remote-fixtures.mjs` stays as it is but for its header.
- `scripts/test-map.json` names the parts in `slow`, in every `files` list and in the `direct` entry of
  `change-loop.mjs`, and gets a key for each new fixtures module (H-4). Every list keeps the tests it
  selected before, as parts, except the keys of the two live documents, which list the parts that read
  them.
- The tests that pin the split stems name the parts: the stem lists of
  `plugins/openspec/hooks/test-suite.test.mjs` (H-5). `openspec/config.yaml` `devkit.delivery.live`
  names the parts that read the live documents (H-6). Comments that name a split file as a fact of the
  tree name the part (H-7).
- Nothing else changes: no product script, no test name, no test body, no ADR, no spec, no skill, no
  agent, `CLAUDE.md` untouched. `CONTRIBUTING.md` and `docs/openspec-flow.md` change only in the
  whole-suite figure they state, about 6 to about 8 minutes, from the two whole runs of task 2.3 (H-8c;
  the base already took 433.5 s); the direct pair of task 2.2 left the direct figure as it was.
  `openspec/roadmaps/train.md` changes only a split file's name in one line.

Non-goals:

- `change-loop-guard-modes.test.mjs` (175.1 s under load in the fast-suite run) is not split; after this
  change it, or a scanner the direct tier always adds (`guard.test.mjs`), is expected to be the largest
  selected file of the direct tier, so the pair figure of AC-4 may stay above 150 s.
- The runner, the git seam and the direct tier's selection rules (requirements.md, Out of scope).
- Making the direct pair meet a number: AC-4 records it; above 180 s it becomes a roadmap follow-up line.
- The hub keys' precision per part (which part reaches which hub): every key that listed a split file
  lists all its parts, as the file stood for all of them.

## Acceptance criteria

- AC-1 `parts-under-two-minutes` — every part of the four files, run alone on an idle machine on the
  fake git (`node scripts/test-suite.mjs <part>`), takes at most 120 s, and the evidence states the
  measured seconds of every part.
- AC-2 `same-tests-per-file` — for each of the four original files, the sorted test names of its parts
  equal the sorted test names of the file at the base and the counts are equal; the evidence holds one
  proof row per original file.
- AC-3 `map-names-the-parts` — `scripts/test-map.json` (`files`, `slow`, `direct`), the tests that pin the
  split stems and `openspec/config.yaml` `devkit.delivery.live` name the parts, and
  `node scripts/test-suite.mjs --own-files` passes.
- AC-4 `direct-pair-measured` — the direct pair is measured as
  `openspec/changes/archive/2026-11-29-fast-suite/proof/gate-pair.txt` did (two `--own-files --direct`
  runs of probe worktrees, 2 s apart, under the whole-suite lock, fake git, load recorded before and
  after), and the evidence records the seconds and the largest selected file; a figure above 180 s does
  not block and becomes a roadmap follow-up line.
- AC-5 `no-behaviour-change` — no behaviour changes: no product script changes and no test is renamed,
  removed or has its body changed; only tests are moved, shared helpers extracted and the names that
  point at them updated.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change moves tests between files and edits the map that selects them; no requirement of a
capability changes, so `.openspec.yaml` sets `skip_specs: true`. The capability that names
`change-loop-compozy.test.mjs` (`openspec/specs/reviews-check/spec.md`, the pin-test requirement) keeps
its text: the part that holds the pin test keeps that file name.

## Impact

- `plugins/openspec/hooks/`: nine part files (one kept name, eight new), three original files deleted,
  three new fixtures modules; comment lines of `change-loop-remote-fixtures.mjs`, `test-fixtures.mjs`,
  `status-line.test.mjs` and `change-state-stages.test.mjs`; stem lists of `test-suite.test.mjs`.
- `scripts/test-map.json`: `slow`, the `files` lists that name a split file, the `direct` entry of
  `change-loop.mjs`, three new `files` keys.
- `openspec/config.yaml`: the `devkit.delivery.live` command line only.
- `CONTRIBUTING.md` and `docs/openspec-flow.md`: the whole-suite figure, about 6 to about 8 minutes (task
  2.3, H-8c).
- `openspec/roadmaps/train.md`: the file name in the `suite-tmpdir-symlink` line.
- Packs: none released (`release.md`, `packs: []`): the edited files are tests, fixtures and repository
  configuration; no shipped behaviour changes.
- Dependencies: fast-suite (archived 2026-11-29) made the direct tier, the `direct` key and the scanner
  rule this change edits (ADR 0037); git-seam-tests made the fake git the default (ADR 0041), which
  today's baseline ran on. No open decision is touched.
- Decisions cited, all read: ADR 0026 (the suite by file, each file in its own process), ADR 0027 and
  ADR 0030 (the pin test lives in `change-loop-compozy.test.mjs`, which this change keeps), ADR 0036
  (`--own-files`), ADR 0037 (the direct tier and the runner's pace; it stays as written), ADR 0041 (the
  fake git). No new ADR.

Exit criteria: the phase gate `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
(task 1.8), the evidence gate `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`
(task 2.5), the two whole-suite runs of `CONTRIBUTING.md` (a change to a fixtures module, task 2.3), and
`openspec validate slow-files-split-2 --type change --strict`.
