# Release note

packs:
- devkit-openspec: minor
- devkit-panel: minor

## the side pane shows every roadmap run and each change, read-only

- **devkit-panel**: the pane draws the five screens the owner approved: the roadmap coordinator's panel
  (one board per roadmap, `default` first, with its archived count, the run's places, a strip of rounds,
  the stage dots of each change in progress and the groups In progress, Ready to start, Waiting for
  another change, Stuck and Archived), the change coordinator's panel (the change, who acts, its stages,
  the agents of the flow, its documents), the stage detail (phases, gate, open tasks), the help panel
  (the commands that work today and this project's settings) and the band above the prompt box. A
  session on a change's branch opens on that change; any other on the roadmap. It reads
  `change-loop.mjs state`, `roadmap-loop.mjs status --board` and, for the change shown, `flow-check.mjs
  --json`, its `tasks.md` and its proposal's summary, on open, on Refresh, at a turn's end and every 5
  minutes while open, pausing 15 minutes on a GitHub rate limit. It is read-only: no button fills or
  sends a prompt, and no session is listed or opened. A press on a document's name opens its text in a second pane, read at that press only. The old pane's buttons, its conducted-change
  search and its child-session rows are gone. Record: `ADR 0042`, numbered by hand on the coordinator's order of 2026-11-29, an exception to the release-note rule: the train's join renumbers an unnumbered record and rewrites its citations inside the change's folder, and the `devkit-reviews` check refuses a train commit that touches anything but release files, the CI pin, roadmap files and `openspec/trains/<n>.md`; so the delivery numbers no ADR for this change.
- **devkit-openspec**: `roadmap-loop.mjs status --board` prints every roadmap's board as JSON
  (`version` 1: counts, places, rounds and groups, each in-progress row with its change's state entry, built
  by the function `change-loop.mjs state` prints with, equal to its entry unless another roadmap's run file
  records the change, when only `reason` may differ), placed by the same function as the text board of
  `/devkit status`, whose output does not change. `/devkit status` no longer stops with a usage error when a change a named roadmap lists is open in a worktree whose branch is not its id: that change shows outside the roadmap. `flow-check.mjs --json` adds to each stage `titleText`
  and `reasonText` in the `--lang` language, and `reasonText` to `next`; `title` and `reason` stay English.
- Repository: `docs/openspec-flow.md`, `README.md` and `docs/conventions.md` describe the new pane;
  `openspec/config.yaml` lists the new record; ADR 0017 names it as amending.
