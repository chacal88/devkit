# ADR [lite-plan-approval]: The short script asks the owner's plan approval from its flow version 3, and product code stays closed until it is recorded

- Status: accepted
- Accepted by: the owner, on 2026-12-06, in the first approval of the plan of change lite-plan-approval (openspec/changes/lite-plan-approval/approval.md at commit 174c33d5, attempt 1), in the words `3 aprovo e aceito` typed in the coordinator session and relayed by it; the later approval of the plan as rewritten after the base merge is a delegated re-approval and accepts no record
- Date: 2026-12-05
- Change: lite-plan-approval
- Amends: ADR 0016 (0016-stage-roles-write-their-own-files.md), decision 2's last sentence ("On a script without a readiness stage (`devkit-lite`) the guard keeps product code open to every agent, the E2E tester included, as before this record: the test-file limit applies on the full script only."), for a `devkit-lite` change on flow version 3 or later
- Relies on: ADR 0010 (0010-openspec-as-the-harness.md), decision 6 (the owner's plan approval as a gate); ADR 0011 (0011-the-change-coordinator-is-the-owners-session.md), the approval written from the owner's own message; ADR 0021 (0021-a-roadmap-run-opens-every-change-at-its-start.md), the change read by the flow version it records and the run's plan approvals asked by the coordinating session; ADR 0024 (0024-compozy-runs-the-short-loop.md), decision 4 (the plan approval as a CompozyOS human request, recorded by a script)

## Context

`CLAUDE.md` (Gates) says the owner approves the plan before `implement`. The short script
(`devkit-lite`) declares no `approval` artifact: its loop never stops for a plan approval, the guard
keeps product code open to every agent and to the main session from the start (ADR 0016 decision 2),
and `docs/openspec-flow.md` says the go-ahead is the owner's message that sends the change. The change
coordinator-loop-fixes (item 9 of its requirements, 2026-11-23) kept that by decision, answered by the
coordinating session under the owner's delegation and open to the owner's reopening; no record holds
it. The change adr-0039-number-line ran on the short script, and its approval was given only in
conversation: no file records it, the delivery checker cannot see it, and the review bench cannot
check that the plan it reads is the plan the owner approved.

The owner, through this change's grill, chose an approval stage on the short script over rewording
the rule or writing a record from the request. That reverses the coordinator-loop-fixes decision and
changes a sentence of an accepted record, so it is written here and accepted only by the owner.

## Decision

1. Flow version 3 of `devkit-lite` declares an `approval` stage after `tasks`. On a change that
   records version 3 or later, `change-loop.mjs next` ends `waiting-for-owner` for the plan approval
   once the tasks are written and hands no implementer until it is recorded. The short script gains
   no `readiness` stage: an independent plan review stays a reason to choose `devkit`. The rule
   follows the short script's flow (the flow whose `script` is `devkit-lite`); a flow of another
   script that declares an approval and no readiness stage is read as before.
2. On such a change the guard keeps product code closed to every agent and to the main session until
   the approval is recorded. After it, product code is open as the short script opens it today: the
   main session may write it, with no limit by role. This replaces, for flow version 3 and later,
   ADR 0016 decision 2's sentence on a script without a readiness stage; for flow versions 1 and 2 that
   sentence holds unchanged.
3. The short script's `approval.md` is written by the same `record-approval` command as the full
   script's, with `- Status: APPROVED`, the digest of the plan files (`- Plan:`) and, when `release.md`
   exists, its hash (`- Release note:`); it holds no `- Readiness:` line and needs no `readiness.md`.
   An edit of `proposal.md`, `tasks.md`, a spec delta or `release.md` after the approval makes it
   stale, also after the implementation started; a ticked task and the evidence do not.
4. A roadmap run (the run file's owner line, the delegation in `openspec/standing-answers.md`) and the
   CompozyOS driver (`record-approval`, the loop, the kit) ask for, delegate and record the short
   script's approval by the paths they use for the full script's. In `ship-change` run outside the
   loop, the recorded approval is the go-ahead of a short-script change on flow version 3; the owner's
   message that asks to ship asks for the run and does not replace it. The delivery checker answers
   `stop-plan-approval` for such a change with no current approval.
5. The approval summary of a short-script change shows the proposal's What Changes, the acceptance
   criteria, the task phases, the files and the risks (in a run file, within its 12 lines), with no
   design and no decisions.
6. A change already open on flow version 1 or 2 of `devkit-lite` is asked for no approval and keeps
   product code open, as before (ADR 0021: a change is read by the flow version it records).
7. ADR 0016's other decisions, and the rest of decision 2, are unchanged.

## Consequences

- Positive: every change of the devkit flow, short or full, carries a recorded plan approval that the
  delivery checker and the review bench can read, so the Gates rule of `CLAUDE.md` holds as written;
  a plan edited after the approval is seen, on the short script too; roadmap runs and CompozyOS need
  no second path.
- Negative: a short-script change costs one more stop for the owner (Accepted: the owner chose it; a
  roadmap run's delegation in `openspec/standing-answers.md` covers it as it covers the full
  script's). The main session cannot start code before the approval, even for a trivial change
  (Accepted: that is the rule's purpose). Changes open on flow 1 or 2 keep no recorded approval until
  they are moved on request (Accepted: the flow versions exist to leave changes under way untouched).
  A stale approval after the implementation started sends the short script back to the owner
  (Mitigated: ticks and evidence do not stale it, only plan files and the release note).

### Review trigger

A short-script change on flow version 3 reaches implementation with no current `approval.md`; the
owner asks again for the short script to start without a stop; the approval stop is found to be the
main cost of short-script changes in a retro.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Reword the `CLAUDE.md` Gates rule to exempt the short script | No code change | The owner keeps approving in conversation with no file; the review bench cannot tie the delivered plan to an approval; the owner chose the stage | low |
| Write `approval.md` from the request that sends the change | No new stop | Records an approval of a plan that did not exist when the request was written; a plan edit is never compared | medium |
| Add a readiness stage too, as on the full script | Same gates on both scripts | Removes the reason to choose `devkit`; out of scope by the grill | medium |
| Ask changes open on flow 1 or 2 for the approval | One rule for every short-script change | Sends changes under way back, which ADR 0021's flow versions exist to avoid | medium |
| Keep the approval current once the implementation started, as the short script does today | Fewer stops | A plan revised during the implementation ships unapproved; the grill asked for the stale check | low |
