<!-- devkit-stage requirements result=passed attempt=1 commit=e5d78f9f9469721da7b6faa6e181addd0cb093b9 -->
# Requirements

## Request

> - [ ] train-head-gate (after: git-seam-tests) — found by git-seam-tests' delivery (2026-11-29): `git-seam.test.mjs` pinned the ADR placeholder that the join rewrites to the number and failed only on train 32's head. A change with an ADR runs its own files' tests on a simulated train head (a worktree at `origin/<base>` with the branch joined by `release-merge.mjs --merge`, as the train's `build()` does) as a gate step before its pull request, and the evidence records it.

## Assumptions

Classification: domain=product type=feature flags=[architecture, contract] (confirmed)

Confirmed by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`).

- The step applies to a change whose branch adds an ADR, under a placeholder name or already numbered; a change that adds no ADR is not touched.
- The step applies only in a project with `devkit.delivery.train`, on both scripts (`devkit` and `devkit-lite`).
- The command that runs on the simulated train head is a new optional setting under `devkit.delivery`, beside `train`: `devkit.delivery.train_head`, one command string. AMBIGUOUS: (a) the key is named `train_head` | (b) another name; the planner resolves. A project with a train and no such key behaves exactly as today.
- This repository declares it in `openspec/config.yaml` as `node scripts/test-suite.mjs --own-files`; the git the run uses is whatever the declared command says, so here the fake git (the default), and real git stays covered by the train.
- The simulated head is built as the train builds its head: a worktree at `origin/<base>` with the branch joined by `plugins/openspec/hooks/release-merge.mjs --merge`. One shared helper builds and removes it; the join logic of `plugins/openspec/hooks/train-loop.mjs#build` is reused, not written a second time.
- The shared helper always removes the worktree it creates, whether the run passes, fails or is interrupted. This covers the script half of the roadmap line `train-sim-worktrees` (`openspec/roadmaps/coordinator.md`); the three leftover worktrees on the other machine are not removed and that line is not ticked.
- The step runs again only when the evidence goes stale by today's rules (a new product commit, or a merge of the base into the branch); the base moving alone does not force a new run.
- Red tests on the simulated head are a defect of the change: fixed test-first, then verified again. A join conflict is resolved by merging the base into the branch. The attempt ceilings are today's.
- A new ADR records the step. It adds a check before the pull request and leaves the two layers of proof of ADR 0022 (the change's evidence at its own head, the whole suite at the train's head) unchanged.

## Evidence plan notes

- This change carries an unnumbered ADR itself, so its own delivery is the first real use of the step.
- Its pull request boards after the sibling change `train-ci-citation-allowlist` is on `main`, so the train numbers the ADR at the join; if that sibling is not on `main` at delivery, the coordinator decides before the pull request opens (wait, or a number given by hand).
- Before plan readiness the plan searches the tests that pin the config's keys and the message tables by key name.

## Acceptance criteria

- AC-1 `pull-request-needs-row` — In a project with `devkit.delivery.train` and `devkit.delivery.train_head`, a change whose branch adds an ADR reaches no pull request until the `## Gates` table of its `evidence.md` holds a current `pass` row for the declared command run on the simulated train head.
- AC-2 `head-built-as-train` — The step runs the declared command in a worktree at `origin/<base>` with the branch joined as the train joins it, through one helper shared with the train's build; a test that fails only on the joined head (it pins the ADR placeholder the join rewrites) fails the step.
- AC-3 `no-worktree-left` — After the step passes, fails or is interrupted, `git worktree list` shows no worktree the step created, and its folder is gone.
- AC-4 `failure-holds-delivery` — A red command on the simulated head, or a join that conflicts, opens no pull request: the red run is handled as a defect of the change, the conflict by merging the base into the branch, and each is named with the failing command or the conflicting paths.
- AC-5 `others-unchanged` — No behaviour changes for a project with a train and no `devkit.delivery.train_head` (proven by a test of its own), for a project without a train, or for a change that adds no ADR.
- AC-6 `rerun-with-evidence` — The row goes stale and the step is asked again exactly when the change's evidence goes stale by today's rules; the base moving alone does not ask it.
- AC-7 `own-delivery-proves-it` — This repository declares the setting, the flow's documentation describes it, and this change's own `evidence.md` carries the row from a real run on its own simulated head, its ADR numbered there by the join.

## Questions asked

Asked of the coordinator's session on the owner's delegation; each answered as recommended.

1. [scope] Which changes get the step? → every change whose branch adds an ADR.
2. [scope] Which projects and scripts? → only projects with a delivery train, both scripts.
3. [scope] Which command runs on the simulated head? → a new optional key under `devkit.delivery`; without it nothing changes.
4. [scope] The roadmap line `train-sim-worktrees`? → the helper always removes its worktree; no removal on the other machine, line not ticked.
5. [end effect] What proves the step? → a `pass` row in the `## Gates` table of `evidence.md`, required before the pull request.
6. [end effect] When does it run again? → when the evidence goes stale by today's rules.
7. [edges] Red run or join conflict? → defect of the change; base merged into the branch; today's ceilings.
8. [edges] Fake or real git? → what the declared command says; here the fake.
9. [project rules] A new ADR? → yes, ADR 0022's two layers unchanged.

## Out of scope

- Removing the leftover worktrees on the other machine and ticking `train-sim-worktrees`.
- Changing what the train itself runs, how it bisects or how it records a failure (sibling changes own those).
- Running the whole suite on the simulated head.
