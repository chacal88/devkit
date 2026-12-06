<!-- devkit-stage proposal result=passed attempt=1 commit=a0122b1723b950fe3a8197d238e7936bcc48ce73 -->
# Proposal

Change: `implementer-hand-off-end` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: `requirements.md`; the roadmap line in `openspec/roadmaps/train.md`; `decisions.md`;
`release.md`). Script: `devkit`. Plan base: `a0122b17` (its parent `4cdd24e1` is `origin/main` as
last fetched; this plan fetched nothing). Every place this plan edits is named by section, function
and sentence, never by line number, because sibling changes run at the same time.

## Why

Train-head-gate's real runs (2026-12-05) handed `devkit-core:tdd-implementer` a merge of the base
through the `fix-train-head` hand-off: two runs committed the merge and one left it staged, because
neither the loop's brief nor the `ship-change` row says who commits it, and the agent's `## Never`
says it never commits while the `resolve-base-conflict` row asks it to. The same runs ended with
`Outcome: <word> — <sentence>`, a form the agent's `## Returns` does not state for `success`, and
no test shows that `FAILURE_LINE` of `guard.mjs` reads a sentence after the word.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs`: one new function, `mergeEnd(base)`, whose sentence the
  two briefs `trainHeadBrief` (`fix-train-head`) and `rejoinBrief` (`rejoin-train`, its red, conflict
  and held forms; the held form also says the loop's `commit` step makes the commit its work ends
  in) append: commit the merge of the base once its conflicts are resolved, and only it;
  no other commit, no push; every other fix left uncommitted for the loop's `commit` step; a merge
  that cannot be committed ends in `Outcome: failure — the merge is not committed: <why>`, a refusal
  never routed around; the last line is `Outcome: success` or `Outcome: success — <one sentence>`,
  or `Outcome: failure — <reason>`.
- `plugins/openspec/skills/ship-change/SKILL.md`: the `fix-train-head` and `rejoin-train` rows gain
  the same three sentences inside their dispatch text.
- `plugins/core/agents/tdd-implementer.md`: the opening paragraph names the exception to "You don't
  commit" (the commits a delivery hand-off's own text asks for); `## Returns` states the form of
  each `Outcome:` line and gains one bullet for a hand-off that has the agent merge the base itself
  (`resolve-base-conflict`, `rejoin-train`, `fix-train-head`: that merge and no other commit in that
  hand-off), which also names the commits other hand-offs keep asking for (`resolve-support-conflict`
  and `fix-resolution` on the support branch, the command of `resolve-release-conflict`), never
  pushed; the first `## Never` bullet names the same exception. No sentence claims the base merge
  is the agent's only commit. Its generated copies
  (`plugins/compozy/kit/templates/agents/tdd-implementer/AGENT.md`, then
  `.compozy/agents/tdd-implementer/AGENT.md`) are regenerated, never edited by hand.
- Tests: the two `train-head-gate T12` tests of `plugins/openspec/hooks/train-head-gate.test.mjs`
  pin the new brief and row texts, and three new tests there pin the `rejoin-train` brief and row
  and the briefs that stay without the sentence; one new test in
  `plugins/openspec/hooks/release-note.test.mjs` pins the agent's sentences in the agent and its kit
  copy; two new tests in `plugins/openspec/hooks/guard.test.mjs` show a `failure` line with a sentence
  read as a failure and a `success` line with a sentence read as none. `FAILURE_LINE` is not changed.
- A real-run proof of the implementer on the changed texts: every form of the two hand-offs
  (`fix-train-head` conflict, red merged from the base, red fixed on the branch alone with no
  commit; `rejoin-train` red, conflict, held) and the failure path (the host refusing the commit),
  each as a loop call and as a ship call, fourteen runs in local scratch projects built by one
  script, under `proof/real-run/` and in `evidence.md` before the first review round
  (`design.md` D-7, which also names the two combinations left out and why).

Non-goals (requirements.md, Out of scope): the `resolve-release-conflict` and `renumber-adr`
hand-offs; any change to `FAILURE_LINE`; the agent's frontmatter `description` (so `docs/catalog.md`,
`plugins/core/README.md` and the kit copies' description stay, `design.md` D-4); the phase session's
own end line in `conduct-check.mjs` (`Outcome: failure: <reason>`, not the implementer's);
`docs/openspec-flow.md`, whose T3 and TH2 rows stay true.

## Acceptance criteria

- AC-1 `merge-commit-stated` — The `fix-train-head` and `rejoin-train` briefs and rows and the `tdd-implementer` agent say that the implementer commits the base merge it makes, never pushes, and leaves any other fix uncommitted.
- AC-2 `last-line-stated` — The agent and those rows and briefs give the last line as `Outcome: success` or `Outcome: failure`, the sentence after ` — ` required on failure and optional on success.
- AC-3 `uncommitted-merge-fails` — A merge the implementer cannot commit ends in a `failure` line that says so, and the agent, briefs or rows say not to route around a refusal.
- AC-4 `failure-line-matches` — A `guard.test.mjs` case shows a `failure` line followed by a sentence read as a failure, and a `success` line followed by a sentence not read as one.
- AC-5 `real-run` — Real runs of the implementer on the changed texts, recorded in `evidence.md` before the first review round, cover the success path (a base merge committed, the last line in the stated form) and the failure path (a merge it cannot commit).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: three ADDED requirements on the two train hand-offs: the implementer commits the
  base merge it makes and nothing else; its last line has one stated form, read by the loop whatever
  sentence follows the word; a merge it cannot commit ends the run in failure, never routed around
  (`specs/delivery-train/spec.md`). `stage-models` (the retry on `Outcome: failure`) is cited, not
  modified.

## Impact

- `devkit-openspec`: `change-loop.mjs` (`mergeEnd`, `rejoinBrief`, `trainHeadBrief`; nothing else)
  and the two `ship-change` rows. `devkit-core`: the body of `tdd-implementer.md`. `devkit-compozy`:
  the regenerated kit copy. `.compozy/kit-manifest.json` is not edited (the practice of
  `commit-message-from-diff`, its tasks.md H-6).
- Existing tests that read these texts: the two `train-head-gate T12` tests are edited; these stay
  green unedited: `delivery-train loop: a change that left a train goes to the implementer ...` and
  `delivery-train held T14` (`delivery-train-archives.test.mjs`, regexes the appended sentence keeps),
  the docs test of `delivery-train-after.test.mjs` (one row per step, `address <next\.held>`), the two
  `release-note AC-14 texts` tests on the agent (`release-note.test.mjs`: the Returns hand-off bullet
  and the `release.md` Never bullet, both kept byte for byte), `coordinator-loop-fixes AC-9 T69`
  (`change-loop-declared-ends.test.mjs`, the `Conductor:` sentence, kept), `coordinator-loop-fixes
  AC-13 T118` (`conduct-check-release.test.mjs`), the dispatch-sentence tests of
  `change-loop-compozy.test.mjs`, `stage-models AC-10` (`stage-models-table.test.mjs`) and
  `gen-agents.test.mjs`.
- `scripts/test-map.json`: not edited; its keys already cover every file this change touches
  (`design.md` D-6).
- Release: `devkit-openspec`, `devkit-core` and `devkit-compozy` patch (`release.md`); no version,
  changelog line, CI pin or ADR number is edited by hand (ADR 0034).
- Dependencies: change `train-head-gate`, archived on `origin/main`
  (`openspec/changes/archive/2026-12-05-train-head-gate/`). Decisions cited: ADR 0022 (a change taken
  off a train returns to its own cycle), ADR 0023 (one retry a model up after `Outcome: failure`),
  ADR 0032 decisions 4 and 5 (the declared fix and resolve hand-offs), ADR 0034 (the release note),
  ADR 0036 and ADR 0037 (the own-files gates), ADR 0041 (the fake git of the suite), ADR 0046
  decision 6 (failure on the simulated head holds the delivery). No ADR is written or amended
  (`decisions.md`); no open decision is touched.

## Exit criteria

- `openspec validate implementer-hand-off-end --type change --strict` passes.
- `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py` and
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0 (one phase, so its gate is the
  evidence gate); each touched test file passes alone; no whole-suite run.
- The real-run proof of task 1.6 is under `proof/real-run/` and in `evidence.md` before the first
  review round.
