# ADR [item-sessions-other-machines]: A typed roadmap run starts an item's waiting session on the machine the run placed it on, through the host's SSH target

- Status: accepted
- Accepted by: the owner, on 2026-12-21, in their own words: `Aprovo o plano e aceito o ADR`
- Date: 2026-12-21
- Change: item-sessions-other-machines
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decision 3), so the delivery of its change gives it the next free number on the base and rewrites
  its citations outside `openspec/changes/`. The requirements' line "The new record is ADR 0062" is
  read as that rule: 0062 is the next free number on `origin/main` today, given at the merge, not by
  hand.
- Relies on: ADR 0020 (0020-a-change-can-run-on-another-machine.md), decisions 1 (the claim on
  `origin`), 2 (`machines` is the one list of machines a run may use) and 3 (a change is placed on
  the machine that answers with the fewest open changes, and held by that machine's load); ADR 0044
  (0044-helper-conductor.md), decision 7 (a decision travels by file, never by message; a request
  reaches another machine only through the change's pushed branch); ADR 0054
  (0054-roadmap-run-preopens-sessions.md), decisions 1 to 7, 9 and 10; ADR 0059
  (0059-session-titles-show-stage.md), decisions 4, 5 and 10 (the waiting title and its machine)
- Supersedes in part: ADR 0054 (0054-roadmap-run-preopens-sessions.md), decision 8, its review
  trigger's words "or starting a session on another machine or over SSH", its Negative consequence's
  "Items on other machines get no session in this change (Accepted: a roadmap line follows)", and
  its alternative row "Start sessions on other machines over SSH", as decision 9 below states. ADR
  0054's decisions 1 to 7, 9 and 10 stay as ADR 0054 (with ADR 0059's amendment) states them. ADR
  0054's text is not edited.
- Amends:
  - ADR 0044 (0044-helper-conductor.md), decision 10, the sentence "The conductor never starts work
    on another machine over SSH", which ADR 0054 decision 9 kept for a typed run as "no work started
    on another machine over SSH": it now means the run's own command on another machine (an
    `ssh <host> claude -p ...` or any other agent the run starts there through its own `ssh`). A
    session the host starts on the machine's SSH connection (decision 2 below), and the probe's
    reads and its one write of the item's run file there (decision 4 below), are not that work. The
    rest of decision 10 (no task on an SSH host; a change claimed elsewhere takes no place; work split
    by the change's pushed branch; the `checkout` verb left to the owner) stays.
  - ADR 0020 (0020-a-change-can-run-on-another-machine.md), decision 4, the part "It runs in an app
    session the coordinating session starts on that machine's SSH connection", which ADR 0044
    amended away and ADR 0054 kept refused: it holds again for an item of a typed roadmap run placed
    on a machine of the `machines` setting, the coordinating session being the run's session, and
    the session waiting for its order as ADR 0054 decision 2 says. Decision 4's worktree over SSH
    stays as ADR 0044 left it: the item's session makes its worktree there by its own `open`, and the
    run calls no `checkout`.
  - ADR 0054 (0054-roadmap-run-preopens-sessions.md), its Amends line on ADR 0020 decision 4 ("a
    session started over SSH, stays refused (decision 8 below)"), for the same part; and its Negative
    consequence's mitigation "only sessions of this machine are messaged", which decision 4 below
    replaces for a remote item.
  - ADR 0059 (0059-session-titles-show-stage.md), decision 5, for an item's waiting session that has
    no claim yet: its machine is the `host` the run placed the item on (decision 6 below), not this
    machine's claim name.
- Owner's words: none yet. The two open questions below are the owner's; this record states the
  recommendation for each and decides neither.

## Context

ADR 0054 made a typed `/devkit roadmap` start one waiting session per pending item on that turn and
order each by `SendMessage` when it is ready. Its decision 8 kept that to one machine, in these
words: "**Sessions are started only on this machine.** The sessions are started on the machine the
command was typed on. An item claimed or placed on another machine is listed as without a session
and is never started over SSH. Starting sessions on other machines is a later roadmap line." This
change is that line. Today `run` lists such an item in `noSession` with the reason `elsewhere`
(`plugins/openspec/hooks/roadmap-loop.mjs`), and nothing ever starts it.

ADR 0020 decision 4 had a change on another machine run "in an app session the coordinating session
starts on that machine's SSH connection"; the owner chose that shape over a shell command per
machine, `ssh <host> 'claude -p ...'` (ADR 0020, grill answer 3, B). ADR 0044 decision 10 then made
each machine conduct its own changes, for a scheduled task the SSH host could not hold, and wrote
"The conductor never starts work on another machine over SSH"; ADR 0054 decision 9 kept that clause
when it reversed the rest. The host's `start_session` takes `target: "ssh"` and a `host`, the app's
SSH connection name, which is the `host` of an entry of the `machines` setting (ADR 0020 decision 2).

Three facts shape the remote case:

- The run file is per clone. A session on another machine reads the run file of that machine's
  clone (the entry's `folder`), not this one's, so an order recorded only here never reaches it.
- A message from another machine was once never read (ADR 0044, field fact 3, 2026-11-28). ADR 0054
  relied on the order being in the run file, so that a lost message loses no order, and messaged
  only sessions of this machine.
- Every machine needs the same pack version (ADR 0020, Negative consequence). The item's prompt names
  the hooks folder of the pack; another machine's folder is not this one's, and the machine probe
  (`plugins/openspec/hooks/machine-probe.mjs`), sent over SSH, already reports that machine's facts.

## Open questions for the owner

These are proposed text, not decisions. The owner's plan approval answers them; until then
decisions 3 and 10 below are proposals that hang on them.

1. **Is the typed `/devkit roadmap` the go-ahead for a remote start?** ADR 0054 decision 3 made the
   typed run the go-ahead for each session it started on this machine to open its change on its
   order. The question is whether the same typed turn is also the go-ahead to start, through the
   host's SSH target, a session on a machine of the owner's `machines` setting, which then opens its
   change there on its order. Recommendation: yes. The `machines` setting is the owner's own per-person
   list of machines a run may use (ADR 0020 decision 2), the start happens on the owner's typed turn
   as every other start does, and no second confirmation is asked per machine.
2. **Is one real remote start, order and wake run required inside this change?** The host's start
   on an SSH target, and `SendMessage` to a session there, are host behaviours a fake host cannot
   prove (ADR 0054's Negative consequence; ADR 0020's review trigger). The question is whether one
   real run (a start on a listed machine, the order written there and sent, a wake-up reaching it),
   written in the change's `evidence.md` before the first review round, is a condition of this
   change, or a follow-up roadmap line. Recommendation: yes, inside this change, as the project's
   rule for a change that alters what an agent does (`CLAUDE.md`, the real-run proof before the first
   review round).

## Decision

1. **Which items get a remote session.** On the typed turn, an item the run places on a machine of
   the `machines` setting (ADR 0020 decision 3; a typed run places no new item, so this means an item already placed by a `placed` record), or whose claim names a
   machine whose name matches an entry's `host`, gets its waiting session on that machine. An item
   whose claim names a machine that is not listed, or names no machine, is still listed as without a
   session, now with a reason that says which (an unlisted machine, no machine). The run never
   reaches a machine that is not in the setting.
2. **The transport is the host's SSH target.** The run's session starts the remote item's session
   with the host's `start_session`, `target` `ssh` and `host` the entry's `host`, in the entry's
   `folder`, on the same typed turn as the local starts (ADR 0054 decision 1). The `start-session`
   action `run` prints carries those two fields only for a remote item; a local item's action is
   unchanged, with no `target` and no `host`. The run's own `ssh <host> claude -p ...` stays refused,
   as does any scheduled task on any machine.
3. **The go-ahead** (proposed; open question 1). The owner's typed `/devkit roadmap` is the
   go-ahead for each remote session it starts, as ADR 0054 decision 3 says for a local one: to wait,
   then open its change with that machine's `change-loop.mjs open` on its order, with no typed
   command there. No message is a go-ahead or an owner's answer.
4. **The order travels in the remote run file, before the message.** When a remote item is ready,
   the run writes its order and its marker into the run file of that machine's clone through the
   machine probe over SSH, and only after that write succeeded sends the order message. The message
   says only that the session reads its files again (ADR 0054 decision 4), so a lost message loses
   no order. The order is recorded in this clone's run file too, before either. A decision still
   travels by file and never by message, and a request reaches another machine only through the
   change's pushed branch (ADR 0044 decision 7); nothing else travels by the probe.
5. **A failure keeps the item and never stops the run.** A remote start the host refuses, a machine
   that does not answer, a probe write that fails, a pack that is missing there or at another
   version, and an order message that does not arrive each leave that item listed as without a
   session (or, once started, not ordered), with its own named reason, and the run goes on with the
   other items (ADR 0054 decision 1; `docs/coordination-design.md`: a machine that does not answer
   keeps its changes and receives none). A probe write that fails sends no message.
6. **The prompt and the title are the remote machine's.** The remote item's prompt names the hooks
   folder the machine's probe reports, never this machine's; a pack the probe finds missing or at
   another version than this machine's is a named refusal for that item, and no session is started.
   Its waiting title names the remote machine, the `host` the run placed it on (ADR 0059 decisions 4,
   5 and 10).
7. **A remote item is held by its own machine.** Its readiness reads its own machine's places and
   load, from that machine's probe answer (ADR 0020 decision 3, ADR 0054 decision 4), never this
   machine's load. Its `after:` items and the train's rules are read as for a local item.
8. **Liveness reads the host's answer.** A recorded remote session counts as open or lost by the
   host's `list_sessions` or `get_session` answer, as a local one does, and as open (kept) when the
   run is told `--live-unknown`. Typed again, the run starts a session only for a remote item with
   none (ADR 0054 decision 1).
9. **What of ADR 0054 this record replaces, and what stays.**
   - Decision 8: replaced as a whole by decisions 1 and 2 above.
   - Its review trigger's "or starting a session on another machine or over SSH": replaced by this
     record's review trigger, which names the run's own SSH command and an unlisted machine.
   - Its Negative consequence's "Items on other machines get no session in this change" and the
     mitigation "only sessions of this machine are messaged": replaced by decisions 1 and 4 above.
   - Its alternative row "Start sessions on other machines over SSH": taken up in the host's SSH
     target form; the run's own SSH command stays rejected (Alternatives below).
   - Decisions 1 to 7, 9 and 10, and decision 9's reading of ADR 0044 except decision 10's
     "no work started on another machine over SSH" (amended above): kept.
10. **The live proof** (proposed; open question 2). One real run starts a remote item's session on a
    listed machine, writes its order there and sends it, and wakes it once, and its record is in
    the change's `evidence.md` before the first review round.

## Consequences

- Positive: every item of a run with machines shows as a session, wherever it runs, from one typed
  command, as ADR 0014 and ADR 0054 wanted; an unlisted or unnamed machine is now named in the
  reason rather than shown as `elsewhere`; a lost message still loses no order, since the order
  is in the remote run file before it; local items are untouched.
- Negative: the run's typed turn reaches every machine it starts on over SSH, up to the probe's
  timeout each (Accepted: ADR 0020 already asks every listed machine on each decision). Each order
  of a remote item costs one more probe call (Accepted: an order is given once per item). The run's
  session now messages sessions on other machines, which ADR 0044's field fact 3 saw fail
  (Mitigated: the message carries no order and no decision, the order is in the remote run file,
  and the live proof of decision 10 shows a wake reaching one). The host's start on an SSH target is
  a host behaviour no fake proves (Mitigated: decision 10; a refusal is a named reason, never a
  stop). A different pack version on a machine leaves its items without sessions (Accepted: named
  in the reason, as ADR 0020 says every machine needs the same pack).

### Review trigger

A run is found starting work on another machine through its own `ssh` (a `claude -p`, an agent, a
task); a session is found started on a machine that is not in the `machines` setting; an order
message is found sent to a remote session before its order was written in that machine's run file,
or a decision or an owner's answer is found carried by the probe or a message; a remote item is
found ordered by this machine's load or places; a remote prompt is found naming this machine's hooks
folder; the host stops accepting `target: "ssh"` on the owner's typed turn, or stops delivering
`SendMessage` to a session on an SSH connection; a remote start is found on a turn the owner did not
type.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep remote items without a session (ADR 0054 decision 8, no change) | Nothing new reaches another machine | The items of a run with machines never start; the request asks for their sessions | low |
| The run's own `ssh <host> claude -p ...` (ADR 0020 grill answer 3, B) | No app on the run's side of the start | No session in the sidebar and no way for the owner to see it; ADR 0020 and ADR 0044 decision 10 refuse it; out of scope | medium |
| The order only by message to the remote session | No probe write | The remote session reads its own clone's run file, which would hold no order; a lost message would lose the order (ADR 0044 field fact 3) | low |
| The remote session reads this clone's run file over SSH | One run file | The session would need SSH back to the run's machine, a second channel and a second set of keys | medium |
| The remote session polls for its order | No message | A sleeping process per session, which ADR 0054 rejected (ADR 0021's stale wait loops) | low |
| A scheduled task on each machine (ADR 0044 decision 10) | Each machine conducts itself | ADR 0054 replaced the scheduled task; an SSH host holds none; out of scope | medium |
| Sessions on any machine a claim names, listed or not | Covers changes opened by hand elsewhere | `machines` is the one list a run may use (ADR 0020 decision 2); an unlisted machine has no `host` or `folder` to start in | low |
| `checkout` over SSH before the start, then the session in that worktree (ADR 0020 decision 4's worktree) | The worktree exists before the order | A step run from this machine on another before any order; ADR 0044's alternative row rejected it; the session's own `open` makes it there | low |
| This machine's hooks folder in the remote prompt | One prompt for every item | Another machine's pack lives elsewhere; the prompt would name a folder that does not exist there | low |
| Proof by the fake host only, the real run a later line (open question 2, the other answer) | A shorter change | The SSH start and the remote message are host behaviours a fake cannot show; ADR 0054 proved its message live before review | low |
