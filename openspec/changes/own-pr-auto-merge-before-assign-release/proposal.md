<!-- devkit-stage proposal result=passed attempt=1 commit=919244aec9926e02fc1487b46b0b51dd9159c0ab -->
# Proposal

Change: `own-pr-auto-merge-before-assign-release` · Script: `devkit-lite` (no `design.md`: the how is in
[tasks.md](tasks.md), H-1 to H-8) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), A1 to A9; [release.md](release.md); the roadmap line found by
`coordination-cleanup`). Plan base: the branch at `919244ae`, opened on `main` at `fa8008fd` (train 128);
no fetch was made for this plan.

## Why

A change's own pull request (one not boarded on a train) whose auto-merge is turned on before the loop
answers `assign-release` merges with its release unassigned: PR 270 left an unnumbered ADR on `main` and
no version bump, and `scripts/check.py` failed there until PR 271. Nothing in the shell hook stops a
`gh pr merge` that runs ahead of the release step.

## What Changes

- `plugins/openspec/hooks/guard.mjs`, `guardBash`: a new rule on every `gh pr merge` segment, with and
  without `--auto`, in a project that opted in and names `devkit.release_tag`. The guard reads the pull
  request with `gh pr view` from the segment's folder. It finds the changes whose
  `openspec/changes/<id>/` the head changes against `origin/<base>` and that hold `release.md` at the
  head. It judges each change's release at the head on GitHub (`headRefOid`), with the reader the
  delivery checker uses (`releaseStateAt` of `deliver-check.mjs`, imported dynamically as the train-record
  check imports it). One predicate decides: the merge passes only when the state is `assigned` and
  `current`. Otherwise it is refused (exit 2) with a reason that names the change, the state
  (`unassigned`, `stale`, `edited by hand`, `cannot be computed`) and the release step's command
  `release-merge.mjs --assign --base <base>`.
- **The scope of the refusal.** For a release it can read, it holds only while that release is not assigned and
  current (unassigned, stale, edited by hand or not computable); inputs it cannot read refuse too. Once the release is assigned and current at the pull request's head, the rule adds nothing,
  and the guard's existing rules decide as they do today.
- **From review round 1.** A change whose `release.md` the merge base already holds was delivered and is
  not judged, so a further pull request of it (a tick, a retro) merges. A pull request whose repository owner
  and name no remote of the clone names is not judged; the host is not compared. In a project with `devkit.delivery.train` the reason names
  boarding first and `--assign` for a change delivered alone (ADR 0034 decision 1, ADR 0022 decision 10).
  Short options are read attached, with `=` and grouped. A head with no merge base is refused, naming no
  change.
- **Inputs it cannot read refuse the merge**, one label each: the pull request view failed, its head
  commit is not fetched, `release.md` at the head cannot be parsed, `origin/<base>` is missing.
  `--disable-auto` passes in each case. This follows the direction of ADR 0058 and of the `shell-writes`
  patch rule ("A patch whose files cannot be read is refused while product code is closed"). ADR 0058
  itself decides only an uncaught crash: its decision 1 reads "In `bash` mode, a crash of `guardBash`
  blocks the command (exit 2) when the session's project adopted devkit, or when adoption cannot be
  told", and its consequences add "a hook timeout, or a `guard.mjs` that fails to load, never reaches the
  dispatch's catch and is not covered by this record". This rule is on the guard's own side of that line:
  a read the rule catches and turns into its own refusal. It is not a lock of ADR 0011, whose locks keep
  failing open on their own reads.
- **The rule can refuse a merge another session runs.** It judges the command, not the session: any
  session or agent in the project (a coordinator, a tick, the owner's own session) that runs
  `gh pr merge` on a change's pull request with an unassigned or stale release is refused. These still
  pass: `gh pr merge <n> --disable-auto`; the merge of a train's pull request (head `train/<n>`), both the
  train loop's `gh pr merge <n> --auto --merge --match-head-commit <head>` and its direct
  `gh pr merge <n> --merge --match-head-commit <head> --body <text>`; an archive pull request, whose head
  holds no `openspec/changes/<id>/release.md`; a pull request to the test branch of the two-PR model
  (`devkit.delivery.test_branch`, ADR 0018), which merges before the release step; a change with no
  `release.md`; a project that names no `devkit.release_tag` or did not adopt devkit; and, once the
  release is assigned and current, the ship-change skill's `enable-auto-merge` command. A note with
  `packs: []` and no ADR is assigned at once, but is refused as stale once `origin/<base>` moves past
  it, as row N6 answers `assign-release` then.
- **Out of scope:** a merge made through `gh api` (GraphQL or REST), the GitHub web UI, and any session
  without the plugin. They are not judged. The change loop, the train loop, `deliver-check --ci`, the
  `devkit-reviews` check and the old rule of a change with no `release.md` do not change (A1, A3).
- `docs/openspec-flow.md`: one row of "The gates" names the rule, its scope and what passes.
- A new test file, `plugins/openspec/hooks/guard-pr-merge.test.mjs`, listed in `scripts/test-map.json` in
  the same commit.

Non-goals: no ADR, no edit of an accepted ADR, no change to `deliver-check.mjs`, `release-merge.mjs`,
`train-loop.mjs`, `change-loop.mjs`, any skill, `hooks.json`, any fixtures module, `CLAUDE.md` or
`openspec/standing-answers.md`. Numbering an ADR or bumping a version stays the delivery's job.

## Acceptance criteria

- AC-1: `unassigned-merge-refused` in a project that names `devkit.release_tag`, `gh pr merge` with and without `--auto` on the pull request of a change whose `release.md` release is unassigned at the pull request's head is blocked by the shell hook, and the reason names the change, the state and the release step's command (`release-merge.mjs --assign --base <base>`).
- AC-2: `stale-merge-refused` the same merge is blocked when the release is assigned but `origin/<base>` has moved since, and when the release lines were edited by hand.
- AC-3: `assigned-merge-passes` with the release assigned and current at the pull request's head the rule adds no refusal, even when the local HEAD differs; with the assignment only local and not pushed, the merge is blocked.
- AC-4: `untouched-merges-pass` `gh pr merge --disable-auto`, a change with no `release.md`, a project with no `devkit.release_tag`, a project that did not adopt devkit and a train's pull request (`train/<n>`, the train loop's `--auto --merge --match-head-commit` command) are not blocked by the rule.
- AC-5: `named-merge-judged` a merge naming the pull request by number or branch from another checkout of the project gets the same verdict as one run in the change's own worktree.
- AC-6: `unreadable-input-refused` each of the four unreadable inputs of A8 blocks the merge with its own reason, and `--disable-auto` still passes in each.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: six ADDED requirements. A change's pull request merges through the shell only with
  its release assigned and current. The merges the rule leaves alone. A delivered change and another
  repository's pull request are not judged. The rule reads only the words of the merge command. A merge
  named from any checkout is judged by the pull request's head. An input the rule cannot read refuses the
  merge, naming the input.

## Impact

- Surfaces: `plugins/openspec/hooks/guard.mjs` (pack `devkit-openspec`, a patch), `docs/openspec-flow.md`
  (one table row), `scripts/test-map.json` (the new test file under four lists), `plugins/openspec/hooks/test-suite.test.mjs` (two pinned lists), the new
  test file.
- Cost: each `gh pr merge` the rule judges makes at most one `gh pr view` call, bounded at 6 seconds inside the
  hook's 10-second budget (`hooks.json`), and local git reads; it fetches nothing (A6).
- Tests: the evidence gate selects 76 test files for `guard.mjs`, `docs/openspec-flow.md` and
  `scripts/test-map.json` on the plan base's map (computed with the runner's `selectTests`), plus the new
  file and its scanners. The tests that pin what changes are listed in [tasks.md](tasks.md), H-7.
- Decisions cited: ADR 0003 (the archive pull request's auto-merge, untouched), ADR 0004 (opted-in
  projects only), ADR 0011 (the locks keep failing open), ADR 0018 (the two-PR test branch), ADR 0022 (a
  train's pull request), ADR 0034 decision 1 (`assign-release` is the last step before
  `enable-auto-merge`), ADR 0036 and ADR 0037 (the map and `--own-files`), ADR 0041 (git through the
  seam, the fake git by default), ADR 0052 (the short script's plan approval), ADR 0058 (direction only).
- Dependencies: `coordination-cleanup` (archived on the base, the roadmap line's `after:`) and
  `release-at-merge` (`releaseStateAt`, on the base). Open decisions inherited: none.

Exit criteria: the evidence gate `node scripts/test-suite.mjs --own-files --concurrency=3` and
`python3 scripts/check.py` green, each its own `pass` row in `evidence.md`;
`node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` green (a new test file under
`plugins/`); `openspec validate own-pr-auto-merge-before-assign-release --type change --strict` passes.
