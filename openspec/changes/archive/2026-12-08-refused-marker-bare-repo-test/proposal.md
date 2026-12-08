<!-- devkit-stage proposal result=passed attempt=1 commit=e327624466b03b8629d8072522a7795dede1358f -->
# Proposal

Change: `refused-marker-bare-repo-test` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `refused-marker-bare-repo-test` of
`openspec/roadmaps/train.md`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is
in [tasks.md](tasks.md), H-1 to H-6). Plan base: the branch at `e3276244`, opened on `main` at `39107512`
(train 96); the local `origin/main` is that same commit.

## Why

`refusedCommits` in `plugins/openspec/hooks/deliver-check.mjs` asks git for the common directory and the
working tree in one call, `git rev-parse --path-format=absolute --git-common-dir --show-toplevel`. In a bare
repository git prints the common directory, then fails on `--show-toplevel` (`fatal: this operation must be
run in a work tree`, exit 128); the seam's `git()` throws and its stdout is lost, so the reader answers `[]`
and a marker in the common directory holds nothing. No test runs that case, so the gap found by the
test-coverage review of `refused-marker-unwritable` stays green whatever the reader does.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs#refusedCommits`: the one `rev-parse` call becomes two, each in
  its own `try` (H-2). A failing `--git-common-dir` still gives `[]` (not a repository); a failing
  `--show-toplevel` (a bare repository) skips only the working tree's fallback folder
  `.claude/devkit-refused/` and keeps the common directory's markers. The judgement (reachable from the
  refs judged, on no remote-tracking ref), the `{ sha, lines }` result, its order, the errors and the hold
  (`blocked`, `why: refused-commit`) are unchanged. The comment above the function names the bare case.
- `plugins/openspec/hooks/refused-commit.test.mjs`: two tests (H-3). T1, a bare repository whose
  common-directory marker names a commit reachable from `HEAD` and on no remote, is listed with its lines
  (AC-1); red against the shared call, at the base before the fix and in a scratch edit after it (H-4). T2,
  a folder that is no repository, gives `[]` (AC-2): no existing assertion calls `refusedCommits` outside a
  repository (grep of every `refusedCommits(` call at the plan base, H-5).
- `.openspec.yaml` sets `skip_specs: true`; `release.md` releases `devkit-openspec` as a patch.

Non-goals: a marker fallback for a bare repository's missing working tree; any change to the commit agent,
its text or the marker format; the auto-merge hold (`refused-commit-auto-merge-on`); `scripts/test-map.json`,
since no file is added or moved (H-5).

## Acceptance criteria

- AC-1 `bare-repo-keeps-common-marker`: In a bare repository with a marker in its git directory for a commit reachable from `HEAD` and on no remote, `refusedCommits` returns that commit with its lines, so the push stays held; the test that says so is red when `--git-common-dir` and `--show-toplevel` share one `git rev-parse` call.
- AC-2 `not-a-repository-still-empty`: In a folder that is no repository, `refusedCommits` still returns `[]`.
- AC-3 `existing-hold-unchanged`: With a working tree, every judgement of `push-after-refused-commit` and `refused-marker-unwritable` is unchanged: their tests stay green.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The requirement "A commit the commit agent refused holds the delivery checker" of
`openspec/specs/change-delivery/spec.md` already says "A refusal marker is a file `<full sha>` in
`<git common dir>/devkit-refused/` or in `<git toplevel>/.claude/devkit-refused/` of the checkout judged";
nothing in it makes the first folder depend on a working tree. A bare repository's miss is the code failing
that SHALL, so the fix restores stated behaviour and no requirement text changes. The archived sibling
`refused-marker-unwritable` carried a delta because it changed that sentence (it added the second folder);
this change does not, so it sets `skip_specs: true` rather than restating the requirement unchanged.

## Impact

- Surfaces: `devkit-openspec` (`plugins/openspec/hooks/deliver-check.mjs`, one function, and its test
  file). No other pack, agent, skill or document changes. `deliver-check.mjs` gains no import (the two
  calls go through the same `git()` seam, ADR 0041 decision 1), so the three files consumer CI downloads
  stay three.
- Tests: at `--own-files --direct` the own files select the 16 `direct` entries of `deliver-check.mjs`
  (`refused-commit.test.mjs` among them) plus the map's five `scanners`; at `--own-files`, the 65 `files`
  entries of `deliver-check.mjs` plus the scanners. Grep at the plan base for the shared call's literal:
  only `deliver-check.mjs:380` holds it; `refused-commit.test.mjs:232` pins the commit agent's text and
  `git-seam.test.mjs:501` pins `run-file.mjs`'s own call, neither this reader (H-5).
- Decisions cited: ADR 0048 decisions 1 and 2, ADR 0055 decision 3 (both quoted in H-1), ADR 0041
  decision 1 (one git seam; the suite runs a fake git by default), ADR 0036 and ADR 0037 decision 5 (the
  gates' selections), ADR 0034 (the release note). No ADR is written or needed: the change restores what
  ADR 0048 and ADR 0055 already decided.
- Dependencies: `refused-marker-unwritable` (delivered,
  `openspec/changes/archive/2026-12-07-refused-marker-unwritable/`), which wrote the shared call. Overlap:
  `refused-commit-auto-merge-on` (in flight) edits the same test file and `deliver-check.mjs`;
  implementation starts only after the coordinator's `GO` and a merge of `origin/main` (task 1.1). Open
  decisions inherited: none.
- Exit criteria: the gates of tasks 1.5 and 2.2, each part its own `pass` row in `evidence.md`; the two red
  runs of tasks 1.2 and 1.4 recorded there; `openspec validate refused-marker-bare-repo-test --type change --strict`.
