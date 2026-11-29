---
name: devkit
description: "Runs one change from the owner's request to its archive in this session: /devkit change <what to do> opens the change in its own worktree and carries it, stage by stage, asking the owner only at the owner's gates (the grill, the mock-up, the plan approval, the retro answers) and waiting on GitHub with no time limit; /devkit change alone continues the unfinished change. /devkit change <Jira key or link> opens the change from that task, read through the session's Atlassian connector, and asks once, when the pull request opens, whether to write its link back. /devkit roadmap [<name>] [round <k>] [<n>] runs a roadmap's ready changes, several at once, and /devkit status shows where everything is. /devkit train departs the boarded changes of a project with a delivery train, together on one train. /devkit setup sets the project up for the devkit flow, or updates its setup. /devkit project [<name>] plans a new project or slice phase by phase with the owner (business, domain model, architecture, implementation plan, roadmap), then delivers it as one pull request. Every decision comes from the change-loop, roadmap-loop and project-loop scripts, never from this text. Use when the owner types /devkit, /devkit change <what to do>, /devkit change <Jira key or link>, /devkit change to continue, /devkit roadmap [<name>] [round <k>] [<n> | stop], /devkit status, /devkit setup, /devkit train or /devkit project [<name>]."
argument-hint: "change [<request> | <change-id> | <Jira key or link>] | roadmap [<name>] [round <k>] [<n> | stop] | roadmap tick | status | setup | train | project [<name>]"
disable-model-invocation: true
---

# /devkit change

`/devkit change <request>` takes one change from the owner's words to its archive, in this session, with one script that decides. This skill is the session's side of it: the script `change-loop.mjs` says what comes next, and this text says how to carry it out. It keeps no state: every call re-reads the change's files, git and GitHub, and the session's transcripts when the project sets a token budget. The session is the change coordinator; it never writes product code itself.

Path used below: `<skill-dir>/../../hooks/change-loop.mjs`, where `<skill-dir>` is this skill's directory. Every call of the script carries `--lang ${user_config.language}`. The roadmap sections below use `<skill-dir>/../../hooks/roadmap-loop.mjs`, whose every call also carries `--load-limit ${user_config.load_limit}`; every call of `run`, `next`, `status` and `checkout` also carries `--machines '${user_config.machines}'`, and `run` also carries `--test-gates ${user_config.test_gates} --test-concurrency ${user_config.test_concurrency}`. The Project section uses `<skill-dir>/../../hooks/project-loop.mjs`.

## Settings

- The person's language is this pack's `language` setting, `${user_config.language}` (`pt-BR` or `en`): the replies, the grill's questions and the stage readout use it. Say every `reply` of the script as it is.
- The load limit of a roadmap run is this pack's `load_limit` setting, `${user_config.load_limit}`: a whole number, the processor load in percent above which no new change starts.
- The test caps of a roadmap run are this pack's `test_gates` setting, `${user_config.test_gates}`, and `test_concurrency` setting, `${user_config.test_concurrency}`: whole numbers, how many selective test runs may run at once on a machine and how many test files each runner takes at once. The typed `/devkit roadmap` records them; a setting that arrives unfilled is used at its default.
- The other machines of a roadmap run are this pack's `machines` setting, `${user_config.machines}`: a JSON list, empty by default. Every roadmap call passes it as it arrives, and the script reads it.
- Only the last message of a turn reaches the owner: a `reply` followed by more tool calls in the same turn is lost. So every `reply` the script printed in this turn that the owner has not been shown is part of the message that ends the turn, in order, before anything else. The turn that opens a change ends with the opening reply and then the grill's first question; a `resume` reply and a `switch-script` reply likewise.
- What the session writes itself follows the rule of the message table: see Never, the first item.
- The project's `devkit:` block in `openspec/config.yaml` holds the language of the project's files (`filesLanguage` in the script's output) and the driver. Write the change's files in `filesLanguage`; the script's `brief` already says so to every stage agent.
- When the owner asks where the change stands, show the stage readout: `node <skill-dir>/../../hooks/flow-check.mjs <id> --lang ${user_config.language}`.

## Start

Run the script with the owner's arguments on standard input, through a quoted heredoc so no character of the request reaches the shell:

```
node <skill-dir>/../../hooks/change-loop.mjs start --lang ${user_config.language} <<'DEVKIT_ARGS'
$ARGUMENTS
DEVKIT_ARGS
```

When a line of the request equals `DEVKIT_ARGS`, use `DEVKIT_ARGS_` followed by digits that no line of the request holds as the terminator. The script prints JSON with a `mode` and a `reply`. Act on the mode:

- `not-built`, `unknown-verb`, `not-set-up`, `setting-unknown`, `driver-not-built`, `driver-no-project`, `nothing`, `train-args` and `setup-no-repo`: say `reply` and end the turn. When the JSON's `settings.driver` is `compozy` and the mode is neither `setup` nor `setup-no-repo`, read the next section instead of the lines below.
- `choose` and `ask-unfinished`: ask `reply` as one question with AskUserQuestion (else say it and end the turn). The options are each listed id and, for `ask-unfinished`, "start the new request". The answer is `resume` of that id, or the new change below; when `task` is not null, "start the new request" goes to `### A Jira task`.
- `resume`: keep `reply` for the message that ends the turn, then enter the Loop with `change`. The `reply` may hold a second line, about a newer flow: keep it as it is.
- `new`: a new change, below.
- `task`: the request is a Jira key or link, in `task`: a new change from that task, in `### A Jira task` below.
- `roadmap`: the Roadmap section below.
- `status`: the Status section below.
- `train`: the Train section below.
- `setup`: the Setup section below, in `root`, whatever the driver.
- `project`: the Project section below, with `text` as the words after `project`.
- `is-slice`: say `reply` and end the turn: the slice continues with `/devkit project` and its name.

## On the CompozyOS driver

Read this section when `start`'s JSON has `settings.driver: compozy`. CompozyOS runs the loop of the change, and this session only starts or resumes that run: it runs no loop, hands no stage and asks nothing of the change (the grill, the approvals and the retro are asked in CompozyOS). Pass the request through the quoted heredoc as `start` does, with the same terminator rule, and in every case below say `reply` and end the turn.

- `new`: propose the id by the rule of "A new change", choose no script, and run the call below. `name-taken`: propose another id and run it again. `name-invalid`: say `reply` and end the turn.
- `resume`: run the same call with the JSON's `change` as `<id>` and an empty heredoc.
- `choose` and `ask-unfinished`: ask as `start` says above, then run the call with the answer: `resume` of the chosen id, or `new` for the new request.
- `roadmap`: run `node <skill-dir>/../../hooks/roadmap-loop.mjs compozy-start --lang ${user_config.language} --load-limit ${user_config.load_limit} <<'DEVKIT_ARGS'` with `$ARGUMENTS` as the heredoc body, as the Roadmap section does for `run`.
- `status`: the Status section, unchanged.
- `driver-no-project`: say `reply` and end the turn.

```
node <skill-dir>/../../hooks/change-loop.mjs compozy-start <id> --lang ${user_config.language} <<'DEVKIT_ARGS'
<the request>
DEVKIT_ARGS
```

The call prints JSON with a `mode`, a `reply`, the run's `runId` and its `url`, and never a `devkit-run:` line. Every mode ends the turn with `reply`, and an exit 3 too (`compozy-unavailable` names what to fix). A change that CompozyOS already runs answers `compozy-running`: say it, start nothing.

## A new change

Typing `/devkit change <request>` is the go-ahead: ask nothing before the change exists.

1. Propose the id from the request: kebab-case, the subject in at most five words and at most 48 characters. State it in the reply; the session does not ask.
2. Choose the script with one rule: `devkit-lite` only for a small change that is easy to undo and touches no screen, no boundary between parts of the project and no contract other parts rely on; `devkit` otherwise and whenever in doubt. Pick one reason code for the choice: `small`, `doubt`, `architecture`, `contract`, `ui`, `capability` or `risk`.
3. Open it, with the request on standard input through the same quoted heredoc, the request verbatim:

```
node <skill-dir>/../../hooks/change-loop.mjs open <id> --script <devkit|devkit-lite> --why <code> --lang ${user_config.language} <<'DEVKIT_ARGS'
<the request, verbatim>
DEVKIT_ARGS
```

Keep `reply` for the message that ends the turn, then enter the Loop with the id. On `name-taken`, choose another id and call `open` again. On any other exit 3, say `reply` and end the turn.

When the owner asks to switch the script before the plan is written, run `node <skill-dir>/../../hooks/change-loop.mjs script <id> <devkit|devkit-lite> --why <code> --lang ${user_config.language}` and say its reply. The grill may also correct a wrong guess: the loop then hands you a `switch-script` step with its command.

When the owner asks to move the change to the newer flow the readout or the resume reply named, run `node <skill-dir>/../../hooks/change-loop.mjs flow <id> --lang ${user_config.language}` and say its reply; never run it unasked.

### A Jira task

The `task` mode opens the change from a Jira task. The script makes no call to Jira and keeps no token: this session reads the task through its own Atlassian connector.

1. Load the connector's Jira tools with ToolSearch (query `jira issue`). The read tool is the one whose name ends in `getJiraIssue`. Its siblings are `getTransitionsForJiraIssue`, `addCommentToJiraIssue`, `transitionJiraIssue` and `getAccessibleAtlassianResources` (the `cloudId` when the read tool asks for one). Use the site whose host the typed link names, else try each accessible site until one reads the task. When no read tool loads, run `node <skill-dir>/../../hooks/change-loop.mjs reply task-no-connector --param key=<KEY> --lang ${user_config.language}`, say it and end the turn.
2. Read the task. A not-found, a refusal or any error runs `node <skill-dir>/../../hooks/change-loop.mjs reply task-unreadable --param key=<KEY> --lang ${user_config.language}`; say it and end the turn.
3. Build the JSON with these fields: `key`; `url`, the task's browse link `https://<site>/browse/<KEY>`, else the typed link; `title`, the summary; `description`, as text, in the Markdown form when the connector offers one; `acceptanceCriteria`, the value of the field whose name is "Acceptance criteria", compared without case, when the project has one, else `null`. Nothing else of the task goes in.
4. Propose the id `<task.idPrefix>-<subject in at most four words>`, at most 48 characters. Choose the script by the rule above, applied to the task's text.
5. Run the call below with the JSON on standard input, through the same quoted heredoc and its terminator rule. On `name-taken`, choose another id. On `task-taken` or any other exit 3, say `reply` and end the turn. Keep the opening `reply` for the message that ends the turn, then enter the Loop with the id.

```
node <skill-dir>/../../hooks/change-loop.mjs open <id> --script <s> --why <code> --task <KEY> --lang ${user_config.language} <<'DEVKIT_ARGS'
<the JSON of step 3>
DEVKIT_ARGS
```

## Loop

Repeat until an action of kind `end`. From the implementation on, the order is the script's: `verify` (the evidence) comes before `review`, and a fix outside the change's folder makes both stale (`verify`, then `review`).

1. Run `node <skill-dir>/../../hooks/change-loop.mjs next --change <id> --lang ${user_config.language}`. After every `agent` or `session` action, add `--after` and the `progressKey` of that action. The first line printed is `devkit-run: <id>`; when the action is an end, a second line `devkit-end: <id> <state>` follows; the rest is one JSON action. Those marker lines are the record the stop lock reads: never show one to the owner. When `next` exits 3 with a `reply` and no `kind`, say `reply` and end the turn.
2. Carry out the action by its `kind`:

- `agent`: one Agent call, in the foreground, with the call's `subagent_type` set to the action's `agent` field and the prompt `brief`, and its `model` set to the action's `model` with any `[1m]` suffix removed. For a delivery step, append the dispatch sentence of that step's `ship-change` row. A hand-off to `devkit-core:commit-and-pr` then ends with the attribution block of the `ship-change` skill's Attribution section, which its brief's last sentence asks for. One stage per hand-off. When the agent returns `Outcome: failure`, run `next` with `--after` as after any agent: the loop hands the stage once more on a stronger model or ends the run blocked; a `ship-change` row's own words on a failure do not apply here.
- `session`: do the step as the `ship-change` row of the same name says, in `root`, with `detail` as its `next` object. A `take-place` step runs `detail.command`, then `next`, whatever its exit code. A `conductor-task` step is the session's own: it does the tasks of `detail.tasks` as that row says, then `next`. A `merge-check` step runs `detail.command` the same way, then `next`, whatever its exit code: it checks the plan after a merge of the base, and a failed check goes to the planner as a merge defect. A `switch-script` step runs `detail.command` and keeps `reply` for the message that ends the turn. An `accept-decisions` step runs `detail.command` the same way (it marks the decision records of the approved plan accepted, and the next call goes on); an exit 3 is declared with `node <skill-dir>/../../hooks/change-loop.mjs reply blocked --param id=<id> --param why=cannot-accept --param error="<the JSON's error field>" --lang ${user_config.language}`, shown, and ends the run. An `answer` step that only the owner can decide is declared with `node <skill-dir>/../../hooks/change-loop.mjs reply waiting-pr-decision --param id=<id> --param url=<the pull request's url> --lang ${user_config.language}`, shown, and ends the turn. An `assign-release` step whose command exits 2 with an `error` in its JSON (a release line edited by hand, an ADR cited before it landed, a number it cannot give back) is declared with `node <skill-dir>/../../hooks/change-loop.mjs reply blocked --param id=<id> --param why=pr-problem --lang ${user_config.language}`, shown with the JSON's `error` field, and ends the run; one whose JSON lists `conflicts` and holds no `error` (a conflict outside the release lines that the base brought after `next` judged it) runs `next` again, which hands `resolve-base-conflict`. A `tag-release` step that stops (a refused push, a local tag at another commit) is declared with `node <skill-dir>/../../hooks/change-loop.mjs reply blocked --param id=<id> --param why=archive-failed --lang ${user_config.language}`, shown with git's first error line, and ends the run. A `retro` step that carries `reply` (an owner's forced merge) keeps `reply` for the message that ends the turn.
- `grill`: run the `requirements-grill` skill with the owner, in the person's language, writing `requirements.md` in `filesLanguage`; the request is already in it. Open the file with the template's stage header line `<!-- devkit-stage requirements ... -->` and set `result=passed` once the owner has answered. Ask one question at a time with AskUserQuestion. The skill hands the drafted questions to `devkit-core:requirements-triage` first only when the action's `helpers` include `requirements-triage` (the `helpers` of the action `next` printed here); with no permission every question goes to the owner, one at a time, as before. When `detail.unsourced` is present, the triage answers it lists name no source: ask the owner those questions and rewrite the items with the owner's answer. When the action carries `task`, follow the requirements-grill skill's paragraph on a request copied from a task, and leave `## Request` (its `Jira:` line and its quoted parts) exactly as it is.
- `review`: a `session` step. Run the `review-change` skill as the `ship-change` `review` row says: through the Workflow tool, on its `agents` path on a turn the owner did not type, except a conducted roadmap tick's, whose scheduled prompt (first line `devkit-roadmap-tick:`) runs the `workflow` path, until the round's completion notice or the round is declared lost; then set `review.md`'s header as that row says.
- `gate`: a `session` step. Run `detail.command` in Bash, alone: the exit code decides. Green: tick the gate task `detail.task` in `tasks.md`. Red: run `node <skill-dir>/../../hooks/change-loop.mjs declare <id> gate-red --param phase=<n> --lang ${user_config.language}`; an `agent` action is carried out as the `agent` kind says, then `next`; an `end` is said and ends the run; an exit 3 is declared as before with `node <skill-dir>/../../hooks/change-loop.mjs reply blocked --param id=<id> --param why=tests-red --param phase=<n> --lang ${user_config.language}`, shown, and ends the run. Declare once per red run of the gate: a second `declare` for the same red run counts as a second red gate and ends the run blocked.
- `resolve-release-conflict`: an `agent` hand-off to `devkit-core:tdd-implementer` with the brief and this sentence: Run `detail.command` in the worktree, then the project's test command; report the JSON and the result; change nothing else. `Outcome: failure` goes back to `next`, as for any agent. The command merges `origin/<base>` into the branch and commits the merge with the release renumbered above the base's; then the loop hands `verify` and `review` for what the merge made stale, and a plain `push` (`open-archive-pr` on an archive branch) with `detail.command` `git push origin <branch>`, never a force push.
- `resolve-base-conflict`: an `agent` hand-off to `devkit-core:tdd-implementer` with the brief and the dispatch sentence of the `ship-change` row of that name. `Outcome: failure` goes back to `next`, as for any agent.
- `renumber-adr`: an `agent` hand-off to `devkit-core:tdd-implementer` with the brief and this sentence: Rename each of `detail.files` from its `from` path to its `to` path with `git mv`, change every reference to it in the branch's files, then run the project's test command; change nothing else. `Outcome: failure` goes back to `next`, as for any agent.
- `end`: say `reply`. `archived` and `blocked` end the run. `waiting-for-owner` ends the turn: the owner's next message is the answer. A `waiting-for-owner` end whose `end.why` is `waiting-budget` records nothing: the owner raises the cap in the file the reply names and types `/devkit change` again. `waiting-on-github`: Waiting on GitHub, below.
- A pause or a decision outside the gates: when the owner asks to pause, run `node <skill-dir>/../../hooks/change-loop.mjs reply waiting-pause --param id=<id> --lang ${user_config.language}`; when a decision only the owner can take comes up that no step of the loop asks, run `node <skill-dir>/../../hooks/change-loop.mjs reply waiting-owner-decision --param id=<id> --param decision="<the decision in plain words>" --lang ${user_config.language}`. Show the reply and end the turn. When the coordinator holds the run before it opens or merges its pull request, run `node <skill-dir>/../../hooks/change-loop.mjs reply blocked --param id=<id> --param why=held --lang ${user_config.language}`, show the reply and end the turn; the coordinator's word resumes the run with `next`.

An end the session declares itself (a red gate, a pull-request decision left to the owner, a pause the owner asks for, a decision only the owner can take outside the gates: the keys `blocked`, `waiting-pr-decision`, `waiting-pause` and `waiting-owner-decision`) goes through `reply`, never through a sentence of your own: its first output line, `devkit-end: <id> <state>`, is what lets the turn end without a refusal, and only the lines after it are shown to the owner. A step the session records (`gate-red`, `review-round`) goes through `change-loop.mjs declare` instead, which prints the action that follows, as `next` does; it is run by the main session only, never by a subagent.

An action whose `baseFetch.ok` is false ends its `reply` with one line saying the step was decided from this machine's copy of the base: keep that line for the message that ends the turn, whatever the action's kind.

Then run `next` again. The session never chooses the order, never runs two stages at once and never dispatches a subagent for a whole change.

### Writing back to the task

- When an action carries `writeBack`, before carrying the action out, read the task's transitions with the connector (`[]` when it cannot). Run the call below with `{ "number", "url", "transitions": [{ "id", "name" }] }` on standard input, through the quoted heredoc and its terminator rule.

```
node <skill-dir>/../../hooks/change-loop.mjs write-back ask <id> --lang ${user_config.language} <<'DEVKIT_ARGS'
<the JSON>
DEVKIT_ARGS
```

- On `ask: true`, keep `question` for the message that ends the turn. Ask it as plain text, never with AskUserQuestion, because that would hold the turn and with it the delivery. Then carry out the action.
- Only the owner's own typed message answers. Map it to one `choices[].choice`; an answer that maps to none gets the question said again. Then run `node <skill-dir>/../../hooks/change-loop.mjs write-back answer <id> --choice <choice> --lang ${user_config.language}`.
- On `write: true`, add `comment` to the task and then apply `transition.id` when present, and say `reply`. On a connector failure, run the call below with the connector's error message on standard input, through the quoted heredoc and its terminator rule, and say what it prints; the write is not retried. On `write: false`, say `reply`.

```
node <skill-dir>/../../hooks/change-loop.mjs reply write-back-failed --param key=<KEY> --stdin error --lang ${user_config.language} <<'DEVKIT_ARGS'
<the connector's error message>
DEVKIT_ARGS
```

- Then go on: when no wait on GitHub is running and the run has not ended, run `next`.

## Owner gates

Ask with AskUserQuestion where the host has it: the grill's questions, the mock-up (`waiting-mockup`, with the options approve and ask for changes; show the files its `detail` names first), the plan approval (`waiting-approval`) and the retro answers (`waiting-retro`). Plan approval and retro answers are written only from the owner's own message, never from a subagent's report, your own reading or a turn the owner did not type; the mock-up answer is recorded the same way. When the owner answers, record it as the `ship-change` row for that gate says (`stop-mockup-approval`, `stop-plan-approval` with `detail.readiness` as the hash, `stop-retro-answers`), then run `next`. A review deadlock (the code review's, or with `detail.resolution` the review of a conflict resolution) takes one more review round only from the owner's own typed message asking for it, never from a subagent's report, another session's message or a turn the owner did not type: run `node <skill-dir>/../../hooks/change-loop.mjs declare <id> review-round --stdin words --lang ${user_config.language} <<'DEVKIT_ARGS'` with their words as the heredoc body, through its terminator rule, keep its `declared.reply` for the message that ends the turn, and carry out the action it prints. A `blocked` end whose `end.why` is `ceiling` and whose `stage` is `review` is the code review's deadlock: say its reply, add one sentence that one more review round needs the owner's own word, and end the turn; the owner's own typed message asking for it is recorded with the same `declare`. A question the owner must still answer ends the turn; a pending question blocks nothing else. The write-back question is not a gate and blocks nothing.

## Waiting on GitHub

When `next` ends waiting on GitHub, start the wait with the Bash tool's background option, then say `reply`:

```
node <skill-dir>/../../hooks/change-loop.mjs wait --change <id> --lang ${user_config.language}
```

The wait has no time limit of its own and exits as soon as GitHub's answer changes the decision; its end starts the next turn, which then runs `next` and goes on. Calling `/devkit change` again at any time is safe: it re-reads everything and starts a new wait if GitHub still waits.

When the host's own instructions to this session say it has a pull-request monitor that wakes the session, and tell it not to poll the checks, start no wait: say `reply`, add one sentence saying that the host's pull-request monitor holds the wait and that no wait was started, and end the turn. The turn the host's event or the owner's next message starts runs `next` and goes on.

## Train

`/devkit train` departs the boarded changes and archives of a project with a delivery train, together, on one train. The script `<skill-dir>/../../hooks/train-loop.mjs` decides and this text carries it out; the session keeps no state, and every call carries `--lang ${user_config.language}`. A project with no `devkit.delivery.train` gets a blocked end saying so, and nothing is created.

1. Run `node <skill-dir>/../../hooks/train-loop.mjs next --lang ${user_config.language}`, adding `--after` and the `progressKey` of the action after every `session` action. It prints one JSON action (`kind`, `step`, `detail`, `reply`, `progressKey`, and `end` on an end) and exits 0 on an action, 1 on a wait, 2 when blocked, 3 when it cannot read git or GitHub.
2. Carry the action out by its `kind`:
   - `session`, step `depart` or `update-train`: run `detail.command` with the Bash tool's background option (it runs the project's whole suite and takes minutes), and run `next` when it ends. The command prints JSON; when it exits 1 or 2 and the JSON has a `reply`, say the `reply` and end the turn.
   - any other `session` step (`push-train`, `open-train-pr`, `enable-auto-merge`, `close-boarded-pr`, `clean-train`): run `detail.command` alone in Bash and let its exit decide, say the action's `reply` when it has one, then run `next`. Never add a flag to it, and never force a push.
   - `end`: say `reply`. `blocked` ends the run. `waiting-for-owner` ends the turn: the owner's next message is the answer. `waiting-on-github`: start `node <skill-dir>/../../hooks/train-loop.mjs wait --lang ${user_config.language}` with the Bash tool's background option, then say `reply`; its end starts the next turn, which runs `next` again.
3. Calling `/devkit train` again at any time is safe: `next` re-reads git and GitHub, starts no second train while one is under way, and says so when a departure holds its lock.

A roadmap run's tick dispatches the train itself, as "A tick" in the Roadmap part says.

## Setup

`/devkit setup` leaves the project ready for `/devkit change` to run the devkit flow. It is one step for a first install and for a re-run: a re-run upgrades the schemas, asks only what is missing and keeps every value the project already holds. Devkit is per project (ADR 0004): the packs and the hooks act only where the project opts in, so nothing here is installed at user scope. The setup copies no checker into the project: the schemas come from `install-schemas.sh`, and the CI downloads its checkers at the commit it pins. It works in `root`, the folder `start` names (`<project-root>` below). The paths below are under this skill's directory:
- `<skill-dir>/scripts/project-settings.mjs` writes the project's `.claude/settings.json` (step 2).
- `<skill-dir>/scripts/gh-version.mjs` checks the installed `gh` against the version the `pr` and `merge` ship modes need (step 1).
- `<skill-dir>/scripts/install-schemas.sh` installs the schemas.
- `<skill-dir>/scripts/changes-under-way.mjs` lists the changes under way and what the schema upgrade changes for each (step 4).
- `<skill-dir>/scripts/setup-block.mjs` plans and writes the `devkit:` block, the `ship:` map and `merge_method` of `openspec/config.yaml` (step 5).
- `<skill-dir>/scripts/ship-entry.mjs` adds the `devkit-project` entry to the `ship:` block of `openspec/config.yaml` (step 5).
- `<skill-dir>/templates/config.yaml` is the starting `openspec/config.yaml`.
- `<skill-dir>/scripts/github-setup.mjs` plans and applies the GitHub settings of `merge` mode (step 7).
- `<skill-dir>/scripts/kit-installer.mjs` finds devkit-compozy's kit installer and runs it (step 8).

1. **Check the CLI.** The packs start the project's own OpenSpec: the one installed in the project (`node_modules/.bin/openspec` of the checkout, or of the main checkout when this is a worktree) wins over the one on `PATH`. Run that one with `--version`, and check `gh` (last bullet).
   - A project that declares `@fission-ai/openspec` in its `package.json` and has it not installed: say so, name the file and the range, tell the user to run the project's install (`npm install` or its package manager), and stop. Never fall back to the one on `PATH`: a project that pins its CLI may forbid the global one.
   - A pinned CLI that is not 2.x: say so and tell the user to move the project's pin to 2.x (`npm i -D @fission-ai/openspec@2`); stop.
   - No pin: `openspec --version` on `PATH`. If missing, tell the user to install it (`npm i -g @fission-ai/openspec@2`, a 2.x release: the flow checker refuses another major) and stop. If the installed major is not 2, say so and ask whether to install a 2.x release.
   - Whatever the OpenSpec check found, run `node <skill-dir>/scripts/gh-version.mjs` once and show its line. A `warning` line never stops the setup: the `plan` ship mode needs no `gh`. Tell the user that the `pr` and `merge` ship modes read a pull request's checks with `gh` 2.50.0 or newer, and to install or update `gh` before choosing them.

2. **Opt the project in.** First check the packs, which writes nothing: `node <skill-dir>/scripts/project-settings.mjs <project-root> --packs <list> --dry-run --json`, where `<list>` is `devkit-core,devkit-openspec`, plus `devkit-design` when the owner wants `/devkit project`, plus `devkit-compozy` when `.compozy/kit-manifest.json` exists. Name each item whose `action` is not `ok`, by its pack (a pack the settings set to `false` reads `enable (was false)`). Then run `node <skill-dir>/scripts/project-settings.mjs <project-root>`, with `--packs <list>` when the list holds more than the two default packs. It adds the `devkit` marketplace and enables `devkit-core` and `devkit-openspec` in `<project-root>/.claude/settings.json`, keeping every other key; it never touches `settings.local.json` or `~/.claude`. Show its lines and `git diff -- .claude/settings.json`, and tell the user the packs load in this project after a restart of Claude Code (or `/plugin` to accept the project's plugins). Other packs only on request: add `--packs <pack,...>`; the project flow (`/devkit project`) needs `--packs devkit-core,devkit-openspec,devkit-design`, so add `devkit-design` when the owner wants it.

3. **Initialize OpenSpec** if the project has no `openspec/` folder: `openspec init --tools claude`. If it already has one, run `openspec update` so the generated `openspec-*` skills match the installed CLI.

4. **Install the schemas** into the project. Replacing them changes the flow of the changes already under way, so first list those: `node <skill-dir>/scripts/changes-under-way.mjs <project-root>` (read-only; it covers the main checkout and every worktree).
   - With `no change under way`, install with no question: `bash <skill-dir>/scripts/install-schemas.sh <project-root>`.
   - Otherwise show every line it printed, each with its script, checkout and what the upgrade changes for it (a slice on `devkit-project` is listed as continuing on the new project script with its files kept; a change on another schema is listed as untouched), and ask the owner one question: upgrade with these effects, yes or no. Without a yes, replace nothing and write nothing.
   - On yes, run `node <skill-dir>/scripts/changes-under-way.mjs <project-root> --apply --owner-answer "<the owner's words>"` first, then `bash <skill-dir>/scripts/install-schemas.sh <project-root>`. The first writes `approval.md`, as not applying and only from that answer, for each full-script change whose implementation had started (so it continues where it was and is not asked an approval that did not exist when it began); it never overwrites a file. A full-script change with only its plan ready asks the owner's approval once, before its implementation. A short-script change begun on the previous script is not sent back to the grill.
   - A worktree gets the new schemas when its branch takes the default branch.
   - A change opened from devkit-openspec 0.31.0 on records its flow version in its `.openspec.yaml` (`x-devkit-flow`), and replacing the schemas keeps the earlier versions under `flows/`, so such a change keeps its flow until the owner moves it (the `flow` command of `/devkit change`, only on the owner's request). A change opened before that has no record and follows version 1.
   - The schemas are versioned with the repo, so the whole team and CI get the same flow. Use the machine-wide form (`bash <skill-dir>/scripts/install-schemas.sh --user`) only when the owner asks for it explicitly, and say why it matters: it applies to every project on the machine.

5. **Write `openspec/config.yaml`.** First read the plan, which writes nothing: `node <skill-dir>/scripts/setup-block.mjs plan <project-root> --json`. It prints one JSON object: `config` and `block` (each `absent` or `present`), `present` (the values the file holds), `kept`, `missing`, `drivers`, `driverNotBuilt`, `releaseFile`, `kit`, `pluginVersion`, `ciPin` and `fill`. When it exits 3, say its line and stop the step: the file cannot be read, or its `devkit:` block is edited by hand.
   - Every part of `openspec/config.yaml` that `fill` does not name stays as it is: a re-run with an empty `fill` and nothing `missing` writes nothing. Write the `devkit:` block, the `ship:` map and `merge_method` only through `setup-block.mjs apply` (below), never by hand.
   - With no config (`config` is `absent`), start from `<skill-dir>/templates/config.yaml`: the copy brings `schema`, `rules` and `operations`, and `context` is then the only part to fill.
   - `schema` in `fill`: the config names no schema, or one other than `devkit` and `devkit-lite`. Ask the owner before replacing another schema with `devkit-lite`; with none, write `schema: devkit-lite`. The schema is also what turns the devkit hooks on (ADR 0004): `devkit-lite` or `devkit`. If the owner keeps another schema, say that the hooks will stay silent. `devkit-project` is not a default schema: a project never selects it in its config.
   - `context` in `fill`: fill it from the repository, never with placeholders:
     - stack: `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, ...;
     - test, lint and typecheck commands: package scripts, `Makefile`, CI workflows (`.github/workflows/`);
     - ADR folder: `docs/adr/`, `docs/decisions/`, `adr/`, or "none";
     - default branch: `git symbolic-ref --short refs/remotes/origin/HEAD`, else `main`;
     - conventions: commitlint config, `CONTRIBUTING.md`, recent `git log` subjects.
     Run the test command once. If it fails, record it in `context` as failing and tell the user. A `context` whose own text holds a `<...>` reads as a placeholder too: show that line and ask before filling.
   - `rules` or `operations` in `fill`: copy that map from `<skill-dir>/templates/config.yaml`. A map the config already holds is left as it is, with no key merged into it.
   - Ask the `missing` questions in order, one question each (AskUserQuestion where the host has it, else say it and end the turn), offering for each entry its `options` with its `default` suggested, as the JSON gives them: the skill lists no option of its own. The `driver` entry offers the plan's `drivers`. A `delivery` answer of `two-prs` also asks `base` (the entry's `proposed.base` suggested) and `test_branch`. Skip `ship` when the delivery answer is a model (not `none`): the model decides who merges. Skip `merge_method` when the mode does not merge: a `ship` answer of `plan` or `pr`, or a delivery answer of `trunk` or `two-prs`. `release_tag` is listed only when the root's `package.json` has a `version`, with `releaseFile` suggested.
   - Fill the `devkit:` block's `tests:` from the repository: `unit` from the test command (package scripts, `Makefile`, CI), `coverage.command` when the stack has a coverage command, `e2e` only when the project has an E2E tool configured (Playwright, Cypress, a CI E2E job); an entry's `proposed` is the command the repository suggests. Show each proposed value and ask the owner to confirm or change it, and ask for `coverage.target` (none is a valid answer). Write only what the owner confirmed; keep every value the block already holds and ask nothing about it. A stage whose command is absent does not run.
   - Say each `kept` entry (its setting, its value and the accepted values): the setup keeps that value, asks nothing about it, and the owner edits it by hand. When `driverNotBuilt` is not null, say that its driver is not built yet, with its round; the driver question is not asked.
   - Then write the answers, leaving out each key the owner left unset, as one JSON object `{ language, driver, delivery: { model, base, test_branch }, tests: { unit, coverage: { command, target }, e2e }, ship, merge_method, release_tag }` through the quoted heredoc:

```
node <skill-dir>/scripts/setup-block.mjs apply <project-root> <<'DEVKIT_SETUP'
<the answers, one JSON object on one line>
DEVKIT_SETUP
```

   It writes only the answered keys that are missing, and prints `file` (`created`, `updated` or `unchanged`) and the keys `added`: a new block after the rest of the file, a missing key under its map, and `ship:` (with `devkit-lite`, `devkit` and `devkit-project` set to the answer) and `merge_method` at the end of the file. An exit 3 names the key it refused and writes nothing: say the line, ask that question again, and run `apply` again. An exit 2 is a call written wrong.
   - When the config has a `ship:` entry, run `node <skill-dir>/scripts/ship-entry.mjs <project-root>` and show what it prints: it adds `devkit-project: <the mode of devkit, else plan>` to the block and changes nothing else (a block that already has the key, or a config with no `ship:` entry, is left alone; an entry it cannot read stops it with its message). After the owner agrees, run it again with `--apply`.
   - A project moves the sha of `.github/workflows/devkit-reviews.yml` to the commit of the new release (the by-hand command of `docs/openspec-flow.md`'s CI section) before it sets `ship: devkit-project: merge`: on an older pin `devkit-reviews` passes a slice's pull request with a note, so the slice would merge with no review check. `ship-entry.mjs` prints this sentence when the mode it adds is `merge`.

6. **Check.**
   - With the project's CLI (step 1): `openspec schema validate devkit`, `openspec schema validate devkit-lite` and `openspec schema validate devkit-project` all pass.
   - `openspec schema which devkit` resolves under the project.
   - Run `node <skill-dir>/scripts/changes-under-way.mjs <project-root>` again: each change the owner said yes for now has its `approval.md`, and no other change got a file.
   - `.claude/settings.json` lists the packs (step 2).

7. **GitHub (merge mode).** Runs when the mode merges: a `ship` that holds `merge` (the answer of step 5 or the map already present), or the delivery model `trunk-auto`; skip it otherwise, unless the owner asks for this step. `ship` and `merge_method` are asked in step 5, `merge` suggested. It changes repository settings, so nothing is applied without the owner's confirmation of that item.
   - Run the plan, which reads and writes nothing: `node <skill-dir>/scripts/github-setup.mjs` (add `--method <the merge_method answer of step 5>` when it is not `squash`, `--checks <a,b>` to replace the checks it found). Show every line, with its payload, and the list of checks the ruleset will require: the owner confirms that list (or gives `--checks`) before the `ruleset` item is applied.
   - The plan also prints the repository's own state before the items: `actions` (is GitHub Actions enabled for the repository) and `runs` (did the newest runs fail without a job starting a step). States: `ok`, `blocked: <why>`, `unknown: <why>`. `unknown` means GitHub did not let the plan read that state (usually missing admin rights): say so, and do not treat it as a fault. Show every `blocked` line to the owner as it is printed. Billing cannot be read from the repository's API: a `runs` line names it only as one possible cause, and the owner checks it in Settings > Billing and plans.
   - A `ruleset` that reads `blocked` means GitHub refuses rulesets for the repository's plan (the owner makes the repository public or moves to a plan with rulesets). Then `merge` mode is not available on that plan: the plan shows `auto-merge` as `deferred` and `--apply` writes neither; say so plainly and stay in `plan` or `pr` mode (ADR 0002). Say also that a `ship:` map step 5 wrote stays `merge`, so every delivery would stop for the missing merge setup: the owner changes it to `pr` or `plan` by hand in `openspec/config.yaml` (a delivery model `trunk-auto` to `trunk` the same way), because the setup never rewrites a `ship:` map already present.
   - The printed list is every check the ruleset will require, each part labelled with its source (JSON field `requires`): `devkit-reviews`, which the ruleset always requires; the checks reported on the newest pull requests (a job that runs only after the merge never appears) or given with `--checks`; and any check the existing ruleset already requires. The owner confirms the list as the plan prints it.
   - Items: `workflow` (`.github/workflows/devkit-reviews.yml`, written from the template, pinned to the commit sha of the release tag `v<devkit-openspec version>`, and never committed by the script; `deferred` while that tag does not exist), `auto-merge`, `delete-branch`, `ruleset` (`devkit`: a pull request, the existing checks plus `devkit-reviews`, up to date, no force pushes, no bypass). States: `ok`, `create`, `update`, `deferred: <why>`, `blocked: <why>`, `error`. A `deferred` item is not applied; follow its reason (for `ruleset`: commit the workflow and merge it through a normal PR first, because a required check that never reports blocks every PR).
   - Before asking, say plainly: once the `ruleset` is active, `main` will refuse direct pushes from everyone, the owner included, so every change, archive commits too, lands through a PR; and when it is applied from a PR, the other open PRs listed will wait for `devkit-reviews` until updated with the default branch.
   - Ask the owner to confirm each item that is not `ok`: one question per item. Run `node <skill-dir>/scripts/github-setup.mjs --apply <confirmed items>` with only the items that got a yes. Then run the plan again and show it; every confirmed item must read `ok`. A write error is reported per item (usually missing admin rights); report it and stop that item.
   - Re-running the step is safe: items already `ok` are not touched.

8. **The CompozyOS kit.** The kit is `.compozy/`, the files CompozyOS runs the devkit flow from on the `compozy` driver: `config.toml`, `README.md`, the twenty-one agents, the three loops and the resolver `bin/devkit-kit`. `node <skill-dir>/scripts/kit-installer.mjs <project-root> [--set __NAME__=value]... [--accept <path>,...]` finds devkit-compozy's installer and runs it, with its output passed through and its exit code returned. When it exits 3, it names `devkit-compozy` and every location it tried: say that line, and that devkit-compozy must be installed or updated before the kit can be installed.
   - Ask whether to install the kit, one question, when the plan's `kit` is `absent` and the driver (the answer of step 5, else the plan's `present.driver`) is not `compozy`. A no writes nothing for the kit, and the question comes again on a later run.
   - A yes, or the driver `compozy`, runs `node <skill-dir>/scripts/kit-installer.mjs <project-root>`. The only input asked is `__TIMEZONE__`, once, when `.compozy/kit-manifest.json` does not record it: pass it with `--set __TIMEZONE__=<value>`. `__SCREEN_MAP__` and `__MOCKUP__` are never asked: no template uses them, and the installer records their defaults. Then run step 2's `project-settings.mjs` again with `devkit-compozy` added to `--packs`.
   - The installer prints one line per file (`create`, `same`, `update`, `edited`, `accepted`, `remove` or `kept`) and writes nothing outside `.compozy/`. A file the project did not edit follows the template with no question. For each `edited` or `kept` file, show its difference to the owner and ask yes or no for that file, one question per file; run the installer again with `--accept .compozy/<path>,...` for the files that got a yes.
   - When the plan's `kit` is `installed`, ask no kit question: the installer runs again, so the kit's files follow the current templates. The manifest's recorded inputs are reused (`--set` overrides one), and an input the templates no longer have is dropped from the manifest and printed as `dropped __NAME__`.
   - A project on the first kit has five retired files: the four role shells `.compozy/agents/{tech-lead,dev,qa,design}/AGENT.md` and `.compozy/loops/openspec-change/loop.yaml`. One the project did not edit is removed (`remove`); one it edited is kept and named (`kept`), and asked as above. A workspace whose default agent was `tech-lead` needs another one: `compozy workspace edit <name> --default-agent change-coordinator`.
   - The setup never starts a CompozyOS run: `/devkit change` starts them. It writes no `design:` block: the owner sets it by hand when the project tracks screens (the `screen-design` skill says what the screen map holds).

9. **Report** what was created or changed; that the schemas come from devkit-openspec <the plan's `pluginVersion`>; each pack step 2 named as not enabled; when the plan's `ciPin` is not null and differs from `v<pluginVersion>`, both tags, and that the `workflow` item of step 7 moves it (the setup writes no other record of the version); that the `design:` block is set by hand when the project tracks screens; and the first command to run: `/devkit change <what to do>`.

## Roadmap

`/devkit roadmap [<name>] [round <k>] [<n> | stop]` runs the changes of `openspec/roadmap.md` or of `openspec/roadmaps/<name>.md` whose `after:` dependencies are archived, up to `<n>` at once (one when no number is given), each in its own worktree; with `round <k>` only the changes of that round. The words come in this order: the name, `round <k>`, then the number or `stop`; `tick` is a reserved word (a tick, below). Several roadmaps may run at once, sharing one pool of load, places and test slots. A run is one scheduled task of the app, created by the owner's typed command, that fires every few minutes: each firing is a tick, a session of its own that claims the first ready change and drives it as far as it goes. This session, the one the owner typed in, is the owner's one place: the run's questions are asked here. Every call below carries `--lang ${user_config.language} --load-limit ${user_config.load_limit}`; a setting that arrives unfilled is used at its default without a word to the owner.

### The typed command

When the owner's words are `tick`, this is a tick, not a start: carry out the part "A tick" below with this session's id (`${CLAUDE_SESSION_ID}`) as `<session>`, and nothing else of this part.

1. Run the call below with the owner's arguments on standard input (`roadmap 2`, `roadmap stop`, `roadmap` or the word alone: the call reads any of them), through the same quoted heredoc as `start` and its terminator rule. Before it, load the host's scheduled-task tools with the ToolSearch query `select:mcp__scheduled-tasks__list_scheduled_tasks,mcp__scheduled-tasks__create_scheduled_task`. When neither loads, run `node <skill-dir>/../../hooks/roadmap-loop.mjs reply roadmap-no-scheduler --lang ${user_config.language} --load-limit ${user_config.load_limit}`, say its reply and end the turn: nothing is written. `roadmap-invalid`, `roadmap-unknown`, `roadmap-round-unknown` and `roadmap-round-none`: say it and end the turn. `roadmap-none`: ask it with AskUserQuestion; on yes run `node <skill-dir>/../../hooks/roadmap-loop.mjs draft --lang ${user_config.language} --load-limit ${user_config.load_limit}` and say its reply, on no run `node <skill-dir>/../../hooks/roadmap-loop.mjs reply roadmap-draft-declined --lang ${user_config.language} --load-limit ${user_config.load_limit}` and say its reply; end the turn. A `draft` that exits 3 says its generic reply (the file exists already): say it and end the turn.

```
node <skill-dir>/../../hooks/roadmap-loop.mjs run --lang ${user_config.language} --load-limit ${user_config.load_limit} --machines '${user_config.machines}' --test-gates ${user_config.test_gates} --test-concurrency ${user_config.test_concurrency} --session ${CLAUDE_SESSION_ID} <<'DEVKIT_ARGS'
$ARGUMENTS
DEVKIT_ARGS
```

2. The first line printed is `devkit-roadmap: <n>` (or `stop`); it is the record the locks read: never show it. That line names the roadmap and the round of a named or round run (`devkit-roadmap: alpha round 2 3`). The plain lines that follow are for the owner. The JSON holds `actions`: an `install-task` action, with the task's `input`, only when no run of this project has its task yet. For it, call `mcp__scheduled-tasks__list_scheduled_tasks`: a task whose id is the action's `input.taskId` (the task a finished run left, which the owner did not delete yet, included) is the run's task, so run the same `run` call again with `--after task=exists:<id>` added and create nothing; else call `mcp__scheduled-tasks__create_scheduled_task` with the action's `input` exactly as given, no field added, changed or left out, and run the same `run` call again with `--after task=installed:<id>` added; when the app refuses the call, add `--after task=refused` instead and say the reply it prints. The task is created only in this turn, the owner's typed one, never on a continuation or a task notification. Say the plain lines the last `run` call printed, then the run's own sentence: `node <skill-dir>/../../hooks/roadmap-loop.mjs reply roadmap-task-installed --lang ${user_config.language} --load-limit ${user_config.load_limit}`.
3. The owner's one place. After `run`, start `node <skill-dir>/../../hooks/roadmap-loop.mjs owner-watch --session ${CLAUDE_SESSION_ID} --lang ${user_config.language} --load-limit ${user_config.load_limit}` with the Bash tool's background option; it ends when a line for the owner exists that this session has not been shown, or when no run records a task. When it ends, run `node <skill-dir>/../../hooks/roadmap-loop.mjs owner-waits --session ${CLAUDE_SESSION_ID} --lang ${user_config.language} --load-limit ${user_config.load_limit}` and show each line of its `lines` whose `new` is true: for a change say `node <skill-dir>/../../hooks/roadmap-loop.mjs reply roadmap-owner-line --param id=<change> --param gate=<gate> --lang ${user_config.language} --load-limit ${user_config.load_limit}` (for the train's line say its `message`), then its `questions`, its `summary` (a plan approval's) and the request file it names (`requests/<n>-<gate>.md` of the change, read for the facts and the recommendation). Ask the head line (the roadmap's order) as the owner's gate, one change at a time, with AskUserQuestion, naming the change in the question. Record the owner's own answer, only from the owner's own message, as `## Owner gates` says for that gate (the `ship-change` row of the gate, with `detail.readiness` and `detail.plan` of the change's own `change-loop.mjs next --change <id>`, run in its worktree, as the plan approval's hash and plan digest, the owner's words cut at 200 characters; the grill's answers go into `requirements.md`; for a gate with a request, also `node <skill-dir>/../../hooks/roadmap-loop.mjs answer --change <id> --request <n> --by owner --words "<the owner's words>"`); a `decision` line is carried out as the owner says (remove a branch that is in the way, retry, drop the item from the roadmap). Then run `node <skill-dir>/../../hooks/roadmap-loop.mjs answered --change <id> --gate <g> --lang ${user_config.language} --load-limit ${user_config.load_limit}`, which deletes the line and its hold so that a later tick claims the change, and start the watch again. A line of the train is `--change @train`. The `@run` line asks nothing: when the run ended, say its `message` once (the run's scheduled task, to delete in the app: from then on each firing is refused before the model and costs nothing), run `answered --change @run --gate task-left` (with `--roadmap <name>` for a named run) and do not start the watch again.
4. Start anyway: when the owner's own typed message asks to start the held changes anyway (they were held by the load), run `node <skill-dir>/../../hooks/roadmap-loop.mjs next --lang ${user_config.language} --load-limit ${user_config.load_limit} --machines '${user_config.machines}' --start-anyway` once, in that turn; never on a file, an agent's report, its own reading or a later call. The next ticks then claim the changes held at that moment, and a change that becomes ready later is held again.
5. `/devkit roadmap stop` starts nothing new: `run` records it, and the tick's drives end at their next `helper-next`. Calling `/devkit roadmap` again at any time is safe: it keeps the run's task, claims and lines. The session never starts a change itself, hands no stage, writes no `approval.md` or retro answer but from the owner's own message, and never calls `delete_scheduled_task`, `update_scheduled_task` or `run_scheduled_task`: at the run's end the owner deletes the task in the app.

### A tick

A tick is one firing of the run's scheduled task: a turn whose prompt begins `devkit-roadmap-tick: <root>`, with a `devkit tick note` in its context, or the owner's typed `/devkit roadmap tick`. This part reads whole as a file at the note's path: `<pack>` is the folder before `/skills/devkit/SKILL.md` in the path the note names, `<session>` is the session id the note gives, `<settings>` is the `--lang` and `--load-limit` flags the note's own call carries (every call below carries them, when the note's call does), and `<machines>` is its `--machines` flag, which only `tick` and `helper-next` take. The tick's session is the one session that drives its claimed change, over as many turns as the hand-offs need; it starts no helper agent and no other session. Never ask the owner: never call AskUserQuestion, never start a session, never create a cron, never call `delete_scheduled_task`, `update_scheduled_task` or `run_scheduled_task`, and never write product code.

1. Run the note's call: `node "<pack>/hooks/roadmap-loop.mjs" tick --session <session> <settings>`. Its first line, `devkit-roadmap: <n>`, is a record: never show it. The rest is one JSON, read as follows:
   - `action.kind` `record-delegated`: the sweep. A gate the standing answers delegate is recorded here and nowhere else: run `node "<pack>/hooks/roadmap-loop.mjs" record-delegated --change <id> --gate <g> <settings>`, which prints the `words` (`delegated to <who> in openspec/standing-answers.md:<line>: "<quote>"`) and writes the answer file of the gate's request. Write the gate's file as its `ship-change` row says (`stop-plan-approval`, `stop-retro-answers`; for another gate the reply `## Owner gates` names) with those `words` in place of the owner's, and for a plan approval first run `siblings --change <id>` and add the `- Siblings:` line the row says when it prints any; then run `tick-recorded --change <id> --gate <g>` and run the tick again. A delegation the session does not record (it judges the standing answer is not the owner's) is left as it is, with no `record-delegated` and no `tick-recorded` call: run the tick once more, which goes on to the queue; if that tick hands the same action again, end the turn. The sweep is the only place a gate file is written: never write a gate file (`approval.md`, a retro answer) or a request answer outside the sweep, and never in the drive that reached the gate.
   - `end`: the run is over or the tick has nothing: do the pushes (step 4) and end the turn. The run's `end.reply` is for the app's task list, not for a question.
   - `claim: null`: nothing is ready: end the turn.
   - `claim.train` true: the train (step 3).
   - `claim.change`: drive that change (step 2), in `claim.root`.
2. The drive of a claimed change, every call from the change's worktree, `claim.root`. The claim is held by this session; its heartbeat renews at each `helper-next`.
   - A change with no worktree yet (`claim.root` is the main checkout) is checked first: run `precheck --change <id> <settings>`. `{ reuse: <ref> }`: add the change's worktree from that branch (`git worktree add <root>/.claude/worktrees/<id> <id>`, or `git worktree add -b <id> <root>/.claude/worktrees/<id> origin/<id>` for an `origin/` ref) and go on from its files, opening nothing. `{ blocked: 'name-invalid' }`: the claim is released and the owner's line written; end the drive, running nothing more. `{ blocked: 'branch-taken' }`: run `owner-wait --change <id> --gate decision --question "<the branch <id> exists with no change folder in it: say what to do>"` and end the drive. `{ check: 'delivered' }`: hand `devkit-core:codebase-researcher`, in the background, the roadmap line's text with the brief "Does the code at the base already deliver this? Answer `delivered` with the file and line that show it, or `not-delivered`"; on `delivered` run `skip --change <id> --source <file:line>` and end the drive; on `not-delivered` go on.
   - Run `node "<pack>/hooks/roadmap-loop.mjs" helper-next --change <id> --session <session> --after <progressKey> <settings> <machines>`, `--after` and the `progressKey` of the action being reported after every `agent` or `session` action (none on the first call). It prints `devkit-run: <id>` and one JSON action; never show those lines.
   - Carry the action out as item 2 of the `## Loop` of this file says for its kind (read it there), with these rules, which win:
     - `start`: open the change, one at a time, with `node "<pack>/hooks/change-loop.mjs" open <id> --script <devkit|devkit-lite> --why <code> --lang <the note's language>`, the action's `request` verbatim on standard input through the quoted heredoc of `## A new change`, and the script chosen by the rule of that section; an exit 3 is recorded with `node "<pack>/hooks/roadmap-loop.mjs" reply blocked --param id=<id> --param why=cannot-open --param error=<the open reply> <settings>` and ends the drive. After an opening run `push --change <id> --what open <settings>`, then `helper-next` again.
     - `agent`: one Agent call with `run_in_background: true`, with the call's `subagent_type` set to the action's `agent` field and the prompt `brief` exactly as given (its first words name the change: the lock refuses any other prompt), and its `model` set to the action's `model` with any `[1m]` suffix removed. For a delivery step, append the dispatch sentence of that step's `ship-change` row. A hand-off to `devkit-core:commit-and-pr` then ends with the attribution block of the `ship-change` skill's Attribution section, which its brief's last sentence asks for. In a tick every hand-off, the reviewers and verifiers of a review round included, starts with the line of the change's brief that names the change and its script (`Change <id> (<script> script), stage ...`), before the review round's own prompt: the lock refuses any other start. Then end the turn: the agent's completion notice starts the next turn, which calls `helper-next --change <id> --session <session> --after <progressKey>`. An agent's `Outcome: failure` is reported the same way, and the loop retries it or ends the change blocked itself. No agent you hand dispatches the stage further.
     - `grill`: run the `requirements-grill` skill's step 2c for the action (`conducted: true`, its `standing`): the questions the standing answers do not settle go to `owner-wait --change <id> --gate grill --question <q>...` (one `--question` each), which ends the drive.
     - `session`: do the step in `root` as its `ship-change` row says, with `detail` as its `next` object. A `review` step runs the `review-change` skill through the Workflow tool, which a tick's session may use for that round only (its prompt's first line is `devkit-roadmap-tick:`); the round's completion notice starts the next turn. A `merge-base` step runs `detail.command`, and on exit 3 records `node "<pack>/hooks/change-loop.mjs" reply blocked --param id=<id> --param why=base-conflict --param error="<the JSON's error field>" --lang <the note's language>`. Commits and pushes are this session's own.
     - `gate`: run `detail.command` through `test-run` (step 5), alone: the exit code decides. Green: tick the gate task. A red gate is declared once per red run with `node "<pack>/hooks/change-loop.mjs" declare <id> gate-red --param phase=<n> --lang <the note's language>`, and an exit 3 with `node "<pack>/hooks/roadmap-loop.mjs" reply blocked --param id=<id> --param why=tests-red --param phase=<n> <settings>`; each is followed by `helper-next`.
     - A decision only the owner can take, outside the gates: `request --change <id> --gate decision --file <draft>` (below), which ends the drive. A step that needs the owner is never attempted: the loop gives it as an end.
   - An `end` that is a gate for the owner or a delegated gate (`waiting-for-owner`, `delegated`; `helper-next` has recorded the line or the hold and released the claim): write that gate's request with `request --change <id> --gate <g> --file <your drafted request in the session's scratch folder> <settings>` (`## Question`, `## Facts`, `## Recommendation`; for the plan approval a `## Summary` of at most 12 non-blank lines in place of `## Facts`: what is built, the acceptance criteria ids, the records of `decisions.md`, the files, the risks), which names the request on the owner's line or on the delegated hold. A `request` that exits 3 names what to write again, with the heading or the count. It writes no gate file and no answer.
   - The drive ends at the `end` of `helper-next`, which records the hold and releases the claim itself (`running` with a place, load or dependency hold, `waiting-on-github`, a gate for the owner, a delegated gate, `blocked`, `archived`, `stopping`); a delegated gate waits for a later tick's sweep. A drive that cannot go on (its worktree unreadable, the loop exiting 3 with no action) runs `helper-release --change <id>` and ends. A plan ending in an escalation (the stage file not delivered, the planner's report naming the question) is the loop's `blocked` end with `not-delivered`: write the request of gate `decision` with the question, the facts it cites and the planner's recommendation; the hold is `escalated`, and the answer, the owner's or a delegated one, is written by `answer` and reopens the item.
   - Then the pushes (step 4) and end the turn.
3. The train: `claim.train` true. Drive `node "<pack>/hooks/train-loop.mjs" next --lang <the note's language>` as the `## Train` part of this file does, with this difference: the `depart` and `update-train` commands run inside the machine's whole-suite slot, as `node "<pack>/hooks/roadmap-loop.mjs" test-run --train --kind suite -- <detail.command>`, with the Bash tool's background option. At the train's end record it: `train-end --kind departed|merged|owner|base-red [--change <id> --why red|conflict]... <settings>` releases the train's claim in that one call. Then the pushes and end the turn.
4. The pushes: run `owner-waits <settings>`; for each line whose `pushedAt` is null, look up the host's notification tool with ToolSearch (`select:PushNotification`, else the query `notification`), and when it finds one send a notification `<id>: <the line's message>` and run `pushed --change <id> --gate <g> <settings>` (`--change @train` for the train's). A line is pushed once; with no tool found send nothing, and the line stays on the owner's list.
5. Test capacity. Every test command this session runs itself goes through `node "<pack>/hooks/roadmap-loop.mjs" test-run --change <id> --kind gate -- <command>`, a whole-suite run with `--kind suite`: the machine runs one whole suite at a time, the train first, and at most the run's `gates` selective runs at once; `test-run` waits for its slot, runs the command with `DEVKIT_TEST_CONCURRENCY` set to the run's files-at-once cap, and gives the slot back. A command that is not a test run does not go through it. Every brief the loop hands already carries the same sentence for the stage agents.
6. A turn is over when its call said so: after a hand-off end the turn with no message and wait for the notice; after the drive's end and the pushes end it likewise. Calling a tick again is safe: a tick that finds nothing claimable ends at once.

### What stays

- The places: at most `<n>` changes are driven at once, one when the owner gave no number, counted by the claims in the run's file, never by sessions.
- The load: no change is claimed while the processor load is above this pack's `load_limit` (`${user_config.load_limit}`), and the same hold applies to a change after the claim.
- The machines: this pack's `machines` setting, `${user_config.machines}`, names the other machines a change may belong to; a change another machine holds is left to it, and this machine takes over a change that machine released.
- The test caps: this pack's `test_gates` and `test_concurrency` settings bound the selective test runs at once and the files each runner takes at once; one whole suite runs at a time on a machine, the train's first.
- The change's own decisions still come from `change-loop.mjs`, and every gate is the owner's: a gate the standing answers (`openspec/standing-answers.md`) delegate is recorded by a later tick's sweep, with its source.

## Status

`/devkit status` shows where everything is, and writes nothing. Run `node <skill-dir>/../../hooks/roadmap-loop.mjs status --lang ${user_config.language} --load-limit ${user_config.load_limit} --machines '${user_config.machines}'` and show its output exactly as it is; the roadmaps lines come first when named roadmaps exist. A typed `/devkit status` does not end a roadmap run; it ends a `/devkit change` run, which `/devkit change` resumes.

## Project

`/devkit project [<name>]` takes a new project or one slice of it from the owner's words through its design phases to one pull request, in this session. A slice is a change on the `devkit-project` script; `project-loop.mjs` decides, this text carries it out, and the session keeps no state. Every call below carries `--lang ${user_config.language}`.

1. Start: run the script with the words after `project` on standard input, through the quoted heredoc of the Start section (the same terminator rule):

```
node <skill-dir>/../../hooks/project-loop.mjs start --lang ${user_config.language} <<'DEVKIT_ARGS'
<the words after project>
DEVKIT_ARGS
```

   The script prints JSON with a `mode` and a `reply`. Act on the mode:
   - `not-set-up`, `setting-unknown`, `driver-not-built`, `driver-no-project`, `design-pack-missing`, `project-name-needed`, `name-invalid`, `project-done-already`, `is-change` and `project-folder-exists`: say `reply` and end the turn.
   - `choose`: ask `reply` as one question with AskUserQuestion (else say it and end the turn); the options are each listed slice. The answer is `resume` of that slice.
   - `resume`: keep `reply` for the message that ends the turn, then enter the loop with `slice`.
   - `new`: the words are the slice's name. Run `node <skill-dir>/../../hooks/project-loop.mjs open <id> --lang ${user_config.language}` and keep its `reply` for the message that ends the turn, then enter the loop with the id. On any exit 3, say `reply` and end the turn.
2. Loop: run `node <skill-dir>/../../hooks/project-loop.mjs next --slice <id> --lang ${user_config.language}`, with `--after` and the `progressKey` of the action after every `agent` or `session` action. The script prints one JSON action and no marker line. Carry it out by its `kind`:
   - `phase`: run the design skill named in `skills` with the owner in this session, in the person's language. Write the document, `STATE.md`, the new ADRs and the stage record in `filesLanguage`, at the absolute paths of `detail`, all under `root`: never a relative path, because the session's own working directory is the checkout the command was typed in, which stays clean. Ask one question at a time with AskUserQuestion. Write the record with `result=pending` when the document is shown for approval, and `result=passed` only from the owner's explicit approval, quoting it. Agree that a phase does not apply only with the owner, writing the document and the record with the reason. On the step `revise`, show the findings file first. A question the owner must answer ends the turn.
   - `rounds`: propose the rounds into `detail.record` (absolute, under `root`), run `detail.checkCommand`, show the rounds with `reply`, and record the approval as for a phase. Never edit `openspec/roadmap.md` by hand: the script appends the approved rounds with `detail.writeCommand`.
   - `agent`: as the Loop of the change sections says for the same kind: one foreground Agent call with `subagent_type` set to the action's `agent` field and the prompt `brief`, which for `devkit-core:commit-and-pr` ends with the attribution block of the `ship-change` skill's Attribution section; when it returns `Outcome: failure`, say so plainly and end the run. For the ADR review, write the verdict file the brief names and run `node <skill-dir>/../../hooks/project-loop.mjs record-review <id> --lang ${user_config.language}`.
   - `session`: do the step in `root`, as the `ship-change` row of the same name says, with `detail` as its `next` object. It runs `detail.command`, except `enable-auto-merge` and `update-branch`, which follow the `ship-change` rows of those names.
   - `end`: say `reply`. `delivered` and `blocked` end the run. `waiting-for-owner` ends the turn: the owner's next message is the answer. `waiting-on-github`: start `node <skill-dir>/../../hooks/project-loop.mjs wait --slice <id> --lang ${user_config.language}` with the Bash tool's background option, then say `reply`; its end starts the next turn, which runs `next` again.
   Then run `next` again. The session never chooses the order of the stages and never runs two at once.
3. When the owner asks where the slice stands: `node <skill-dir>/../../hooks/project-loop.mjs status <id> --lang ${user_config.language}`, and show its output exactly as it is.
4. The end of a slice names `/devkit roadmap` as what runs its rounds and never starts it.

## Never

- Show the owner an internal term in a sentence of your own: no progress key, no agent or role id, no reason code and no step name of a checker, and no agent's internal outcome word. Name a stage by its title in the person's language (`stageTitle`), and say that resuming is always to call `/devkit change` again. A file name the owner needs in order to act (a file to read or approve) may be named.
- Dispatch a subagent for a whole change: one hand-off is one stage.
- Choose the order of the stages or run two stages at once.
- Edit product code in this session: every code change goes through a hand-off to `devkit-core:tdd-implementer`.
- Write `readiness.md`, `evidence.md` or `reviews/`: they belong to their agents.
- Write `approval.md` or a retro answer except from the owner's own message.
- Write to Jira except from `write-back answer` on the owner's own message.
- Ask the write-back question with AskUserQuestion.
- Copy a comment, subtask, linked task or attachment of a task into the change.
- Keep a Jira token or a Jira setting in the project.
- Create a cron or any scheduled wake-up, except the one scheduled task of a roadmap run that `roadmap-loop.mjs run` asks for on the owner's typed `/devkit roadmap`; never delete, pause or run a task: at the run's end the owner deletes it in the app.
- Push to or commit on the default branch.
- Bypass a hook or a gate (`--no-verify`, `DEVKIT_BYPASS`).
- In a roadmap run: hand two stages of one change at once, dispatch a subagent for a whole change, write the run file by hand, ask the owner about two changes in one question, pass `--start-anyway` without the owner's own message in this turn, or show a `devkit-roadmap:`, `devkit-run:` or `devkit-end:` line.
- In a tick: ask the owner, call AskUserQuestion, start a session, write a gate file or a request answer outside the sweep, write product code, or run a test command outside `test-run`.
- In a project run: start `/devkit roadmap`, edit `openspec/roadmap.md` by hand, set a stage record to passed without the owner's approval, or edit a file of a flat `docs/design/` or of another slice.
- Overwrite an existing `openspec/config.yaml` wholesale in a setup, or remove the owner's rules.
- Leave a `<placeholder>` value in `context`.
- Commit in a setup: show the diff and leave committing to the owner.
- Install a pack at user scope, run `claude plugin install` without `--scope project`, or edit `~/.claude/` or `.claude/settings.local.json`.
- Change GitHub settings without the owner's confirmation of that item, or apply an item that was not confirmed.
