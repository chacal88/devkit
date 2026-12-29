# ADR 0042: The panels read the change state, a JSON board of every roadmap and the files of the change shown and of the session's own change

- Status: accepted
- Accepted by: the owner, in the message that approved the plan of the change, recorded in `openspec/changes/coordination-panels/approval.md`; its hand number is an exception the coordinator's session took under the owner's delegation of 2026-11-29 (`Você tem que responder. Eu não vou responder.`) and the owner then confirmed on 2026-11-29, in a message typed in the coordinating session and relayed by it: asked `Se você concordar, basta mandar esta frase, ou a sua versão dela: "Aceito os ADRs 0041 a 0044 numerados à mão até a train-ci-citation-allowlist entrar, e autorizo a rodada 3 de review do coordination-panels."`, the owner answered, the whole message, `sim`
- Amended by ADR [panel-readable-roadmap] (panel-readable-roadmap.md)
- Date: 2026-11-29
- Change: coordination-panels
- Number: 0042, given by hand as the coordinator's exception of 2026-11-29, the same as ADR 0041's (0041-git-seam-tests.md): the delivery train's own pull request fails its `devkit-reviews` check when the join numbers a record the change's folder cites (train 32, pull request 206, whose check said `66dda83 (chore(train): join a1bb10e and renumber its release above the train) changes openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt: the train's own commits change only release files, the CI pin, the roadmap files and openspec/trains/32.md`), since the join rewrites the citations inside that folder and the train's CI accepts only release files, the CI pin, the roadmap files and `openspec/trains/<n>.md`; the exception ends with the roadmap line `train-ci-citation-allowlist`; the delivery numbers nothing for this change (ADR 0034 (0034-release-at-merge.md), decisions 1 and 3)
- Relies on: ADR 0010 (0010-openspec-as-the-harness.md), decision 3, a loop over files that keeps
  no stored state, and decision 7, the old panel stays until the round that replaces it; ADR 0039
  (0039-multi-roadmaps.md), decision 1, the named roadmaps and the name `default`
- Amends: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1, "the panels read
  the command": the panels read the change loop's state command for each change's state, and two
  more sources this record names, each for what the state does not carry

## Context

Note (panel-readable-roadmap, 2026-12-28): decision 1, the roadmap panel draws no dots and no who-acts label, keeps its mark on a line that waits for the owner, and what it draws of a state still comes from that entry alone; decision 2, the board also prints the count of unticked lines, the names and the open lines' texts, and a roadmap line another machine claims is shown there although this clone holds a worktree of it.

Note (coordination-cleanup, 2026-12-05): the old pane's files, fixtures and dead members that the
Consequences left to round 24 are removed, and the pack's description says read-only panels (ADR
0049).

ADR 0017 decision 1 derives a change's state in one place and has the panels read the change loop's
state command (`node plugins/openspec/hooks/change-loop.mjs state`), so the board, the session title
and the panels give one answer. The read-only panels of `coordination-panels` are drawn from the
mocks the owner approved in `orchestrator-replan` (D-6 of `docs/coordination-design.md`), and three
of their elements need facts the state does not hold:

- The roadmap coordinator's panel draws, per roadmap, the groups In progress, Ready to start,
  Waiting for another change, Stuck and Archived, the counts and the rounds. Today only the text
  board of `plugins/openspec/hooks/roadmap-loop.mjs` (`boardOf`, fed by `classifyLines`) sorts the
  changes into those groups. A pane that parsed the text board or the roadmap files would be a
  second classifier that can disagree with `/devkit status`, the disagreement ADR 0017 removed.
- The change coordinator's panel marks each stage done, not applicable or pending. The state
  carries the current stage and the list of stages, not each stage's result; the stage files'
  results are what `node plugins/openspec/hooks/flow-check.mjs <id> --json` reports.
- The stage detail shows the phases with their tasks done out of total, the open tasks of the
  current phase, the gate command and the stage's attempt. These are in the change's `tasks.md` and
  in the `<!-- devkit-stage ... attempt=<n> -->` header of its stage file, and in no command.

The grill of this change (2026-11-29, answered by the coordinating session on the owner's
delegation) kept `change-loop.mjs state` unchanged (question 7), let the roadmap loop gain a JSON
form of the board with one classifier for text and JSON (question 6), and let the stage detail read
`tasks.md` and the stage file of the one change the panel shows, as a written exception (question
11).

## Decision

1. **Each change's state is derived in one place.** Every change's state, reason, stage, phase and
   list of stages is built by the one function the state command prints its entries with
   (`stateEntryOf` in `change-loop.mjs`), as ADR 0017 decision 1 says. It reaches the roadmap panel
   inside the JSON board's in-progress rows, which the board builds with that function from the next
   action it already computes for each open line, and the change panel and the band through
   `change-loop.mjs state --change <id>` for the session's change and the change shown. The pane
   draws who acts, the stage dots and the stage count from that entry alone. What the state command
   prints is not changed.
2. **The roadmap panel reads a JSON board.** `roadmap-loop.mjs status --board` prints the board as
   JSON: per roadmap, its name, the archived and total counts, the run's places or none, the rounds
   with their delivered and total counts, and the five groups. An in-progress row carries its
   change's state entry (decision 1), `null` when the board holds no readable action for it or the
   row is open on another machine; a waiting change carries the id it waits for and a stuck one its
   reason. One classifier feeds the text board and the JSON board, so a change sits in the same group
   in both. The board reads each change's run facts from the run file that records it, with the one
   lookup the state command makes (`stateFactsOf`), so a row's state entry and the state command's
   entry for that change are equal; the JSON board is a contract between the openspec pack, which
   prints it, and the panel pack, which reads it: the pane parses neither the text board nor a
   roadmap file nor a run file, and the roadmap panel makes this one read.
3. **The change panel and the stage detail read more sources, for the change shown and the
   session's change.** On each refresh, for the change the change panel shows and for no other, the
   pane runs `flow-check.mjs <id> --json` for each stage's result, and reads
   `openspec/changes/<id>/tasks.md`, the summary line of `openspec/changes/<id>/proposal.md` for the
   panel's header and, for the stage detail, the `devkit-stage` header of the stage file.
   `flow-check.mjs <id> --json` gives each stage's name and reason in the pack's language through its
   `titleText` and `reasonText` fields (and `next.reasonText`), which this change adds beside the
   unchanged English `title` and `reason`; the pane draws those, falling back to `title` and
   `reason`. On every refresh, whatever panel is open, the pane also reads the state and `tasks.md`
   of the session's own change (the change whose id is the branch of the session's worktree), so the
   band above the prompt box shows that change's phase and task counts. At a press on a document's
   name, and only then, the pane reads that one file of the change shown
   (`openspec/changes/<id>/<file>` under the root its state names) and draws it in the second pane;
   it is never read on a refresh or a timer, and is dropped when the pane closes. The pane reads the
   project's `openspec/config.yaml` for the help panel's "This project" lines and for the driver and
   ship mode in the change panel's header. These are facts the change's files already hold, stored
   nowhere between reads; they never decide a change's state, which stays decision 1's. The exception
   is written in the spec delta of the panels' capability.
4. **No other source.** The pane runs neither `conduct-check` nor `deliver-check` and reads no
   transcript. Between reads it keeps only, in the session's memory, each read's last good answer
   (drawn under an error line when a later read fails) and the time of its last read, and stores
   nothing outside the session. Every command it runs receives `--lang` set to the pack's `language`
   option.

## Consequences

- Positive: the roadmap panel and `/devkit status` sort every change by one classifier, so they
  cannot disagree; the state stays derived in one place; the pane holds no parser of the roadmap's
  Markdown.
- Negative: the JSON board's fields are a contract two packs share, so a field renamed in the
  roadmap loop breaks the pane (Mitigated: the board carries a `version`, as the loop's other JSON
  outputs do, and the panel's tests read a fixture of it). The stage detail parses `tasks.md` and a
  stage header, a second reader of formats `flow-check.mjs` already reads (Accepted: for the change shown
  and the session's own, on display only; the format is the schema's and changes with a change that names it). A change open
  only on another machine has no state on this clone, so its line has no dots and no stage count
  (Accepted: the probe's object, out of scope).
- Neutral: the old pane's buttons are no longer drawn in this change, as ADR 0010 decision 7 and D-11
  of `docs/coordination-design.md` set; deleting its files stays with `coordination-cleanup`.

### Review trigger

The state command gains each stage's result or the tasks of the current phase (then decision 3's
reads go back to the command); a third pack reads the JSON board; the owner asks the panels to show a
time no command gives.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Add each stage's result and the phase's tasks to `change-loop.mjs state` | One source, ADR 0017 decision 1 kept to the letter | The grill kept the state command unchanged (question 7); every reader of the state, the status line and the title included, pays for a detail only one panel draws | medium |
| The pane parses the text board of `/devkit status` | No new output in the roadmap loop | The text is translated and padded for people; a wording change breaks the pane silently | low |
| The pane reads `openspec/roadmap.md`, the named roadmaps and the run files itself | No dependency on the roadmap loop | A second classifier of the groups, which can disagree with `/devkit status`, the split ADR 0017 removed | medium |
| The stage detail shows only what the state carries | No exception to ADR 0017 | Loses the phases, the open tasks and the gate command the approved mock draws | low |
| A stored per-change file the panels read | Fast reads | A stored state ADR 0010 decision 3 and ADR 0017 reject | medium |
