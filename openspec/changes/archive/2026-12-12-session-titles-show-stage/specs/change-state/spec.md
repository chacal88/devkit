<!-- devkit-stage specs result=passed attempt=1 commit=24de934c7afeee7ec8068a148e8d41d6107efb12 -->
# Spec Delta

## ADDED Requirements

### Requirement: A change session's title shows a mark, the machine, the stage word and the change id
The action `change-loop.mjs next` prints SHALL carry `sessionTitle`, the session's own title, `<mark> <machine> · <stage> · <change id>`, the parts joined by a space, U+00B7 and a space. The stage SHALL be the word of its group in the call's language: request (`pedido`), plan (`plano`), build (`implementação`), tests (`testes`), review (`revisão`), delivery (`entrega`), archiving (`arquivando`). A stage of no group SHALL have no stage part.

#### Scenario: A change at its plan
- **WHEN** `next --change feat --lang en` runs on a change at its proposal, claimed by the machine `box-a`
- **THEN** the action's `sessionTitle` is `🏃 box-a · plan · feat`

#### Scenario: The call's language
- **WHEN** the same command runs with `--lang pt-BR`
- **THEN** the `sessionTitle` is `🏃 box-a · plano · feat`

#### Scenario: Each stage group
- **WHEN** the title is built for each stage of the `devkit` and `devkit-lite` scripts
- **THEN** the opening and the grill read `request`, the mock-up to the approval `plan`, the implementation `build`, the unit tests, the end-to-end tests and the evidence `tests`, the review `review`, the delivery `delivery`, and the retro and an archived change `archiving`

#### Scenario: A stage of no group
- **WHEN** the title is built for a stage id that is in no group
- **THEN** the title is `🏃 box-a · feat`, with no stage part

### Requirement: The title's mark follows the change's state
The mark SHALL be the first that applies: 🏁 archived; 🚂 boarded or on a train, its stage part ending ` #<n>` of the change's pull request when known; 💤 held for a place, the load or a dependency, waiting for its order, ready for a session to go on, or blocked waiting for a place; 🙋 any other wait for the owner or block; 🏁 its pull request merged (the retro, the archive, the release tag, the archive branch); 🏃 otherwise, a wait on the checks, the merge or a silent GitHub included.

#### Scenario: A change on a train or waiting for one
- **WHEN** `next` ends a change carried by an open train, or one waiting for the train that left it, whose own pull request is number 12
- **THEN** its `sessionTitle` is `🚂 <machine> · delivery #12 · <id>`

#### Scenario: A change on its archive branch
- **WHEN** `next` runs on a change whose worktree is on the branch `chore/archive-<id>`, before its retro and its release tag
- **THEN** its `sessionTitle` starts with 🏁

### Requirement: An end the session declares carries its title
The marks SHALL reach an end the session declares through `change-loop.mjs reply` (the keys `blocked`, `waiting-pr-decision`, `waiting-pause`, `waiting-owner-decision`): for a change with a folder in a checkout the reply SHALL end with the line `devkit-title: <title>`, the change's title with the mark of the declared end's state; for a change with no folder it SHALL print no such line. Its first line SHALL stay `devkit-end: <id> <state>`.

#### Scenario: A pause the session declares
- **WHEN** `change-loop.mjs reply waiting-pause --param id=feat --lang en` runs on a change at its proposal
- **THEN** the first line is `devkit-end: feat waiting-for-owner`, the reply follows, and the last line is `devkit-title: 🙋 <machine> · plan · feat`, with `plano` under `--lang pt-BR`

#### Scenario: Each end a session declares
- **WHEN** the same change's session runs `reply` with `waiting-owner-decision`, `waiting-pr-decision`, `blocked` for a red gate or `blocked` for a hold
- **THEN** each output's last line is `devkit-title: 🙋 <machine> · plan · feat`

#### Scenario: The stop after a declared end with its title
- **WHEN** the record's last output is such a reply
- **THEN** the stop hook lets the turn end at the first attempt

#### Scenario: A change with no folder
- **WHEN** `reply waiting-pause` runs for an id no checkout holds a folder of
- **THEN** it prints the end line and the reply only, with no `devkit-title:` line

#### Scenario: A boarded change
- **WHEN** `next` ends a change boarded on the delivery train whose pull request is number 12
- **THEN** its `sessionTitle` is `🚂 <machine> · delivery #12 · <id>`

#### Scenario: A change waiting for the owner
- **WHEN** `next` ends a change at its grill, its approval, its budget, a pause, a red gate or a pull request left to the owner
- **THEN** its `sessionTitle` starts with 🙋

#### Scenario: A change held for a place
- **WHEN** `next` ends a change blocked for no free place on its machine
- **THEN** its `sessionTitle` starts with 💤

#### Scenario: A change waiting on the checks
- **WHEN** `next` ends a change waiting on its pull request's checks or its merge
- **THEN** its `sessionTitle` starts with 🏃

#### Scenario: A merged change at its retro
- **WHEN** `next` gives a change whose pull request is merged its retro step
- **THEN** its `sessionTitle` is `🏁 <machine> · archiving · <id>`

#### Scenario: An archived change
- **WHEN** `next` runs on an archived change
- **THEN** its `sessionTitle` is `🏁 <machine> · archiving · <id>`

#### Scenario: Only the train marks carry the number
- **WHEN** the title of a change at work is built with a pull request number
- **THEN** the title holds no `#`

### Requirement: A task key goes after the stage and a title holds at most 59 code points
A change whose `requirements.md` records a Jira task SHALL carry its key after the stage part, followed by the change id less the key's id prefix and its dash; an id equal to the prefix SHALL have no last part, and an id not starting with it SHALL be kept whole. A title SHALL hold at most 59 code points: a longer one SHALL be cut at 59, and a cut ending in a space or a middle dot SHALL lose them.

#### Scenario: A change opened from a task
- **WHEN** `next` runs on the change `proj-482-add-login` whose request records the task `PROJ-482`
- **THEN** its `sessionTitle` is `🏃 <machine> · plan · PROJ-482 · add-login`, holding `PROJ-482` once and `proj-482` never

#### Scenario: An id that is the prefix alone
- **WHEN** the title is built for the change `proj-482` with the key `PROJ-482`
- **THEN** the title ends with `· PROJ-482`

#### Scenario: An id that does not start with the prefix
- **WHEN** the title is built for the change `other-name` with the key `PROJ-482`
- **THEN** the title ends with `· PROJ-482 · other-name`

#### Scenario: A long change id
- **WHEN** the title is built for a change id of 70 characters
- **THEN** the title holds 59 code points and keeps whole everything before the change id

#### Scenario: A title of exactly 59 code points
- **WHEN** the title built has 59 code points
- **THEN** it is not cut, and one of 60 is cut to 59

### Requirement: The title's machine is the one the change's claim names
The machine SHALL be the name the change's `.openspec.yaml` records in `x-devkit-machine`: the host of the run's `machines` setting for a change placed on another machine, and this machine's claim name for a change opened here. A missing file or an unreadable name SHALL read as this machine's claim name. No hostname SHALL be written into the repository for a title.

#### Scenario: A change claimed here
- **WHEN** `next` runs on a change whose claim names `box-a`
- **THEN** its `sessionTitle` names `box-a`

#### Scenario: A change placed on another machine
- **WHEN** `next` runs on a change opened for the machine `box-b` of the `machines` setting
- **THEN** its `sessionTitle` names `box-b`

#### Scenario: An unreadable claim
- **WHEN** the change's claim holds a name the claim reader refuses
- **THEN** its `sessionTitle` names this machine's claim name

### Requirement: The state's title keeps its form
`state.title`, the board, the state command, the status line and the panels SHALL keep the state's own title: the stage icon and the id, the state icon first while the change is stopped, 📦 once archived. The session's title SHALL NOT replace it in any of them.

#### Scenario: The state's title beside the session's
- **WHEN** `next` runs on a change waiting for its plan approval
- **THEN** its `state.title` is `🙋 📝 <id>` and its `sessionTitle` is `🙋 <machine> · plan · <id>`

#### Scenario: An archived change
- **WHEN** `next` runs on an archived change
- **THEN** its `state.title` is `📦 <id>`

## MODIFIED Requirements

### Requirement: The state command prints one change's state
`change-loop.mjs state --change <id> --lang <l>` SHALL print JSON holding, for that change, its state
(`running`, `waiting-for-owner`, `waiting-on-github`, `blocked` or `archived`), its reason when one
applies (a code and a phrase in the person's language), its stage with the stage's title in the
person's language, the stage icon, the state icon and the state's title. It SHALL exit 0, write
nothing, call no AI and print no run marker.

#### Scenario: A change waiting for the plan approval
- **WHEN** `state --change feat --lang en` runs on a change whose plan is reviewed and not yet approved
- **THEN** its entry says `waiting-for-owner`, the reason code `waiting-approval` with the phrase "your approval of the plan", the stage `approval` titled "Owner's approval", the stage icon 📝, the state icon 🙋 and the title `🙋 📝 feat`, and the exit code is 0

#### Scenario: The person's language
- **WHEN** the same command runs with `--lang pt-BR`
- **THEN** the reason's phrase and the stage's title are in Brazilian Portuguese and every code is the same

#### Scenario: Nothing is written
- **WHEN** the command runs in a project with a roadmap run file
- **THEN** `git status`, the run file and the list of worktrees are the same before and after, and a project with no run file still has none

#### Scenario: No run marker
- **WHEN** the command prints a change that is blocked or waiting
- **THEN** its output holds no `devkit-run:` line and no `devkit-end:` line

#### Scenario: A change that does not exist
- **WHEN** `--change` names an id with no folder, no line in the run file and no archived folder
- **THEN** the command exits 3 with the plain reply asking for the request again, and the raw message only in its `error` field

#### Scenario: A usage error
- **WHEN** the command gets an unknown option or a word it does not take
- **THEN** it exits 3 with the plain reply and prints no state
