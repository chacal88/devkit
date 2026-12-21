<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> An item of a roadmap run that is placed on another machine is listed as without a session and never started. The run should open that item's waiting session on the other machine through the run's own machine list.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Classification: domain=process type=feature flags=[contract] (confirmed by the coordinator on the owner's delegation, 2026-12-21; `contract` because the `start-session` action input and the order a remote session reads gain fields).
- The decision replaced is decision 8 of ADR 0054 ("Sessions are started only on this machine"), with its review-trigger line and its consequence row "Start sessions on other machines over SSH". Decision 10 belongs to ADR 0044, not to ADR 0054. The new record is an unnumbered ADR, status proposed, given the next free number at the merge.
- Scope: only an item placed by the run on a machine named in the `machines` setting (`parseMachines`, `plugins/openspec/hooks/roadmap-loop.mjs`, host match) gets a remote session. An item claimed by a machine that is not listed, or whose claim names no machine, stays listed as without a session, now with a named reason (ADR 0020 decision 2: `machines` is the one list a run may use).
- Transport: the host's `start_session` with `target: "ssh"` and `host` set to the machine's `host` (the app's SSH connection name), as ADR 0020 decision 4 says. The run's own `ssh <host> claude -p ...` stays refused. Whether the typed `/devkit roadmap` is the go-ahead for a remote start is the owner's open question 1 (recommended: yes).
- Order channel: the run's file is per clone, so the order and the marker are written into the remote clone's run file through the machine probe over SSH before the message is sent; the message only says "read your files again" (ADR 0054 decision 4). A lost message loses no order. A request or a decision still reaches another machine only through the pushed branch (ADR 0044 decision 7).
- Failure: a refused remote start, an unreachable machine or a message that does not arrive keeps the item listed as without a session, with the reason, and never stops the run (ADR 0054 decision 1; `docs/coordination-design.md`: a machine that does not answer keeps its changes and receives none).
- The remote prompt uses the hooks folder the machine's probe reports (`machine-probe.mjs`); a pack that is not installed or is at another version is a named refusal for that item.
- The waiting title of a remote item names the remote machine (ADR 0059), not this one.
- A remote item is ordered against its own machine's places and load (ADR 0020 decision 3), never this machine's.
- Closed or lost detection takes the host's `list_sessions` or `get_session` answer for a remote session as for a local one, and uses `--live-unknown` when the host cannot say.
- Live proof: whether one real remote start, order and wake goes into `evidence.md` before the first review round is the owner's open question 2 (recommended: yes, inside this change).
- The other decisions of ADR 0054 and ADR 0044 stay as they are; the new record supersedes decision 8 of ADR 0054 and amends ADR 0044 decision 10, ADR 0020 decision 4 and ADR 0059 decision 5 (the remote title).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `remote-item-gets-start`: with a `machines` list naming host `H` and an item placed on `H`, `run` prints a `start-session` action for that item with `target` `ssh` and `host` `H`, and the item is no longer in `noSession`.
- AC-2 `unlisted-machine-stays-without`: an item claimed by a machine that is not in the list, or whose claim names none, is still in `noSession` and the printed line names the reason.
- AC-3 `order-before-message`: the order and the marker of a remote item are written into the remote clone's run file through the machine probe before the order message is sent; a probe write that fails sends no message, keeps no order here, and the reply names the item, the machine and the reason.
- AC-4 `refusal-keeps-run`: a remote start the host refuses, an unreachable machine and a missing or different pack each list the item as without a session with their own reason and never stop the run or the other items.
- AC-5 `remote-prompt-hooks`: the remote item's prompt names the hooks folder the machine's probe reports, not this machine's.
- AC-6 `remote-title`: the waiting title of a remote item names the remote machine.
- AC-7 `own-places-and-load`: a remote item is held by its own machine's places and load and not by this machine's load.
- AC-8 `remote-liveness`: a recorded remote session counts as open by the host's answer, and as open (kept) when the run says `--live-unknown`.
- AC-9 `local-items-unchanged`: an item on this machine is started as before: no `target`, no `host`.
- AC-10 `docs-and-skill`: `docs/openspec-flow.md` ("Other machines"), the devkit skill's roadmap part and the plugin README say a remote item gets a session on its machine and never one over the run's own SSH command.

## Out of scope

- The run's own `ssh <host> claude -p ...`, and any scheduled task on a machine (still refused).
- The live proof of the failure paths of a local items run (roadmap line `items-run-live-proof`).
- Placing an item on a machine that is not in the `machines` setting.
- Any change to the checkout of a change's worktree on another machine (`checkout`), to the places count or to the load rule.
