<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] train-draft-boarding (after: git-seam-tests) — found by git-seam-tests' delivery (2026-11-29): a draft pull request still boards the train, and a departure cannot leave a boarded pull request out once it is red on its own head. A draft pull request does not board, and the departure can take a boarded pull request off with a stated reason, with a test for each.

Classification: domain=process type=feature flags=[contract] (confirmed)

## Assumptions

- The draft rule holds only in a project with a delivery train; it applies to a change's pull request and to an archive's (answered by the coordinator). A pull request that boards no train (in a conducted run, one whose every file is under `openspec/`, ADR 0044) keeps today's steps (readiness round 1, finding 5).
- The flow never opens a draft and never runs `gh pr ready`.
- Taking a pull request off is `plugins/openspec/hooks/train-loop.mjs depart --leave <pull request number> --why <reason>`, repeatable in pairs; the session adds the flags only on the owner's written request; there is no label and no setting.
- A pull request taken off this way is listed in the train record's `## Left` table with `Why` = `held` and the reason in `Detail`.
- A departure whose every boarded pull request is taken off ends `empty` as today (record uncommitted under the git common dir); those pull requests stay boarded for the next departure, and the reply says so.
- The CompozyOS train loop runs the checker's command with no flag added, so `--leave` is not carried there; the draft rule applies there because the checker is the same.

## Acceptance criteria

- AC-1: In a train project, a change whose pull request is a draft and meets every other boarding item is not boarded; its next step ends waiting for the owner to mark the pull request ready for review, and no command marks it ready.
- AC-2: In a train project, an archive whose pull request is a draft and meets every other boarding item is not boarded, and its run ends the same way.
- AC-3: A pull request that is not a draft and meets every boarding item still boards, change and archive; in a project with no train, and for a pull request that boards no train (in a conducted run, one whose every file is under `openspec/`), a draft changes no step.
- AC-4: A departure lists a draft pull request that meets every other boarding item in `skipped` with the reason `its pull request is a draft`, and does not join it.
- AC-5: `depart --leave <n> --why <reason>` does not join pull request `<n>`, joins the other boarded ones, and writes `<n>` in the record's `## Left` table with `Why` `held` and the reason in `Detail`; two pairs take two pull requests off.
- AC-6: `depart --leave <n>` where `<n>` is not in the boarded set refuses the departure before any branch, worktree or commit is made, naming `<n>`.
- AC-7: An empty reason, a reason holding `|`, a backtick or a line break, a `--leave` without its `--why`, a `--why` without its `--leave`, a `--leave` value that is not a pull request number, and a number given twice are each refused, naming what is wrong, and nothing is built.
- AC-8: `depart --update` with `--leave` is refused.
- AC-9: A departure whose every boarded pull request is taken off ends `empty`, creates no train branch, and its reply says those pull requests stay boarded for the next departure.
- AC-10: A change listed as `held` at its pull request's head waits on GitHub while that train's pull request is open; after it is merged or closed the change is handed to the implementer to merge the base branch and address the stated reason; at a new head the entry no longer applies and it can board again.
- AC-11: An archive listed as `held` at its head waits while that train's pull request is open, is never reported as boarded at that head, and afterwards stops for the owner with the stated reason.

## Out of scope

- Taking a pull request off a train that already departed (to do it, close the train's pull request and depart again with `--leave`).
- `--leave` on the CompozyOS train loop.
- Anything in `trainCheck` and the `reviews-check` spec (the sibling change `train-ci-citation-allowlist`).
- A failure section in the train record (the sibling change `train-failure-record`).

## Answered by triage

1. [scope] Does any part of the devkit flow open pull requests as drafts, or mark them ready? → No (source: `plugins/core/agents/commit-and-pr.md:41`)

## Questions asked

Asked of the coordinator's session and answered by it on the owner's standing delegation `Você tem que responder. Eu não vou responder.` (2026-12-04).

1. [end effect] What is the next step of a draft pull request that meets every other boarding item? → Not boarded; it ends waiting for the owner to mark it ready; devkit never runs `gh pr ready`. Change and archive, train projects only.
2. [end effect] Does the departure list the draft? → Yes, in `skipped` with the reason that its pull request is a draft.
3. [scope] How is a boarded pull request taken off? → `depart --leave <number> --why <reason>`, repeatable in pairs, added only on the owner's written request; no label, no setting.
4. [end effect] What does the taken-off one do next? → Listed in Left with why `held`; the same cycle as a red take-off; an archive stops for the owner with the reason.
5. [edges] Wrong numbers, bad reasons, an emptied train? → A number outside the boarded set and an empty reason or one with `|`, a backtick or a line break are refused; an emptied train ends `empty` and its pull requests stay boarded, as the reply says.
6. [scope] Taking off an open train? → Out of scope; `--update` refuses `--leave`.
7. [project rules] CompozyOS? → `--leave` out of scope there; the draft rule applies.

Coordinator's conditions on the answers: one test per condition and per refusal label, negatives included; if `writeTrainRecord` or `parseTrainRecord` change, the record's sections stay separate named parts so a later section is an addition.
