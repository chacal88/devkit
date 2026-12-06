<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> panels-board-extras: what the approved mock of the roadmap board (board A) shows and the first panels left out: the five counts in the header, the machine on every card, an Open link from a card to its session, the foot line that says who owes the next action, and the age of the work.

## Assumptions

<!-- Each confirmed by the owner (delegated through the coordinator). Literal paths, fields, names. -->
- The change is `plugins/panel/hooks/roadmap-panel.ts` (`boardRows`, `inProgressRows`, `roadmapRows`) with its labels in `text.ts` / `i18n.ts` and tests in `screens.test.tsx`.
- The five header counts are: delivered (archived), working (Claude acts), waiting for you, in line (ready), waiting on another change.
- "Open" is the existing in-pane press to the change's panel (`changePress`); no session switch exists in the pane API.
- Machine on every card: a line on another machine shows its name as today; a line of this clone shows the hostname read once when the pane opens. The hostname is only drawn on screen and is never written to a repository file, fixture or proof; tests use a made-up name.
- Age of the work stays `sinceLabel` (time in the current state); no new data in `change-state`.
- The foot line reads `who owes: you (n) · agents (m)`, with n from `actingCount` over in-progress and stuck changes and m the other in-progress changes.

## Acceptance criteria

- AC-1: The roadmap board header shows five counts (delivered, working, waiting for you, in line, waiting on another change), summed over every board, in both languages.
- AC-2: Every in-progress card shows its machine: the other machine's name, or for this clone the name given to the builder; a test uses a made-up name.
- AC-3: Every in-progress card of this clone carries an Open press that opens that change's panel; a card on another machine has none.
- AC-4: The board ends with the foot line `who owes: you (n) · agents (m)`, n and m matching `actingCount` and the in-progress count.
- AC-5: The card's age is the existing `since` label, unchanged; no new field is read.
- AC-6: The hostname is read once at pane open, appears in no file of the repository, and a missing hostname draws "this machine".
- AC-7: No existing screen test changes meaning: lines, groups and the Now box keep their text.

## Out of scope

- Opening a session from the pane; the age since the change opened; the panel's colours (`panels-owner-look`).
