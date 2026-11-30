# Release note

packs:
- devkit-openspec: minor
- devkit-core: minor

marketplace: minor

## a roadmap run is conducted by one scheduled task, with no session per change

- **devkit-openspec**: `/devkit roadmap [<n>]` records the run's queue and, on that typed turn,
  installs one scheduled task of the project; each tick claims one ready change and its own session
  drives it up to its next wait, handing each stage to its role and running the review round as the
  review bench's Workflow, and a new `UserPromptSubmit` hook, `hooks/tick-gate.mjs`, refuses an empty
  tick before the model. The task never removes itself: when the roadmap is done or a stop ends the
  run, the hook refuses every later firing and the owner is told once to delete the task with one
  click in the app. What needs the owner is one line in the run file, shown by `/devkit status` and in the session
  the run was typed in; decisions travel as request files in the change's folder; the owner's
  `openspec/standing-answers.md` can answer grill questions and delegate gates by name. A tick sweeps
  the run every five minutes, dispatches the train when a change boards, checks an item for a parked
  branch or delivered code before opening it, re-hands an escalated plan once the decision is
  recorded, and opens every change on its own machine, taking over a change another machine
  claimed only from its pushed branch once that claim is released. The task's prompt names no
  command and no path: the hook adds a note with the session and the installed pack's paths.
- **devkit-openspec**: a conducted run owns the machine's test capacity: one whole-suite run at a time
  on the machine, the train's first, and the gates at once and each run's files at once capped by two
  new settings, `test_gates` (default 2) and `test_concurrency` (default 4), recorded in the run file;
  while the train departs no other test run starts; every test command goes through
  `roadmap-loop.mjs test-run`, and every stage brief carries the cap. In a conducted run a pull
  request whose files are all under `openspec/` (an archive, a roadmap edit) boards no train and
  merges on its required checks.
- **devkit-openspec**: a quoted value of the `devkit:` settings is read as YAML reads its quotes:
  inside double quotes `\"` is a quote and `\\` a backslash, inside single quotes `''` is a quote, so
  `train: "node -e \"process.exit(0)\""` is the whole command instead of `node -e \`; a value whose
  only closing quote is escaped is refused as an unclosed quote is, and any other backslash is kept
  as written.
- **devkit-openspec**: `roadmap-loop.mjs test-run` runs a command given as several words after `--`
  as that program with no shell, each word as written, so `-- sh -c 'printf "%s\n" a | grep a'` keeps
  its quoting; a command given as one argument still runs under `sh -c`.
- **devkit-openspec**: an implementation handed again with nothing changed is read by its open tasks
  before the run ends `no-progress`: a task that reads as a gate but does not start with `Gate:` ends
  the run blocked naming it, and when every open task's check reads a commit (a range or an ancestor
  of `HEAD`) the uncommitted work is committed first, so the checks can pass. The `tasks` instruction
  of both scripts says every check passes on the uncommitted working tree and a gate task starts with
  exactly `Gate:`, and the `devkit-lite` one adds that a small item is one phase.
- **devkit-openspec**: a conducted run's train no longer strands: in `trunk-auto` a train pull
  request GitHub can already merge (its checks passed, its record current) is merged with a merge
  commit pinned to its head, the step `merge-train` (`gh pr merge <n> --merge --match-head-commit
  <head> --body <text>`, never `--admin`, never `--auto`), whose merge commit's body says the merge
  is direct and why, instead of asking for auto-merge, which GitHub refuses on such a pull request;
  nothing is committed or pushed on the train before that merge; a change's own pull request and any
  pull request GitHub does not report `CLEAN` keep auto-merge and the wait; every end of the train's drive is recorded with `train-end`, whose
  new `--kind blocked --question <text>` writes the owner's line for a blocked train; the stop lock
  covers a tick's session holding the train's claim; and a train claim whose session ended with no
  departure at work is claimed again by a tick 15 minutes after its heartbeat, which
  `test-run --train` renews.
- **devkit-openspec**: in a conducted run the tick's session that holds a change's live claim writes
  that change's `retro.md` proposals with the Write tool, while the answers stay the owner's gate;
  a stage that comes back with nothing changed after the guard refused a write of the tick's session
  ends blocked naming the refused file, not `no-progress`.
- **devkit-openspec**: in a conducted run the tick's session that holds the train's claim opens the
  train's pull request even when several changes are active on the default branch, where the
  `gh pr create` hook refused it for naming no change; any other session, a stage agent and a tick
  that holds no live train claim are refused that pull request, and a train's pull request opened
  outside a conducted run is judged as before.
- **devkit-openspec (breaking)**: the change sessions go: the start tickets, the `devkit-session`
  skill and its entry guard, the `session-start` action, `session-next`, `session-wait`, the
  `--change-sessions` and `--cron` flags, the session cron and its `check` verb, and the session-model
  switches. A run file from an earlier version keeps working; its old fields are not read.
- **devkit-core**: the `requirements-grill` skill gains a conducted grill (step 2c) for a roadmap run:
  the questions the triage leaves go to the standing answers, then to the owner's line, and are
  answered by their most conservative reading only when the standing answers delegate the grill; the
  `review-change` skill lets the review round run as its Workflow in a roadmap tick's session.
- Repository: `scripts/test-suite.mjs` takes `DEVKIT_TEST_CONCURRENCY` as a ceiling on its files at
  once; the grill rule of `openspec/config.yaml` and of the four `schema.yaml` copies allows
  exactly that; the record supersedes ADR 0021.
