<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: Stopping a run orders nothing new and records its end once none is in flight
`/devkit roadmap stop` SHALL claim and order nothing new and let each helper or item's session in
flight finish the step it is in and record its wait; once none is in flight the run SHALL record its
end, as "A run's end is recorded with no task to delete" (`roadmap-conductor`) says, or, for a run
that still records an earlier task, as "A task an earlier run left is blocked and named once" says.
The reply SHALL say where each open change stays.

#### Scenario: Stop with two stages under way
- **WHEN** the person types `/devkit roadmap stop` while two helpers or item sessions drive a stage each and a third change waits for the owner
- **THEN** the reply says the run is stopping and where each of the three stays, no claim or order is recorded after the two drives end, and the run's end is recorded once both released their claims

### Requirement: The roadmap command goes on from where a stop left each change
After `/devkit roadmap stop`, `/devkit roadmap` SHALL go on from the places where the stop's reply
said each open change stays.

#### Scenario: The run after a stop
- **WHEN** the two drives ended and the person types `/devkit roadmap`
- **THEN** no scheduled task is recorded or created, the run's end is cleared, the item sessions still open are kept and sessions are started only for the queued items that have none, and the run's session orders or wakes each change, when it is ready, to go on from its files

### Requirement: The roadmap's delivery decisions are judged from a freshly fetched base
The roadmap command's `run`, `next`, `tick`, `helper-next` and `wait` SHALL fetch the base, as the
change command's `next` does, before they decide the action of a change in its delivery part: at
most once per base in one call, and again at each poll of a wait.

#### Scenario: Three changes in delivery
- **WHEN** `next` decides a roadmap whose three open changes are in delivery against the same base
- **THEN** the base is fetched exactly once in that call

#### Scenario: The roadmap's wait
- **WHEN** the roadmap's wait for a change in delivery polls twice
- **THEN** the base is fetched before each poll

### Requirement: The helper's next judges whether its change is open or done from the fetched base
`helper-next` SHALL also fetch the base before it judges whether its change is open or done, and
SHALL count a change as open or done when any checkout of the clone holds its folder, active or
archived, or when the fetched base holds its folder or its archive.

#### Scenario: A change archived in its worktree after its merge
- **WHEN** `a`'s pull request merged, its worktree on `chore/archive-a` moved its folder under the archive with nothing committed, the main checkout is behind `origin`, and the tick's session calls `helper-next --change a`
- **THEN** the base is fetched once, `a` is not opened again, and the action is the change loop's for `a`'s archive

#### Scenario: A change whose folder is only on the fetched base
- **WHEN** no checkout of the clone holds `a`'s folder, the fetched `origin/<base>` holds its active folder, and the tick's session calls `helper-next --change a`
- **THEN** the base is fetched once, `a` is not opened again, it ends blocked with a reason naming its folder found only on `origin/<base>`, and the same write records the hold and the owner's line and releases its claim

#### Scenario: A change archived only on the fetched base
- **WHEN** no checkout of the clone holds `a`'s folder, the fetched `origin/<base>` holds its archive, and the tick's session calls `helper-next --change a`
- **THEN** the base is fetched once, `a` is not opened again, it ends archived, and the same write records the hold and releases its claim

### Requirement: A failed fetch of the base does not stop a roadmap decision
A failed fetch of the base SHALL NOT stop the roadmap command's decision.

#### Scenario: `helper-next` cannot fetch the base
- **WHEN** the tick's session calls `helper-next --change a` and the base cannot be fetched
- **THEN** whether `a` is open or done is judged from the local copy, and the action carries the failed fetch as `next`'s does

#### Scenario: The remote cannot be reached during a run
- **WHEN** `next` runs and the base cannot be fetched
- **THEN** the decision is made from the local copy, and each change in delivery records the failed fetch

### Requirement: The roadmap's readers never fetch the base
The status command, its machine-readable form, the draft, the run's stop lock and the tick's prompt
hook SHALL never fetch.

#### Scenario: The status board on a stale base
- **WHEN** the status command reads a change in delivery whose base's tracking ref is behind the remote
- **THEN** no fetch runs and the tracking ref stays where it was

#### Scenario: The prompt hook
- **WHEN** the tick's prompt hook decides on a run with a change in delivery
- **THEN** no fetch runs

### Requirement: The JSON board's outside array lists the unfinished changes no roadmap lists
`roadmap-loop.mjs status --board` SHALL print a top-level `outside` array beside `roadmaps` and
`invalid`, `version` still 1: one row per change unfinished in this clone, or open on another
machine by its claim on `origin`, that no valid roadmap lists, with the keys `id`, `machine`,
`phases` and `state` of an in-progress row.

#### Scenario: Every unfinished change is listed
- **WHEN** every unfinished change of the project is a line of some roadmap
- **THEN** `outside` is an empty array

#### Scenario: No roadmap
- **WHEN** the project has no valid roadmap file
- **THEN** `roadmaps` and `outside` are empty arrays and the exit code is 0

#### Scenario: A change another roadmap lists
- **WHEN** `a1` is unfinished in this clone and only the named roadmap `alpha` lists it
- **THEN** `a1` is not under `outside`, and `alpha`'s board places it as before

#### Scenario: Roadmap lines the text board files outside
- **WHEN** a roadmap holds a line ticked but not archived, a line archived with its line unticked and a line whose change began under the previous script
- **THEN** none of the three is under `outside`

#### Scenario: A claim this clone cannot read
- **WHEN** a branch on `origin` that no roadmap lists has a remote-tracking ref that is missing or not current here
- **THEN** it is not under `outside`, and no GitHub call is made to read it

### Requirement: An outside row of this clone carries the state command's entry
A row of the JSON board's `outside` array for a change of this clone SHALL carry the state command's
entry for the change.

#### Scenario: A change no roadmap lists
- **WHEN** the change `loose` is unfinished in this clone with three phases in its `tasks.md`, the roadmaps `default` and `alpha` do not list it, and `status --board --lang en` runs
- **THEN** it exits 0 and `outside` is `[{ "id": "loose", "machine": null, "phases": 3, "state": <entry> }]`, `<entry>` the object `change-loop.mjs state --change loose --lang en` prints for `loose` less its `stageResults`

### Requirement: An outside row open on another machine takes its state from that machine's probe
A row of the JSON board's `outside` array open on another machine SHALL take its `state` by the rule
of an in-progress row open on another machine: the entry its machine's probe answered for the change
less its `stageResults` and with `root` null, or null when that machine was not asked, did not
answer, did not list the change or answered with no `state`.

#### Scenario: A change open only on another machine
- **WHEN** a change no roadmap lists is not unfinished here and its branch on `origin`, current in this clone's remote-tracking refs, holds a claim naming the machine `avell`, and no machine answers with its state
- **THEN** `outside` holds `{ "id": <id>, "machine": "avell", "phases": null, "state": null }`, after the rows of this clone

#### Scenario: A change open only on a machine that answered with its state
- **WHEN** the machines setting lists `avel`, `zzz` is on no roadmap and open only on `avel` by its claim on `origin`, and `avel`'s probe answers with `zzz`'s `state`
- **THEN** `outside`'s row of `zzz` is `{ "id": "zzz", "machine": "avel", "phases": null, "state": <entry> }`, `<entry>` that answer's entry less its `stageResults` with `root` null, and `avel` was asked once for the whole board

## REMOVED Requirements

### Requirement: Stopping a run lets each stage end
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "Stopping a run orders nothing new and records its end once none is in flight", "The roadmap command goes on from where a stop left each change"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The roadmap's decisions are judged from a freshly fetched base
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The roadmap's delivery decisions are judged from a freshly fetched base", "The helper's next judges whether its change is open or done from the fetched base", "A failed fetch of the base does not stop a roadmap decision", "The roadmap's readers never fetch the base"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The JSON board lists the unfinished changes no roadmap lists
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The JSON board's outside array lists the unfinished changes no roadmap lists", "An outside row of this clone carries the state command's entry", "An outside row open on another machine takes its state from that machine's probe"; every scenario of this requirement is under exactly one of them, unchanged.
