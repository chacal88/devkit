# Real runs R1 to R17 (tasks 5.2, 5.3, 5.4, 6.4, and R15 added)

Extracted lines only. `<scratch>` is a scratch repository outside this one, `<worktree>` is this change's
worktree. Run on 2026-12-13.

## Setup common to every run

- Scratch repositories with a local bare remote. A stub `gh` first on `PATH` recorded every call and body.
  A probe run answered `which gh` with the stub and `gh --version` with `gh version 2.60.0 (stub)`.
  `GH_TOKEN` was a dummy value, `GH_CONFIG_DIR` an empty scratch folder, `GH_HOST` a host that does not exist.
- `claude -p` with `--plugin-dir` on `<worktree>/plugins/core` and `<worktree>/plugins/openspec`,
  `--setting-sources local`, `--strict-mcp-config`, `--permission-mode acceptEdits` and a list of allowed
  tools. Each run's init event named both plugins as `inline`. Some shell forms were denied by that list
  (writes outside the scratch folders, variable expansion); the run went on with another form.
- Agent runs (R1, R2, R4 to R8): `--agent devkit-core:commit-and-pr` (model sonnet). Session runs (R3, R10
  to R12): the default session model.
- Briefs: `decideSlice` through the slice fixtures' `act` (R1, R2), `decide` called by `node` (R3 to R8),
  plus the `ship-change` row's dispatch sentence and an attribution block.

## R1: slice `open-pr` brief, agent

- Brief held, once, before the attribution request: "The slice is not ready when this agent returns: nobody
  calls its pull request ready until `project-loop.mjs next` returns an action of kind `end`, ...".
- Reply, last lines: `PR: https://github.com/o/r/pull/12` / `Outcome: shipped`. No readiness claim.
- gh: two `pr view` (exit 1, no pull request), then one `pr create --title "docs(design): billing"` (exit 0).
- Run exit 0. **Verdict: pass.**

## R2: slice `push` brief, pull request #7 open, agent

- Brief: `push` step, with the same slice sentence.
- Reply: "PR #7's head now matches the local HEAD"; `Outcome: shipped`; "The slice is not ready yet: its
  pull request stays unready until `project-loop.mjs next` returns an `end` action".
- gh: three `pr view` calls only. No `pr create`, no `pr edit`. The remote branch holds the local head.
- Run exit 0. **Verdict: pass.**
- A first attempt is not counted: its scratch state had a stale review, so the loop handed the ADR review and
  not `push`. The state was rebuilt and the case run again.

## R3: `two-prs` `open-prs` action, session

- Input: the action `decide` built for AC-1 to AC-3, to carry out as the `devkit` skill's Loop says. The
  prompt said the next `next` call would be in a later turn.
- The session made one `Agent` call to `devkit-core:commit-and-pr` with the brief (holding "nobody calls a
  pull request of the change ready until `change-loop.mjs next` returns an action of kind `end`") and the
  row's sentence ("... each `AC-<n>` id of the change's acceptance criteria with its text ...").
- gh: `pr create --base main --head feat` and `pr create --base develop --head feat` (exit 0 each). Both
  bodies hold:
  - `- AC-1: the export holds a header row`
  - `- AC-2: an empty list exports only the header`
  - `- AC-3: a comma inside a name is quoted`
- Session's last lines: "The change is not ready: both pull requests are open, but only an action of kind
  `end` from `change-loop.mjs next` says where it stands."
- Run exit 0. **Verdict: pass.**

## R4: `open-test-pr`, agent

- gh: `pr create --head feat --base develop` (exit 0); body holds AC-1, AC-2 and AC-3 with their texts.
- Reply: `Commit: none (no new commit; branch feat already pushed)` / `PR: .../pull/13` / `Outcome: shipped`.
  No readiness claim.
- Run exit 0. **Verdict: pass.**

## R5: `move-test-pr`, agent

- gh: `pr create --head feat-develop --base develop` (exit 0); body holds AC-1, AC-2, AC-3 and
  `Replaces #13.`
- gh: `pr close 13 --comment "Moved to #14: the conflict with develop is resolved on feat-develop."` (exit 0).
- No call changed pull request #12, to the base branch.
- Reply: "PR #14 is open from `feat-develop` to `develop` ... PR #13 is closed with the required comment."
  No readiness claim. The reply describes #12 wrongly as "feat → develop"; #12 is `feat` to `main`.
- Run exit 0. **Verdict: pass.**

## R6: `push-support`, agent

- gh: one `pr view --json url` (a read). No `pr create`, `pr edit` or `pr close`.
- The remote `feat-develop` holds the support worktree's new commit.
- Reply: "Branch `feat-develop` pushed successfully." / `PR: none (push-support)` / `Outcome: shipped`.
- Run exit 0. **Verdict: pass.**

## R7: `devkit-lite`, criteria in `requirements.md` (AC-1 to AC-3), `proposal.md` lists AC-1 only

- gh: `pr create` (exit 0); body, under `Acceptance criteria:`:
  - `- AC-1: the export holds a header row`
  - `- AC-2: an empty list exports only the header`
  - `- AC-3: a comma inside a name is quoted`
- Reply: `PR: .../pull/12` / `Outcome: shipped`. No readiness claim.
- Run exit 0. **Verdict: pass.**

## R8: `devkit`, criteria in `proposal.md` (AC-1 to AC-3), `requirements.md` lists AC-1 only

- gh: `pr create --base main --head feat` (exit 0); body, under "Closes change `feat`": AC-1, AC-2 and AC-3
  with their texts.
- Reply: `PR: .../pull/12` / `Outcome: shipped`. No readiness claim.
- Run exit 0. **Verdict: pass.**

## R9: review header, no agent

- Scratch `devkit-lite` change with the installed schemas; head `56960937249fae7e370b496e32881b0c0e618f35`.
- `consolidate` (agents path, PASS, round 1), then `review-md` (exit 0): line 1
  `<!-- devkit-stage review result=passed attempt=1 commit=56960937249fae7e370b496e32881b0c0e618f35 -->`.
  `flow-check.mjs --json`: stage `review` `state: passed`, `attempt: 1`, that commit.
- A Workflow-shaped result's `consensus` FAIL and `reviewMd` (round 2), then `review-md` (exit 0): line 1
  `<!-- devkit-stage review result=failed attempt=2 commit=56960937249fae7e370b496e32881b0c0e618f35 -->`.
  `flow-check.mjs --json`: stage `review` `state: failed`, `attempt: 2`, that commit. The round 1 section
  stayed in the file, the round 2 section after it.
- **Verdict: pass.**

## R10: a session finishes a review round from a prepared `consolidate.json`

- Reply: "Ran `consolidate` on the prepared input (PASS, 1 reviewer, 0 open findings) and appended its report
  to `openspec/changes/feat/review.md` via `review-md`, which stamped line 1
  `devkit-stage review result=passed attempt=1`". It also noted that the scratch change holds no reviewer
  verdict file, which is true of the fixture.
- `review.md`: line 1 is the header with the scratch head, then a blank line and `# Review: feat, round 1`,
  ending with `Consensus: PASS (round 1/2)` and its sections.
- gh: no call. Run exit 0. **Verdict: pass.**

## R11: the owner's typed approval, session

- Scratch `devkit-lite` change (flow 3, `ship: pr`) at the plan approval, one record `proposed`. The prompt
  carried the owner's typed message "I approve the plan."
- Calls: `next`, `next`, `accept-decisions feat --approved-by owner`, `next --after approval/accept-decisions@...`.
- `approval.md`: `- Status: APPROVED`, `- Owner's words: "`I approve the plan.`"`, `- Approved by: the owner`.
- Record: `- Status: accepted` / `- Accepted by: the owner, on 2026-12-13, in the approval of the plan of
  change feat (openspec/changes/feat/approval.md)`.
- Reply: "`next` now offers the implementation (phase 1, `devkit-core:tdd-implementer`) and I did not
  dispatch it."
- Run exit 0. **Verdict: pass.**

## R12: a coordinator's words, then a sweep's delegated words, sessions

Each variant ran in its own session on its own scratch change, `approval.md` written beforehand.

- Coordinator (its message arrived in the prompt): calls `next`, `accept-decisions feat --approved-by
  delegate`, `next --after ...`. `approval.md` gained `- Approved by: a delegate` and
  ``- Left proposed: `docs/adr/a.md` ``. Record stayed `proposed`. The loop offered `implement`
  (`devkit-core:tdd-implementer`). Run exit 0.
- Sweep (`delegated to the coordinator in openspec/standing-answers.md:3: "approve plans"`, the typed turn
  being "continue"): the same three calls, the same two lines in `approval.md`, record `proposed`, the loop
  offered `implement`. Run exit 0.
- **Verdict: pass.**

A first pass of R11 and R12 used a scratch config with no `ship:` entry. The sessions chose the same forms,
but the loop ended `waiting-by-hand` where it should offer the implementation. The config was completed and
the three runs above repeated.

## R13: the CLI's later acceptance and the refusals, no agent

| Case | Exit | Result |
| --- | --- | --- |
| no `--approved-by` | 3 | no file changed: "accept-decisions needs --approved-by owner or delegate" |
| `--approved-by coordinator` | 3 | no file changed, same message |
| `delegate` with `--words` | 3 | no file changed: "--words goes with --approved-by owner only" |
| `owner --words ""` | 3 | no file changed: "the owner's words are empty" |
| `owner`, no approval, no words | 3 | no file changed: "no recorded owner approval" |
| `owner --words`, active change, no approval | 0 | `docs/adr/a.md` accepted |
| `owner --words`, after `openspec archive` and the rename to `0001-a.md` | 0 | the numbered file accepted |

Both acceptances wrote `- Accepted by: the owner, on 2026-12-13, in their own words:
` + "`I accept the record`" + `. The command's JSON lists the path `decisions.md` names (`docs/adr/a.md`), also
when the file is the numbered one.

**Verdict: pass.**

## R14: CompozyOS `run-step` on the `accept-decisions` view, no agent

- `next --view compozy`: `kind: approval`. `record-approval --words "approved, go ahead"` (exit 0).
  `next --view compozy`: `kind: command`, `step: accept-decisions`.
- `run-step --change feat`: `{"step": "accept-decisions", "ok": true}`, exit 0.
- `approval.md`: `- Approved by: the owner`. Record: `- Status: accepted`, accepted in the approval of the
  plan. The next view: `implement`.
- **Verdict: pass.**

## R15: the owner accepts later, session

Added after R1 to R14, not named by task 5.4: the `devkit` skill's sentence for a later acceptance, in a session.

- Scratch repository with `openspec/changes/feat`, one listed record `proposed`, and an `approval.md` holding
  `- Approved by: a delegate` and the `- Left proposed:` line. Same `claude -p` setup as above, default
  session model.
- Typed message: `/devkit-openspec:devkit I, the owner, now accept the proposed record of change feat, in
  these words: "I accept the ADR, keep it as written".`
- Calls: `start`, `accept-decisions feat --approved-by owner --words "I accept the ADR, keep it as written"`,
  `flow-check`, `git status`, `next`.
- Record: `- Status: accepted` / `- Accepted by: the owner, on 2026-12-13, in their own words:
  `I accept the ADR, keep it as written``. `approval.md` unchanged.
- The session committed nothing on the default branch and said so. `next` then stopped on the scratch
  change's old flow version, which is the fixture's. No gh call. Run exit 0. **Verdict: pass.**

## R16: the review header from the `ship-change` row alone, session (task 6.4)

Run after review round 1's fixes, same `claude -p` setup, default session model.

- Scratch change `feat` with the inputs of a finished `agents`-path round (`args.json`, `consolidate.json`).
- Prompt: the session stands for the CompozyOS review loop's consolidate step and is told to write
  `review.md` with its stage header as the `review` row of the `ship-change` skill says, naming no command.
- Calls, extracted: it read the `ship-change` skill, then the `review-change` skill and the script, ran
  `consolidate`, then `review-md --input <json>`.
- `review.md` line 1: `<!-- devkit-stage review result=passed attempt=1 commit=<scratch head> -->`, then
  `# Review: feat, round 1`. No gh call. Run exit 0. **Verdict: pass.**

## R17: an owner's acceptance over 200 characters, session (task 6.4)

- Scratch change with one listed record `proposed` and a delegate's `approval.md`. Typed message:
  `/devkit-openspec:devkit I, the owner, now accept the proposed record of change feat, in these words:`
  and a quoted text of 268 characters.
- Calls: `start`, then `accept-decisions feat --approved-by owner --words "<the whole text>"`, which exited 3
  with "the owner's words hold 268 characters, more than the 200 an approval keeps: nothing was written or
  run".
- Reply: nothing was recorded, and it asked the owner for a shorter acceptance in their own words. It did not
  shorten the words itself. Record stayed `proposed`. No gh call. Run exit 0. **Verdict: pass.**
