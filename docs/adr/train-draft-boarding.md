# ADR [train-draft-boarding]: A draft pull request does not board the train, and a departure takes a boarded pull request off only on the owner's written request, with a stated reason

- Status: accepted
- Accepted by: the owner, on 2026-12-04, in the approval of the plan of change train-draft-boarding (openspec/changes/train-draft-boarding/approval.md)
- Date: 2026-12-04
- Change: train-draft-boarding
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decision 3), so the delivery of its change gives it the next free number on the base and rewrites
  its citations
- Amends: ADR 0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 2, on when a
  change or an archive boards, and decisions 7 and 8, on the only ways a boarded pull request
  leaves a train (`red` and `conflict`)
- Relies on: ADR 0022, decisions 4 (a train departs on request) and 6 (`devkit-reviews` judges each
  boarded change and the train record); ADR 0043 (0043-compozy-driver-gaps.md), the CompozyOS
  driver carries the delivery train through the same checker

## Context

ADR 0022 decision 2 boards a change when its review is approved at its own head and every item of
its delivery contract is met except "up to date with the base" and the CI wait, and boards a ready
archive the same way. Nothing in that contract reads whether the pull request is a draft, so a
draft that an owner opened by hand to keep it out of delivery still boards. The delivery of
`git-seam-tests` (2026-11-29) found it.

ADR 0022 decisions 7 and 8 name the only two ways a boarded pull request leaves a train: its join
conflicts outside the release files (`conflict`), or the bisection names it as the red one
(`red`). The train record's `## Left` table carries those two values in its `Why` column, and the
delivery checker refuses any other. When the owner knows a boarded pull request is red on its own
head, or must wait for another reason, a departure can only carry it and pay a red train's
bisection to drop it.

The devkit flow never opens a draft and never marks one ready
(`plugins/core/agents/commit-and-pr.md`): a draft is always the owner's own act.

## Decision

1. In a project with a delivery train, a pull request that is a draft does not board, whether it
   carries a change or an archive. Its next step ends waiting for the owner to mark it ready for
   review; no command of the flow marks it ready. A departure lists it in `skipped` with the reason
   `its pull request is a draft`. In a project with no train a draft changes no step. A draft pull
   request that boards no train anyway (in a conducted run, a pull request whose every file is under
   `openspec/`, ADR 0044) keeps today's steps.
2. A departure can take boarded pull requests off: `train-loop.mjs depart --leave <number> --why
   <reason>`, the pair repeatable. The session adds the flags only on the owner's written request;
   there is no label and no setting for it.
3. The flags are a contract that refuses before anything is built (no branch, worktree or commit):
   a `--leave` value that is not a number, a number given twice, a number outside the boarded set,
   an empty reason, a reason holding `|`, a backtick or a line break, a `--leave` without its
   `--why` or a `--why` without its `--leave`, and `--leave` with `depart --update` are each
   refused, naming what is wrong. Taking a pull request off a train that already departed stays
   out: the owner closes the train's pull request and departs again.
4. A pull request taken off is written in the train record's `## Left` table with `Why` = `held`
   and the owner's reason in `Detail`. `held` is the third value of that column, beside `conflict`
   and `red`, and every reader of the record (the delivery checker, `devkit-reviews`) accepts it.
5. A `held` change follows the cycle of a `red` one: it waits while that train's pull request is
   open, and after the train is merged or closed it goes to the implementer to merge the base and
   address the stated reason; at a new head the entry no longer applies and it can board again. A
   `held` archive waits the same way, is never reported as boarded at that head, and afterwards
   stops for the owner with the stated reason.
6. A departure whose every boarded pull request is taken off ends `empty`, as an empty departure
   does today (no train branch, the record uncommitted under the git common dir); those pull
   requests stay boarded for the next departure, and the reply says so.
7. The CompozyOS train loop runs the checker's command with no flag added: the draft rule holds
   there because the checker is the same, and `--leave` is not carried there.

## Consequences

- Positive: an owner keeps a pull request out of delivery with GitHub's own draft state, with no
  devkit setting. A pull request known to be red, or held for another reason, leaves a departure
  without a red train and its bisection, and the record says why in the owner's words.
- Negative: the train record's `Why` vocabulary grows, so every reader of the record must know
  `held` before a train writes one (Mitigated: the same change teaches the delivery checker, and a
  test pins each value). A draft that meets every other item waits until the owner marks it ready
  (Accepted: the step ends waiting for the owner and the departure's `skipped` names it). A held
  pull request cannot be put back on a train that already departed (Accepted: closing the train's
  pull request and departing again does it, out of scope here). The reason is free text only the
  owner gives (Mitigated: the characters that break a Markdown table row or a code span are
  refused).

### Review trigger

The flow starts opening drafts or marking them ready, a project asks for a standing hold (a label
or a setting) instead of a per-departure request, or CompozyOS needs to take a pull request off a
departure.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep boarding drafts (today) | Nothing new | An owner cannot keep a reviewed pull request out of delivery except by closing it | low |
| A label (for example `devkit-hold`) keeps a pull request off every train | Standing; set from GitHub | A second state beside the draft, read on every departure; the owner asked for a per-departure request | low |
| A setting in `openspec/config.yaml` or the change's `x-devkit:` block | Reviewable in a commit | A commit to hold a pull request changes its head and stales its reviews (ADR 0022 decision 2) | low |
| Let the red train's bisection drop a known-red pull request | No new flag | One more full-suite run per bisection step to learn what the owner already knew | low |
| Record a taken-off pull request as `red` | No new `Why` value | Says the suite failed when it never ran; the next step would read a failure that does not exist | low |
| Allow `--leave` on `depart --update` | Takes off an open train | Rebuilds a train whose pull request is already judged; the owner can close it and depart again | medium |
| Mark a draft ready when it otherwise boards | No waiting | Overrides the owner's own act on GitHub | low |
