<!-- devkit-stage proposal result=passed attempt=1 commit=a04306522a924748f7f4f982d23255dd22e25822 -->
# Proposal

Change: `train-draft-boarding` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `decisions.md`, `release.md`). Base: `origin/main` at `02f69625`, merged
into the branch at `a0430652`. The record is `docs/adr/train-draft-boarding.md`, cited
`ADR [train-draft-boarding]`, the adr-author's draft that `decisions.md` lists; the delivery numbers it
at the merge (ADR 0034, decision 3).

## Why

The delivery of `git-seam-tests` (2026-11-29) found two gaps in the delivery train (ADR 0022): a pull
request the owner keeps as a draft still boards, because no item of the boarding contract reads the
draft state; and a departure cannot leave out a boarded pull request the owner already knows is red on
its own head, so the train pays a red run and its bisection to drop it. The owner holds a pull request
out of delivery with GitHub's own draft state, and takes one off a departure on a written request with a
stated reason, which the train record keeps.

## What Changes

- **A draft does not board.** In a project with a delivery train, a change or archive whose pull request
  is a draft and meets every other boarding item gets the new delivery step `draft-pr`: the run ends
  waiting for the owner to mark the pull request ready for review. No command of the flow marks it
  ready. A departure lists it in `skipped` with the reason `its pull request is a draft`. In a project
  with no train a draft changes no step, nor does it for a pull request that boards no train (in a
  conducted run, one whose every file is under `openspec/`, ADR 0044).
- **`depart --leave <n> --why <reason>`.** `train-loop.mjs depart` takes boarded pull requests off, one
  pair per pull request, on the owner's written request only. The taken-off pull request is listed in
  the record's `## Left` table with `Why` `held` and the reason in `Detail`; the other boarded ones
  depart as before.
- **A refusal before anything is built.** A number outside the boarded set, an empty reason, a reason
  holding `|`, a backtick or a line break, a `--leave` without its `--why`, a `--why` without its
  `--leave`, a value that is not a pull request number or a number given twice, and `--leave` with
  `depart --update` are each refused with a reply naming what is wrong; no branch, worktree, commit or
  lock is left.
- **An emptied departure.** When every boarded pull request is taken off (or the others leave red or in
  conflict), the departure ends `empty` as today, and its reply adds that the held pull requests stay
  boarded for the next departure.
- **`held` is the third `Why`.** Every reader of the record (the delivery checker, the train loop,
  `devkit-reviews` through the same parser) accepts it. A held change follows a red one's cycle: it
  waits while that train's pull request is open, then goes to the implementer to merge the base and
  address the stated reason; a held archive waits the same way and then stops for the owner with a
  reply of its own (`archive-held`) naming the train and the reason. At a new head the entry no longer
  applies.
- **Documents.** `docs/openspec-flow.md`, the `devkit` and `ship-change` skills, the ADR list of
  `openspec/config.yaml` and ADR 0022's header and Note follow.

Non-goals: taking a pull request off a train that already departed (close its pull request and depart
again); a draft that boards no train, in a conducted run one whose every file is under `openspec/` (it
keeps today's steps; GitHub is expected to refuse auto-merge on a draft, and the flow never marks it
ready); `--leave` on the CompozyOS train loop or in a roadmap tick (both run `depart` with no flag);
`trainCheck` and the `reviews-check` spec (the sibling change `train-ci-citation-allowlist`); a failure
section in the train record (the sibling change `train-failure-record`); a label or a setting that holds
a pull request.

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

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: boarding (change and archive) requires a pull request that is not a draft; a
  departure takes boarded pull requests off on request, refuses a bad request before building, and
  records them `held`; a held change and a held archive follow the cycle of an entry taken off.

## Impact

- `plugins/openspec/hooks/deliver-check.mjs`: the draft fact, the `draft-pr` step (change and archive),
  `held` in the record parser, the held change's `rejoin-train` and the held archive's stop, the
  summary and exit code of `draft-pr`.
- `plugins/openspec/hooks/train-loop.mjs`: the draft in `skipped`, the `--leave`/`--why` contract and
  the held entries of a departure.
- `plugins/openspec/hooks/change-loop.mjs`, `conduct-check.mjs`, `flow-check.mjs`: the new owner end
  `waiting-draft` (gate `draft`), the held brief of `rejoin-train`, the held archive's blocked reason
  `archive-held`, the new train replies.
- Docs and records: `docs/openspec-flow.md`, `plugins/openspec/skills/devkit/SKILL.md`,
  `plugins/openspec/skills/ship-change/SKILL.md`, `openspec/config.yaml` (the ADR list),
  `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md` (Amended-by line and Note).
- Tests: `delivery-train-{boarding,archives,depart,after}.test.mjs`, `flow-check.test.mjs`,
  `roadmap-loop.test.mjs`, `guard.test.mjs`, the sample tables of `change-loop-next.test.mjs` and
  `change-loop-remote-state.test.mjs`, the field-list fixture `deliver-check-fixtures.mjs` and one
  line of `scripts/test-map.json`.
- Pack: devkit-openspec, a minor release (`release.md`).
- Dependencies: `train-ci-citation-allowlist` lands first (the train's CI then accepts the join that
  numbers this change's ADR inside its folder); `train-failure-record` follows and adds its own record
  section after this change.

Exit criteria: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` green
at the phase gate; `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` green at the
evidence gate; `openspec validate train-draft-boarding --type change --strict`,
`claude plugin validate .` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` pass.

Decisions cited: ADR [train-draft-boarding] (this change's), ADR 0022 (decisions 2, 6, 7, 8), ADR 0034
(decision 3), ADR 0036, ADR 0037, ADR 0043, ADR 0044 (the conducted `openspec/`-only merge). Open decisions inherited: none.
