<!-- devkit-stage proposal result=passed attempt=1 commit=8c90f4bb19f8261377add4cbc1c1b927ff44ec68 -->
# Proposal

Change: `refused-folder-not-staged` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), decision 1;
ADR 0004; ADR 0041; `release.md`). Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`,
H-1 to H-5). Plan base: the branch at `8c90f4bb` (`origin/main` at `39107512`, train 96).

## Why

ADR 0055 decision 1 says of the fallback marker the commit agent writes in the working tree: "It never
stages that file". Only the commit agent's text holds that line. `.claude/devkit-refused/` is not
ignored, so any other agent's `git add` (`git add -f`, `git add .claude`, a list taken from
`git status`) can stage a marker and commit it. The code-quality review of `refused-marker-unwritable`
found it (2026-12-07), and the ADR's review trigger names it: "a fallback marker gets staged or
committed". The guard already refuses `git add -A` and `git add .`; it does not look at the index when
a commit runs.

## What Changes

- The guard's `bash` hook (`plugins/openspec/hooks/guard.mjs`) refuses a `git commit` whose index holds
  a path under `.claude/devkit-refused/`. A new exported predicate, `stagedMarkerViolation(cmd, cwd)`,
  finds each `git commit` segment of the command, takes its directory as `testBranchViolation` does
  (`cd`, `-C`), and reads `git diff --cached --name-only` there through the git seam (ADR 0041). The
  reason is one English string, as every guard refusal, and names each staged marker path, the rule
  and the way out (`git restore --staged`).
- The rule applies only in a project opted in to the flow (ADR 0004), both the session's project (the
  existing check in `guardBash`) and the project the commit runs in. `DEVKIT_BYPASS=1` skips it, as
  every bash rule (the dispatch exits before `guardBash`). Whatever it cannot read is allowed: no git,
  a directory outside a repository, a failing `git diff`.
- The guard's head comment, the hook table of `plugins/openspec/README.md` and the gate table of
  `docs/openspec-flow.md` name the new refusal.
- Not edited: the commit agent `plugins/core/agents/commit-and-pr.md` and its generated seats,
  `deliver-check.mjs`, `.gitignore`, ADR 0055, `GIT_RULES`, `gitViolation`, `testBranchViolation`,
  every other message. No new ADR: the rule enforces ADR 0055 decision 1, which the change cites. No
  test file is added, so `scripts/test-map.json` is not edited.

Non-goals (from `requirements.md`): ignoring the folder in `.gitignore`; refusing `git add` at add
time; changing the commit agent's text; deleting stale markers; a rule for any other folder.

## Acceptance criteria

- AC-1: `staged-marker-refused` — A `git commit` whose index holds a path under `.claude/devkit-refused/` is refused by the guard with a reason naming the path; the test is red when the rule is removed.
- AC-2: `unstaged-marker-allowed` — The same path present but not staged does not stop a `git commit`.
- AC-3: `opt-out-allowed` — In a project that has not opted in to the flow, the same staged path is not refused.
- AC-4: `bypass-allowed` — With `DEVKIT_BYPASS=1` the same staged path is not refused.
- AC-5: `unreadable-allowed` — A working directory that is not a git repository (or where `git diff --cached` fails) does not refuse the commit.
- AC-6: `reason-names-path` — The refusal reason is English, as every guard refusal, and names the staged path and the rule.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `commit-attribution`: ADDED "The guard refuses a commit whose index holds a refusal marker", beside
  "The commit agent never stages a refusal marker" (`specs/commit-attribution/spec.md`).

## Impact

- devkit-openspec: the `bash` hook refuses a commit holding a refusal marker (`release.md`: patch).
- Repository: `plugins/openspec/README.md`, `docs/openspec-flow.md`, tests in
  `plugins/openspec/hooks/guard.test.mjs`.
- Projects: one more `git diff --cached --name-only` call per `git commit` command run through the
  Bash tool in an opted-in project; none for any other command.

Dependencies: none open. `refused-marker-unwritable` (archived 2026-12-07) delivered the fallback
marker. Overlap with in-flight changes (read on local refs, no fetch):
`guard-test-write-before-approval` (`origin/guard-test-write-before-approval`, requirements only)
edits `guard.mjs` and `guard.test.mjs`. Implementation merges `origin/main` first after the plan
approval (task 1.1), and the change that lands second merges the base and re-runs its evidence gate.

Exit criteria: the gates of `tasks.md` (phase 1: `node scripts/test-suite.mjs --own-files --direct`
and `python3 scripts/check.py`; phase 2, the evidence gate: `node scripts/test-suite.mjs --own-files`
and `python3 scripts/check.py`), the red and seam runs under `proof/`, and
`openspec validate refused-folder-not-staged --type change --strict`. No whole-suite run.

Decisions cited: ADR 0055 decision 1 (the marker is never staged); ADR 0004 (the guard acts only in an
opted-in project); ADR 0041 decision 1 (every git call through the seam); ADR 0034 decision 3 (the
release note; no task bumps a version); ADR 0036 and ADR 0037 decision 5 (the selective gates).
Open decisions inherited: none.

## Workflow follow-up

- Known limit, accepted: a commit run in a form the rule does not parse (after a pipe, inside
  `$(...)`, with `--git-dir` or `--work-tree`, through an alias or a script) is not judged; the commit
  agent's own text still refuses a staged marker.
- Known limit, accepted (review round 1, `reviews/code-quality-reviewer.md` F1): the rule reads the index when the command
  starts, so a marker staged by an earlier segment of the same command (`git add -f <marker> && git commit`), a tracked
  marker taken by `git commit -a` and a pathspec commit (`git commit -- <marker>`) are not judged; a marker staged by an
  earlier command is. The test `refused-folder-not-staged T7` pins it; refusing it needs add-time parsing, a non-goal here.
- Known limit, accepted: a staged deletion of a marker committed before this rule is refused too, since
  `git diff --cached --name-only` lists it; the owner removes it with `DEVKIT_BYPASS=1` or by hand.
