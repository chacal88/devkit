# Release note

packs:
- devkit-openspec: minor

## a typed roadmap run starts one waiting session per item and orders each by message

- **devkit-openspec**: `/devkit roadmap [<name>] [round <k>] [<n>]` starts, on the owner's typed turn,
  one session of the project per pending, unticked, unarchived item of the chosen roadmap and round,
  through the app's `mcp__ccd_session__start_session`, and records each in the run file (`items`); an
  item the app refuses, or one another machine holds, is listed as without a session. The typed run
  creates no scheduled task: `run` prints `start-session` actions in place of `install-task`, a task an
  earlier run left is cleared from the run file and named for the owner to delete in the app, and
  `--after task=...` is no longer read. A started session runs `item-turn` and prints one waiting line
  until its order; the run's session runs `conduct` on each of its turns (typed turns, an item session's
  end-of-turn report, the owner-watch's end, a train command's end), which sweeps the run, hands
  delegated gates to record, dispatches the train first, records each ready item's order once
  (`orders`) and each due wake-up (`wakes`), and the session sends them with `SendMessage`. An ordered
  session claims its item and drives its change as a tick's session does, its `open` going ahead on the
  owner's typed command; `lost` marks a session that no longer answers, and typing the command again
  starts sessions only for the items that have none. The guard knows an item's session by its first
  message: it never asks the owner, never writes a gate file, and stops as a tick's session does; the
  typed session holding the train's claim stops as a tick's does. The `devkit` skill stays typed only.
  The tick's code, its prompt hook and the task fields stay, unused by a typed run
  (ADR [roadmap-run-preopens-sessions]).
