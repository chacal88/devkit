<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> Split the open items of `openspec/roadmap.md` into named roadmaps by front, as files under `openspec/roadmaps/<name>.md`, each with its rounds and items, using what `multi-roadmaps` builds: the coordinator and its loop, the delivery train and the release, the suite and its gates, project setup and intake, the panels and the status bar, the CompozyOS driver, and the loose items; the done rounds stay in the default roadmap as history, and the "Order of the remaining work" note at the top of that file goes away. Constraints learned today: suite tests read the LIVE `openspec/roadmap.md` (`change-loop-remote-state.test.mjs`, "jira-entry AC-10 ...", needs the `jira-entry-live` line under "Round 20b" after "Round 20"): before moving any line, search every test under `plugins/` that reads the live roadmap or a roadmap line by id, list them in the plan, and keep each pinned line where its test reads it (or move the test's invariant with it, naming the invariant); run those tests in the gate. Read the open items from origin/main's roadmap at the time you write the files; items already ticked today stay ticked in the default roadmap.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
