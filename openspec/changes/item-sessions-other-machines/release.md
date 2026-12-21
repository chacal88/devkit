# Release note

packs:
- devkit-openspec: minor

## A roadmap run starts an item's waiting session on the listed machine that holds it

- **devkit-openspec**: a typed `/devkit roadmap` now starts, through the app's SSH connection, the
  waiting session of an item whose change another machine of the `machines` setting holds, or that the
  run file records there. The session's prompt and messages name that machine's own pack, and its
  waiting title names that machine. Its order is written into that machine's run file through the
  machine probe before the order message is sent, and it is ordered and woken by that machine's own
  load and places. The run never starts a session by its own SSH command and never reaches a machine
  that is not in the setting.
- **devkit-openspec**: an item that gets no session names why: its machine is not in the `machines`
  setting, its claim names no machine, the machine did not answer, or the pack there is missing or at
  another version. A local item's session, prompt, title and order are as before, and with the
  `machines` setting unset nothing is asked over SSH.
- **devkit-openspec**: `machine-probe.mjs` gains the verbs `item-facts` (read-only) and `item-order`
  (the one write, the item's order), `roadmap-loop.mjs` the verbs they run there and `item-turn
  --remote`, and the board says when an item's session runs on another machine.
- Repository: ADR [item-sessions-other-machines] records the decision (it supersedes ADR 0054
  decision 8); `docs/openspec-flow.md`, the devkit skill and the plugin README say where a remote
  item's session runs.
