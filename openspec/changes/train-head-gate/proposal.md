<!-- devkit-stage proposal result=passed attempt=1 commit=e5d78f9f9469721da7b6faa6e181addd0cb093b9 -->
# Proposal

Change: `train-head-gate` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md`, `decisions.md`, `release.md`, `docs/adr/train-head-gate.md`, cited
`ADR [train-head-gate]`). Base: `origin/main` at `3635e699` (train 37), merged into the branch at
`42460764` before this revision. That merge brought only `adr-0039-number-line` (the header of ADR
0039, `openspec/roadmaps/coordinator.md`, its change folder and `openspec/trains/37.md`): no file
this plan names or edits changed. `origin/main` at `ed2bbf2a` (train 41,
`train-ci-citation-allowlist`) was then merged at `fc9c66c7`, and `0fb5c481` (trains 42 and 43, with
`train-draft-boarding`, ADR 0045) after phase 4 (`design.md` D-6).

## Why

A change that adds an ADR ships text on its branch that is not the text the base receives: the
train's join (`release-merge.mjs --merge`, ADR 0034, ADR 0040) numbers the record and rewrites its
citations, and no run before the train sees that text. `git-seam-tests` pinned the placeholder in
`git-seam.test.mjs`, was green at every gate of its own, and reddened train 32, whose bisection costs
one whole-suite run per step (ADR 0022 decision 7). The step moves that failure into the change's own
cycle, before its pull request.

## What Changes

- **One optional setting**, `devkit.delivery.train_head` in `openspec/config.yaml`, one command
  string, read only when `devkit.delivery.train` is on (the requirement's AMBIGUOUS name resolves to
  `train_head`). This repository declares `node scripts/test-suite.mjs --own-files`.
- **One new step script**, `plugins/openspec/hooks/train-head.mjs`: in a project with both keys, for a
  branch that adds an ADR, it builds a worktree at `origin/<base>` with the branch joined as the train
  joins it, runs the declared command there, and removes the worktree whether the run passes, fails,
  conflicts or is interrupted; a leftover of a killed run is removed by the next run.
- **One shared helper**: the join and the removal move out of `train-loop.mjs#build` into
  `train-head.mjs` (`joinHead`, `dropHead`); the train's `build()` calls them, so the train and the
  step build the same head. The train's behaviour is unchanged.
- **One more row of the delivery contract**: for such a change, item 1 of `deliver-check.mjs` needs a
  current `pass` row whose first cell starts `train head` and whose command cell names the declared
  command; that row does not stand for the change's own gate rows. The loop hands `verify` with the
  step's command until it is there (one condition added to the `verify` row of `nextStep`, which
  today lets current evidence with every ordinary gate row go on to review and the pull request),
  and a red run or a join conflict recorded there goes to the implementer as a new hand-off,
  `fix-train-head`, naming the command or the conflicting paths. A failing row is set aside, and
  the step asked again, once the branch has merged the base it failed on. A join that exits 2 with
  an error (a release note or manifest the join refuses) is an error of the step, not a conflict:
  no merge of the base is asked for.
- **The verifier records it**: `pr-verifier.md` (and its generated kit copies) runs the step the
  `verify` hand-off names and writes the row, with the base and branch commits of the run, and its
  output under `proof/`; any answer other than passed, failed or conflict writes no row and is
  `defect-found`. Until a release holds this change, its own delivery runs the worktree's loop and
  hands the installed verifier the new rule in its brief (`design.md` D-15). The verifier's variants
  are proven in scratch projects on the `trunk` model, the one that reads no merge setup from GitHub
  (`design.md` D-15).
- **Docs and records**: the flow page, the pack README, `CONTRIBUTING.md`, the `ship-change` table,
  the ADRs list of `openspec/config.yaml` and the header and dated Note of ADR 0022. The one test
  that pinned the `ADRs:` line by position (`guard.test.mjs`, the helper-conductor entry last) no
  longer does, so sibling changes that append entries keep it green; since the merge of `0fb5c481` it
  reads in `main`'s form, which `train-draft-boarding` wrote (`design.md` D-12).

Non-goals: running the whole suite on the simulated head; changing what the train runs, how it
bisects or what it records (sibling changes `train-failure-record`, `train-draft-boarding`); a
`train head` row asked by the `devkit-reviews` CI check (it asks none, ADR 0022 decisions 5 and 6;
for a change that needs one, such a row stands for no gate row there either, `design.md` D-14, from
review round 1); removing the three leftover
worktrees on the other machine or ticking `train-sim-worktrees`; any change for a project without
the key or a change that adds no ADR.

## Acceptance criteria

- AC-1 `pull-request-needs-row` — In a project with `devkit.delivery.train` and `devkit.delivery.train_head`, a change whose branch adds an ADR reaches no pull request until the `## Gates` table of its `evidence.md` holds a current `pass` row for the declared command run on the simulated train head.
- AC-2 `head-built-as-train` — The step runs the declared command in a worktree at `origin/<base>` with the branch joined as the train joins it, through one helper shared with the train's build; a test that fails only on the joined head (it pins the ADR placeholder the join rewrites) fails the step.
- AC-3 `no-worktree-left` — After the step passes, fails or is interrupted, `git worktree list` shows no worktree the step created, and its folder is gone.
- AC-4 `failure-holds-delivery` — A red command on the simulated head, or a join that conflicts, opens no pull request: the red run is handled as a defect of the change, the conflict by merging the base into the branch, and each is named with the failing command or the conflicting paths.
- AC-5 `others-unchanged` — No behaviour changes for a project with a train and no `devkit.delivery.train_head` (proven by a test of its own), for a project without a train, or for a change that adds no ADR.
- AC-6 `rerun-with-evidence` — The row goes stale and the step is asked again exactly when the change's evidence goes stale by today's rules; the base moving alone does not ask it.
- AC-7 `own-delivery-proves-it` — This repository declares the setting, the flow's documentation describes it, and this change's own `evidence.md` carries the row from a real run on its own simulated head, its ADR numbered there by the join.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: nine ADDED requirements: the `train_head` setting, the row a change that adds an
  ADR needs before its pull request, the row read only from a Gates table, CI asking for no row and
  keeping it apart (both added by readiness attempt 7 after review round 1), the simulated head built
  as the train builds it, the removal of its worktree, a red run or a conflict holding the delivery,
  a failing row set aside once the branch merged its base, and the row's staleness.

## Impact

- `plugins/openspec` (devkit-openspec, minor): `hooks/guard.mjs` (the setting reader),
  `hooks/deliver-check.mjs` (which change, the row, item 1, two rows of `nextStep`), new
  `hooks/train-head.mjs`, `hooks/train-loop.mjs` (`build()` on the shared helper),
  `hooks/change-loop.mjs` and `hooks/conduct-check.mjs` (the `fix-train-head` hand-off),
  `skills/ship-change/SKILL.md`, `README.md`; two new test files and `scripts/test-map.json`.
- `plugins/core` (devkit-core, minor): `agents/pr-verifier.md`.
- `plugins/compozy` (devkit-compozy, patch): the generated `kit/templates/agents/pr-verifier/AGENT.md`;
  `.compozy/agents/pr-verifier/AGENT.md` follows it.
- Repository: `openspec/config.yaml`, `docs/openspec-flow.md`, `CONTRIBUTING.md`, ADR 0022's header.
- Consumers: none without the key. A consumer CI that downloads `deliver-check.mjs` with `guard.mjs`
  and `merge-setup.mjs` is unaffected: it imports no new module.

Dependencies: `git-seam-tests` (archived, ADR 0041: the seam the new script uses); the join of
`release-merge.mjs --merge` (ADR 0034, ADR 0040). The pull request boards only after
`train-ci-citation-allowlist` is on `main` (requirements, Evidence plan notes); otherwise the
coordinator decides before it opens. Met: train 41 brought it (`ed2bbf2a`).

Exit criteria: every phase gate of `tasks.md` green; `openspec validate train-head-gate --type change --strict`;
`python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`,
`node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `claude plugin validate .`; the `train head`
row of this change's evidence from a real run on its own simulated head.

Decisions cited: ADR [train-head-gate] (this change's record), ADR 0022, ADR 0034, ADR 0036, ADR 0037,
ADR 0038, ADR 0040, ADR 0041. Open decisions inherited: none (the repository keeps no open-decisions
log; the setting's name was the one AMBIGUOUS point, settled above).
