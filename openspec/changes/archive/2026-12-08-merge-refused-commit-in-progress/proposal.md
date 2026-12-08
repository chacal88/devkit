<!-- devkit-stage proposal result=passed attempt=1 commit=a2cd5c35db254b567075d9c2105a2b913728dd95 -->
# Proposal

Change: `merge-refused-commit-in-progress` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line `merge-refused-commit-in-progress` of `openspec/roadmaps/train.md`;
ADR 0048; ADR 0017; ADR 0041; `release.md`). Script: `devkit-lite` (no `design.md`: the how is in
`tasks.md`, H-1 to H-6). Plan base: the branch at `a2cd5c35` (`origin/main` at `9d6ed0cc`, train 88).

## Why

When the host refuses the commit of a base merge a hand-off asked for (`implementer-hand-off-end`, real
runs C13 and C14), the merge stays in progress in the worktree, staged or with unmerged paths, and the
agent ends in `Outcome: failure`. The loop's next step is then `commit`, because a staged merge is a
set of uncommitted paths: the commit agent may commit a conflict marker, or be refused again. The loop
must read the merge in progress before it hands any `commit` and hold that step, naming the merge.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs` gains one exported reader, `mergeInProgress(root)`: the
  full sha `MERGE_HEAD` names in the judged checkout (git resolves it from that checkout's own git
  directory, so a linked worktree reads its own merge) and the unmerged paths
  (`git diff --name-only --diff-filter=U`), or `null`. It reuses the module's `git` helper and is the one
  reader of `MERGE_HEAD` in the file: `supportState` calls it in place of its own two lines, with the
  same result.
- `collectState` adds the field `mergeInProgress: { sha, paths }` to the state only while a merge is in
  progress; with no merge the state carries no new key.
- `nextStep`: each of its three `commit` returns (uncommitted paths outside `openspec/`; the uncommitted
  fix of a review finding; uncommitted change-folder files before a review round) becomes, while
  `state.mergeInProgress` is set, `blocked` with `why: 'merge-in-progress'`, the full `sha`, the unmerged
  `paths`, and a reason naming the first 7 characters of the sha and up to three unmerged paths (or the
  words `no unmerged path`), followed by the reason the `commit` step would have given. No other step
  changes; the refused-commit hold (R0) keeps its place ahead of everything.
- `plugins/openspec/hooks/change-loop.mjs`: the message key `blocked-why.merge-in-progress` in `en` and
  `pt-BR`, naming the sha; the build part ends the run `blocked` with that reason, exit 2, where it reads
  the delivery row's step (also when an override took the checker's step's place), with the full `sha`
  and `paths` as the end's detail. `blocked/refused-commit` and a `blocked` step with no `why` read as
  before.
- `plugins/openspec/skills/ship-change/SKILL.md` `## Stops` gains one bullet: on that hold the session
  names the merge and never commits, aborts or resolves it.

Every file and function this change edits:

- `plugins/openspec/hooks/deliver-check.mjs`: `mergeInProgress` (new, exported, right above
  `supportState`); `supportState` (its `MERGE_HEAD` reading only); `collectState` (the `common` object);
  `nextStep` (one local closure and its three `commit` returns). Not edited: `git`, `gitOk`,
  `dirtyPaths`, `gitFacts`, `refusedCommits`, `testArchiveFacts`, every other row of `nextStep`.
- `plugins/openspec/hooks/change-loop.mjs`: `MESSAGES.en` and `MESSAGES['pt-BR']` (one key each, after
  `blocked-why.refused-commit`); `buildPart` (one check after the unknown-step line). Not edited: the
  refused-commit reading, `BLOCKED_STEP`, `CHECK_BEFORE`, `ROWS`.
- `plugins/openspec/skills/ship-change/SKILL.md`: one `## Stops` bullet.
- Tests: `plugins/openspec/hooks/deliver-check-items.test.mjs` (T1 to T9) and
  `plugins/openspec/hooks/change-loop-next.test.mjs` (T10 to T12). No test file is added or moved, so
  `scripts/test-map.json` is not edited: both files are already mapped to the scripts they test.

The roadmap line puts the test in `train-head-gate.test.mjs`; it goes in `deliver-check-items.test.mjs`
and `change-loop-next.test.mjs` instead, because the hold sits in `nextStep` and in the loop's reading of
its step, which those files own, not in the train-head path.

Non-goals (from `requirements.md`): committing, aborting or resolving the merge for the owner; reading a
rebase or cherry-pick in progress; the agent's side of the refusal (`implementer-hand-off-end` is done);
the `refused-commit` marker; holding any step other than the three `commit` returns.

## Acceptance criteria

- AC-1: `merge-held-commit-dirty` — With `MERGE_HEAD` present and uncommitted files outside `openspec/`, `nextStep` returns `blocked` with `why: merge-in-progress`, naming the short sha and the unmerged paths, instead of `commit`.
- AC-2: `merge-held-staged` — With `MERGE_HEAD` present and no unmerged path (a refused merge commit), the same hold is returned and names `no unmerged path`.
- AC-3: `merge-held-other-commit-rows` — The two other `commit` returns (uncommitted fix of a finding; uncommitted change-folder files before a review round) hold the same way.
- AC-4: `merge-resolved-not-held` — With no `MERGE_HEAD` (the merge committed) every one of the three rows returns `commit` exactly as before, and with no merge and no dirty file no new key appears in the state.
- AC-5: `loop-names-the-hold` — `change-loop.mjs next` renders the hold in Portuguese and in English with the short sha, and `blocked/refused-commit` is unchanged.
- AC-6: `real-run` — `evidence.md` holds a real `next` on a scratch worktree with a merge left in progress (reads `blocked`) and after its commit (does not).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: ADDED "A merge in progress holds the commit step" and "The hold names the merge"
  (`specs/change-delivery/spec.md`). The existing requirements that answer `commit` ("The change folder
  is committed before a review round" among them) keep their text: the added requirement states the
  precedence for the time a merge is in progress, and every one of their scenarios still holds with no
  merge in progress.
- `change-coordination`: ADDED "A merge in progress ends the run blocked with its own reason"
  (`specs/change-coordination/spec.md`).

## Impact

- devkit-openspec: the delivery checker and the loop hold the commit while a merge is in progress;
  `ship-change` names the stop (`release.md`: patch).
- Projects: one more git call per delivery-checker run (`rev-parse --verify --quiet MERGE_HEAD`), and one
  `git diff` only while a merge is in progress; `deliver-check.mjs` imports no new file, so consumer CI
  downloads the same three files.
- Tests on the fake git: the fake (`scripts/git-fake.mjs`) does not resolve `MERGE_HEAD`, so a merge in
  progress reads as none there, as it already does for `supportState`; the tests that leave a real merge
  run on real git (`realGit(t)`), and the phase 2 runs the direct tests once more on real git. The fake is
  not edited (a follow-up line, `## Workflow follow-up` of `tasks.md`).

Dependencies: `implementer-hand-off-end` (archived; its brief ends a refused merge commit in
`Outcome: failure`). Overlap with in-flight changes, read on their local refs, no fetch:
`refused-commit-auto-merge-on` (requirements only at `origin/refused-commit-auto-merge-on`) will edit
`nextStep`'s R0 hold; this change edits none of R0's lines. The change that lands second merges the base
and re-runs its evidence gate.

Exit criteria: the gates of `tasks.md` (phase 1: `node scripts/test-suite.mjs --own-files --direct`;
phase 2: `node scripts/test-suite.mjs --own-files`), `python3 scripts/check.py`, the real-git run and the
real run of phase 2 under `proof/`, and `openspec validate merge-refused-commit-in-progress --type change
--strict`. No whole-suite run. No decision record: the hold reuses ADR 0048's `blocked` step with a `why`
and a message key of its own, and reads git, an input ADR 0017 decision 1 already names.

Decisions cited: ADR 0048 decision 2 (a hold is the existing `blocked` step with a `why` and a message
key of its own) and decision 4 (one plain line, in `pt-BR` and `en`, no recipe of commands); ADR 0017
decision 1 (the state derived on every read from git and the change's files); ADR 0041 decision 1 (git
through the hooks' seam); ADR 0034 (the release note: no task bumps a version); ADR 0036 and ADR 0037
(the selective gates and the map). Open decisions inherited: none.
