<!-- devkit-stage requirements result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Requirements

## Request

> - [ ] lite-plan-approval (after: adr-0039-number-line) — found by adr-0039-number-line (2026-12-04): the `devkit-lite` loop asks no plan approval at any point, while `CLAUDE.md` (Gates) says the owner approves the plan before `implement`; the approval of that change was given only in conversation and no file records it. Decide whether the short script records an approval or the rule is reworded.

## Requirements grill: lite-plan-approval

Classification: domain=process type=feature flags=[architecture, contract] (confirmed)

## Assumptions

<!-- Each confirmed by the coordinating session, which answers this change's grill by the owner's order, or taken from the triage. Literal paths, fields, names. -->
- The fix is a plan approval on the short script: `devkit-lite` gains an approval stage that stops before the implementation and records `openspec/changes/<id>/approval.md`. `CLAUDE.md` is not edited.
- This reverses the decision recorded by coordinator-loop-fixes (`openspec/changes/archive/2026-11-26-coordinator-loop-fixes/requirements.md`, item 9). A new ADR, status `proposed`, records the reversal and amends decision 2 of `docs/adr/0016-stage-roles-write-their-own-files.md`. Its acceptance is the owner's: no step records it as accepted on the coordinating session's word. `docs/openspec-flow.md` and `openspec/specs/change-stages/spec.md` are corrected.
- The short script gains no `readiness` stage.
- The approval arrives in a new version 3 of the `devkit-lite` flow. Changes already open on version 1 or 2 are not asked for it.
- On the new flow the hooks keep product code closed to every agent and to the main session until the approval is recorded. After it, product code is open as on the short script today: the main session may write the code, with no limit by role.
- The short script's `approval.md` records the digest of the plan files (`- Plan:`) and, when `release.md` exists, its hash (`- Release note:`), and holds no `- Readiness:` line. An edit of `proposal.md`, `tasks.md`, a spec delta or `release.md` after the approval makes it stale, also after the implementation started; a ticked task and the evidence do not.
- A roadmap run (the run file's owner line, the delegation in `openspec/standing-answers.md`) and the CompozyOS driver (`record-approval`, the loop and the kit) treat the short script's approval as the full script's.
- In `ship-change` run outside the loop, `approval.md` is the go-ahead of a short-script change on the new flow; the owner's message that asks to ship asks for the run and does not replace the approval.
- The approval of a short-script change shows the proposal's What Changes, the acceptance criteria, the phases of the tasks, the files and the risks (in a run file, within today's 12 lines), with no design and no decisions.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `lite-stops-for-approval`: on a `devkit-lite` change opened on flow version 3, once the tasks are written, `change-loop.mjs next` ends `waiting-for-owner` for the plan approval and hands no implementer.
- AC-2 `lite-code-closed-before-approval`: on that change, before the approval, the guard refuses a write of product code by the main session and by an agent; after the approval it allows what the short script allows today.
- AC-3 `lite-approval-recorded`: `change-loop.mjs record-approval` on that change writes `approval.md` with `- Status: APPROVED` and `- Plan:`, with no `- Readiness:` line and without a `readiness.md`, and the next `next` hands the implementation.
- AC-4 `lite-approval-goes-stale`: an edit of a plan file or of `release.md` after the approval, before or after the implementation started, makes `next` ask for the approval again; a ticked task or an evidence file does not.
- AC-5 `older-lite-flows-unchanged`: a `devkit-lite` change on flow version 1 or 2 is asked for no approval and keeps product code open, as before.
- AC-6 `lite-approval-in-run-and-compozy`: a roadmap run and the CompozyOS driver ask for, delegate and record the short script's approval by the same paths as the full script's.
- AC-7 `lite-ship-change-needs-approval`: the delivery checker answers `stop-plan-approval` for a flow 3 `devkit-lite` change with no current approval, and `ship-change` states that the recorded approval is its go-ahead.
- AC-8 `lite-approval-documented`: the schemas, the specs, `docs/openspec-flow.md`, the skills and the proposed ADR state the new rule, and no file that ships still says that a new short-script change has no plan approval.
- AC-9 `lite-approval-real-run`: a real run in a scratch repository shows the stop for the approval, the refused write before it, the recorded `approval.md` and the implementer handed after it.

## Out of scope

- Editing `CLAUDE.md`.
- A readiness review on the short script.
- Asking changes already open on the short script for an approval.
- Moving code between files: the edits stay narrow.

### Answered by triage

1. [scope] Does devkit-lite gain only the approval, with no readiness review stage? → No readiness stage; the short script declares no `readiness` artifact and an independent plan review is a reason to choose `devkit`. (source: `openspec/specs/change-stages/spec.md:19`)
2. [edges] Do changes already under way on devkit-lite flow 1 or 2 keep no approval? → Yes: a change is read by the flow version it records, and a stage a later version adds is not asked of it until the change is moved on request. (source: `openspec/specs/change-stages/spec.md:602`)

## Questions asked

Answered by the coordinating session on 2026-12-05, by the owner's order that the coordinator answers this change's grill.

1. [project rules] Which fix: an approval stage on the short script, a record written from the request, or a reworded rule? → The approval stage.
2. [project rules] Is the reversal of the recorded decision explicit, with an ADR? → Yes: a new ADR, status proposed, amending ADR 0016 decision 2; the owner accepts it, and the coordinating session takes it to the owner before the review round.
3. [scope] What does the guard close before the approval? → Product code, to everyone, on the new flow; after it, as the short script today.
4. [edges] Does a plan edit after the approval make it stale? → Yes, also after the implementation started; ticks and evidence do not.
5. [edges] Do roadmap runs and CompozyOS treat the approval as the full script's? → Yes.
6. [scope] Outside the loop, what is the go-ahead in `ship-change`? → The recorded approval; the message that asks to ship does not replace it.
7. [end effect] What proves done? → The criteria above, with a real run in a scratch repository.
8. [scope] What does the approval summary show? → What Changes, the criteria, the task phases, the files and the risks.
9. [project rules] Classification? → domain=process, type=feature, flags=[architecture, contract].
