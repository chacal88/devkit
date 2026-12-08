<!-- devkit-stage proposal result=passed attempt=3 commit=f3a762378ec77b818120b26a9fe356f74165cbab -->
# Proposal

Change: `refused-folder-not-staged` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), decision 1;
ADR 0004; ADR 0041; `release.md`). Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`,
H-1 to H-5; amended after review round 1). Plan base: the branch at `8c90f4bb` (`origin/main` at `39107512`, train 96); amended at
`f704d6c4` (`origin/main` merged at `a6beec3a`, train 99).

## Why

ADR 0055 decision 1 says of the fallback marker the commit agent writes in the working tree: "It never
stages that file". Only the commit agent's text holds that line. `.claude/devkit-refused/` is not
ignored, so any other agent's `git add` (`git add -f`, `git add .claude`, a list taken from
`git status`) can stage a marker and commit it. The code-quality review of `refused-marker-unwritable`
found it (2026-12-07), and the ADR's review trigger names it: "a fallback marker gets staged or
committed". The guard already refuses `git add -A` and `git add .`; it does not look at the index when
a commit runs.

## What Changes

- The guard's `bash` hook (`plugins/openspec/hooks/guard.mjs`) refuses a Bash command holding a
  `git commit` that would take a path under `.claude/devkit-refused/`. One exported predicate,
  `stagedMarkerViolation(cmd, cwd)`, reads each `git add` and `git commit` segment of the command and
  takes its directory as `testBranchViolation` does (`cd`, `-C`). Only when the command holds a
  `git commit` segment, it refuses, in this order:
  1. the index: `git diff --cached --name-only` in a commit's directory lists a marker (a marker staged
     by an earlier Bash call);
  2. the command's text: a `git add` segment (any flags) or a `git commit` segment (after `--` or as a
     plain argument, an option's value excluded) has a pathspec that, resolved from the segment's
     directory against the repository's top (so a leading `./` and a trailing `/` drop out), is
     `.claude`, `.claude/devkit-refused` or a path under it (review round 1, F1). A token wholly
     wrapped in matching quotes, with no `$`, backtick, glob character, whitespace, quote, backslash
     or shell operator inside, is read as its content (`".claude"`, `'.claude/devkit-refused/<sha>'`):
     the guard's `sanitize` blanks quoted text, so `commandSegments` gains an optional third
     parameter, the cleaning function, and the predicate passes a new `plainQuotesKept`, which removes
     here-documents, unwraps those tokens and blanks every other quoted text as `sanitize` does;
  3. a tracked marker: a `git commit` with `-a` or `--all` (folded too, `-am`) when
     `git ls-files -- .claude/devkit-refused/` at the repository's top lists one (review round 1, F1).
  Every git read goes through the seam (ADR 0041). Each reason is one English string of the same shape
  ("a refusal marker is staged..."), as every guard refusal, naming the paths, the rule and the way out.
- The rule applies only in a project opted in to the flow (ADR 0004), both the session's project (the
  existing check in `guardBash`) and the project each segment runs in. `DEVKIT_BYPASS=1` skips it, as
  every bash rule (the dispatch exits before `guardBash`). Whatever it cannot read is allowed: no git,
  a directory outside a repository, a failing `git diff`, `git rev-parse` or `git ls-files`.
- The guard's head comment, the hook table of `plugins/openspec/README.md` and the gate table of
  `docs/openspec-flow.md` name the refusal.
- Not edited: the commit agent `plugins/core/agents/commit-and-pr.md` and its generated seats,
  `deliver-check.mjs`, `.gitignore`, ADR 0055, `GIT_RULES`, `gitViolation`, `testBranchViolation`,
  `sanitize`, `withoutHeredocs`, every other message; `commandSegments` only gains its optional
  third parameter, its two-argument callers unchanged. No new ADR: the rule enforces ADR 0055 decision 1, which the
  change cites. No test file is added, so `scripts/test-map.json` is not edited.

Non-goals (from `requirements.md`): ignoring the folder in `.gitignore`; refusing `git add` at add
time outside a command that commits; changing the commit agent's text; deleting stale markers; a rule
for any other folder.

## Acceptance criteria

- AC-1: `staged-marker-refused` — A `git commit` whose index holds a path under `.claude/devkit-refused/` is refused by the guard with a reason naming the path; the test is red when the rule is removed.
- AC-2: `unstaged-marker-allowed` — The same path present but not staged does not stop a `git commit`.
- AC-3: `opt-out-allowed` — In a project that has not opted in to the flow, the same staged path is not refused.
- AC-4: `bypass-allowed` — With `DEVKIT_BYPASS=1` the same staged path is not refused.
- AC-5: `unreadable-allowed` — A working directory that is not a git repository (or where `git diff --cached` fails) does not refuse the commit.
- AC-6: `reason-names-path` — The refusal reason is English, as every guard refusal, and names the staged path and the rule.
- AC-7: `same-command-add-refused` — A command that holds a `git commit` segment is refused when one of its `git add` segments (any flags) has a pathspec under `.claude/devkit-refused/`, with a reason naming the path and the rule; `git add a.txt && git commit` is still allowed.
- AC-8: `folder-pathspec-refused` — The same holds for a `git add` pathspec that, normalized (leading `./` and trailing `/` dropped), is `.claude` or `.claude/devkit-refused`; `.claude/settings.json` and `.claude-other` are allowed.
- AC-9: `commit-pathspec-refused` — A `git commit` segment with such a pathspec, after `--` or as a plain argument, is refused; an option's value (`-m <the marker path>`) and another pathspec are allowed.
- AC-10: `commit-all-tracked-refused` — A `git commit` with `-a`/`--all` (folded too, `-am`) is refused when `git ls-files -- .claude/devkit-refused/` in the commit's directory lists a tracked marker; with none tracked it is allowed, and a commit without `-a` is not judged by this read.
- AC-11: `add-alone-allowed` — A command with no `git commit` segment is not refused by this rule, whatever its `git add` stages.
- AC-12: `unparsed-pathspec-allowed` — A pathspec reached through a variable, a glob or `$(...)`, a quoted token whose content holds `$`, a backtick, a glob character (`*?[`), whitespace or a shell operator, and a token only partly quoted are not judged from the command's text (a declared limit); the index read still refuses the next commit command once the marker is staged.
- AC-13: `plain-quoted-pathspec-refused` — A pathspec token wholly wrapped in matching single or double quotes, with no `$`, backtick, glob character, whitespace or shell operator inside, is read as its content: `git add ".claude" && git commit` and `git add '.claude/devkit-refused/<sha>' && git commit` are refused, naming the content; `git add "a.txt" && git commit` and a quoted `-m` value are allowed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `commit-attribution`: ADDED "The guard refuses a commit that would take a refusal marker", beside
  "The commit agent never stages a refusal marker" (`specs/commit-attribution/spec.md`).

## Impact

- devkit-openspec: the `bash` hook refuses a commit that would take a refusal marker (`release.md`:
  patch).
- Repository: `plugins/openspec/README.md`, `docs/openspec-flow.md`, tests in
  `plugins/openspec/hooks/guard.test.mjs`.
- Projects: in an opted-in project, a Bash command holding a `git commit` costs one
  `git diff --cached --name-only` per commit segment, one `git rev-parse --show-toplevel` per `git add`
  or `git commit` segment that names a pathspec (or a commit with `-a`), and one `git ls-files` per
  commit with `-a`; a command with no `git commit` costs no git call.

Dependencies: none open. `refused-marker-unwritable` (archived 2026-12-07) delivered the fallback
marker. Overlap with other changes (read on local refs, no fetch):
`guard-test-write-before-approval` was planned to edit `guard.mjs` and `guard.test.mjs`; it is merged
on `origin/main` (train 100, `ee5eec8f`), and from `a6beec3a` to `ee5eec8f` it changed neither file
(only `docs/openspec-flow.md` changed among this change's files). Task 2.1 merges the base again
before the evidence gate.

Exit criteria: the gates of `tasks.md` (phase 1: `node scripts/test-suite.mjs --own-files --direct`
and `python3 scripts/check.py`; phase 2, the evidence gate: `node scripts/test-suite.mjs --own-files`
and `python3 scripts/check.py`), each run again on the round-1 rule (the runs of the first delivery,
at `649da158`, judge the index-only rule and do not count), the red, seam and real runs under
`proof/`, and
`openspec validate refused-folder-not-staged --type change --strict`. No whole-suite run.

Decisions cited: ADR 0055 decision 1 (the marker is never staged); ADR 0004 (the guard acts only in an
opted-in project); ADR 0041 decision 1 (every git call through the seam); ADR 0034 decision 3 (the
release note; no task bumps a version); ADR 0036 and ADR 0037 decision 5 (the selective gates).
Open decisions inherited: none.

## Workflow follow-up

Accepted limits (declared; each pinned by a test where one is named):

- A pathspec the command's text does not give literally is not judged from the text: one reached
  through a variable (`git add $M`), a glob that does not begin with `.claude/devkit-refused/`
  (`git add .c*`; `.claude/devkit-refused/*` is refused), `$(...)`, a quoted token whose content holds
  `$`, a backtick, a glob character (`*?[`), whitespace or a shell operator (`"$M"`,
  `".claude/devkit-refused/*"`, `".claude/a b"`), a token only partly quoted
  (`".claude"/devkit-refused`), pathspec magic (`:/`, `:(top)`) or `--pathspec-from-file`. A plain
  quoted token (`".claude"`) is read as its content and refused (AC-13, T14). The marker such a
  pathspec stages is in the index for the next commit command, which the index read refuses (T12).
- A `git add` in a separate Bash call: covered by the index read when the commit runs (T1).
- A pathspec naming the repository's top other than `.` (`git add ./`, an absolute path to the top)
  and `git add -u` with a tracked marker are not judged from the text; `git add .` and `git add -A`
  stay refused by `GIT_RULES`, and a tracked marker is refused under `git commit -a` (T10).
- A commit run in a form the rule does not parse (after a pipe, inside `$(...)`, with `--git-dir` or
  `--work-tree`, through an alias or a script) is not judged; the commit agent's own text still
  refuses a staged marker.
- `git add .claude` in a command that commits is refused even when the tree holds no marker, and an
  add in one repository and a commit in another, in the same command, are judged together.
- A staged deletion of a marker committed before this rule is refused too, since
  `git diff --cached --name-only` lists it; the owner removes it with `DEVKIT_BYPASS=1` or by hand.
