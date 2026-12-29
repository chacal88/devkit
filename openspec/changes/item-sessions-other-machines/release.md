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
  setting, its claim names no machine, the machine did not answer, it answered with an error (said with its own
  words), or the pack there is missing or at another version. A local item's session, prompt, title and order are as before, and with the
  `machines` setting unset nothing is asked over SSH.
- **devkit-openspec**: `/devkit roadmap stop` and "start anyway" reach the listed machines too. A stop is
  recorded as the run's end only when no item is being driven here or there, and a machine that cannot be
  told is named with what to type on it. Start anyway lets go on the items a listed machine's load holds at
  that moment, and no other.
- **devkit-openspec**: an order whose answer is lost on the way back is kept as not confirmed. A stop still
  reaches that machine, and the next turn reads what it holds before it orders the item again. The run is not
  recorded stopped while an order may still be on its way.
- **devkit-openspec**: an item on a listed machine stops at its first owner gate or its train and is
  answered in its own session; the run's session does not show it.
- **devkit-openspec**: `machine-probe.mjs` gains the verbs `item-facts` (read-only), `item-order`,
  `item-stop` and `item-anyway` (its three writes), `roadmap-loop.mjs` the verbs they run there,
  `item-turn --remote` and `conduct --machines`, and the board says when an item's session runs on another
  machine.
- Repository: ADR [item-sessions-other-machines] records the decision (it supersedes ADR 0054
  decision 8), ADR [item-sessions-other-machines-remote-proof] its proof by tests only, ADR
  [item-sessions-other-machines-remote-controls] the stop and the start anyway, and ADR
  [item-sessions-other-machines-lost-reply] what a lost answer means; `docs/openspec-flow.md`, the devkit skill and the plugin README say where a remote
  item's session runs.
