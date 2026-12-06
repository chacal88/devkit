# ADR 0046: A change that adds an ADR runs its own files' tests on a simulated train head before its pull request

- Status: accepted
- Accepted by: the owner, on 2026-12-04, in the approval of the plan of change train-head-gate (openspec/changes/train-head-gate/approval.md)
- Date: 2026-12-04
- Change: train-head-gate
- Amends: ADR 0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 2, by one item of the delivery contract a change meets before its pull request, in a project that declares the new key; decision 5, the two layers of proof, is unchanged

## Context

ADR 0022 decision 5 splits the proof in two layers: a change's `evidence.md` proves its acceptance
criteria at its own head, and the whole suite runs once at the train's head. ADR 0036 narrows the
change's own runs to the tests its own files map to. ADR 0034 decision 3 has a change carry its ADR
unnumbered (`docs/adr/<slug>.md`, cited `ADR [<slug>]`) and has the join of the train
(`plugins/openspec/hooks/release-merge.mjs --merge`, called by `build()` in
`plugins/openspec/hooks/train-loop.mjs`) rename it to `docs/adr/<NNNN>-<slug>.md` and rewrite its
citations; ADR 0040 extends that rewrite to the change's own folder.

So a change that adds an ADR ships text on its branch that is not the text the base receives. No
run before the train sees the rewritten text. The delivery of `git-seam-tests` (2026-11-29) showed
the cost: `git-seam.test.mjs` pinned the ADR placeholder that the join rewrites to the number, was
green at the change's own head and at every gate, and failed only on train 32's head, where the
whole suite runs on real git and a red train bisects (ADR 0022 decision 7), one full-suite run per
step.

The roadmap line `train-sim-worktrees` (`openspec/roadmaps/coordinator.md`) records a second cost
of building such a head by hand: the simulations of `helper-conductor` left three registered
worktrees behind on another machine.

The requirements of `train-head-gate` (confirmed by the coordinator's session under the owner's
delegation) settle the scope: changes whose branch adds an ADR, projects with a delivery train,
both scripts, a command the project declares, and the evidence's staleness rules as they are.

## Decision

1. **The step.** In a project whose `devkit.delivery` block names `train` and a new optional key
   holding one command string (`train_head` unless the plan settles another name), a change whose
   branch adds an ADR file, unnumbered or already numbered, runs that command on a simulated train
   head before its pull request opens. A change that adds no ADR, a project with a train and no such
   key, and a project with no train see no new step, refusal or row.
2. **The simulated head is the train's head for one change.** A worktree at `origin/<base>` with
   the change's branch joined by `release-merge.mjs --merge`, built by one helper that the train's
   `build()` also uses; the join is never written a second time. The ADR is numbered there as the
   train would number it.
3. **The helper removes what it creates.** The worktree and its folder are removed whether the
   command passes, fails or the run is interrupted. This is the script half of
   `train-sim-worktrees`; the leftover worktrees on the other machine stay out of scope.
4. **The proof is a row.** The step's result is a `pass` row in the `## Gates` table of the
   change's `evidence.md`, naming the declared command run on the simulated head. The delivery
   contract refuses the pull request until that row is current.
5. **Staleness follows the evidence.** The row goes stale exactly when the change's evidence does
   by today's rules (a new product commit; a merge of the base that changes the change's own text,
   ADR 0038). The base moving alone asks no new run, as ADR 0022 decision 2 holds for a boarded
   change.
   A failing row is the one exception to "follows the evidence": a `fail:` or `conflict:` row is set
   aside, and counts as missing, once the branch holds the base commit the run was joined onto and
   not the branch head it recorded, so the step runs again after a merge of the base (the
   requirement "A failing row is set aside once the branch merged its base" of the delivery-train
   spec). Setting aside is not staleness: a `pass` row stays current while the evidence does.
6. **Failure holds the delivery.** A red command on the simulated head is a defect of the change,
   fixed test-first and verified again, or, when the output shows the failure comes from what the
   base brought, by merging the base into the branch; a join conflict is resolved by merging the
   base into the branch. Each names the failing command or the conflicting paths, and the attempt
   ceilings are today's.
7. **The two layers stay.** The step adds a check before the pull request. The change's evidence
   still proves its criteria at its own head, and the whole suite, `check` and `devkit-reviews`
   still run once at the train's head (ADR 0022 decision 5, ADR 0036).
8. **This repository opts in** with `node scripts/test-suite.mjs --own-files`, so the run uses the
   fake git (ADR 0041) and real git stays covered by the train.

## Consequences

- Positive: a test that pins text the join rewrites fails on the change's own cycle, before the
  pull request, instead of reddening a train and costing a bisection.
- Positive: one helper builds the joined head for the train and for the step, so the two cannot
  drift, and no simulation leaves a worktree behind.
- Negative: a change with an ADR pays one more selective run before its pull request, plus a join
  (Accepted: the selection is the change's own files, about 5 minutes on the fake git for a change on `change-loop.mjs`, as `CLAUDE.md` states, and
  only changes with an ADR pay it).
- Negative: the row can pass on a base that moves on before the train departs (Accepted: the train
  still runs the whole suite on its own head; rerunning on every base move is the cost ADR 0022
  removed).
- Negative: the step catches only what the declared command selects; an interaction with a file
  outside the change's map is still found at the train (Accepted: ADR 0036's split of where the
  whole cost is paid).
- Neutral: a new key under `devkit.delivery` and a new gate row are a contract the flow's
  documentation, the config readers and the delivery checker carry; a project without the key is
  untouched.

### Review trigger

A train goes red on a change whose simulated-head row was current at its head, a change without an
ADR fails only on the train's head because of the join, or the train stops rewriting the change's
text at the join.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Leave it to the train (today) | Nothing new | A red train, a bisection with one full-suite run per step, and the change sent back; what `git-seam-tests` cost on train 32 | low |
| Run the whole suite on the simulated head | Strongest proof before the pull request | The whole cost per change that ADR 0036 moved to the train; out of scope in the requirements | low |
| Run the step for every change, with or without an ADR | Catches every join effect early | Every change pays a join and a run; the rewrite of the change's own text happens only for an ADR (the release files are never own files, ADR 0034 decision 5) | low |
| Run again whenever the base moves | The row always matches the latest base | Undoes ADR 0022 decision 2: a boarded change is not resent because the base moved | low |
| Number the ADR on the branch before the pull request | The branch holds the final text | ADR 0034 rejected renumbering on the branch: numbers collide and each renumber stales reviews and approval | low |
| A second join written for the step | No change to `train-loop.mjs` | Two joins drift; the step would prove a head the train does not build | medium |
| A lint that refuses tests naming an ADR placeholder | Cheap, no worktree | Catches one symptom; any other text the join rewrites (citations, the change's folder, ADR 0040) still fails only on the train | low |
| The step on by default for every train project | No key to declare | Changes every train project's flow at once; ADR 0022 decision 9 keeps the train's settings opt-in | low |
