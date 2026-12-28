# ADR 0059: A change session's title shows a mark, the machine, the stage word and the change id, and the run's session renames the idle item sessions

- Status: accepted
- Accepted by: the owner, on 2026-12-12, in the approval of the plan of change session-titles-show-stage (openspec/changes/session-titles-show-stage/approval.md)
- Amended by ADR [panel-readable-roadmap] (panel-readable-roadmap.md)
- Date: 2026-12-12
- Change: session-titles-show-stage
- Number: 0059, given by the delivery train at the join of change session-titles-show-stage (train 130)
- Relies on: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1 (the state is
  derived in one place, on every read); ADR 0020 (0020-a-change-can-run-on-another-machine.md),
  decision 1 (a change's claim names its machine); ADR 0054 (0054-roadmap-run-preopens-sessions.md),
  decisions 1, 2, 4 and 8 (one session per item, recorded in the run file, waiting for its order,
  ordered by the run's session, started only on this machine); ADR 0044 (0044-helper-conductor.md),
  the session of a scheduled tick
- Amends:
  - ADR 0014 (0014-each-roadmap-change-runs-in-a-session-of-its-own.md), decision 3, as ADR 0017
    decision 4 amended it (and ADR 0020 decision 8 amended that): the title of a change session takes
    the form of decisions 2 to 7 below, with no stage icon and no state icon, and the session renames
    itself when that title changes (decision 8 below), not when the stage icon changes.
  - ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 4: its form (the stage icon,
    the state icon while stopped, 📦 once archived) stays the form of the state's own title
    (`state.title`), which the board, the state command, the status line and the panels show; it is no
    longer the title a session is given. This record also takes up the option ADR 0017 rejected, "A
    state icon while the change runs too", for the session's title only, on the owner's answer 5 of
    `requirements.md`.
  - ADR 0020 (0020-a-change-can-run-on-another-machine.md), decision 8, the session title `⏳ <id>` of
    a change waiting for a place: that session's title carries the waiting mark of decision 4 below;
    the state's title keeps `⏳ <id>`.
  - ADR 0013 (0013-the-roadmap-coordinator-is-the-owners-session.md), decision 4, as ADR 0044 decision
    8 and ADR 0054 decision 9 amended it: each roadmap's run file gains the field `titles`
    (decision 9 below) and loses none.
  - ADR 0054 (0054-roadmap-run-preopens-sessions.md), decision 7 (the run's session does the tick's
    other work on its own turns): that work includes the renames of decision 9 below; and its header's
    reading that ADR 0014 decision 3 and ADR 0017 decision 4 "stay as ADR 0044 left them": an item's
    session carries a title again, as decision 1 below says.

## Context

Note (panel-readable-roadmap, 2026-12-28): decision 11 holds but for the roadmap panel's label of a line, which is the short title.

ADR 0014 decision 3 gave a change session a title of the stage's icon and the change id, and ADR 0017
decision 4 put the state icon before it while the change is stopped. ADR 0044 removed the change
sessions of a roadmap run, and ADR 0054 brought them back as item sessions, started on the owner's
typed turn; the record names no title for them, and the start gives the host `devkit: <id>`
(`startInputOf` of `roadmap-loop.mjs`). No session of the flow renames itself since, the devkit skill
saying nothing about it, and the run's session never renames an item session.

The owner saw a mock of the item sessions in the app's sidebar on 2026-12-12 and asked that the
project's sessions show at a glance what each is doing:
`Ficou bem bom, gostei, tá? Eu acho que nós devíamos implementar isso no projeto também.`
In the grill of `session-titles-show-stage`, relayed by the coordinator, he chose the form
`<mark> <machine> · <stage> · <change id>`, the five marks of set `c` (answer 5), the stage words of
answer 4, the Jira key's place (answer 3), the cut at 59 code points (answer 6), the machine
(answer 9: `qual máquina está acessando`), and that the run itself keeps the idle sessions' titles
current (answer 7:
`precisaria colocar isso que eu estou te pedindo numa espécie de loop para sempre estar verificando e atualizando`).
The board, the state command and the panels keep their form (answer 2). An earlier answer the same
day ruled out marks that look like a button the owner could press:
`os botoes play e pause ficaram estranhos, por que parece botao ai a pessoa se confunde e acha que estao trocados`.

The host tool is `mcp__ccd_session_mgmt__set_session_title` (`session_id`, a `local_...` id or `self`;
`title`). By its schema, relayed by the coordinator (`requirements.md`, Assumptions), only the
app has it, only a main session can call it, and it asks the person, or declines on
an unattended turn, when the person set the current title by hand. A script cannot call it.

## Decision

1. **Which sessions.** The title of this record is the title of an item's session of a roadmap run
   (ADR 0054) and of the session of a `/devkit change` run. The run's own session, the session of a
   scheduled tick (ADR 0044), the train's session and every CompozyOS run get none and rename nothing
   for themselves.
2. **The form.** `<mark> <machine> · <stage> · <change id>`, the parts separated by a space, the
   middle dot U+00B7 and a space. A stage with no word in decision 3 (none known, or a stage of
   another script such as `devkit-project`'s) gives no stage part.
3. **The stage word**, in the language of the call (`--lang`): the opening and the grill `request`
   (`pedido`); the mock-up, the decisions, the proposal, the specs, the design, the tasks, the
   readiness and the approval `plan` (`plano`); the implementation `build` (`implementação`); the unit
   tests, the end-to-end tests and the evidence `tests` (`testes`); the review `review` (`revisão`);
   the delivery `delivery` (`entrega`); the retro and the archive, and an archived change, `archiving`
   (`arquivando`).
4. **The mark**, the first that applies: 🏁 an archived change; 🚂 a change boarded or on a train,
   whose stage part ends with ` #<number>` of the change's pull request when one is known; 💤 a change
   held for a place, the load or a dependency, waiting for its order, ready for a session to go on
   (the reason `ready`), or blocked waiting for a place on its machine; 🙋 any other change that waits for the owner or is blocked (a question, an approval, a
   red gate, the budget, a pause, a pull request left to the owner to merge); 🏁 a change whose pull
   request is merged (its retro and archive steps, the release tag, its archive branch); 🏃 a change at
   work, a wait on the checks, the merge or a silent GitHub included. Each is one code point.
5. **The machine** is the name the change's claim records (`x-devkit-machine` of its `.openspec.yaml`):
   the `host` of the run's `machines` setting for a change placed on another machine, this machine's
   claim name (its hostname up to the first dot) for a change opened here, and this machine's claim
   name when the claim names none or cannot be read. The run's `machines` setting itself is not read:
   a change placed on another machine was opened with that setting's `host`, so its claim names it. No hostname is written into the repository by this record: the
   title lives in the host's session list and in the run file, outside every working tree.
6. **The Jira key.** A change opened from a Jira task carries the key the change's `requirements.md`
   records, after the stage part: `<mark> <machine> · <stage> · <KEY> · <rest of the id>`, the rest
   being the change id less the key's id prefix and its dash; an id that is the prefix alone has no
   last part, and an id that does not start with it is kept whole.
7. **The length.** A title is at most 59 code points: a longer one is cut at 59, so the end of the
   change id goes first and what comes before it is kept whole, unless that part is itself longer
   than 59 (a very long machine name), when the cut falls inside it; a cut that leaves the title
   ending in spaces or middle dots drops them.
8. **A session sets its own title.** The scripts print the title (`sessionTitle` in the change loop's
   action; in `helper-next`'s, only for the item's own session, which it knows by that session's
   live claim and the item's order (the session passes its own session id, not the `local_...` id its
   start recorded), and only when it changed since the last one the run file records under the
   recorded `local_...` id) and never call the host. The devkit skill tells a `/devkit change`
   session and an item's session, the main session only, to set it with `session_id` `self` once per
   new title; a tool that does not load, errs or is refused gets no second call for that title and no
   word to the person.
9. **The run's session renames the idle item sessions.** On each of its turns, right after its sweep and
   before any other action, `conduct` prints one `rename` action, to an item's recorded live session,
   for each item whose title now differs from the last one the run file's `titles` records for that
   session: an item archived or skipped (🏁 at the archive); an item held for GitHub or boarded on a
   train (the title the change loop gives it); an item blocked because its train left it red or its
   live check was red (the recorded title with 🙋 first, since those two holds are written outside
   the item's own drive while its session idles); and an item with no hold and no order (the waiting
   form, at the opening). Each rename is recorded before it is printed, and a rename the host refuses
   is not given again. An item with no recorded title, a lost session, a record naming another
   session, a live claim, or any other hold (the owner, a place, the load, a dependency, a delegated
   gate, an escalation, another machine, any other block) gets none: those holds are written on a
   turn of the item's own drive, which gave its session the title then, or before its order, while
   its session still shows its waiting title. An ordered item with no hold is woken by the same turn
   and gives itself its title, as a change a train merged does. A rename goes only to a session the run's session started, so never
   to the run's own session; no check compares them. Nothing is added to a timer: the renames ride
   the turns ADR 0054 decision 7 already gives the run's session.
10. **An item's session starts with its waiting title.** The start of an item's session (ADR 0054
    decision 1) gives the host the waiting form of decision 4 at the request stage, in place of
    `devkit: <id>`, and the run file records it for that session.
11. **The state's title keeps its form.** `state.title`, the board, the state command, the status
    line and the panels are unchanged: ADR 0017 decision 4's form, which `changeState` derives.

## Consequences

- Positive: each change session in the sidebar says what it does, where and at which stage, in the
  person's language; an item session that sits idle while its change is boarded, left red or
  archived is renamed by the run's next turn, and a change a train merged is woken by that turn and
  retitles itself; the board and the panels are untouched.
- Negative: this machine's claim name is a hostname, often a dozen code points of the 59 (Accepted:
  the owner asked to see the machine; a shorter label would need a setting). A `/devkit change`
  session compares a title with the last one it set in its own conversation, so a compacted or new
  session may set the same title once more (Accepted: the call changes nothing, and a hand-set title
  is asked once). An item's session started by an earlier release has no recorded title, so the run's
  session renames it only after its own drive set one (Accepted: a typed run of this release records
  the start title). A rename the person declines leaves the person's title (Accepted: answer 8).
- Neutral: the run file gains `titles`; a run file without it reads as no title recorded.

### Review trigger

The host gains a session status or icon, changes the tool's fields or lets a subagent call it; the
owner asks for another machine label; a session is found renamed by a session this record does not
name, or renamed twice to the same title by the run.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep ADR 0017's icon title | Nothing to build | The owner chose the new form in the grill | low |
| The new form in `state.title` | One title | The board, the state command and the panels change, which answer 2 refuses | medium |
| A second action field beside `sessionTitle` | `sessionTitle` keeps the state's title | Nothing reads `sessionTitle` but this flow, and two title fields invite the wrong one | low |
| The run's session renames every item on every turn from the change loop | Every move covered | One change-loop read per item per turn, as the roadmap grows; most moves are the item session's own, which renames itself | low |
| The item's session remembers its last title | No run-file field | The skill keeps no state; the run's session could not tell which titles changed | low |
| A timer or a wake-up that refreshes the titles | Titles move without a turn | A schedule again, which ADR 0054 and `requirements.md` (Out of scope) exclude | low |
| A fixed word for this machine | No hostname on screen | The app lists several machines' sessions side by side; the word tells them apart in nothing | low |
| The train's pull request number on a change carried by a train | The number that moves | The change's own pull request is the one the owner follows from its boarding to its merge | low |
