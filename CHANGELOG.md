# Changelog

## 0.82.0 — The panel's roadmap screen explains itself, and its count is the roadmap file's

- **devkit-panel** 0.10.0: the roadmap panel shows one roadmap at a time, picked at the top, each choice with its
  count of open lines. The selected roadmap reads its sentence, `Faltam 9 de 101` (`9 left of 101`) and its
  open lines by a short title with their state in words; a press unfolds a line to its description, its own
  text, its id and, for a change in progress in this clone whose state was read, a press that opens its
  panel; the unfolded row of a change of this clone outside the roadmaps has that press too, when the pane
  holds its state. Every press carries `›` or
  `⌄`. One banner sums every roadmap. Lines whose tick and archive disagree are listed apart, and a branch
  outside the roadmaps says its machine and the day of its last commit. `/devkit-panel status roadmap <name>`
  prints one roadmap by name. The Now box, the counts and
  who-owes lines, the places, the rounds, the dots and the machine row leave this panel, and the pane no
  longer runs `hostname`. It needs the devkit-openspec of this release; an older one reads as a line that
  asks for the update.
- **devkit-openspec** 0.76.0: `roadmap-loop.mjs status --board` prints, per roadmap, `left` (the unticked lines of
  its file), `title`, `about` and `openLines` (`id`, `title`, `description`, `text`), and `lastCommit` on a
  row of `outside`, the day of its branch's last commit or null; `version` stays 1. A line's text may start with a short title in
  bold, a roadmap file may hold its name in bold with one sentence before its first round, and
  `openspec/roadmaps/titles.<lang>.json` may translate them and hold descriptions; none is required. A
  roadmap line claimed by another machine is shown on that machine by the JSON board and, in a project with
  `openspec/roadmap.md`, by `/devkit status`, also when this clone holds a worktree of it, unless a run here holds a place for it; a change
  no roadmap lists is shown so in the `outside` key only. What a run starts and drives is unchanged.
- Repository: titles, descriptions and sentences for the open lines and the six roadmaps, in English and
  Portuguese.

## 0.81.3 — A stale simulated train head row no longer passes, and the train sees archive pull requests from archive-<id>

- **devkit-openspec** 0.75.3: the delivery checker sets aside a passing `train head` row of `evidence.md`
  when the branch sha that its `(base <sha>, branch <sha>)` tail records is stale by the rule that
  judges the evidence's own `Commit:` line: a later commit outside `openspec/`, a merge of the base
  that changed the change's own lines, or a sha that does not resolve or is not an ancestor of the
  head. This applies only when every passing row records its commits and none is current. Item 1
  then says `(the passing row is stale: <reason>)`, and `verify` runs the simulated train head
  again. A passing row that records no commits is read as before, and failing rows keep their
  rules.
- **devkit-openspec** 0.75.3: the train's boarded set takes an archive pull request from `archive-<id>`
  as it does from `chore/archive-<id>`, through one reader of the archive head's id in
  `deliver-check.mjs` (`archiveIdOfHead`). On an `archive-<id>` checkout the archive rows read that
  head's pull request. A change whose id starts with `archive-` still boards from its own branch as
  a change. The archive step still creates `chore/archive-<id>`.
- Repository: `docs/openspec-flow.md` states both rules.

## 0.81.2 — The guard blocks its own crash on edits and hand-offs, and reads shell destinations and merge commands more exactly

- **devkit-openspec** 0.75.2: when the `edit` or `agent` hook of `guard.mjs` fails on an error of its own (a
  rejection of the hand-off lock included), it writes one line `devkit guard: <error message>` and now
  blocks the call (exit 2) in a project that chose devkit, or when the guard cannot tell whether it did;
  in a folder with no project, or a project that selects neither devkit schema, it still exits 1. The
  `ask` hook keeps letting the question through on its own error, and the locks still let an action
  through when their own reads fail. `DEVKIT_BYPASS=1` still lets every call through.
- **devkit-openspec** 0.75.2: the shell hook reads the destination of `cp`, `mv`, `install`, `touch`,
  `truncate`, `sed -i` and `perl -i` from the command's own words, so `2>/dev/null`, `2>&1`, `| cat`,
  `&`, a comment or a continued line is no longer judged as a file in the checkout, and a command after
  a `|` or `&` is read as a command of its own. A command it cannot read exactly (a `\` escape, a
  substitution or an expansion, a quote it cannot pair, a `&>`, `>|` or `>&` redirection to a file) is
  still judged by its last word as written too.
- **devkit-openspec** 0.75.2: a checkout with no active change is no longer held by a sibling worktree's
  unapproved change when it is on its own `chore/archive-<id>` branch with `<id>` archived, and the
  refusal names the path it judged.
- **devkit-openspec** 0.75.2: the release rule of `gh pr merge` reads `-R`/`--repo` written before `merge` and
  an inline `GH_REPO=` (after `then` or `{` too), leaves `--help`, `-h`, an `echo` or `printf` of the
  words and a comment alone in a command it can read exactly (no `\` escape, substitution, expansion,
  function or alias definition, or quote it cannot pair; any other command has every merge judged), reads
  a remote written `host:owner/name` or ending in `/`, and bounds all the pull request views of one
  command by one 6 s limit.
- Repository: ADR 0061 records the crash decision;
  `docs/openspec-flow.md` states the new rules, and its broken link to ADR 0058 is repaired.

## 0.81.1 — The release step reads a file git could not read whole as no file

- **devkit-openspec** 0.75.1: the `show` helper of `release-merge.mjs`, which reads a file at a revision for the
  `assign-release` step, the train's join and the `--base` merge, no longer takes a `git show` result that carries
  an error as the file's text. Over the 64 MiB read buffer, git can answer status 0 with `ENOBUFS` and a cut
  output; that result now reads as no file, as the delivery checker's reader already does. A file read whole is
  read as before.

## 0.81.0 — The test runner takes the machine's test slot itself, and a whole suite never runs beside a gate

- **devkit-openspec** 0.75.0: the machine's test ledger (`test-slots.mjs`) keeps a whole suite and a gate apart:
  a gate waits while a change's whole suite runs or waits, printing
  `devkit-test: waiting for a whole-suite slot (<owner>)`, and a change's whole suite waits for the gates
  in flight, printing `devkit-test: the whole suite waits for <n> test runs to end (<owners>)` and
  holding back every new gate while it waits. The train's suite still goes first. Two gates still run
  together (ADR 0060).
- **devkit-openspec** 0.75.0: a `roadmap-loop.mjs test-run` started inside another one's command runs under
  the outer slot instead of waiting two hours for it; a whole suite under gates takes the whole-suite
  slot in place of every gate of its callers, and a run under both a suite and a gate runs under the
  suite. A caller is found by the process tree (a recorded slot of an ancestor
  process), so a `test-run` of an older installed pack is recognised too. `test-run` gives its slot
  back on SIGHUP too, ending its command's process group (exit 129).
- Repository: `scripts/test-suite.mjs` takes the slot itself: the whole-suite slot for a whole run, a
  gate slot for every other run that starts a test file (2 gates when started directly), named by the
  worktree's folder, or `@train` on a train branch and in every suite run of a departure (which sets
  `DEVKIT_TRAIN_REPORT_DIR`); a run whose slot is taken prints one `devkit-test:` line naming the holder
  and waits; it never refuses. A ledger it cannot lock or write ends the run with
  `devkit-test: the test-slot ledger cannot be used: <why>` and exit 1 before any test file; a slot it
  cannot give back at the end prints `devkit-test: the test slot could not be given back: <why>` and
  keeps the run's exit code. A checkout without `plugins/openspec/hooks/deliver-check.mjs` takes no slot. A third
  selective run on a machine now waits. The runner handles SIGHUP (exit 129). `CONTRIBUTING.md`, `docs/openspec-flow.md` and the pack's README
  say a whole run and a selective run never overlap.
- An installed devkit-openspec older than this release admits by the old rule and drops a waiting whole
  suite's entry when it writes the ledger: update every pack on the machine.

## 0.80.2 — The lost-session line and the board name the command of the item's own run

- **devkit-openspec** 0.74.2: when the roadmap run cannot reach an item's session, the line it says now names
  the command that starts a new session for that item: `/devkit roadmap <name>` for an item of a named
  roadmap (the bare `/devkit roadmap` runs only the default one), with `round <k>` after a round run, in
  English and in Brazilian Portuguese. The `/devkit status` row of an item with no session names the
  round the same way. The round is kept on each item of the run file (a run typed with no round removes
  it, a stop keeps it), and the run file gains no field. While a run of item sessions is stopping, a
  ready item with a live session reads "waits: the run is stopping" instead of "goes on in its own
  session". A run typed again also drops the session titles of the items that left its queue. The
  `/devkit` skill sets a session's title before it carries out the action, so a long stage shows its
  own title meanwhile. Tests added for the train claim's recheck at a stop, the wake-up repeats, the run
  index's reads and the kept hold time, which now reads, in the flow page and the change-state spec, as
  kept only through the mark of the claim taken from the hold.

## 0.80.1 — The held line of an item not yet ordered no longer offers to start anyway

- **devkit-openspec** 0.74.1: while the machine is loaded, the line the run's session says for a ready item
  not yet ordered (`conduct`) and the held line of the CompozyOS tick (`compozy-tick`) now say that the
  session starts the item once it looks again and the load is below the limit, and no longer offer to start anyway, which never reaches
  such an item. The `next` decision keeps its line and its offer, where start anyway does start the
  held changes. The description of the `machines` setting now says that the list places no change:
  `/devkit status` asks each listed machine and the `checkout` verb reaches a change claimed on one.
  The troubleshooting row of the held start in `docs/openspec-flow.md` says the same. No condition,
  order, hold or exit code changes.

## 0.80.0 — The roadmap tick's leftover code is removed

- **devkit-openspec** 0.74.0: the `tick` verb of `roadmap-loop.mjs` is removed, and so is the prompt hook `tick-gate.mjs`
  (the `UserPromptSubmit` entry of `hooks.json`). No hook of the pack reads a prompt any more. A call of
  `roadmap-loop.mjs tick` now ends in the usage error of an unknown verb (exit 3) and writes nothing, and `tick` is no
  longer a reserved word of `/devkit roadmap`: it reads as a roadmap name like any other. A scheduled task that an
  earlier version created no longer has its firings read or refused. The typed `/devkit roadmap` (and
  `/devkit roadmap stop`, and a run with `--fresh`) still clears the task from the run file and names it once, and the
  owner deletes it in the app's scheduled tasks.
- **devkit-openspec** 0.74.0: the guard no longer reads the scheduler's envelope. A session whose first message carries it is
  judged as any other session. An item's session and the run's session are held as before. A run file that records
  only a scheduled task, with no item session under way, is no longer a conducted run. The `elsewhere` hold, the
  takeover of a change released by another machine, the `@run` owner line and the board's "goes on at the next tick"
  row are removed. An old run file's `@run` line and `elsewhere` hold are dropped when the file is read.
- **devkit-openspec** 0.74.0: `roadmap-loop.mjs helper-next` no longer accepts `--machines`, which it never read. A call that
  passes it ends in the usage error (exit 3, `unknown option --machines`), and the `devkit` skill no longer passes it.
  An item's claim through `item-turn` now prunes `tick-refusals.jsonl` as the tick's claim did. `tick-recorded` and
  `tick-refusals.jsonl` keep their names.
- **devkit-openspec** 0.74.0: the `devkit` skill's part "A tick" is now "The drive", followed by an item's session and by the
  run's session. The boarded messages say that in a conducted run the run's session departs the train, the guard's
  train pull-request refusal names the session that holds the train's live claim, and the message about a scheduled
  task left by an earlier version says this version no longer reads its firings. The messages that only the tick
  printed are removed, in both languages.
- **devkit-core** 0.21.1: the `review-change` skill's `workflow` path no longer has an exception for a roadmap tick's
  scheduled prompt, and the `requirements-grill` skill names a roadmap item's session where it named a tick's.
- **devkit-compozy** 0.8.18: the kit's `pr-verifier` agent template no longer names a roadmap tick's session, as the agent of
  devkit-core no longer does.

## 0.79.2 — A slice whose stages cannot be read says which file to restore

- **devkit-openspec** 0.73.2: on a slice whose stage check ends `marker-missing` or reads it as begun under the
  previous script, `project-loop.mjs status` no longer fails: it prints the slice's title, its machine line and
  one line that names the stage file whose first line, the devkit-stage comment, is missing, and says to restore
  that line from the last commit of the file that has it and then to type `/devkit project <slice>`. `next`
  (and `wait`) ends such a slice blocked with the same reason instead of failing or answering that the next step
  is unknown, and the `archive` refusal gives that reply too, instead of naming `/ship-change`, which finishes a
  change and not a slice. A slice never begins under the previous script, so both cases name the file the same
  way. Both languages; a change's replies and readout are unchanged.

## 0.79.1 — The delivery blocks on a changed file it cannot read and reads both lines of a wrapped citation

- **devkit-openspec** 0.73.1: the ADR citation scan of the delivery checker, the `assign-release` step and the train's
  join no longer skips a changed file that `git show` cannot read. A head file over the 64 MiB read buffer, text
  or binary, is an error of the release state (`cannot read the ADR citations: git show cannot read <path> at the
  head`), so the checker blocks and the step and the join refuse. A deleted path, the old name of a rename, a
  gitlink and a binary file under the buffer are still skipped. The scan now reads each added line with its
  neighbouring lines, so a citation of another change's ADR that wraps after the word `ADR` counts when the
  branch adds either of its two lines. A citation the base holds whole still does not count, and two added
  lines of different hunks are never read as one citation, whatever `diff.interHunkContext` says. The content
  rule of a merge of the base (`contentTouched`) reads its diffs with `--no-ext-diff --no-textconv`, colour off
  and no inter-hunk context, so a user's diff setting can no longer make a merge that changed the branch's lines
  read as not touched.
- Repository: `docs/conventions.md` states two rules: a hook that reads `git diff` output as data passes those
  flags and treats a failing `git` as an error, and a plan of a blocking check lists no way to pass it unread as
  an accepted limit. `docs/openspec-flow.md` says where a change's own citations are read. There are new
  tests, and the test of the old wrapped-citation limit is replaced, in `release-note.test.mjs`, `release-merge.test.mjs`,
  `deliver-check-own-files.test.mjs`, `deliver-check-merge-mode.test.mjs` and `git-fake.test.mjs`, and a T10
  assertion that could not fail is dropped.

## 0.79.0 — A delivered change is left alone, and an ADR is accepted only with the owner's words

- **devkit-openspec** 0.73.0: a further pull request of a change whose release note the base already holds is no
  longer asked to assign its release again. The project loop's and the two-pull-request hand-offs now say
  that only an end of `next` says the work is ready, and the two-pull-request rows ask for each acceptance
  criterion id. `accept-decisions` now takes `--approved-by owner|delegate`: only the owner's approval, or
  the owner's own words given later with `--words`, marks a decision record accepted. A delegated or
  standing approval leaves the record proposed and says so in `approval.md`. A proposed record never holds
  the delivery.
- **devkit-core** 0.21.0: the commit agent takes the pull request's acceptance criteria from `requirements.md` on
  the short script and from `proposal.md` on the full one. A review round now writes `review.md` with its
  stage header on line 1 through the new `review-round.mjs review-md` command, on both review paths.
- **devkit-compozy** 0.8.17: the CompozyOS copy of the commit agent follows the new criteria rule.

## 0.78.12 — A roadmap run gives an unsent order again and leaves a line it cannot read

- **devkit-openspec** 0.72.12: in a roadmap run of item sessions, `conduct` gives an item's order again when
  no session took it up 30 minutes or more after it was recorded (or its recorded time cannot be
  read), to the item's current session, while the item is still ready; the order's own record takes
  no place from it. An order the run's session recorded but did not send no longer leaves the item
  waiting for ever. Nothing runs on a timer.
- **devkit-openspec** 0.72.12: `conduct` gives an open line whose next step this checkout cannot read no
  order and no wake-up, says why with the board's own words, and orders the next ready line;
  `item-turn` of such a line waits, says why and writes nothing, unless its session already holds the
  item's live claim. A change not open yet is unaffected.

## 0.78.11 — The panel says why a change's stages cannot be read, and a slice that lost its marker is not archived

- **devkit-panel** 0.9.2: a change whose state lists no stages no longer reads as a branch problem in every case.
  The change panel and the stage detail now say the cause they can tell from the state: its folder is on a
  branch with another name, it began under the previous script, one of its files lost its first line (the
  devkit-stage comment), or it is archived (its state is `archived`, or it is on its `chore/archive-<id>`
  branch). With no known cause, as when a wait or a hold of a roadmap run replaced the reason, they say only
  that the stages cannot be read. Both languages; no new element and no new field read.
- **devkit-openspec** 0.72.11: `project-loop.mjs archive <slice>` refuses a slice whose stage check reads it as begun
  under the previous script or ends `marker-missing`, before `openspec archive` runs: it exits 2 with
  `archive-refused`, gives the checker's reason, and leaves the slice's folder active. Such a slice used to be
  archived, because its stage list read as empty.
- Repository: `scripts/check.py` fails when the checkout's local git config names an example address
  (`example`, `example.<tld>` or a subdomain of either) in `user.name` or `user.email`, and prints the command
  that removes the local identity, so no commit takes a placeholder author. A root that is not a git checkout is
  not read.

## 0.78.10 — The roadmap texts describe the item sessions of ADR 0054

- **devkit-openspec** 0.72.10: the pack README, the `ship-change` skill's plan-approval and retro rows, and the
  refusals of the roadmap run's hand-off lock now describe a typed `/devkit roadmap` run as ADR 0054
  built it: one session per item, ordered by the run's session, which also records a delegated gate in
  its sweep; a tick and its scheduled task are named only for a run an earlier release left. The
  devkit skill names the title line `# Request: <one line>` among the headings of a gate request's
  draft, so a first `request` call no longer exits 3 `missing-heading` for want of it. No behaviour,
  message key or exit code changes.

## 0.78.9 — Approval words refused over 200 characters, the review limit kept across a fix, and two plan and proof checks

- **devkit-openspec** 0.72.9: `change-loop.mjs record-approval` refuses the owner's words when they hold more than 200
  characters, naming the limit and the length, and writes nothing; before, it cut them at 200 without a word. After a
  fix committed past a failed last review round, the loop now waits at the review's deadlock for the owner's word
  instead of starting a new round 1, so `declare review-round` records it as one more round. The gate proof of the
  CompozyOS driver drops a line naming the home folder followed by dots or inside a `file://<host>/` URL, and writes
  the repository root before a sentence's period as `.`.
- **devkit-compozy** 0.8.16: the plan approval request of the `devkit-change` loop says the words hold at most 200
  characters.
- Repository: a test of `specs-strict.test.mjs`, selected by every change's own gate, fails when a requirement a
  change's delta modifies would break the strict validation once applied to the canonical spec.

## 0.78.8 — Every spec selects the strict validation, and the planner writes rules, made folders and real paths

- **devkit-core** 0.20.26: the `change-planner` agent's `TMPDIR` sentence now says the task creates the folder
  (`mkdir -p <folder>`) before the command, and that a folder's real path is what counts: on macOS `/tmp`
  and `/var/tmp` resolve under `/private`, so no folder under `/var/tmp` there fits a limit of 11 bytes. A new
  bullet asks for a predicate as a rule in words with its test rows, odd inputs included, never as a code
  block for the implementer to copy.
- **devkit-compozy** 0.8.15: the generated `change-planner` seat carries the agent's new text.
- **devkit-openspec** 0.72.8: the `verify` row of the `ship-change` skill tells the evidence writer, when the Write
  tool refuses `evidence.md`, to write the same file through one quoted heredoc to the same path in the
  change's worktree, never to another folder. A session isolated in another worktree no longer leaves the
  evidence elsewhere.
- Repository: `scripts/test-map.json` maps the whole `openspec/specs/` folder to
  `plugins/openspec/hooks/specs-strict.test.mjs`, so a new or edited spec selects the strict validation, and
  the `ship-change` skill's key lists the 12 tests that read the skill and were missing. Tests in
  `test-map-skills.test.mjs` and `test-map-documents.test.mjs` fail when a spec or a reader of the skill is
  left out. `CONTRIBUTING.md` says no folder under `/tmp` or `/var/tmp` fits the nested run root on macOS,
  and `openspec/config.yaml` asks plans to name edits by function, message key or test name, never by line
  number.

## 0.78.7 — a roadmap tick fired with an empty folder field names the folder it runs in

- **devkit-openspec** 0.72.7: the tick's prompt hook (`hooks/tick-gate.mjs`) now counts an empty `cwd` in its
  payload as no `cwd`. When such a firing is refused for running outside its project, the line names the
  folder the hook runs in instead of naming no folder. Every other firing behaves as before.
- Repository: `plugins/openspec/hooks/tick-gate.test.mjs` also covers a refused firing of a project with
  no run file, ADR 0051 takes the heading `## Alternatives considered`, and the archived plan of
  `tick-firing-in-another-folder` says its record was accepted on 2026-12-06.

## 0.78.6 — A conducted run's owner line of a delivery by hand names its request

- **devkit-openspec** 0.72.6: `roadmap-loop.mjs request` now accepts every gate an owner wait records:
  `dispute`, `stage`, `by-hand`, `pause` and `draft`, besides the ten gates it took before. A tick
  whose drive ends waiting for a delivery by hand (a project that declares no ship mode) writes its
  `requests/<n>-by-hand.md` and the owner line names it, where the command used to refuse the gate
  and leave the line with no request. A delegation in `openspec/standing-answers.md` still names only
  the ten gates it named, so a request for one of the five is always a line for the owner. A gate in
  neither list (the train's among them) is still refused `unknown-gate`, and the refusal now names
  every gate a request accepts.

## 0.78.5 — The overlap mediator is named as reachable from an item's session

- **devkit-openspec** 0.72.5: the devkit skill's part "An item's session" now says that the overlap check of
  "A tick" step 2 runs in an item's session too and hands the read-only `overlap-mediator` agent for
  its claimed change, as the hand-off lock already allowed. The agent's description, its README and
  catalog rows, its entry in `docs/roles.md` and the `roadmap-conductor` spec name a driver's session
  (a tick's or an item's) in place of the tick's session alone. No behaviour, message or tool changes.

## 0.78.4 — A delivery hand-off no longer lets a pull request be called ready too early

- **devkit-openspec** 0.72.4: the brief that opens or updates a change's pull request now says the change is
  not ready until `next` returns an end, and the `ship-change` row asks for each acceptance criterion id
  in the pull request body. No step or check of the delivery contract changes.

## 0.78.3 — The shell hook refuses a change's merge until its release is assigned

- **devkit-openspec** 0.72.3: in a project that names `devkit.release_tag`, the `bash` hook of `guard.mjs` now
  refuses `gh pr merge`, with or without `--auto`, on the pull request of a change that holds
  `release.md` at the pull request's head, while that release is unassigned, stale against
  `origin/<base>`, edited by hand or cannot be computed. The reason names the change, the state and
  `release-merge.mjs --assign --base <base>`. The release is read at the head GitHub reports
  (`gh pr view`), from any checkout of the project, and nothing is fetched. A pull request view that
  fails, a head that is not fetched, a `release.md` that cannot be parsed and a missing `origin/<base>`
  each refuse the merge with their own reason. `gh pr merge --disable-auto`, a train's pull request
  (`train/<n>`), an archive pull request, a pull request to the two-PR model's test branch, a change with
  no `release.md`, a change whose `release.md` is already on the base, a pull request of a repository that
  no remote names, a project that did not opt in and a project with no `devkit.release_tag` pass as before.
  In a project with a delivery train the reason names boarding first. Once the release is assigned
  and current, the guard's other rules decide as before. Known limit: a merge through `gh api` or the
  GitHub web UI is not judged.
- Repository: `docs/openspec-flow.md` names the rule in "The gates"; the new
  `plugins/openspec/hooks/guard-pr-merge.test.mjs` pins it, with its entries in `scripts/test-map.json` and in
  two lists of `test-suite.test.mjs`.

## 0.78.2 — `conduct` takes no `--machines`

- **devkit-openspec** 0.72.2: `roadmap-loop.mjs conduct` no longer accepts `--machines`, which it never read, and the
  `/devkit roadmap` skill's `conduct` command no longer passes it. A `conduct` call that still passes `--machines`
  now ends in the usage error (exit 3, `unknown option --machines`) and runs nothing. A session whose skill text is
  older than the loop it runs would hit it; a session started after the update reads the new text. `run`, `next`,
  `status`, `checkout`, `tick` and `helper-next` take the setting as before.
- **devkit-openspec** 0.72.2: `roadmap-loop.mjs` no longer imports `taskIdOf`, `promptOf` and `isTaskIdOf` from
  `tick-gate.mjs`, which it never used. The skill's Settings sentence on the `machines` setting now names the calls
  that take it.
- Tests: the parity test of the guard's `conductedOf` and the loop's `isConducted` also covers an item that is no
  object, an item key that is no change id and a malformed item beside a whole one. No other behaviour changes.

## 0.78.1 — a roadmap line that cannot be read is told in one sentence everywhere

- **devkit-openspec** 0.72.1: `/devkit status`, `status --board` (and so the roadmap panel) and a tick's `lines`
  now say of an open roadmap line whose change cannot be read here what a run already said: "x stopped:
  the change cannot be read (<error>). The changes after it wait." The message of its own the board and
  the tick used ("x cannot be read here (<error>): it stays blocked until it can be read") is gone. Which
  lines are blocked, claimed or started, and every exit code, are unchanged.

## 0.78.0 — A change session's title shows what it is doing

- `devkit-openspec`: the session of a change carries the title `<mark> <machine> · <stage> · <change id>`:
  🏃 at work (a wait on the checks or the merge included), 💤 waiting for a place, the load, a dependency or
  its order, 🙋 waiting for you or blocked, 🚂 boarded or on a train with ` #<pull request>` after the stage,
  🏁 merged or archived. The machine is the one the change's claim names, the stage one of `request`,
  `plan`, `build`, `tests`, `review`, `delivery` and `archiving` in your language, and a change opened from a
  Jira task shows the key after the stage and the id less the key's prefix; at most 59 code points, the end
  of the id cut first (ADR 0059).
- `devkit-openspec`: a `/devkit change` session and a roadmap item's session set their own title with the
  app's session tool when it changes, once per new title, and say nothing when the app has no such tool or
  refuses it. The run's session renames an item's session that sits idle while its change is boarded, merged
  by a train or archived (`conduct`'s new `rename` action, recorded in the run file's new `titles` field).
  An item's session starts with its waiting title in place of `devkit: <id>`.
- The board, `change-loop.mjs state`, the status line and the panels keep the state's own title, as before.

## 0.77.0 — the JSON board lists the roadmap lines outside the roadmap

- **devkit-openspec** 0.71.0: every roadmap's board in `roadmap-loop.mjs status --board`, named roadmaps
  included, gains one key, `outsideLines`, beside `groups`: one row `{ id, kind, text }` per line of
  that roadmap that is ticked but not archived (`ticked`), archived with its line not ticked
  (`archived-unticked`) or begun under the previous script (`previous`), with the words the text
  `/devkit status` prints under "Outside the roadmap" for that class, in the run's language, in file
  order. The rows come from the same placing as the text board. An archived line not ticked stays in `groups.archived` too. With none the key is
  `[]`; the board's `version` stays 1. The text board, the five groups and the top-level `outside`
  key do not change.
- **devkit-panel** 0.9.1: the board fixture carries the new key, and two tests prove the pane draws the
  same rows with and without it. The pane does not read the key yet.
- Repository: `docs/openspec-flow.md` names the key.

## 0.76.41 — the roadmap board reads each run file once for its state entries

- **devkit-openspec** 0.70.31: the JSON board (`roadmap-loop.mjs status --board`, which the side panel reads) reads the
  roadmap run files once per roadmap for the state entries of its rows, instead of once more for every change under way
  and every change no roadmap lists. The rows and their state entries do not change.
- Repository: tests of `runFileOfChange` with an index for a change on a roadmap line that no run file records, and of
  a roadmap line with two malformed `after:` entries (the first is the one named); a comment on the run-file fallback
  of `stateFactsOf` and a shorter header comment on `readRoadmap`.

## 0.76.40 — A session can take the machine's whole-suite or gate slot outside a roadmap run

- **devkit-openspec** 0.70.30: `roadmap-loop.mjs test-run --kind suite|gate -- <command>`, given neither
  `--change` nor `--train`, takes its slot of the machine's test ledger (`test-slots.mjs`) in any
  project, whether a roadmap run is conducted on the clone or not, under the ledger's rules: one whole
  suite at a time, the train first, and the gates up to their cap. The slot is named by the folder of
  the worktree the call runs in, so a waiting call prints
  `devkit-test: waiting for a whole-suite slot (<folder>)`. With no conducted run a typed gate counts 2
  gate slots and the call sets no `DEVKIT_TEST_CONCURRENCY`; inside a conducted run it takes that
  run's caps. Calls with `--change` or `--train` keep their behaviour, and a plain
  `node scripts/test-suite.mjs` stays uncapped and unrecorded. A session no longer has to build its
  own wait on another process before a whole-suite run.
- Repository: `CONTRIBUTING.md` names
  `node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- node scripts/test-suite.mjs`
  for a whole-suite run and says a `test-run` is not nested inside another; `docs/openspec-flow.md`
  and the pack's README say a typed call takes a slot outside a run.

## 0.76.39 — A held change's state keeps the time its hold began

- **devkit-openspec** 0.70.29: in a conducted roadmap run, a change held for a place, the load or a dependency
  no longer shows its state beginning at the last tick. When a tick or the item's own turn claims the
  change and its drive records the same hold again (the same reason, and for a dependency the same
  one, with no work handed to the session in between), the hold keeps the time it began, and
  `state --change <id>`, the board and the panels give that time as `since`. Another hold, another
  dependency or work handed in between starts a new time. A run file written before this release reads
  as it did: its hold began at its last record. The hold's own record time, the wake-ups, the text
  outputs and when a change is claimed do not change.

## 0.76.38 — a change with a release note assigns its release when only the base holds the reviews workflow

- **devkit-openspec** 0.70.28: in `merge` mode with no delivery train, when the reviews workflow
  (`.github/workflows/devkit-reviews.yml`) is the only fact the merge setup misses at the branch's head
  and the local `origin/<default branch>` holds it, a change with a release note no longer stops at
  `stop-merge-setup`: it goes on to its work, its commits and its push, and then gets `assign-release`
  (with `number`, `base`, `branch` and the `release-merge.mjs --assign` command, as for a branch behind its
  base) at the place of the update of a branch behind its base, before any wait for checks and before the
  merge: the release step merges the base, which brings the workflow, instead of the owner merging it by
  hand. The stop stays, with its reason `the branch must merge origin/<base>, which holds
  .github/workflows/devkit-reviews.yml`, when the pull request is not open, there is a conflict with the
  base, or a release row blocks the release (a release that cannot be computed, a release line edited by
  hand, an ADR cited before it landed). A change with no release note still gets `update-branch`, and the
  archive phase is unchanged. `deliver-check.mjs` imports no new file.
- Repository: `docs/openspec-flow.md` states the new case (the preflight table, the merge-mode steps, row
  N5 and the `assign-release` step row); tests in `deliver-check-merge-mode.test.mjs`.

## 0.76.37 — The unused reader of the roadmaps at a revision is gone

- **devkit-openspec** 0.70.27: `guard.mjs` no longer exports `listRoadmapsAt`, which read the roadmaps at a git revision and
  had no caller since the old coordination was removed; its three tests leave `roadmap-named.test.mjs`. No behaviour
  changes: `listRoadmaps` and `readRoadmap` read the roadmaps as before.

## 0.76.36 — a tick leaves a roadmap line whose change cannot be read

- **devkit-openspec** 0.70.26: a roadmap tick, the scheduled task of an earlier run that is still installed or
  a typed `/devkit roadmap tick` on such a run, no longer claims an open line whose change cannot be
  read in this clone. It leaves the line with no claim, goes on to the next ready item and says which
  line it left and why. A roadmap run typed today creates no scheduled task and never ticks: its
  orders and item sessions are unchanged.

## 0.76.35 — A stage file that lost its marker is named, not read as the previous script

- **devkit-openspec** 0.70.25: a change that records its flow version and whose first stage file lost its
  first-line stage marker now ends blocked as `marker-missing`, naming the file whose line is to be
  restored, instead of being reported as begun under the previous script. `change-loop.mjs flow <id>`
  no longer records a flow version on a change that did begin under the previous script.

## 0.76.34 — The loop's run-gate saves each gate's proof lines

- **devkit-openspec** 0.70.24: `change-loop.mjs run-gate` now writes `openspec/changes/<id>/proof/gate-<task>.txt`
  every time it runs a phase gate, green or red, replacing the file of an earlier run of that task. Per
  `&&` part, in order: `# <part> at <commit>`, the part's `selected` and `suite:` lines and `# exit <code>`
  (a part ended by a signal: `# exit <signal name>`); a red gate lists the parts up to the red one. Lines
  a test prints inside the runner's `=== <file>` blocks are left out; a path under the repository root is
  written relative to it, and a line that still names a home or temporary folder is not written. The
  reply, the exit codes and the tick of the gate task are unchanged. A proof file that cannot be written
  fails the step with nothing ticked.

## 0.76.33 — A roadmap run's wake-up that was never sent is given again after 30 minutes

- **devkit-openspec** 0.70.23: in a roadmap run of item sessions, `conduct` gives a wake-up again when the one
  it recorded for the item's unchanged state is 30 minutes old or more, or its recorded time cannot be
  read, while the item still waits for it (no live claim, a hold that is ready or none, an order, a
  session that can be reached, not archived). A wake-up that the run's session recorded but did not
  send no longer leaves the item's session waiting for ever. The repeat happens only on the run
  session's own next `conduct`; nothing runs on a timer, and no field, message or skill step is added.
  A new state is still woken at once. An order recorded and never sent is not covered.

## 0.76.32 — The delivery numbers an ADR citation broken over two lines

- **devkit-openspec** 0.70.22: the numbering of an unnumbered ADR, the scan of a change's citations, the check of a
  citation still standing, the number mask and the train's line rule read a citation whose word `ADR` ends one
  line and whose bracketed slug starts the next (after optional spaces and one `//`, `#`, `*` or `>` prefix). The
  number takes the slug's place and the break, indentation and prefix stay, so no line is added or removed; a
  blank line between the two parts is no citation. A one-line citation glued to a letter or digit before the
  word is no longer numbered, the boundary the number mask already applied. A limit: the scan of a change's
  citations reads the lines its branch adds, so a wrapped citation of another change's ADR counts only when the
  branch adds both of its lines; one whose other line is already on the base is neither refused nor numbered
  (a citation of the change's own ADR is numbered either way). The note's changelog title and body are read
  apart, so a title ending in the word and a body starting with a bracketed slug are no citation.
- Repository: 22 tests in `release-note.test.mjs`, `delivery-train-after-citations.test.mjs` and
  `unnumbered-adr-citations.test.mjs`, whose citing documents are found in the wrapped form too.

## 0.76.31 — The planner writes a short TMPDIR into a task's command

- **devkit-core** 0.20.25: the `change-planner` agent writes a `TMPDIR` into a task's command only as a short folder such as
  `/var/tmp/d`, never one built from the change id, and writes none where the project's command needs none. Before,
  a plan could name a `TMPDIR` built from the change id, long enough to push the socket paths a test makes under it
  past their length limit, and the plan's first gate failed for that cause alone.
- **devkit-compozy** 0.8.14: the generated `change-planner` seat carries the agent's new sentence.
- Repository: one test in `deliver-check-records.test.mjs` fails when the agent or one of its copies holds the long
  prefix or does not name the short folder.

## 0.76.30 — A test keeps the removed conductor out of the flow page and the delivery scripts' comments

- **devkit-openspec** 0.70.21: the comment above `planApprovalReason` in `deliver-check.mjs` no longer names the removed
  conductor as a reader of its reason. No behaviour changes.
- Repository: `plugins/openspec/hooks/removed-reader-prose.test.mjs` fails when `docs/openspec-flow.md` or a comment
  of `deliver-check.mjs`, `release-merge.mjs` or `delivery-row.mjs` holds "the conductor's" or "conductor reads", a
  wrapped phrase included, and passes on the roadmap conductor of ADR 0044 ("the conductor's tick", "roadmap
  conductor reads"). `scripts/test-map.json` selects it when any of those four files changes, and the hub pin of
  `test-suite.test.mjs` lists it.

## 0.76.29 — The status board says how a ready change of a session run goes on

- **devkit-openspec** 0.70.20: on the `/devkit status` board of a roadmap run of item sessions (a typed run with
  no scheduled task), a ready open change no longer reads "goes on at the next tick of the run", a tick
  such a run does not have. Its row reads "goes on in its own session" when its item's session is live,
  and "has no session: type /devkit roadmap again to start one" when the session was lost, refused, not
  started yet, or the change is no item of the run; for a change of a named roadmap the command names
  that roadmap ("type /devkit roadmap alpha again"), since the bare command runs only the default
  roadmap. Both rows exist in English and in Brazilian Portuguese. A run that records its scheduled task keeps "goes on at the next tick of the run". The
  change's state, its reason `ready` and the JSON board are unchanged.

## 0.76.28 — The delivery reads a change's ADR citations on the lines its branch adds

- **devkit-openspec** 0.70.19: the delivery checker, the `assign-release` step and the train's join read the ADR
  citations of a change on the lines its branch adds to the files that hold citations, and in the note's
  changelog title and body as before. A branch that edits a file already holding an illustrative citation on
  the base, such as the examples in a canonical spec, is no longer refused for a citation it never wrote; a
  citation on a line the branch adds is still refused while its ADR has not landed. The added lines come from a
  `git diff -U0` of the merge base and the head that passes `--no-ext-diff`, `--no-textconv`, `--text` and
  `--literal-pathspecs` with colour off, so an external diff tool (`diff.external`, `GIT_EXTERNAL_DIFF`), a
  textconv driver, a colour setting, a `-diff` attribute or a file name that starts with `:` no longer hides an
  added citation; a file whose head text holds a NUL byte is skipped, as before. A `git diff` of the scan that
  fails is an error of the release state, so the checker blocks and the step and the join refuse, instead of
  reading no citation. The check of a citation still standing, the rewrite and the numbers given back still
  read whole files.
- Repository: 22 tests in `deliver-check-own-files.test.mjs`, `delivery-train-boarding.test.mjs`,
  `release-merge.test.mjs`, `release-note.test.mjs` and `git-fake.test.mjs`; the fake git
  (`scripts/git-fake.mjs`) answers `git diff` with `--no-ext-diff`, `--no-textconv` and `--text` and the
  global `--literal-pathspecs`; `docs/openspec-flow.md` says where citations are read.

## 0.76.27 — A stopping roadmap session gives the train's claim back

- **devkit-openspec** 0.70.18: when the session of a `/devkit roadmap stop` run holds the train's claim in the
  default run file and stops with nothing in its background, the `Stop` hook now releases the claim
  (`train.claim` set to `null`, the train's hold kept) before it lets the session stop, so the next
  session can take the train at once instead of after the 15-minute idle bound. With a task in the
  background the claim is kept until the next stop; a claim of another session is left alone; a run file
  that is locked or cannot be read never refuses the stop. A tick's or an item's session, and a session
  whose run is not stopping, stop as before.

## 0.76.26 — The guard's bash hook blocks the command it crashed on, in a devkit project

- **devkit-openspec** 0.70.17: when the `bash` hook of `guard.mjs` fails on an error of its own while judging a
  command (a synchronous error, or a rejection while judging a train's pull request), it still writes
  one line, `devkit guard: <error message>`, to stderr, and now blocks the command (exit 2) when the
  session's project chose devkit, or when the guard cannot tell whether it did. In a folder with no
  project, or a project whose `openspec/config.yaml` selects neither devkit schema, it still exits 1
  and the command runs. `DEVKIT_BYPASS=1` at Claude Code's start still lets every command through. A
  command the guard refuses keeps its message and exit 2, and an allowed command still exits 0. Known
  limit: a session outside devkit whose command reaches into a devkit project is not blocked on a
  crash.
- Repository: ADR 0058 (accepted) records the decision;
  `docs/openspec-flow.md` states it under "Where the hooks act" and in a Troubleshooting row.

## 0.76.25 — The review round computes the verdict path in one place

- **devkit-core** 0.20.24: no behaviour changes. The verdict path a stage-3 writer is told to write
  (`<changeDir>/reviews/<reviewer>.md`, or `<changeDir>/<verdictDir>/<reviewer>.md` in a resolution call) and the
  `file` of each `check-file-<reviewer>.json` that `review-round.mjs inputs` writes at `finish` now come from one
  function, `verdictFileOf`, in the rules section of `review-round.workflow.js`, which `review-round.mjs` exports;
  the copy `review-round.mjs` kept is gone. Every prompt and every input file stays as it was.
- Repository: `review-round.test.mjs` adds three tests: the exported rule, and one mutation test per reader (the
  writer prompt and the `inputs` CLI, each run on a scratch copy of the workflow file whose rule returns a marker).

## 0.76.24 — the delivery checker reads the refused commits once per run

- **devkit-openspec** 0.70.16: no behaviour changes. After its merge, a `two-prs` change used to read git for the
  commits the `commit-and-pr` agent refused twice in one run of `deliver-check`: once on its HEAD and its
  support branch, then again on HEAD alone. The second read is now a filter of the first: the checker keeps
  the refused commits HEAD reaches, with the same answer, and reads the markers, the remote-tracking refs
  and the unpushed range once.
- Repository: tests in `refused-commit.test.mjs` count that read per run and pin the narrowed result to
  the old one.

## 0.76.23 — the full script's proposal instruction names skip_specs before its sections

- **devkit-openspec** 0.70.15: the `proposal` instruction of the `devkit` schema now says, right after its opening
  line and before its Sections list, that the planner decides whether the requirements settle any new spec
  requirement before writing Capabilities; when none does, the change writes no capability and sets
  `skip_specs: true` in its `.openspec.yaml` at once, because `openspec validate --strict` refuses a
  zero-delta change without it. It is the sentence the `devkit-lite` schema already carries; the later
  mention of `skip_specs` stays. The `devkit-lite` schema, the flow files and the flow version are unchanged.
- Repository: `plugins/openspec/hooks/validate-type.test.mjs` pins the sentence and its place before the
  Sections list in both copies of the `devkit` schema, the pack's and `openspec/schemas/`.

## 0.76.22 — The guard's bash hook reports its own failure in one line

- **devkit-openspec** 0.70.14: when the `bash` hook of `guard.mjs` fails on its own (a synchronous error while
  judging the command, or a rejection while judging a train's pull request), it now writes one line,
  `devkit guard: <error message>`, to stderr and exits 1, instead of Node's default exit with a stack
  trace. A command the guard refuses keeps its message and exit 2, and an allowed command still exits 0.

## 0.76.21 — The review round takes a round's notes in the inputs finish call

- **devkit-core** 0.20.23: `review-round.mjs inputs` takes an optional `notes` key in its `--input` JSON, a list of
  strings: with `stage: "finish"`, `consolidate.json` holds those notes, and `notes: []` when the call gives none,
  as before. `notes` with `stage: "verify"` or `"outcomes"` is refused (`review input invalid: notes belong to stage
  finish`), and so is a value that is not a list of non-blank strings (`review input invalid: notes must be a list
  of strings`); a refused call exits 3 and writes nothing. On the `agents` path of `review-change` the session
  passes a round's notes (`Workflow result invalid: ...`, `Workflow lost: ...`) in that key and no longer edits
  `consolidate.json` by hand.
- Repository: `review-round.test.mjs` adds five tests (the notes written and printed, the empty list without them,
  the refusal at each other stage, the refusal of each bad value, the skill's text).

## 0.76.20 — the refused-commit auto-merge rule has one home in the change loop

- **devkit-openspec** 0.70.13: no behaviour changes. The rule "the row is the session step `disable-auto-merge`
  with `why` `refused-commit`" is now one exported function of `change-loop.mjs`, `isRefusedCommitOff`,
  which both of its readers call: the build part, where the step goes ahead of a test stage, and the token
  budget's hold, which lets the step pass the cap. Before, each held its own copy of the rule.
- Repository: tests in `change-loop-next.test.mjs` pin the function's answers and both of its callers to it.

## 0.76.19 — The review round writes the agents path's inputs from the stage-1 answer files

- **devkit-core** 0.20.22: `review-round.mjs inputs --input <json>` with `{ stage, args, answerDir, votes? }` writes the
  inputs a round on the `agents` path of `review-change` used to build by hand, under `<answerDir>/inputs/`, from
  the stage-1 answer files: `verify.json` for `stage: "verify"`, `outcomes.json` for `stage: "outcomes"`, and one
  `check-file-<reviewer>.json` per reviewer with an outcome and `consolidate.json` for `stage: "finish"`. It prints
  `{ files }` and refuses, with nothing written, another stage and a missing or relative `answerDir`. A missing
  answer file is not refused: as `verify` and `outcomes` do, the written inputs keep that reviewer, who counts as a
  failed review, and `inputs` prints one warning line on stderr naming it. The skill passes those files to `verify`, `outcomes`, `check-file` and `consolidate`; the session
  builds only `args`, the `stage1` input and the verifiers' votes. The existing commands are unchanged.
- Repository: `review-round.test.mjs` adds seven tests (each written file equals the hand-built input and its command
  prints the same on both, the refusals, the missing answer file mirrored, the skill's text); `docs/openspec-flow.md` names the `inputs` command.

## 0.76.18 — The review round writes each agent's prompt to a file on the agents path

- **devkit-core** 0.20.21: on the `agents` path of `review-change`, `review-round.mjs stage1` and `review-round.mjs
  outcomes`, given the round's `answerDir`, write each job's prompt to `<answerDir>/<reviewer>.stage1.prompt.md` or
  `<answerDir>/<reviewer>.stage3.prompt.md`, byte for byte, and print its path as the job's `promptFile`;
  `outcomes` takes `answerDir` and refuses a relative one as `stage1` does. The skill now hands each reviewer and
  each writer the line `Read this file and follow it exactly: <promptFile>` instead of a prompt copied by hand, so
  no retyped word reaches a verdict file. Without `answerDir` both commands print and write what they did before.
- Repository: `review-round.test.mjs` adds five tests (the stage-1 and stage-3 files equal the printed prompts, no
  file without `answerDir`, the relative folder refused on `outcomes`, the skill's text); `docs/openspec-flow.md`
  names the prompt files.

## 0.76.17 — the train's own-commit rule refuses a train-numbered item over a record with no number

- **devkit-openspec** 0.70.12: the train's own-commit rule (`deliver-check.mjs`) no longer reads a train record whose
  file name holds no digits as train 0: over such a record, a join's `- Number:` item that names a train is
  refused, where `Number(null)` accepted an item ending ` (train 0)`. An item with no train suffix is accepted
  as before, and a train's pull request check, whose record is always `openspec/trains/<n>.md`, judges as
  before.
- Repository: a named test pins the join's give-back guard (a numbered record whose join item names another
  change is left as it is) in `release-merge.test.mjs`, and one pins the null case in
  `delivery-train-after-citations.test.mjs`.

## 0.76.16 — a refused commit held in pr mode turns off the auto-merge of the change pull request too

- **devkit-openspec** 0.70.11: in `pr` mode without a delivery train, while a commit the `commit-and-pr` agent
  refused is held on the branch `deliver-check` judges, the checker reads the change pull request's
  auto-merge, as it already did in `merge` mode and with a train: open with auto-merge on, it gives
  `disable-auto-merge` with that pull request's number, naming the refused commit, and once it is off it
  answers `blocked` with `why` `refused-commit` as before. With no refused commit held, a `pr`-mode
  change asks GitHub for the same fields as before; `plan` mode, `merge` mode and a train project read
  and answer as before, and the JSON report of a `pr`-mode change gains no field. No new step name, and
  `deliver-check.mjs` imports no new file.
- Repository: tests in `refused-commit.test.mjs` and `change-loop-next.test.mjs`.

## 0.76.15 — The planner recounts every figure it states about a file from the planned diff

- **devkit-core** 0.20.20: the `change-planner` agent recomputes from the planned diff, before the plan goes to
  readiness, every count the plan states about a file's lines or entries (lines added, links, keys,
  entries) and writes the recomputed figure. Before, a plan could state a figure the diff did not match
  (two links where the diff added three lines across two keys), and the review found it.
- **devkit-compozy** 0.8.13: the generated `change-planner` seat carries the agent's new sentence.
- Repository: one test in `deliver-check-records.test.mjs` pins the sentence in the agent and its copies.

## 0.76.14 — a departure's join writes the number of its train in the ADR's Number item

- **devkit-openspec** 0.70.10: `release-merge.mjs --merge <rev>` takes `--train <n>`: the `- Number:` item the join
  writes in a record it numbers ends ` (train <n>)` from it, whatever the checkout's branch; with no `--train`
  the join reads the checkout's own `train/<n>` branch as before. A `--train` that is not digits, or given
  without `--merge`, is a usage error (exit 3, nothing written). The departure (`train-loop.mjs`, through
  `joinHead` of `train-head.mjs`) passes the number of the train it builds, so a real departure, which joins
  in a detached worktree, now writes the suffix the train's pull request check accepts; the simulated train
  head passes none and writes no suffix, as before.
- Repository: the flow page states the option; tests in `release-merge.test.mjs`, `train-head.test.mjs` and
  `delivery-train-after-citations.test.mjs`.

## 0.76.13 — The review writer prompt drops its empty verbatim block

- **devkit-core** 0.20.19: the stage-3 writer prompt of `review-change` (built by `writerPrompt`, printed in the `jobs`
  of `review-round.mjs outcomes` and sent by the Workflow script's write stage) no longer asks for "then a
  blank line, then this text, verbatim:" when a reviewer's own sections hold only its summary, so the writer
  is never told to copy an empty text. A reviewer whose sections hold anything else gets the block as before.
- Repository: `review-round.test.mjs` adds three tests: the empty block dropped, the block with text kept, and
  both paths of the round following the two rules.

## 0.76.12 — the simulated train head's --output file keeps the summary lines and the result, not the raw log

- **devkit-openspec** 0.70.9: `train-head.mjs --output <file>`, the step the delivery checker runs with
  `--output openspec/changes/<id>/proof/train-head.txt`, no longer writes the command's whole output there. For
  a run whose command started, the file holds the lines of the output that start `selected`, `pass`, `suite:`,
  `FAIL` or `LEFT` (stdout and stderr each read by whole lines, in the order they came), then one `key: value`
  line each for `result`, `exit`, `command`, `base`, `baseSha`, `branchHead` and `head`, so it fits the
  extracted-lines rule of `proof/` without cutting by hand. The JSON on stdout and its `tail`, the exit codes,
  the JSON a run whose command never started leaves in the file, and the cases that write no file are
  unchanged.
- Repository: the flow page states the file's content; tests in `train-head.test.mjs`.

## 0.76.11 — The planner accounts for its own new tests in a grep check and splits a gate's parts

- **devkit-core** 0.20.18: the `change-planner` agent tells each plan that a check which greps for a text names,
  or excludes, the change's own new test names among its expected hits, since those names may match the
  same text, and that a gate names each `&&` part of its command as its own literal command line, never
  two parts joined with `&&`, so that `deliver-check` finds an `evidence.md` row for each literal part.
  Before, a plan's grep check could miss the change's own new tests among its hits, and a gate joined
  with `&&` found no row until the verifier split it.
- **devkit-compozy** 0.8.12: the generated `change-planner` seat carries the agent's two new sentences.
- Repository: two tests in `deliver-check-records.test.mjs` pin the sentences in the agent and its copies.

## 0.76.10 — a failed grill record leaves the requirements header as it was

- **devkit-openspec** 0.70.8: `change-loop.mjs record-answer --gate grill --close` no longer leaves `requirements.md` at
  `result=passed` when the run record cannot be written: the header it closed is written back to what it was, and
  the command fails with the record's error, so the loop still asks for the grill and the answer can be given
  again. The success path, the refusals and the output are unchanged.

## 0.76.9 — the short script's proposal instruction names skip_specs before its sections

- **devkit-openspec** 0.70.7: the `proposal` instruction of the `devkit-lite` schema now says, right after its
  opening line and before its Sections list, that the planner decides whether the requirements settle any
  new spec requirement before writing Capabilities; when none does, the change writes no capability and
  sets `skip_specs: true` in its `.openspec.yaml` at once, because `openspec validate --strict` refuses a
  zero-delta change without it. The later mentions of `skip_specs` stay. The `devkit` schema, the flow
  files and the flow version are unchanged.
- Repository: `plugins/openspec/hooks/validate-type.test.mjs` pins the sentence and its place before the
  Sections list.

## 0.76.8 — a refused commit held after the merge turns off the auto-merge of the test-branch archive pull request too

- **devkit-openspec** 0.70.6: in a `two-prs` project, while a commit the `commit-and-pr` agent refused is
  held after the change's merge, `deliver-check` reads both archive pull requests for auto-merge, the
  one to the default branch first and the one to the test branch second: the first of them open with
  auto-merge on gives `disable-auto-merge` with its number, naming the refused commit, and once both
  are off it answers `blocked` with `why` `refused-commit` as before. A test-branch archive pull
  request that is not open, whose auto-merge is off or unread, or that does not exist still gives
  `blocked`. Before the merge, and in a project without a test branch, nothing changes. No new step
  name, and `deliver-check.mjs` imports no new file.
- Repository: tests in `refused-commit.test.mjs`.

## 0.76.7 — the auto-merge step of a held refused commit runs at the token budget's cap too

- **devkit-openspec** 0.70.5: with a token budget set and the spend at or above its cap, `/devkit change` no
  longer turns the session step `disable-auto-merge` that a held refused commit asks for (`why`
  `refused-commit`) into the budget's waiting end: the session still turns off the pull request's
  auto-merge, so GitHub merges nothing while the run waits, and the next call ends the run blocked on
  that commit as before. Every other hand-off and session step, a `disable-auto-merge` with no `why` or
  another `why` included, still stops at the cap; below the cap nothing changes. The flow page's token
  budget paragraph names the exception.
- Repository: tests in `change-loop-next.test.mjs` and `refused-commit.test.mjs`.

## 0.76.6 — The planner keeps a gate's extracted lines under proof

- **devkit-core** 0.20.17: the `change-planner` agent tells each task that saves a gate's output under `proof/`
  to keep the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the
  raw log, since a raw log carries paths and names the repository should not publish. Before, a plan could save a run's raw output there, and the
  files had to be cut to their extracted lines afterwards.
- **devkit-compozy** 0.8.11: the generated `change-planner` seat carries the agent's new sentence.
- Repository: a test in `deliver-check-records.test.mjs` pins the sentence in the agent and its copies.

## 0.76.5 — Test U7 of the read-once memo no longer races the clock under load

- **devkit-openspec** 0.70.4: `makeGh` in `plugins/openspec/hooks/merge-setup.mjs` takes an optional fourth
  argument, the spawner, which defaults to `spawnSync`; every caller keeps the default, so no `gh` call,
  result or memo changes. Test `board-read-fits-pane-limit U7` hands it a fake spawner that reports the
  timeout at once, so the test that a read cut by its timeout is made again no longer depends on a fake
  `gh` starting within 300 ms, and passes on a loaded machine.

## 0.76.4 — The guard looks at the sibling worktrees before the plan approval

- **devkit-openspec** 0.70.3: a write to product code or to a test file in a checkout that holds no active
  change, such as an app-made worktree beside the change's own worktree, is now refused while a sibling
  worktree holds a single `devkit-lite` change on flow 3 whose `approval.md` does not say
  `- Status: APPROVED`; the reason names the missing plan approval and the sibling. Before, such a write
  exited 0. Writes under `openspec/` and `.claude/`, the ADR author's decision records, a sibling on
  another schema or flow, a sibling with no change or several, and a repository with no other worktree
  stay open.

## 0.76.3 — The planner says ticks are the only edit of the plan after its approval

- **devkit-core** 0.20.16: the `change-planner` agent writes, in the preamble of an OpenSpec change's
  `tasks.md`, that the plan files, `tasks.md` included, are not edited after the plan approval but for
  ticks: each task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks there,
  and a tick does not make the approval stale, while any other edit of a plan file does. Before, a plan
  could say `tasks.md` is not edited at all after the approval, and the loop kept asking for a phase
  whose tasks the implementation left unticked.
- **devkit-compozy** 0.8.10: the generated `change-planner` seat carries the agent's new sentence.
- Repository: a test in `deliver-check-records.test.mjs` pins the sentence in the agent and its copies.

## 0.76.2 — the guard refuses a commit that would take a refusal marker

- **devkit-openspec** 0.70.2: in a project opted in to the flow, the `bash` hook of `guard.mjs` refuses a
  Bash command holding a `git commit` that would take a path under `.claude/devkit-refused/`, the
  fallback marker the commit agent leaves when the git common directory cannot be written (ADR 0055):
  when the commit's index already holds one, when a `git add` or `git commit` of the same command names
  one, the folder or `.claude` (a leading `./` or a trailing `/` makes no difference), or when
  `git commit -a` would take a tracked one. Each segment is read in its own directory (after a `cd`, or
  with `-C`); the reason names the path and says how to proceed. A marker only in the tree, a command
  that stages without committing, a project not opted in, `DEVKIT_BYPASS=1` and a directory where git
  cannot run let the command through. A pathspec in plain quotes (`".claude"`) is read as its content;
  one given through a variable, a glob, or quotes around `$`, a glob or a space is let through, and the
  next commit's index read catches the marker it stages. The hook table of the pack's README names the
  refusal.
- Repository: `docs/openspec-flow.md` names it in its gate table; tests in `guard.test.mjs`.

## 0.76.1 — A refusal marker in a bare repository's git directory holds the delivery checker

- **devkit-openspec** 0.70.1: `deliver-check` asks git for the common directory and the working tree in two
  calls instead of one. In a bare repository, which has no working tree, the marker
  `<git common dir>/devkit-refused/<full sha>` of an unpushed commit now holds the next step `blocked`
  with `why` `refused-commit`, as in any checkout; before, the failing working-tree question dropped it.
  Outside a repository nothing holds, as before, and every judgement with a working tree is unchanged.

## 0.76.0 — a grill answer can close the requirements stage

- **devkit-openspec** 0.70.0: `change-loop.mjs record-answer --gate grill` takes a new flag, `--close`. With it, a
  `requirements.md` whose stage header is `result=pending` gets `result=passed`, the same attempt and the change
  worktree's `HEAD` as its commit, every other line kept, and the answer is recorded as before; the loop then
  moves past the grill. A header already passed is kept. A `failed`, `not-applicable`, malformed or missing header
  refuses with nothing recorded, and `--close` with `--gate approval` or `retro` is a usage error. Without the
  flag nothing changes: a grill settled from the project's files no longer needs its header edited by hand.
- **devkit-core** 0.20.15: the `requirements-grill` skill tells a session whose triage settled every question to record
  the last answer with `--close`, and never while a question waits for the owner.

## 0.75.4 — a refused commit held by the loop turns off the auto-merge of its open pull request

- **devkit-openspec** 0.69.2: while a commit the `commit-and-pr` agent refused is held, `deliver-check` no
  longer leaves an auto-merge on: when the pull request it judges (the change's, or the archive's after
  the merge) is open with auto-merge on, its next step is `disable-auto-merge`, naming the refused
  commit, and once auto-merge is off it answers `blocked` with `why` `refused-commit` as before. A pull
  request that is not open, or whose auto-merge it does not read, still gives `blocked`. `/devkit change`
  hands that step to the session ahead of a test stage, and `ship-change` and the flow page say why
  auto-merge went off. No new step name, and `deliver-check.mjs` imports no new file.
- Repository: ADR 0048's known limit on an auto-merge already on is now mitigated, with an
  `Amended by` line and a dated Note; tests in `refused-commit.test.mjs` and
  `change-loop-next.test.mjs`.

## 0.75.3 — the plan approval's reader names its kind

- **devkit-openspec** 0.69.1: `changeApproval` (in `hooks/deliver-check.mjs`) returns the kind of its reading,
  `plan` for the short script's plan-digest approval and `readiness` otherwise, and `readsByPlan` reads
  that kind instead of the presence of a `plan` key, so a field added later to the readiness answer cannot
  change how the loop and the delivery checker read an approval. The checker's state and report keep their
  `approval` keys. New tests pin a flow that declares both a readiness and the short script's approval, and
  the refusal of `record-approval` when a full-script plan has no `readiness.md`.

## 0.75.2 — generating the agents also refreshes the installed agents and their digests

- **devkit-compozy** 0.8.9: `gen-agents.mjs` without `--check`, when the root holds a readable
  `.compozy/kit-manifest.json`, writes each installed agent that is absent, unedited since its recorded
  digest, or already equal to its new template from that template, sets its digest in the manifest, and
  names each copy it refreshed; an installed agent the project edited is left with its digest and named,
  with the installer as the way to see its difference. The manifest is rewritten in the installer's
  format, and only when a digest changed. A root with no `.compozy/` or no readable manifest is written
  as before, and `--check` still writes nothing.
- Repository: `docs/compozy-kit.md` states what the generator now refreshes; tests in
  `gen-agents.test.mjs`.

## 0.75.1 — The review writer's route line says which part of the heredoc is quoted

- **devkit-core** 0.20.14: the route line of the stage-3 writer prompt of `review-change` (the Bash heredoc a writer
  uses when the Write tool refuses its verdict path) now says the heredoc's delimiter is quoted and its
  redirection target is that same path, unquoted, as the `review-round` spec states, instead of "one quoted
  heredoc to that same path". The rest of the prompt is unchanged.
- Repository: `review-round.test.mjs` drops an assertion that compared `routeLine` with itself and checks the
  line's structure instead (the heredoc opening once, the closing instruction after it, the spec's wording).

## 0.75.0 — a change open on another machine shows its state on the board and in the panels

- **devkit-openspec** 0.69.0: `roadmap-loop.mjs status --json`, the object another machine's probe prints,
  carries for each change a `state` key: for a change this machine claims on `origin` or holds a place
  for, the entry `change-loop.mjs state` prints for that change, its `root` null; for every other
  change, `null`. When those states cannot be read (one of those changes the state command cannot
  read included), every `state` is `null`, `status --json` still exits 0, and the other keys (`id`,
  `where`, `icon`, `waitsForPlace`) print as before. `change-loop.mjs`'s `stateEntries` takes an `ids`
  option, the entries of those ids in one read. In `status --board`, an
  in-progress row open on another machine carries the state that machine's probe answered, less its
  `stageResults` and with `root` null, as a row of this clone carries none; a machine that did not
  answer, or that runs an older devkit-openspec whose probe prints no `state`, leaves the row's
  `state` null as before. The text board, the rows of this clone and the way the machines are asked
  do not change.
- **devkit-panel** 0.9.0: a line under In progress open on another machine whose row carries a state draws
  its stage, who acts, the stage count, the stage dots and how long the state has lasted, after the
  words `aberta em <machine>` (`open on <machine>`), with no press and no Open row. With no state it
  draws as before. The Now box, the counts line, the line of who owes the next action and the band
  never count such a line as waiting for you.
- Repository: ADR 0056 amends ADR 0042 decision 2 and its consequence on a
  change open on another machine; `docs/openspec-flow.md` and the panel's README say what the probe
  and the board carry.

## 0.74.18 — a boarded change says who departs its train

- **devkit-openspec** 0.68.14: in a project with a delivery train, a change or an archive pull request that has
  boarded no longer reads that it "leaves with the next train". Its `boarded` reason in `deliver-check`,
  the one-line readout of a boarded change, the loop's reply when the run ends boarded (in English and
  in Portuguese) and the flow readout's `boarded` reason now say it waits for the owner's train,
  departed by `/devkit train` typed by the owner or, in a conducted run, by the conductor's tick. The
  step stays `boarded` with the same fields; no step, route or exit code changes. `ship-change` says
  the same in its `boarded` row.
- Repository: `docs/openspec-flow.md` ("Boarding.") says the same; tests in
  `delivery-train-next.test.mjs` and `flow-check.test.mjs`.

## 0.74.17 — The panel reads fenced blocks of tasks.md as the delivery checker does

- **devkit-panel** 0.8.1: the stage detail and the band count the tasks of a change's `tasks.md` with the
  fence rule of `deliver-check.mjs`: an opening line has 0 to 3 spaces before its three or more
  backticks or tildes, and a backtick opening holds no backtick in its info string; a closing line has
  0 to 3 spaces, a run of the same character at least as long, and nothing after it but spaces or tabs;
  a fence that never closes runs to the end of the file. A `tasks.md` with an unclosed fence now shows
  no task after it, as the delivery checker counts it, so the panel's counts and the checker's no
  longer differ on any top-level fence. Fences inside list items or block quotes are not read.

## 0.74.16 — the loop holds the commit while a merge is in progress

- **devkit-openspec** 0.68.13: while the checkout it judges holds a merge begun and not committed (`MERGE_HEAD`
  resolves there, as after a host refused the commit of a base merge), `deliver-check` answers `blocked`
  with `why` `merge-in-progress` in place of each of its three `commit` steps, naming the merged commit,
  up to three unmerged paths (or `no unmerged path`) and the reason the commit step would have given; it
  never commits, aborts or resolves the merge. `/devkit change` ends the run blocked with that reason in
  English and Portuguese, and `ship-change` stops on it. With no merge in progress every step is as
  before, and `deliver-check.mjs` imports no new file.
- Repository: tests in `deliver-check-items.test.mjs` and `change-loop-next.test.mjs`.

## 0.74.15 — the train's join states the number it gives in the record's header

- **devkit-openspec** 0.68.12: when a delivery train's join numbers a decision record whose header holds an
  item starting `- Number: none`, it now rewrites that item, continuation lines included, to
  `- Number: <NNNN>, given by the delivery train at the join of change <id>`, adding ` (train <n>)`
  when the join runs on a branch named `train/<n>`. Any other `Number:` form, and every record the
  join does not number, stays as it is. A record that already holds the item the join wrote gets its
  original item back before it is numbered again, and the train's `devkit-reviews` check accepts the
  item in the record the join numbered. The release step, a join of a head with no note and the
  branch's own check behave as before.

## 0.74.14 — the train's body reason guards a step with no missing list

- **devkit-openspec** 0.68.11: the departure's `skipped` entry for a pull request kept off by its body now reads the step's
  `missing` list with the same guard the delivery check uses, so a step with no list still gives
  `its next step is edit-pr-body: its body is missing ` instead of showing the pull request as unreadable. A step that
  carries the list reads as before. A test now pins that an archive pull request with an incomplete body still boards:
  the delivery check never judges an archive's body.

## 0.74.13 — a red train's record drops the suite's pass lines from its failure tail

- **devkit-openspec** 0.68.10: `/devkit train` no longer fills the output tail of a red run with the summary
  lines of the files that passed. The tail of each `## Failure of` section, and the reply of a red
  `depart --update`, still keep the last 80 lines of the suite command's output, counted once the lines
  that start `pass <seconds>s ` are dropped: the `FAIL`, `LEFT` and `suite:` lines stay, with the
  output that came before them, where a train of some 200 test files used to show 79 `pass` lines. A
  run whose output holds no such line keeps the tail it had.

## 0.74.12 — a signal during the head's rev-parse never starts the train head command

- **devkit-openspec** 0.68.9: the simulated train head step (`train-head.mjs`) checks for a signal once more after the
  synchronous `rev-parse HEAD` and record numbering of the joined head, so a signal that arrives there ends the run
  `interrupted` (exit 128 plus the signal) before the declared command starts, as one during the join already did.
- Repository: an H case of `train-head.test.mjs` pins that window through a `git` wrapper that signals the step, and
  four cases of `train-head-gate.test.mjs` pin that another change's `evidence.md` counts as an `openspec/` path for the
  `openspec-only` set-aside of a failing train head row, and that a row whose recorded base or branch commit does not
  resolve is read as written.

## 0.74.11 — the readiness review asks a combined real run for each ordering rule

- **devkit-core** 0.20.13: the `plan-readiness-review` skill, in its review of the tasks, treats a plan statement
  that says which of two outcomes wins when both hold (`fail` over `no proof`, a refusal over a next step)
  as an ordering rule, and asks for one real-run case that holds both outcomes together, whose pass
  condition names the outcome that wins; a real-run case per outcome does not prove the order. A rule
  without that case is a `Mandatory before implementation` finding naming the rule; a plan with no
  ordering rule gets no finding from this check. The `plan-readiness-reviewer` agent points to the check
  in its method.
- **devkit-compozy** 0.8.8: the generated `plan-readiness-reviewer` seat carries the agent's new item.
- Repository: two text pins in `deliver-check-records.test.mjs`, the installed CompozyOS copy and its
  manifest digest, and two links in `scripts/test-map.json`.

## 0.74.10 — The review writer's shell route has one source, and its spec says which part is quoted

- **devkit-core** 0.20.12: the route line of the stage-3 writer prompt of `review-change` (the Bash heredoc a writer
  uses when the Write tool refuses its verdict path) is now built by one function, `routeLine`, in the rules
  section of `review-round.workflow.js`, exported by `review-round.mjs`. The prompt is unchanged, byte for
  byte, on both paths of the round.
- Spec: the `review-round` requirement now says the heredoc's delimiter is quoted and its redirection target
  is that same path, unquoted; its scenarios are unchanged.
- Repository: `review-round.test.mjs` reads the route line from `routeLine` instead of a copy, with two new
  tests.

## 0.74.9 — the plan approval and the readiness keep a plan whose only change is the numbering of a quoted record

- **devkit-openspec** 0.68.8: the plan approval (its plan digest and its readiness hash) and the check that
  a failed readiness was fixed by a plan revision read a plan file that changed since the approval,
  or since the readiness's own commit, only by the numbering of the change's own records, line by
  line, as the text it had then, also when the file already quoted the number the record took next
  to `ADR [<slug>]`. The owner is not asked again and the readiness is not sent back after
  `assign-release` or the train's join numbers such a plan. A changed line that is not the rewrite
  of the line before, a line added or removed, or a changed `- ADR:` line still reads as a plan
  edit. With no record numbered, and for an approval not committed as it is on disk, the digests
  are read as before. The values the approval records and the next step carries are unchanged.

## 0.74.8 — the simulated train head drops the registration of a worktree git could not remove

- **devkit-openspec** 0.68.7: when `git worktree remove --force` of a scratch worktree fails (the step's own head, a
  dead run's leftover the next run sweeps, or a train's scratch worktree), `dropHead` of `train-head.mjs` now also
  deletes that one worktree's registration once its folder is gone, so `git worktree list` no longer keeps it
  for good. Only a real folder inside `<git common dir>/worktrees/` whose `gitdir` points at the removed folder
  is deleted; anything else is left, and the step says on stderr why the worktree stays registered. It still
  runs no `git worktree prune`: another run's registration stays. A removal that succeeds works as before.

## 0.74.7 — the train's pull request hook exits on its verdict, and its last two refusals are pinned

- **devkit-openspec** 0.68.6: the `bash` hook of `guard.mjs` now waits for the train record's verdict on a
  `gh pr create --head train/<n>` command and exits explicitly after it, as the `ci` mode already did,
  instead of relying on a pending import to keep the process alive. No verdict, message or exit code
  changes. A new test pins the refusal of a train's pull request from a project folder with no readable
  `.git` (the branch holds no record), and the `roadmap-conductor` spec now states the refusal given
  when `deliver-check.mjs`, which reads the record, cannot be loaded beside `guard.mjs`.

## 0.74.6 — a train record bounds its name lists over the whole record

- **devkit-openspec** 0.68.5: `/devkit train` now bounds the lists of a train record that name items one by one,
  the TAP files not kept and the reports not read, to 12,000 characters over the whole record, every
  leaver's lists together, on top of the 4,000 characters each list already had. A record of many red
  leavers no longer grows by 8,000 characters of names per leaver: once the budget is spent, a leaver's
  list says how many items it does not name, with `(the record's limit of 12000 characters)`, and every
  leaver keeps its failure section and its row. A record rewritten by `depart --update` counts the lists
  its kept sections already hold first. A record within both limits is written exactly as before.

## 0.74.5 — a refused commit holds the loop even when the git common directory cannot be written

- **devkit-core** 0.20.11: when its confirmation after a commit misses an attribution line and the marker
  `<git common dir>/devkit-refused/<full sha>` cannot be written, the `commit-and-pr` agent now writes
  the same marker under `.claude/devkit-refused/` of the working tree it committed in. Its reply says
  `marker not written` only when neither could be written; the refusal then lives only in the reply.
  The agent never stages a path under `.claude/devkit-refused/`, and refuses to commit one that is
  staged.
- **devkit-openspec** 0.68.4: `deliver-check` reads the markers of both folders with the same rule: while one
  names a commit reachable from the branch it judges and from no remote-tracking ref, its next step is
  `blocked` with `why` `refused-commit`; a commit named in both is listed once. A marker under
  `.claude/` never counts as an uncommitted file. `ship-change` names both folders in its stop.
  `deliver-check.mjs` imports no new file.
- **devkit-compozy** 0.8.7: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: ADR 0055 records the fallback and amends ADR 0048, whose first
  known limit now names both markers; `docs/openspec-flow.md` states it in its Attribution paragraph;
  tests in `refused-commit.test.mjs`.

## 0.74.4 — the JSON board asks GitHub each read once per run

- **devkit-openspec** 0.68.3: `roadmap-loop.mjs status --board`, the read the roadmap pane makes, no longer
  asks GitHub the same thing twice in one run: a read-only `gh` call (a REST read, a GraphQL query, the
  view, list or checks of pull requests) already answered in the same folder with the same arguments
  gets that answer instead of a new `gh` process. A call that fails or times out is not remembered and is
  asked again, a write is never answered from memory, and nothing is kept after the run. On this
  repository a board read made 85 `gh` calls, only 54 of them distinct by folder and arguments, so the
  read now fits the pane's 120 s limit on a busy machine (the measured seconds are in the change's
  evidence). The board JSON, its `version` and the text board are unchanged, and every
  other command calls `gh` as before.
- Repository: the `roadmap-coordination` spec gains three requirements on the board's GitHub reads;
  `merge-setup.test.mjs` and the new `roadmap-board-gh-once.test.mjs` test them.

## 0.74.3 — the short script's schema says flow version 3, and one helper reads every plan approval

- **devkit-openspec** 0.68.2: `schemas/devkit-lite/schema.yaml` declares `version: 3`, the version of its
  `flow.json`. The loop (`change-loop.mjs next`, `accept-decisions`, `record-approval`) and the delivery
  checker (`deliver-check`) read a change's plan approval through one helper, `changeApproval`, which
  reads a `devkit-lite` change on flow version 3 by its plan digest and any other by its readiness, as
  before; no behaviour changes. New tests pin that an approved short-script plan with a stale or missing
  `- Plan:` line keeps product code open in the guard (ADR 0052), and that the CompozyOS view asks the
  short script's approval, asks again when it is stale and hands the implementer once it is current.

## 0.74.2 — the train names a pull request kept off by its body

- **devkit-openspec** 0.68.1: a departure, and the train's `next`, now list a change pull request whose body lacks the
  change id, an acceptance criterion id or the `evidence.md` link in `skipped`, with the reason
  `its next step is edit-pr-body: its body is missing <items>`. Each item is named as the delivery check names it. Such
  a pull request was left out silently before. A train that took nothing because of a body now says which ids
  are missing. A draft keeps its one entry, `its pull request is a draft`, even when its body is incomplete, and
  every other step that keeps a pull request off still adds no entry.

## 0.74.1 — A refused review writer writes its verdict file through the shell, at the same path

- **devkit-core** 0.20.10: the stage-3 writer prompt of `review-change` (`writerPrompt`, shared by the Workflow
  script, the `jobs` of `review-round.mjs outcomes` and the CompozyOS `devkit-review` loop) now tells the
  writer, right after the verdict file's path, that when the Write tool refuses that path it writes the same
  file, with the same content, through one quoted Bash heredoc to that same path, and never to another
  folder. A session isolated in another worktree no longer leaves verdict files in its own worktree. The
  prompt's other lines and `check-file` are unchanged.
- Repository: two tests in `plugins/core/skills/review-change/scripts/review-round.test.mjs`.

## 0.74.0 — the roadmap panel shows the unfinished changes no roadmap lists

- **devkit-openspec** 0.68.0: `roadmap-loop.mjs status --board` prints one more top-level key, `outside`: one
  row per change unfinished in this clone, or claimed on `origin` by another machine and current in this
  clone's remote-tracking refs, that no roadmap lists, with the keys of an in-progress row (`id`,
  `machine`, `phases`, `state`). A row of this clone carries the state command's entry for its change, or
  `null` when its next step cannot be read; a row on another machine names that machine and carries
  `null`. With none, and with no roadmap, `outside` is `[]`. The board's `version` stays 1. The text
  board of `/devkit status` and every roadmap's groups do not change.
- **devkit-panel** 0.8.0: after the last board the roadmap panel draws `Fora dos roadmaps`
  (`Outside the roadmaps`) with its count, the note
  `Changes não terminadas que nenhum roadmap lista` (`Unfinished changes that no roadmap lists`)
  and one line per such change, drawn as a line under In progress, whose press shows that change's
  panel; with none the block is not drawn. The line `quem deve: você (n) · agentes (m)` counts those
  changes too; the five counts, the Now box and the band count only the roadmaps.
- Repository: `docs/openspec-flow.md` and the panel's README name the key and the block.

## 0.73.0 — a typed roadmap run starts one waiting session per item and orders each by message

- **devkit-openspec** 0.67.0: `/devkit roadmap [<name>] [round <k>] [<n>]` starts, on the owner's typed turn,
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
  (ADR 0054).

## 0.72.0 — the change state carries each stage's result, and the change panel stops running flow-check

- **devkit-openspec** 0.66.0: each entry of `change-loop.mjs state` (with or without `--change`) carries
  `stageResults`: one object per id of `stages`, in the same order, with the stage's `id`, `title`,
  `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode` and `reason`, the title and the
  reason in the language of `--lang`, the same values `flow-check <id> --json` gives for that stage. It
  is `null` wherever `stages` is `null` (an archived change, a start with no folder, a change begun under
  the previous script). The state command maps the report its read already builds, so no process, file
  read or GitHub call is added. `next`'s action and the JSON board's in-progress rows
  (`roadmap-loop.mjs status --board`) carry no such field and print what they printed before;
  `flow-check`'s own output does not change.
- **devkit-panel** 0.7.0: the change panel and its stage detail read each stage's result from the shown
  change's state entry and no longer run `flow-check.mjs` on any refresh, so a refresh starts one
  process fewer. The stage rows, the Now box, the agents and the documents draw as before. The stage
  detail's reason line now reads the current stage's own reason. With an older devkit-openspec, whose
  state carries no stage results, the stage rows are drawn by position with no agents and no documents,
  and no error line.
- Repository: ADR 0053 amends ADR 0042 decisions 1 to 4;
  `docs/openspec-flow.md` and `docs/conventions.md` say the change panel reads the stage results from
  the state.

## 0.71.4 — the verifier runs the simulated train head in a conducted run's test slot

- **devkit-core** 0.20.9: the `trainHead` bullet of the `pr-verifier` agent adds one sentence: in a conducted
  run (a roadmap tick's session), the verifier runs the whole simulated-head step through
  `roadmap-loop.mjs test-run --change <id> --kind gate`, the machine's test slot (ADR 0044 decision
  13), as the brief's capacity sentence already asks for every test command. No row it writes
  changes.
- **devkit-compozy** 0.8.6: the kit's `pr-verifier` agent template, regenerated from the devkit-core agent,
  carries the same sentence.
- Repository: the `delivery-train` spec's requirement "A change taken off returns to its own cycle"
  states what the delivery checker already does: a change the owner held off a train that lacks the
  simulated-head row it needs is handed `verify` first, whether or not that train is open, and the
  commit of its new evidence ends the held entry. Four test cases of `train-head-gate.test.mjs` pin
  the sentence, the scenario, the open-train step and the ADR text.
- Repository: ADR 0046 (accepted) decisions 5 and 6 name the rule that sets a failing `train head` row
  aside after a base merge and the base merge of a red run the base caused, as the code and the spec
  already have them; the owner allowed the edit.

## 0.71.3 — The simulated train head step cleans up and answers by what happened, and a red row outgrown in openspec/ is asked again

- **devkit-openspec** 0.65.2: `train-head.mjs` removes a dead run's worktree before its dirty check and its
  fetch, so their refusals list it in `swept`; a signal during the join ends the run `interrupted` (exit
  128 + n) even when the join conflicted or failed; the cleanup removes only the run's own worktree and
  no longer runs `git worktree prune`; a command that ignores `SIGTERM` gets `SIGKILL` after a grace of
  10 seconds; and a command ended by a signal the step never received is an `error` (exit 3) naming the
  signal, not `failed`.
- **devkit-openspec** 0.65.2: the delivery checker sets a failing `train head` row aside as missing, and asks
  for the step again, when the branch has changed since the run only under `openspec/`, the change's own
  `evidence.md` and `proof/` apart; and an evidence table cell keeps an escaped `\|`, so a row whose
  summary holds one reads by its last cell.
- Repository: five H cases in `plugins/openspec/hooks/train-head.test.mjs`, four T cases in
  `plugins/openspec/hooks/train-head-gate.test.mjs`, and two sentences of `docs/openspec-flow.md`.

## 0.71.2 — a train record too long for a pull request body opens its pull request with a cut body

- **devkit-openspec** 0.65.1: `/devkit train`'s `open-train-pr` step no longer hands GitHub a body over its
  65,536-character limit. A train record of at most 65,000 characters is still the pull request's body
  whole, with the same command as before. A longer one (a red train with several leavers, each listing
  many TAP files not kept and reports not read) gets, as its body only, the record's start cut before a
  `## ` section outside every fenced block and a note saying how many characters were left out and that
  the whole record is `openspec/trains/<n>.md` on the branch `train/<n>`. That body is written to
  `devkit-train-body.md` in the train worktree's git directory, so the worktree stays clean and the file
  goes when the worktree is removed; the record itself is not cut.

## 0.71.1 — the commit agent refuses a repeated or reversed body label and keeps timing remarks out of its messages

- **devkit-core** 0.20.8: the `commit-and-pr` agent checks a caller's body in a stated order. A label line
  that appears twice is refused with `refused — commit body: repeated label`. An end line before the
  start line is refused with `no start line`. Then come `no end line` and `empty`. Step 3 names each
  commit command in a sentence of its own: `git commit --cleanup=verbatim -F <file>` for a message
  that holds a caller's body, `git commit -F <file>` for every other message. A remark of the caller's
  prompt about the call's timing, such as that review comes next, is never stated in a title or a body
  the agent writes, while a caller's body is still kept byte for byte. The `commit-message-guidelines`
  skill says the same of any message written from the staged diff.
- **devkit-compozy** 0.8.5: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: tests in `change-loop-remote-state-locate.test.mjs` pin the new rules and five clauses
  of the agent and the skill that had no test.

## 0.71.0 — the short script asks your plan approval, and product code stays closed until you give it

- **devkit-openspec** 0.65.0: a `devkit-lite` change opened from this release on follows flow version 3, which
  has an `approval` stage after `tasks`: once the plan is written, `change-loop.mjs next` ends
  `waiting-for-owner` and hands no implementer, the guard refuses product code to the main session and
  to every agent until `approval.md` says `- Status: APPROVED`, and `deliver-check` answers
  `stop-plan-approval`. The approval records the plan's digest (`- Plan:`) and, with a release note,
  its hash, with no `- Readiness:` line; `change-loop.mjs record-approval`, the CompozyOS driver and a
  roadmap run record it by the same paths as the full script's. An edit of a plan file or of
  `release.md` after the approval, before or after the work started, asks for it again; a ticked task
  or the evidence does not. A change open on flow version 1 or 2 is asked nothing new and keeps its
  code open (ADR 0052, amending ADR 0016).

## 0.70.0 — the roadmap panel counts the work, names each card's machine and says who owes the next action

- **devkit-panel** 0.6.0: the roadmap panel draws, under the Now box, one line of five counts over every
  roadmap (`entregues · trabalhando · esperando você · na fila · esperando outra change`, in English
  `delivered · working · waiting for you · in line · waiting on another change`), and after the last
  board the line `quem deve: você (n) · agentes (m)` (`who owes: you (n) · agents (m)`), n the changes
  waiting for you and m the other changes in progress. Every card of this clone under In progress ends
  with this machine's name and `Abrir` (`Open`), which shows that change's panel in the pane; a card on
  another machine still reads `aberta em <machine>`, with no press. The pane reads the machine's name
  with `hostname` once when it opens, keeps it in memory only and draws it only on the pane:
  `/devkit-panel status` and the status tool print `esta máquina` (`this machine`), as the pane does
  when the name cannot be read. The card's time in its state is unchanged.
- Repository: the pack's README names the new lines and the new read.

## 0.69.1 — devkit-reviews fails on a train_head value the delivery checker refuses

- **devkit-openspec** 0.64.1: with the train on, `devkit-reviews` (`deliver-check.mjs --ci`) now fails a
  change on a devkit script whose `openspec/config.yaml` declares a `devkit.delivery.train_head`
  value the delivery checker refuses (a quote it never closes, or a `|`), with or without an added
  decision record: item 1 is open and its reason names the setting and the value, in the words the
  local checker refuses it with. CI judged that value as no key before, so a pull request passed with
  a configuration the local loop reports as an error. A project with no train, no key or an accepted
  value, and a change on another script, are judged as before.

## 0.69.0 — changes of a roadmap run that edit the same function, requirement, test file or message key get one read-only mediator per group

- **devkit-openspec** 0.64.0: `roadmap-loop.mjs` reads each queued plan's edit sets (functions, spec
  requirements, test files and message keys, beside the paths) through one reader, which `siblings`
  and the new overlap check share. `siblings` now also lists a queued change that shares a function,
  a requirement, a test file or a message key, and its `- Siblings:` line names the first shared path
  or item. The new verb `overlaps --change <id>` gives the groups of changes that share an edit and
  says which one needs a mediator; `overlap-record --change <id> --group <key> --file <text>` keeps the
  mediator's map in a file of its own beside the run file (`roadmap-overlaps.json`, or
  `roadmap-overlaps-<name>.json` for a named roadmap), one entry per group, under its own lock; an
  entry stays as the prior map of a group that changed until that group's new map is recorded, and
  goes when a member merges and no group needs it. The run file gains no field. The new agent `overlap-mediator` (haiku; Read, Glob and Grep only)
  proposes a landing order, the shared helper one member owns and what moved when a plan changed; it
  writes no file, and no approval, retro answer or order is ever taken from it. A tick's session runs
  the check at the start of a drive and after each planner hand-off, and its hand-off lock lets the
  mediator through for the claimed change only.
- Repository: `docs/roles.md` gains the `overlap-mediator` role; the flow page, the pack README and
  the catalog name the new verbs and the agent.

## 0.68.9 — The checkers read fenced blocks as CommonMark does

- **devkit-openspec** 0.63.8: `deliver-check.mjs` reads a fenced block of `tasks.md`, of the evidence's Gates
  section and of a train record as CommonMark reads one at the top level of the text: an opening line
  has 0 to 3 spaces before its three or more backticks or tildes, and a backtick opening holds no
  backtick in its info string; a closing line has 0 to 3 spaces, a run of the same character at least as
  long, and nothing after it but spaces or tabs; a fence that never closes runs to the end of the text.
  **Breaking** for a file with an unclosed fence: every line after it is now inside it, so a task or a
  gate there is no longer counted. The rule is exported (`fenceOpening`, `closesFence`, `fenceBlocks`,
  `fencedLines`) and `train-loop.mjs` reads the train record with it instead of its own pattern; the
  records it writes do not change. Fences inside list items or block quotes are not read.

## 0.68.8 — the owner's roadmap-line pull request passes the hook on its files, whatever changes are active

- **devkit-openspec** 0.63.7: the `gh pr create` hook lets through a pull request whose head differs from the
  default branch only by roadmap files (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md`), with
  several active change folders, one or none. An empty diff, any other changed file, or a head that
  cannot be compared with the default branch keeps the previous judgement (the several-changes refusal,
  or the one active change's reviews). Train heads, slice heads and change branches are judged as
  before.
- Repository: `docs/openspec-flow.md` states the rule in the "Review and evidence before the PR" row of
  its gate table; six tests `roadmap line pr: ...` in `guard.test.mjs`.

## 0.68.7 — the agents' check also holds the installed kit to its manifest

- **devkit-compozy** 0.8.4: `gen-agents.mjs --check`, when the repository holds `.compozy/`, also checks that
  every file `.compozy/kit-manifest.json` lists exists with its recorded digest, and that each installed
  agent equals its template and has a manifest entry; a missing or unreadable manifest is named too. It
  only reads: each difference is named with the file (and, for a stale digest, the recorded and the
  actual digest), and the repair `node plugins/compozy/kit/scripts/install-kit.mjs .` is printed. A root
  with no `.compozy/` is checked as before.
- Repository: `docs/compozy-kit.md` states what the check verifies and what repairs it; tests in
  `gen-agents.test.mjs`.

## 0.68.6 — a roadmap tick fired in another folder is refused with a line naming both folders

- **devkit-openspec** 0.63.6: the tick's prompt hook (`hooks/tick-gate.mjs`) no longer lets a firing of a
  roadmap run's scheduled task pass silently when it runs outside its project. A scheduled task runs in
  the folder of the session that created it, so a task created from a session opened elsewhere fired
  every five minutes, reached the model and did nothing. Now, when the prompt names a project that
  chose devkit and the session runs in another project's folder or in a folder in no project, the
  hook blocks the firing before the model with one line naming both folders and saying to delete the
  task in the app and type `/devkit roadmap` in a session of the project, and logs the block with the
  reason `folder-mismatch` when `DEVKIT_HOOK_LOG` is set. A prompt naming a project that did not choose
  devkit still gets no output, and a firing in the project's own folder, or of a task whose name is no
  task id of the project, behaves as before. The flow page and the pack's README
  say so.
- Repository: one test per condition in `plugins/openspec/hooks/tick-gate.test.mjs` replaces the test
  that pinned the silence.

## 0.68.5 — the train's git steps run from the session's own worktree

- **devkit-openspec** 0.63.5: `/devkit train` hands the `push-train` and `clean-train` steps git commands that
  name no other folder: `git push origin train/<n>`, `git worktree remove <worktree>` and
  `git branch -d train/<n>`, with no `-C`. A Claude Code session isolated to its own worktree, which
  refuses a command pointing at another folder, now runs them as given, from its own worktree, where
  they push the train, remove its worktree and delete its local branch as before. The devkit skill's
  `## Train` section says to run them from the session's own folder, with no `cd`. The JSON action keeps
  its shape, and the CompozyOS driver, which runs the commands in the main checkout, is unchanged.
- Repository: the `delivery-train` spec gains the requirement "The train's git steps run from the
  session's own worktree"; tests in `delivery-train-next.test.mjs` run the commands from a second
  worktree of the project.

## 0.68.4 — the train check accepts a join that rewrites only the earlier ADRs it cites

- **devkit-openspec** 0.63.4: a delivery train's `devkit-reviews` check no longer refuses a file the join
  rewrote outside `openspec/changes/` when a line quotes the path of an ADR numbered earlier that the
  boarded change never cites as `ADR [<slug>]`. On each changed line, each ADR numbered before the join
  has both its citation forms turned into its number or both kept as written, beside the rewrite of
  the ADR the join numbered; a mixed line (one earlier ADR rewritten, another's path kept) passes, and
  the renamed record is judged the same way. An earlier ADR rewritten in one form only, a wrong number
  and any other edit still fail, naming the commit and the path; nothing the check accepted before is
  refused. The earlier ADRs are now read only when a line needs them, so a path in a
  change folder or a commit that numbers nothing no longer pays for them. Nothing changes inside the
  change folders or in what the join writes.

## 0.68.3 — a test slot older than two hours is free, and a gate task written `gate:` is named

- **devkit-openspec** 0.63.3: the machine's test ledger (`roadmap-loop.mjs test-run`) frees a slot taken
  more than two hours ago even while a process with its process id is alive, so a process id the
  system gave again to another process no longer keeps a dead run's slot; a slot with no readable
  time is judged by its process, as before. The train's check for a departure at work reads the
  ledger the same way. An implementation re-hand that comes back unchanged with an open task written
  `gate:` (any case) now ends naming that task as a gate written in another form, as `Gate :` and
  `Gate (...)` already did; `Gate: ...` and words such as `Gatehouse` are read as before.
- Repository: the conductor's skill tests and the review round's skill text tests check commands,
  flags, file names and key words instead of whole sentences, and the `DEVKIT_TEST_CONCURRENCY`
  ceiling test reads the start and end order of its two probes instead of a deadline.

## 0.68.2 — the branch's release edit judges an already-quoted number line by line

- **devkit-openspec** 0.63.2: on a change with a release note, the commit of `assign-release` leaves the
  evidence and the approved or declined reviews current for a file that already quoted the number
  the step gave its record, when every changed line is the line before with the step's citations
  numbered, as the train's check judges the join (the CI pins of the flow page masked first, as
  before). A changed line that is anything else, a line added or removed, and a renamed record with
  another changed line still stale them, naming the commit and the path. An owner's forced merge
  reads the same rule. `CHANGELOG.md`, the manifests, the release file and the train's check are
  judged as before.
- Repository: `docs/openspec-flow.md` states the rule.

## 0.68.1 — a green check of the plan after a merge of the base travels with the branch

- **devkit-openspec** 0.63.1: after a merge of the base, a green `merge-check` is now recorded in the change
  folder, `openspec/changes/<id>/merge-check.json` (the merge's sha and `green`), and committed alone
  as `chore(openspec): merge check of <id>`, so the commit rides on the next push and every clone of the
  branch, another machine's or a scratch clone, reads it and is not asked the check again at the same
  head; a new merge of the base is checked again. `next` reads green only from that committed record:
  the record kept in the clone's git directory never skips the check. A red check and a check that cannot
  run behave as before and commit nothing; a record git refuses to commit ends the run blocked as a check
  that could not run, naming git's message. The record's commit leaves the evidence and every review
  verdict current.
- Repository: `docs/openspec-flow.md` and the pack's README say where each result lives; a note in
  ADR 0017 records the move of the green result; tests in `change-loop-post-merge.test.mjs`.

## 0.68.0 — the panels show how long each change has been in its state

- **devkit-openspec** 0.63.0: each entry of `change-loop.mjs state` carries `since`, the ISO UTC time of the
  roadmap run file's record that decided the change's state (a stage or a wait in flight, a declared
  end, a line for the owner, a hold for a place, the load or a dependency), or `null` when no such
  record decided it; the time is never read from the clock, file times, git or GitHub. The JSON board's
  in-progress rows (`roadmap-loop.mjs status --board`) carry it in their state entry, and `next`'s
  action carries it as `null`. A declared end (`roadmap-loop.mjs reply` of an end key, and the ends the
  loop declares itself) records `at`, the time it was declared. The text board of `/devkit status`, the
  status line and the session title do not change.
- **devkit-panel** 0.5.0: a card under In progress and the change panel's Now box show how long the change
  has been in its state, by the pane's clock: `agora` (`now`) under a minute, then whole minutes, hours
  or days (`12 min`, `5 h`, `2 d`), in the accent colour on a card where you act. With no time known
  nothing is drawn. The roadmap panel's Now box, the band and the stage detail show no time.
- Repository: `docs/openspec-flow.md` names the field.

## 0.67.11 — a pull request of roadmap seeds alone says how seeds land

- **devkit-openspec** 0.62.9: when a pull request touches several plan-only devkit-script changes, delivers
  none, and every one of them is an open line of a roadmap (`openspec/roadmap.md` or a file under
  `openspec/roadmaps/`), `devkit-reviews` still fails, and its message now goes on after today's text:
  `these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone
  is refused: add them to the pull request of a change that delivers`. The `fail:` line, exit 1 and the
  `error` of `--json` carry it. A pull request whose plan-only changes are not all open roadmap lines
  fails with today's text, unchanged. `deliver-check.mjs` imports no new file.
- Repository: `docs/openspec-flow.md` (rule 3 of "Which change is checked" and the error-table row)
  says how seeds land, in the pull request of a change that delivers, where they are notes, and that a
  new project may push its setup commit to the base branch before it applies the ruleset that requires
  `devkit-reviews`; the `reviews-check` spec gains the scenario "Several plan-only seeds"; tests in
  `deliver-check-cli.test.mjs`.

## 0.67.10 — the commit agent places trailer-form footers before the block and names a refused call's PR

- **devkit-core** 0.20.6: the `commit-and-pr` agent puts a body footer of trailer form, such as `Refs: #<n>`
  or `Closes: #<n>`, in the paragraph before the attribution block, never in it, so git reads only the
  attribution lines as trailers. Its message example shows such a footer. The reply's `PR:` line gains
  the value `none (refused)` for an ordinary or archive call refused before a pull request is opened.
  A commit-only call keeps `none (commit only)`. The agent writes no URL that `gh` did not print and
  no other `none` value. The `commit-message-guidelines` skill names `Refs:` and `Closes:` among the
  footers that go before the block.
- **devkit-compozy** 0.8.3: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: tests in `change-loop-remote-state-locate.test.mjs` pin the new text and three clauses of
  the trailer checks that had no test.

## 0.67.9 — A departure refuses a forgotten --leave reason and a number given twice to its API

- **devkit-openspec** 0.62.8: `train-loop.mjs depart --leave <n> --why <option>`, where the argument after
  `--why` is `--update`, `--lang`, `--leave` or `--why`, no longer reads the option as the reason: the
  departure is refused (exit 2, `train-refused`) with `--leave <n>: --why has no reason (the next argument
  is the option <option>)`, before any gh call or lock. A reason that starts with `--` but is no option
  of `depart` stays valid. The exported `depart()` refuses a `leave` list that names one number twice
  with the command line's text `--leave <n> is given twice`.
- Repository: two tests beside T22 in `plugins/openspec/hooks/delivery-train-after.test.mjs`.

## 0.67.8 — The tasks templates point a forced-failure real run to a recipe that works

- **devkit-openspec** 0.62.7: the `tasks.md` templates of `devkit` and `devkit-lite` carry one comment line
  for a real-run task that must make a stage agent fail: break a prerequisite outside the change (a
  second top-level `context:` key in the scratch project's `openspec/config.yaml`, saved first and
  restored after the case), because a `chmod` or `chflags` block is undone by an agent running as the
  same user.
- Repository: `CONTRIBUTING.md` states the recipe beside the real-run rules, and
  `plugins/openspec/hooks/forced-failure-recipe.test.mjs` pins it in the three texts.

## 0.67.7 — the implementer commits the base merge of a train hand-off and ends with a stated line

- **devkit-openspec** 0.62.6: the loop's `fix-train-head` and `rejoin-train` briefs and their `ship-change`
  rows ask `devkit-core:tdd-implementer` to commit the merge of the base it makes, once its conflicts
  are resolved, and only it: no other commit, no push, every other fix left uncommitted for the
  loop's `commit` step. A merge it cannot commit ends in
  `Outcome: failure — the merge is not committed: <why>`, never routed around, and the last line is
  `Outcome: success` or `Outcome: success — <one sentence>`, or `Outcome: failure — <reason>`. A
  test shows the loop reads a `failure` line followed by a sentence as a failure and a `success`
  line followed by one as none.
- **devkit-core** 0.20.5: `tdd-implementer` states the form of its `Outcome:` line, and that in a hand-off
  that has it merge the base (`resolve-base-conflict`, `rejoin-train`, `fix-train-head`) it commits
  that merge and makes no other commit, never pushing; the commits other hand-offs ask for (on the
  support branch, and through the `resolve-release-conflict` command) stay as they were.
- **devkit-compozy** 0.8.2: the kit's `tdd-implementer` agent is regenerated from the core one.

## 0.67.6 — the planner and the verifier prove each variant a criterion names

- **devkit-core** 0.20.4: the `change-planner` agent treats each alternative an acceptance criterion names
  (a change or an archive, a list of states, types or sources) as a variant and names in the plan's
  test table, for each variant, the test or the real run that covers it; one test serves several
  variants only when it asserts each, and a variant no test can cover takes a real run or a named
  command, never reading the code. The `pr-verifier` agent proves each variant with a test or a run
  that exercises it: a variant left to reading that the environment could have proven makes the
  criterion's row `fail:` and the outcome `defect-found`, and a variant the environment cannot
  produce reads `no proof: <variant>: <reason>`. A criterion keeps one row, with the worst result of
  its variants in the last cell.
- **devkit-compozy** 0.8.1: the generated `change-planner` and `pr-verifier` seats carry the agents' new
  text.
- Repository: tests in `deliver-check-records.test.mjs`.

## 0.67.5 — a train's own pull request passes the hook on its record, in every folder of the clone

- **devkit-openspec** 0.62.5: with no live train claim and outside a tick, the `gh pr create` hook judges a
  `train/<n>` pull request by the train's record, not by the changes active on the base. It lets the
  pull request through when the branch `train/<n>` holds `openspec/trains/<n>.md` recording train `<n>`,
  whatever changes are active, and refuses it with a message that names the missing, foreign or
  unreadable record otherwise. The loop's `open-train-pr` command run at the root checkout with several
  active change folders now gets the same verdict as in the train's worktree, where it already passed. A
  `train/<n>` pull request with no active change and no record, which passed before, is now refused. The
  tick's session that holds the train's live claim, and the refusals to other sessions, agents and ticks
  without the claim, are unchanged. `guard.mjs` reads the record with `deliver-check.mjs`'s reader
  through a dynamic import, so it keeps no static import and consumer CI downloads the same three files.
- Repository: `docs/openspec-flow.md` states the rule in "The conductor" and in the gate table.

## 0.67.4 — the roadmap boards survive a roadmap line whose change cannot be read

- **devkit-openspec** 0.62.4: `roadmap-loop.mjs status --board`, `/devkit status` and the `next` of a run
  that records no task no longer stop with exit 3 when one open line of a roadmap cannot be read here
  (its next step fails with a usage error of the change loop or of the stage checker). Every roadmap's
  board is printed, and that line sits under Stuck in the JSON board and under Blocked in the text
  board, with a reason that names it and carries the error, in English and Brazilian Portuguese. The
  line keeps its place in the run, and no run starts anything on it. Any other error still stops the
  command. The devkit panel's roadmap view draws every board again instead of its failed-read line.

## 0.67.3 — a branch opened before the reviews workflow reached the base is updated instead of stopped

- **devkit-openspec** 0.62.3: in `merge` mode, when the reviews workflow
  (`.github/workflows/devkit-reviews.yml`) is the only fact the merge setup misses at the branch's
  head and the local `origin/<default branch>` holds it, `deliver-check` answers `update-branch` for the
  open pull request, in the change phase and in the archive phase, instead of `stop-merge-setup`: a
  `/devkit setup` committed on the default branch while a change or an archive was open no longer holds
  it until its branch merges the base by hand. The update is given only when the pull request is at the
  local head, with nothing uncommitted and no conflict, in a project with no delivery train, and (for a
  change) with no release note; in every other such case the stop stays and its reason adds `the branch
  must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`. `mergeSetup` reads the
  base with a local `git cat-file -e`, never a fetch, and reports it as a new field `atBase: true`; `ok`
  and `missing` are unchanged, and so is the JSON `merge.setup` object. The other three facts
  (auto-merge, the merge method, the required check) still stop. `deliver-check.mjs` and
  `merge-setup.mjs` import no new file, so consumer CI still downloads only `guard.mjs`,
  `deliver-check.mjs` and `merge-setup.mjs`.
- Repository: `docs/openspec-flow.md` states the new row (P2a) and the stop's reason; tests in
  `merge-setup.test.mjs`, `deliver-check-merge-mode.test.mjs`, `deliver-check-archive-phase.test.mjs`
  and `delivery-train-archives.test.mjs`.

## 0.67.2 — a roadmap line with an unreadable after: entry is blocked, and the state command reads each run file once

- **devkit-openspec** 0.62.2: a roadmap line whose `after:` list holds an entry that is neither a bare id nor
  `<roadmap>/<id>` (such as `Alpha/x`) no longer loses that dependency silently: the roadmap run shows
  the line blocked, naming the entry, says so once and never starts it, as it already does for an
  unknown roadmap or a missing id. A line whose entries are all well formed is read as before. The
  state command (`change-loop.mjs state`) reads each roadmap run file once per call instead of once
  per change it lists; the entries it prints do not change. The flow page's named-roadmaps paragraph
  names the new case.
- Repository: the D-13 and D-14 text tests of `guard.test.mjs` check file names, flags, keys and the
  order of entries instead of whole sentences, and the AC-14 test of `roadmap-named.test.mjs` builds
  the expected run file from `emptyRun()`.

## 0.67.1 — two requests written at once keep two numbers

- **devkit-openspec** 0.62.1: `writeRequest` of `hooks/request-file.mjs` (the `request` verb of
  `roadmap-loop.mjs`) first claims its number with an exclusive create of `requests/.<n>.claim`, then
  creates `requests/<n>-<gate>.md` exclusively; either create finding its file present moves to the next
  number. Two writers at once (two ticks, or a tick and a typed session) now keep both requests under two
  numbers, of the same gate or of two gates; before, the second could overwrite the first or reuse its
  number. The next number is taken above both the requests and the claims; a claim left by a writer that
  died only skips its number. Readers ignore the claims, and the request and answer formats do not
  change. Any other write error is thrown as before.
- Repository: tests in `plugins/openspec/hooks/request-file.test.mjs` (two two-process races and one
  test per guard).

## 0.67.0 — the old coordination leaves: conduct-check.mjs, the old pane and the kit's conduct-check subcommand are removed, and the delivery row has its own module

- **devkit-openspec** 0.62.0: `hooks/conduct-check.mjs` is removed with its round mode, child-session rows,
  CLI, tests and fixtures. The delivery row the change loop applies (deliver-check's next step with its
  actor and state, and the ADR-clash, release-conflict, assign-release and train-rejoin overrides) moves
  unchanged to the new `hooks/delivery-row.mjs`; what `change-loop.mjs next` decides does not change.
  There is no compatibility layer: a script that imported or ran `conduct-check.mjs` directly fails on
  this version. `deliver-check.mjs` stays whole, and consumer CI still downloads only `guard.mjs`,
  `deliver-check.mjs` and `merge-setup.mjs`, none of which imports either module. The flow page and the
  pack README describe the delivery row in place of the conductor.
- **devkit-compozy** 0.8.0: the kit resolver `devkit-kit` has no `conduct-check` subcommand any more; it
  answers exit 3 as for any unknown subcommand. A project re-renders its kit with `install-kit.mjs`.
- **devkit-panel** 0.4.1: the old pane's modules, fixtures and unused members are removed; the panels are
  unchanged. The pack's description now says read-only panels and names no button that fills the
  prompt.
- Repository: `scripts/check.py` compares the panel's change-id rule with `guard.mjs#isChangeId` and
  its reserved names with `deliver-check.mjs#locateChange`; `docs/coordination-design.md` no longer
  lists `conduct-check.mjs` or the old pane as shipped; ADRs 0006, 0009, 0010, 0024 and 0042 carry a
  dated Note, and ADR 0024 is amended by ADR 0049.

## 0.66.4 — a commit the commit agent refused holds the loop until the owner settles it

- **devkit-core** 0.20.3: when its confirmation after a commit misses an attribution line, the
  `commit-and-pr` agent now also writes the marker `<git common dir>/devkit-refused/<full sha>`, one
  missing line per line, with one command that works from any worktree of the clone; it still neither
  pushes nor amends, and says in its reply when the marker could not be written.
- **devkit-openspec** 0.61.2: `deliver-check` reads those markers on every run. While one names a commit
  reachable from the branch it judges (the change branch, the archive branch, or in a `two-prs` change
  the support branch) and from no remote-tracking ref, its next step is `blocked` with `why`
  `refused-commit`, ahead of every other step. A marker of a commit already pushed, rewritten away or on
  another branch holds nothing. `/devkit change` ends the run blocked with the new reason
  `refused-commit`, in one plain line naming the commit, in English or Brazilian Portuguese. The loop
  never amends, resets or deletes the marker: the owner rewrites the commit, pushes it by hand or deletes
  the marker. `ship-change` names the stop. `deliver-check.mjs` imports no new file, so consumer CI
  downloads the same three files.
- **devkit-compozy** 0.7.4: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: `docs/openspec-flow.md` states the hold in its Attribution paragraph; ADR
  [push-after-refused-commit] records it and amends ADR 0017; tests in `refused-commit.test.mjs`,
  `change-loop-next.test.mjs`, `change-loop-remote-state-budget.test.mjs`, `test-suite.test.mjs` (two map
  pins) and `roadmap-board.test.mjs` (ADR 0017's header).

## 0.66.3 — the flow readout follows the checker for a pull request of openspec files only

- **devkit-openspec** 0.61.1: in a conducted run of a project with a delivery train, `flow-check` no longer
  reads a pull request whose every file is under `openspec/` as boarded, a draft waiting for you, on a
  train or taken off one: it reads the path of a project with no train, draft or not, as the delivery
  checker already did. The checker and the readout now ask one shared predicate.

## 0.66.2 — the commit agent writes the message from the staged diff

- **devkit-core** 0.20.2: `commit-and-pr` reads the whole staged list and the staged content before it
  writes a commit message, and every statement of the title or body about what changed is found in the
  staged diff: the change's `proposal.md` gives the why only, and the change id and the branch name
  give the title's scope only. A log under a `proof/` folder may be named without being described. A
  commit that stages only the change's own folder (its evidence, logs or plan) says so, is neither
  `feat` nor `fix` and claims no product change. A caller can hand a complete body between the lines
  `Commit body (from the caller):` and `End of commit body (from the caller).`, before the attribution
  block: it is committed byte for byte (`--cleanup=verbatim`), followed only by the attribution lines,
  and a missing label line or an empty body is refused with nothing committed. A why summary without
  those lines is motivation only. The `commit-message-guidelines` skill gains the section
  `Write from the staged diff`.
- **devkit-compozy** 0.7.3: the kit's `commit-and-pr` agent is regenerated from the core one.

## 0.66.1 — the commit agent separates the attribution trailers and checks them

- **devkit-core** 0.20.1: the `commit-and-pr` agent ends a commit message with the attribution lines of
  trailer form (`Token: value`) as its last paragraph, after a blank line, one per line, so git reads
  each as a trailer; a line not of that form goes byte for byte in a paragraph of its own before them,
  and a footer such as `BREAKING CHANGE:` goes before them too. It writes the message to a temporary
  file outside the repository, checks it with `git interpret-trailers --parse --no-divider` before
  `git commit -F`, and fixes the message when a line is missing; after the commit it reads
  `git log -1 --format='%(trailers)'`, and when a line is missing it neither pushes nor amends and
  returns `refused` with the commit's sha and the lines. With `Attribution (from the caller): none` it
  writes no trailer and runs no check. The `commit-message-guidelines` skill states the same shape.
- **devkit-compozy** 0.7.2: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: `docs/openspec-flow.md` states the shape in its Attribution paragraph; tests in
  `change-loop-remote-state-locate.test.mjs`.

## 0.66.0 — a red train names its failing tests and keeps their TAP beside its record

- **devkit-openspec** 0.61.0: each suite run of a train's departure gets an empty folder in
  `DEVKIT_TRAIN_REPORT_DIR`; a suite that writes a version-1 report there (the failing tests with file,
  name and error, and the TAP of each failing file) gets, for a change taken off red, its failing tests
  named in `openspec/trains/<n>.md` after the output tail and the failing files' TAP committed in
  `openspec/trains/<n>/` with the record. A red `depart --update` does the same in its commit; an
  emptied train keeps its TAP files in `<git common dir>/devkit-trains/<n>/`, and a `base-red` end
  writes its record there and names it in its reply. At most 20 lines of error per test, 50 tests
  named, 256 KB per TAP file, 20 TAP files, 40,000 characters of failing-test text per record (which
  keeps that text within a pull request body's 65,536 characters) and 4,000 characters per owner for
  each list of TAP files not kept or reports not read, each limit saying what it left out; a kept TAP
  file's name takes at most 200 bytes and is unique, and a TAP file that cannot be copied is named as
  not kept. A suite that writes
  no report keeps the record as before, and the report never changes a run's result.
  `devkit-reviews` accepts a train's commits under `openspec/trains/<n>/` of its own number
  (ADR 0047).
- Repository: `scripts/test-suite.mjs` writes that report when `DEVKIT_TRAIN_REPORT_DIR` is set,
  through a new reporter `scripts/test-suite-failed.mjs` and node's TAP reporter per file, and no test
  file it starts sees the variable.

## 0.65.0 — a change that adds an ADR runs its own files' tests on a simulated train head before its pull request

- **devkit-openspec** 0.60.0: a new optional setting, `devkit.delivery.train_head` in `openspec/config.yaml`,
  one command, read only while `devkit.delivery.train` is on. With it, a change whose branch adds a
  decision record under `docs/adr/` or `docs/decisions/` reaches no pull request and boards no train
  until the `## Gates` table of its `evidence.md` holds a current `pass` row whose first cell starts
  `train head` and that names the declared command; that row does not stand for the change's own gate
  rows. A new step, `hooks/train-head.mjs`, builds that head: a worktree at `origin/<base>` with the
  branch's committed head joined as the train joins it (the record numbered and its citations
  rewritten), runs the declared command there and removes the worktree and its folder whether the run
  passes, fails, conflicts or is interrupted; a worktree a killed run left is removed by the next run.
  The `verify` hand-off carries the step until the row is there; a row that records a red run or a
  join conflict hands the change to the implementer as the new step `fix-train-head`, naming the
  command, or the conflicting paths and the merge of the base into the branch; such a row is set
  aside, and the step asked again, once the branch has merged the base it failed on. A join that
  refuses the change's release note or manifests is an error of the step, never a conflict. A
  command holding a `|` is refused, since no evidence cell can hold it. The train's build joins
  each boarded head through the same helper, with no change to what it runs or records. The row goes
  stale with the rest of the evidence; the base moving alone asks for no new run. `devkit-reviews`
  asks for no `train head` row; for a change that needs one, such a row stands for no gate row there
  either. A project without the key, a project without a train and a change that adds no
  record behave as before.
- **devkit-core** 0.20.0: the `pr-verifier` agent runs the simulated-head step the `verify` hand-off names and
  records its row, with the base and branch commits of the run, and its output under `proof/`; an
  answer other than passed, failed or conflict writes no row and is reported as a defect.
- **devkit-compozy** 0.7.1: the kit's `pr-verifier` agent is regenerated from the core one.
- Repository: `openspec/config.yaml` declares `train_head: "node scripts/test-suite.mjs --own-files"`;
  the flow page, `CONTRIBUTING.md` and the pack README describe the step; ADR 0022 is amended by
  ADR 0046.

## 0.64.0 — a draft pull request does not board the train, and a departure takes a pull request off on request

- **devkit-openspec** 0.59.0: in a project with a delivery train, a change or archive whose pull request is a
  draft no longer boards: its run ends waiting for you to mark it ready for review (`draft-pr`), and a
  departure lists it as skipped. `train-loop.mjs depart --leave <number> --why <reason>` takes a boarded
  pull request off a departure on your written request; the train record lists it as left `held` with
  your reason, and it follows the cycle of a change taken off; a held archive stops for you naming the
  train and your reason. A bad request (a number not boarded or given twice, a value that is not a pull
  request number, an empty reason, a reason holding `|`, a backtick or a line break, an unpaired flag, `--update`) is
  refused before anything is built (ADR 0045).

## 0.63.2 — the train check accepts a join's citation rewrite line by line

- **devkit-openspec** 0.58.2: a delivery train's `devkit-reviews` check accepts a file the join rewrote when
  every changed line is the line before with the unnumbered citation of an ADR that join numbered
  turned into its number, even where the file already quoted that number (train 32 failed on two such
  files). Outside `openspec/changes/` such a line may also turn the citation of an ADR numbered
  earlier into its number, as the join does, and the renamed record itself is judged the same way,
  its text before the rename against its text after. A number turned back, a number where no citation
  was and any other edit of the line still fail, naming the commit and the path. The refusal now also
  says that the citations of an ADR numbered at the join are allowed. What a train's own commit may
  change is one list in `deliver-check.mjs`, and the join's citation rewrite and its choice of a
  landed record's number live there too, still importable from `release-merge.mjs`; what the join
  writes and how a change's own records go stale do not change.
- Repository: `docs/openspec-flow.md` states the rule.

## 0.63.1 — a project slice's archive rewrites the links that leave its moved folder

- **devkit-openspec** 0.58.1: `project-loop.mjs archive <slice>` now runs the link rewrite of
  `hooks/archive-links.mjs` on the slice's folder right after `openspec archive` moves it, as the
  change archive step already does: each relative link of the folder's Markdown files that left the
  folder gains one `../`, so the slice's archived records keep resolving and `scripts/check.py`
  passes on its pull request. The successful output is unchanged. When the rewrite fails after the
  move (two archived folders of the slice, say), the command exits 3 with the rewrite's message and
  says the folder was already moved; the move is not undone. Slices archived before this release are
  not repaired.
- Repository: `scripts/test-map.json` maps `hooks/archive-links.mjs` to the slice archive's tests too.

## 0.63.0 — a roadmap run is conducted by one scheduled task, with no session per change

- **devkit-openspec** 0.58.0: `/devkit roadmap [<n>]` records the run's queue and, on that typed turn,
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
- **devkit-openspec** 0.58.0: a conducted run owns the machine's test capacity: one whole-suite run at a time
  on the machine, the train's first, and the gates at once and each run's files at once capped by two
  new settings, `test_gates` (default 2) and `test_concurrency` (default 4), recorded in the run file;
  while the train departs no other test run starts; every test command goes through
  `roadmap-loop.mjs test-run`, and every stage brief carries the cap. In a conducted run a pull
  request whose files are all under `openspec/` (an archive, a roadmap edit) boards no train and
  merges on its required checks.
- **devkit-openspec** 0.58.0: a quoted value of the `devkit:` settings is read as YAML reads its quotes:
  inside double quotes `\"` is a quote and `\\` a backslash, inside single quotes `''` is a quote, so
  `train: "node -e \"process.exit(0)\""` is the whole command instead of `node -e \`; a value whose
  only closing quote is escaped is refused as an unclosed quote is, and any other backslash is kept
  as written.
- **devkit-openspec** 0.58.0: `roadmap-loop.mjs test-run` runs a command given as several words after `--`
  as that program with no shell, each word as written, so `-- sh -c 'printf "%s\n" a | grep a'` keeps
  its quoting; a command given as one argument still runs under `sh -c`.
- **devkit-openspec** 0.58.0: an implementation handed again with nothing changed is read by its open tasks
  before the run ends `no-progress`: a task that reads as a gate but does not start with `Gate:` ends
  the run blocked naming it, and when every open task's check reads a commit (a range or an ancestor
  of `HEAD`) the uncommitted work is committed first, so the checks can pass. The `tasks` instruction
  of both scripts says every check passes on the uncommitted working tree and a gate task starts with
  exactly `Gate:`, and the `devkit-lite` one adds that a small item is one phase.
- **devkit-openspec** 0.58.0: a conducted run's train no longer strands: in `trunk-auto` a train pull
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
- **devkit-openspec** 0.58.0: in a conducted run the tick's session that holds a change's live claim writes
  that change's `retro.md` proposals with the Write tool, while the answers stay the owner's gate;
  a stage that comes back with nothing changed after the guard refused a write of the tick's session
  ends blocked naming the refused file, not `no-progress`.
- **devkit-openspec** 0.58.0: in a conducted run the tick's session that holds the train's claim opens the
  train's pull request even when several changes are active on the default branch, where the
  `gh pr create` hook refused it for naming no change; any other session, a stage agent and a tick
  that holds no live train claim are refused that pull request, and a train's pull request opened
  outside a conducted run is judged as before.
- **devkit-openspec (breaking)**: the change sessions go: the start tickets, the `devkit-session`
  skill and its entry guard, the `session-start` action, `session-next`, `session-wait`, the
  `--change-sessions` and `--cron` flags, the session cron and its `check` verb, and the session-model
  switches. A run file from an earlier version keeps working; its old fields are not read.
- **devkit-core** 0.19.0: the `requirements-grill` skill gains a conducted grill (step 2c) for a roadmap run:
  the questions the triage leaves go to the standing answers, then to the owner's line, and are
  answered by their most conservative reading only when the standing answers delegate the grill; the
  `review-change` skill lets the review round run as its Workflow in a roadmap tick's session.
- Repository: `scripts/test-suite.mjs` takes `DEVKIT_TEST_CONCURRENCY` as a ceiling on its files at
  once; the grill rule of `openspec/config.yaml` and of the four `schema.yaml` copies allows
  exactly that; the record supersedes ADR 0021.

## 0.62.0 — the side pane shows every roadmap run and each change, read-only

- **devkit-panel** 0.4.0: the pane draws the five screens the owner approved: the roadmap coordinator's panel
  (one board per roadmap, `default` first, with its archived count, the run's places, a strip of rounds,
  the stage dots of each change in progress and the groups In progress, Ready to start, Waiting for
  another change, Stuck and Archived), the change coordinator's panel (the change, who acts, its stages,
  the agents of the flow, its documents), the stage detail (phases, gate, open tasks), the help panel
  (the commands that work today and this project's settings) and the band above the prompt box. A
  session on a change's branch opens on that change; any other on the roadmap. It reads
  `change-loop.mjs state`, `roadmap-loop.mjs status --board` and, for the change shown, `flow-check.mjs
  --json`, its `tasks.md` and its proposal's summary, on open, on Refresh, at a turn's end and every 5
  minutes while open, pausing 15 minutes on a GitHub rate limit. It is read-only: no button fills or
  sends a prompt, and no session is listed or opened. A press on a document's name opens its text in a second pane, read at that press only. The old pane's buttons, its conducted-change
  search and its child-session rows are gone. Record: `ADR 0042`, numbered by hand on the coordinator's order of 2026-11-29, an exception to the release-note rule, the same as ADR 0041's: a join that numbers an ADR rewrites its citations inside the change's folder, and the train's own pull request fails its `devkit-reviews` check on that commit (train 32, pull request 206); the exception ends with the roadmap line `train-ci-citation-allowlist`; so the delivery numbers no ADR for this change.
- **devkit-openspec** 0.57.0: `roadmap-loop.mjs status --board` prints every roadmap's board as JSON
  (`version` 1: counts, places, rounds and groups, each in-progress row with its change's state entry, the
  same object `change-loop.mjs state` prints for it, read from the run file that records the change), placed by the same function as the text board of
  `/devkit status`, whose output does not change. `/devkit status` no longer stops with a usage error when a change a named roadmap lists is open in a worktree whose branch is not its id: that change shows outside the roadmap. `flow-check.mjs --json` adds to each stage `titleText`
  and `reasonText` in the `--lang` language, and `reasonText` to `next`; `title` and `reason` stay English.
- Repository: `docs/openspec-flow.md`, `README.md` and `docs/conventions.md` describe the new pane;
  `openspec/config.yaml` lists the new record; ADR 0017 names it as amending.

## 0.61.0 — the CompozyOS driver departs the delivery train, runs each stage on its model with one retry up, and asks the triage first

- **devkit-openspec** 0.56.0: the CompozyOS view of `change-loop.mjs next --view compozy` carries two more
  fields, `model` (the stage's model, without `[1m]`, on a stage hand-off and on the grill) and
  `helpers` (the grill's helpers), and a new kind, `boarded`, which ends a boarded change's run with
  its `waiting-train` reply instead of asking the owner. A new record step, `record-outcome`, keeps
  each stage seat's outcome in the run record, so a stage whose seat failed on Haiku or Sonnet is
  handed once more a model up and a second failure, or one on Opus, ends the run blocked
  (`role-failed`); `compozy-retry` forgets them, and `record-answer` takes a triage answer's
  `--source`. `compozy-driver.mjs` gains the train commands (`train-start`, `train-view`,
  `train-confirm`, `train-step`, `train-retry`), which run each step of `train-loop.mjs` exactly as
  it built it; `/devkit train` on the CompozyOS driver starts one run of the train loop, or says
  nothing is boarded and starts nothing. The Claude driver's `next` and `train-loop.mjs` are
  unchanged.
- **devkit-compozy** 0.7.0: a fourth kit loop, `devkit-train`, departs the train from `/devkit train`
  with no agent, no timer and no cron. The `devkit-change` loop passes the stage's model to the
  seat, records each stage seat's outcome, runs the `requirements-triage` seat on each grill question
  of a flow-2 change before asking the owner, and ends at `end_boarded` for a boarded change. Every
  seat passes the prompt's model on its Agent call; `bin/devkit-kit` resolves `compozy-driver`. A
  project reinstalls the kit with `/devkit setup`; an edited `devkit-change` loop keeps its old
  schema until the owner accepts the new one.
- Repository: `.compozy/` installed again; `docs/compozy-kit.md` describes the four loops, the model
  and the triage seat, and its "Not carried yet" section is gone; ADR 0043 amends
  ADR 0023 and ADR 0024.

## 0.60.1 — the hooks reach git through one seam, and the suite's tests run on a fake git

- **devkit-openspec** 0.55.1: every hook and skill script of the pack spawns git through one seam, a marked
  block of `guard.mjs` (a copy in `machine-probe.mjs`, which runs alone on another machine), with the
  same arguments and options as before (ADR 0041). No output, exit code or side effect
  of a hook changes, and the CI download set stays `guard.mjs`, `deliver-check.mjs` and
  `merge-setup.mjs`.
- **devkit-core** 0.18.8: `review-round.mjs` reaches git through the same seam, copied in
  `skills/review-change/scripts/git-seam.mjs`.
- Repository: the suite's tests run on a fake git by default (`scripts/git-fake.mjs`, in no pack);
  `DEVKIT_SUITE_GIT=real` runs the same tests on real git, and the train's command, CI on a push to
  `main` and a train's pull request set it. The tests of the guard's readings, the collectors'
  contract, the train's and the release's merges and worktree creation stay on real git. A test
  fails on a production git spawn outside the seam. The suite and gate times the documents state are
  the measured ones.

## 0.60.0 — the delivery's links and criteria follow the change

- **devkit-openspec** 0.55.0: the numbering of an unnumbered ADR, on the train's join and on
  `assign-release`, also rewrites that record's citations in the change's own folder
  (`openspec/changes/<id>/`), except its `release.md` and the `- ADR:` lines of its `decisions.md`;
  another change's folder and the archive keep theirs. The plan digest and the readiness hash of the
  approval read the change's own numbers back as their slugs, and the train's own-commit rule accepts
  the rewrite in a boarded change's folder, so the approval, the readiness, the evidence and the
  reviews stay current. The `archive` step names a new script, `hooks/archive-links.mjs`, which the
  `archive` row of `ship-change` runs after `openspec archive`: it adds one `../` to each relative link
  of the moved folder that left it and no longer resolves. `deliver-check` reads acceptance-criterion
  ids only from the list items of the "Acceptance criteria" section, so a test name quoted inside a
  criterion asks for no proof row. `/devkit status` lists an open change of a named roadmap in the
  block of its state, its row naming the roadmap. Record: `ADR 0040`.
- **devkit-core** 0.18.7: the requirements-grill skill says how `deliver-check` reads a criterion's id.
- Repository: `openspec/config.yaml` lists the new record; `docs/openspec-flow.md` documents the
  four rules.

## 0.59.0 — a repository holds several named roadmaps, each run on its own

- **devkit-openspec** 0.54.0: a repository may hold named roadmaps, `openspec/roadmaps/<name>.md`, beside the
  default `openspec/roadmap.md`. `/devkit roadmap [<name>] [round <k>] [<n> | stop]` runs one roadmap,
  whole or one round, up to `<n>` changes at once, and stops only that roadmap's run; an unknown name or
  round label is answered with the ones that exist. Each named roadmap's run keeps its own bookkeeping
  file and lock (`roadmap-run-<name>.json`, `roadmap-run-<name>.lock`) beside the default's, with the same
  fields; runs of two roadmaps go on at once in two sessions and share the load limit and the places of
  each listed machine. The run line names the roadmap and the round, so the locks hold a session only on
  its own roadmap. `after:` may name `<roadmap>/<id>`; an unknown roadmap, an id it does not list, or an id
  on two roadmaps blocks the line with the reason. `/devkit status` lists every roadmap with its done and
  total counts before the board. The archive's `tick-roadmap` step ticks the line in the file that lists
  the change, and the archive and train file rules admit a named roadmap file. A repository without
  `openspec/roadmaps/` behaves as before. Record: `ADR 0039`.
- Repository: `openspec/config.yaml` lists the new record; `docs/openspec-flow.md` documents named
  roadmaps.

## 0.58.0 — a merge of the base stales only on the branch's own lines, and the suite holds its pace

- **devkit-openspec** 0.53.0: a merge of the base, and the base commits it brings in, stale the evidence
  and the reviews on an own file only when the merge changed the lines the branch changed there
  (ADR 0038, amending ADR 0025). A base edit to other lines of a shared
  document, a stack's merge that re-brings the branch's text, or base commits that change a line and
  put it back no longer restart the evidence and the review. A moved, binary or deleted own file, a
  file resolved by hand, or a failed git read still stales them. `deliver-check` and its `--ci` entry
  give the same verdict. The `unit-tests` stage of the `devkit` and `devkit-lite` scripts runs the
  project's declared `devkit.tests.unit` command, not "the whole suite" (ADR 0037).
- **devkit-core** 0.18.6: the test runner runs the declared unit command as the project declares it.
- **devkit-compozy** 0.6.4: the CompozyOS test-runner agent regenerated from that text.
- Repository: `node scripts/test-suite.mjs` runs at most three quarters of the cores at once and
  holds the next file while the load average is at or above the core count (`--concurrency=<n>`
  fixes the pool), the fake `gh` of the tests answers without a Node start, `gitRepo()` copies one
  repository template, the slowest test files are split, and the keys of the six hub scripts in
  `scripts/test-map.json` list only the tests that import or run them (four of the six still
  list more than half the suite's files, so the direct tier below is what shortens a phase gate). A
  change to a test file or a
  fixtures module also runs the map's new `scanners`, a change to `openspec/roadmap.md` or
  `openspec/config.yaml` runs every test that reads it, and every agent file maps to its readers.
  A phase gate runs `node scripts/test-suite.mjs --own-files --direct`, the direct tier: an own file
  with a `direct` entry in the map runs only the test files written for it, an own test file runs
  itself and the scanners, and any other own file runs what `--own-files` runs (ADR 0037).
  The last phase's gate, the evidence and a run after a base merge run the full `--own-files`, and
  the train still runs the whole suite. `openspec/config.yaml`'s `Gates:` line tells each plan which
  command each gate names.
  The whole suite, a typical change's direct gate and its evidence gate take the minutes the
  documents state; the whole
  suite stays above 5 minutes, whose floor at the runner's cap `CONTRIBUTING.md` gives, and the
  direct gate of a change on `change-loop.mjs` stays above 2 minutes, since it cannot end before its
  largest test file (a later change, `slow-files-split-2`, splits the four slowest).

## 0.57.1 — a readiness that failed after the work started runs again once the plan is fixed

- **devkit-openspec** 0.52.1: once a task of `tasks.md` is ticked, a plan readiness that ran again and
  failed is counted as fixed when a commit since the commit of the failed `readiness.md` changes the
  plan digest (proposal, design, tasks with every checkbox blanked, spec deltas), whatever the
  owner's approval records. `change-loop.mjs next` then hands the readiness reviewer again instead of
  the planner on every call, and once that readiness passes the owner is asked to approve the plan
  again. A tick alone, a plan edit not yet committed, or a failed `readiness.md` not yet committed
  is no fix, as before. The passed-readiness rule and the rule before the start are unchanged.

## 0.57.0 — a run held by the coordinator ends blocked with its own reason

- **devkit-openspec** 0.52.0: the loop's blocked reasons gain `held`, with its text in English and in
  Brazilian Portuguese: the run waits for the coordinator's word before it opens or merges its pull
  request. A session declares it with `change-loop.mjs reply blocked --param id=<id> --param
  why=held`, which prints `devkit-end: <id> blocked`, so the stop hook lets the turn end and the stop
  no longer reads as a wait for a place (`no-place`). Where a roadmap run file records the hold, the
  change's state reads blocked with the reason `held` and its title keeps the blocked form
  `⛔ <stage icon> <id>`; a freed place does not wake it. No reply key, end state or stop-hook text
  is added.
- The `devkit` and `devkit-session` skills say how a session declares the hold and how the
  coordinator's word resumes it.
- Repository: `scripts/test-map.json` maps `plugins/openspec/skills/devkit-session/SKILL.md` to the
  tests that read it.

## 0.56.4 — a filtered gate fails on an empty file, the guard reads patch, and stage-1 answers are files

- Repository: `node scripts/test-suite.mjs` with `--test-name-pattern=` or `--test-skip-pattern=` fails a file
  named on the command line, or selected by `--own-files`, in which no test ran (a skipped or todo test does not
  count). Its summary line ends `no test ran under <the patterns>`. A new reporter module,
  `scripts/test-suite-ran.mjs`, counts the tests each such file ran. An unfiltered run, a filtered run over the
  whole suite, and an `--own-files` run that selects no test file are unchanged.
- **devkit-openspec** 0.51.4: the guard judges a `patch` through the shell by the files its diff writes, after `-p` and
  `-d`, and a refusal starts `patch writes <path>:`. A `patch` whose files the guard cannot read (a pipe, a
  here-document, a variable or quoted path, a diff it cannot read) is refused wherever product code is closed, with
  a reason that says so.
- **devkit-core** 0.18.5: on the `agents` path of review-change, `review-round.mjs stage1` takes an `answerDir` and gives
  each reviewer an `answerFile`. `verify` and `outcomes` take `stage1Files` and read the answers from those files,
  so the session no longer retypes them. A missing or unparseable file is `review stage failed: <reviewer> review`.
  The six reviewer agents write that file in stage 1. The Workflow path is unchanged.
- **devkit-compozy** 0.6.3: the six reviewer seats are generated again from the edited agents.

## 0.56.3 — the state listing reads its changes at once

- **devkit-openspec** 0.51.3: `change-loop.mjs state` without `--change`, run as a command, reads each
  change of its listing in a child process of the same script (`state --change <id>` with the
  same flags), at most as many at once as the machine's cores (`os.availableParallelism()`), and
  joins the entries in id order. Its output is byte-identical to the read one after another,
  failures included; a read process that dies or gives no entry fails the command with exit 3
  and `state of <id> could not be read`. The children run with `GIT_OPTIONAL_LOCKS=0`, so they
  never take a checkout's `index.lock`. `state --change <id>`, `next` and the status line are
  unchanged, and the
  coordinator's status bar can print its counts within its 20 s bound. Tests in
  `change-state-listing.test.mjs`.
- Repository: `docs/openspec-flow.md` says how the listing reads; `scripts/test-map.json` links the
  new test file to `change-loop.mjs`.

## 0.56.2 — an owner's forced merge reads the release step's commit as current

- **devkit-openspec** 0.51.2: on an owner's forced merge of a change with a release note, `deliver-check.mjs`
  reads the `assign-release` step's commit the way the normal delivery path does. A path whose texts
  at the recorded `Commit:` and at the merged head are equal once the release lines are masked
  (versions, the changelog, the CI pins, the ADR numbered with its citations) no longer opens
  `evidence.md` or an approved review as an item. The texts are read through GitHub, with the same
  mask the delivery path uses. A sentence edit or a product commit still opens them, a rejected
  review or one with an undisposed finding is judged as before, and a read the comparison needs and
  cannot make is `blocked`. A change with no note, or a project with no `devkit.release_tag`, is
  read as before.

## 0.56.1 — a review round above the second needs the owner's recorded words and quotes them

- **devkit-core** 0.18.4: the review round refuses a round above 2 whose `args.owner` does not hold the
  owner's words recorded for that round and scope, on the Workflow path and in every
  `review-round.mjs` command that takes `args`, before any agent starts. The new
  `review-round.mjs owner` command reads the words from the change's `declared.json`, as
  `change-loop.mjs declare <id> review-round` recorded them, and the round's section in `review.md`
  (or `resolution.md`) prints them on one line, `` Owner's words for round N: "`<words>`" `` (the
  words in a backtick span, each backtick of theirs printed as `'`), under its
  `Consensus: ... (round N/<limit>)` line. The review skill fills `args.owner` from that command and
  no longer copies the words into the notes. Rounds 1 and 2 print what they printed before.
- **devkit-openspec** 0.51.1: the `review` and `review-resolution` rows of `ship-change` say how
  `args.owner` is filled; a test holds the round's reading of `declared.json` to the delivery
  check's. No hook's answer changes.
- Repository: `docs/openspec-flow.md` describes the owner's line and the `(round N/<limit>)` line.

## 0.56.0 — a train join keeps a manifest field only one side edited

- **devkit-openspec** 0.51.0: `release-merge.mjs` (`--base` and the no-note `--merge` join) merges each manifest
  field by field: a field beyond the version fields that only one side edited since the merge base keeps
  that side's value (a pack's `description` in `plugin.json` or `marketplace.json` now rides a train), and
  the catalog follows. A field both sides edited, even to the same value, aborts with
  `a manifest field was edited on both sides: <file> (<field>)`. A pack entry or a manifest the change
  added or removed still aborts with `a manifest was edited beyond its version:`. The noted path is
  unchanged.
- Docs: `docs/openspec-flow.md` and `CONTRIBUTING.md` state the field rule.

## 0.55.6 — a change's validation names its type

- **devkit-core** 0.18.3: the `plan-readiness-reviewer` and `change-planner` agents and the `plan-readiness-review`
  and `review-change` skills run `openspec validate <id> --type change --strict` (the skills with
  `--no-interactive`), so a change whose id is also a spec's name no longer fails with `ambiguous_item`.
  The skills drop their fallback to the form without `--type change`.
- **devkit-openspec** 0.50.4: the `openspec-validator` agent runs and reports `openspec validate <change-id> --type change --strict`,
  and the plan stages of the `devkit` and `devkit-lite` schemas gate on `openspec validate <id> --type change --strict`.
  No flow version changes.
- **devkit-compozy** 0.6.2: the CompozyOS agents `change-planner`, `plan-readiness-reviewer` and `openspec-validator`
  are regenerated from those agents.
- Repository: `scripts/check.py` fails, naming the file and the line, on an `openspec validate` command that
  names an id without `--type change` in an agent, skill, schema or CompozyOS agent file. The new
  `plugins/openspec/hooks/validate-type.test.mjs` tests the check and the texts, and it shows on the real CLI that a change and a spec of one id
  are ambiguous without the type.

## 0.55.5 — an empty train keeps the failure of each change it left

- **devkit-openspec** 0.50.3: when every boarded change leaves a train (`result: empty`),
  `train-loop.mjs depart` keeps each left change's `failure` in its JSON output (the failing suite
  output for a `red` change, `null` for a `conflict`) and writes the train record, with
  `result=empty`, uncommitted at `<git common dir>/devkit-trains/<n>.md`, named in a new `record`
  field and in the new reply `train-empty`. An empty train still creates no branch, worktree,
  commit or pull request and takes no train number. The `passed`, `nothing` and `base-red` ends are
  unchanged.
- Docs: `docs/openspec-flow.md` says where an empty train's record is written; the delivery-train
  spec gains the requirement.

## 0.55.4 — the review writer gets the whole disposition and the round's own summary

- **devkit-core** 0.18.2: the review round's writer prompt keeps every disposition whole. A reviewer's own
  `refuted: <evidence>` and each refuting verifier's evidence are no longer cut at 400 characters; the
  text stays one line. The prompt leaves out the reviewer's own `## Summary` or `### Summary` section
  and asks for a last `### Summary` line built from the outcome:
  `- N findings (B blocking, I important, T nit) + P praise; open: <ids>; fixed: <ids>; refuted: <ids>`.
  The `workflow` path, the `agents` path and the CompozyOS review loop all get it from the one rules
  section. Tests in `review-round.test.mjs`.

## 0.55.3 — selective-tests-by-map retro

- **devkit-core** 0.18.1: the stage 1 prompt of the review round tells a reviewer to open every path of its remit,
  because the round refuses an answer with a path in `notRead` and a second stage 1 follows.
- Project rules (`openspec/config.yaml`): a task that appends to a line of a shared file also greps the tests for
  the line's other entries and its `$` anchors; a proposal merges `origin/main` first when a sibling has merged.
- Roadmap: `test-map-hub-links` narrows the hub-module links of `scripts/test-map.json`.

## 0.55.2 — a change runs only the tests its own files map to

- **devkit-openspec** 0.50.2: `deliver-check.mjs` exports the own-files computation it already had
  (`ownDiffPaths`, `branchOwnPaths`), so that the repository's test selection and the staleness
  rule share one helper; no checker answer changes. Tests of the selective mode in
  `test-suite.test.mjs`, `deliver-check.test.mjs`, `delivery-train.test.mjs` and `test-tmp.test.mjs`.
- Repository: `node scripts/test-suite.mjs --own-files` runs only the suite test files that the
  hand-kept map `scripts/test-map.json` links to the branch's own files, slow tests only when a
  touched file is linked to them, and the whole suite for unmapped code, a train branch or a
  checkout that cannot tell its own files; it refuses a map that names a missing file or leaves a
  suite script or test uncovered. The gates, the proofs and the base merges name it; the command
  with no selection argument is unchanged.
- CI: the `check` job runs `--own-files` on a change's pull request, with the full history, and the
  whole suite on a train's pull request and on `push` to `main`.

## 0.55.1 — release-at-merge retro

- **devkit-openspec** 0.50.1: a test of `release-note.test.mjs` reads the hook files and refuses an `ADR <number>`
  pattern built anywhere but `adrNumberRe` of `deliver-check.mjs`. Test only. The CI snippet now pins `v0.50.1`, the
  release's tag.
- Roadmap: `release-at-merge-nits` keeps the nits the five reviewers left open.

## 0.55.0 — a change states its release in a note and the delivery numbers it

- **devkit-openspec** 0.50.0: in a project that names `devkit.release_tag`, a change carries
  `openspec/changes/<id>/release.md` (the packs it bumps and by how much, the changelog title and
  body) and names its ADR `docs/adr/<slug>.md`, cited `ADR [<slug>]`; no change branch edits a
  version, a changelog line, a CI pin or an ADR number. The delivery writes them once: a train's join
  (`release-merge.mjs --merge`) reads the note, and with no train the new session step
  `assign-release` (`release-merge.mjs --assign`) runs last, before `enable-auto-merge` or `ready`,
  and again after a merge of the base. `deliver-check` refuses release lines edited by hand, a change
  that touches a pack with neither a note nor a bump of its own, and a note changed after the plan
  approval; a commit that only writes release lines leaves the evidence and the reviews current.
  Changes opened before keep the old rule.
- **devkit-core** 0.18.0: the planner writes the release note with the plan and does not stop without it,
  the ADR author drafts unnumbered records, the implementer never edits a release line of a change
  with a note, and the readiness review checks the note.
- **devkit-compozy** 0.6.1: the CompozyOS agents regenerated from those texts.
- Repository: `scripts/check.py` refuses an ADR with no number on the default branch and two ADRs
  with one slug.

## 0.54.0 — the loop declares the decisions outside the stage gates

- **devkit-openspec** 0.49.0: one table of declared steps (`DECLARED`) in `change-loop.mjs`, read by
  `roadmap-loop.mjs reply` too: the reply keys `waiting-pause` and `waiting-owner-decision`, and a main-session
  command `declare` that records a fix after a first red gate and an owner-authorized third review round in the
  change's `declared.json`. The stop lock accepts a recorded end only when its `devkit-end:` line names the run's
  change. A pull request in conflict with its base outside the release files gets `resolve-base-conflict` in a
  project without the delivery train; a `tasks.md` line that starts with `Conductor:` is the conducting session's;
  the approval records a `- Plan:` digest of the plan files on both drivers, so a plan edited after the start goes
  back to its gates; a change whose id starts with `archive-` finds its own pull request; a delivered change whose branch was
  advanced into the base goes to the retro with no new evidence or review. A change's own `budget` and `models:`
  are read from an `x-devkit:` block of its `.openspec.yaml`, which the strict validation accepts (a `devkit:`
  block is still read). The loops' fallback agent map comes from `PACKS`; with a host's own pull-request monitor
  that forbids polling, the session starts no wait. The CI snippet now pins `v0.49.0`, the release's tag.
- **devkit-core** 0.17.0: the tdd-implementer leaves a `Conductor:` task to the conducting session; the
  pr-verifier may write under the change's `proof/` folder; the review-change skill and `review-round.workflow.js`
  take the round `limit` that an owner's authorized round raises.
- **devkit-compozy** 0.6.0: the kit's `tdd-implementer` and `pr-verifier` agent templates are generated again from
  the core agents.
- Docs: [ADR 0032](docs/adr/0032-the-loop-declares-the-decisions-outside-the-stage-gates.md) and
  [ADR 0033](docs/adr/0033-a-changes-own-settings-live-in-an-x-devkit-block.md) (accepted), with Notes in ADR 0011
  and ADR 0023; `docs/openspec-flow.md` (the declared steps, the `x-devkit:` block, the two `devkit-lite`
  decisions), `docs/coordination-design.md`, `docs/compozy-kit.md`, both schemas' review gate and tasks
  instruction, and the `Live roadmap:` rule of `openspec/config.yaml`'s context.

## 0.53.0 — one setup verb, `/devkit setup`

- **devkit-openspec** 0.48.0: a project is set up by the owner's typed `/devkit setup`, a verb of the
  `devkit` skill (ADR 0031, which amends ADR 0004). `change-loop.mjs start` answers it with the `setup`
  mode before the project gate, so it runs in a folder not set up yet, and with `setup-no-repo` outside a
  git repository. It is one step for a first install and for a re-run: `scripts/setup-block.mjs` plans
  and writes the `devkit:` block, the `ship:` map and `merge_method` of `openspec/config.yaml`, asks only
  what is missing and leaves the file byte-identical when nothing is. The driver question offers only
  the drivers that run (`claude` and `compozy`, never `script`), a separate question installs the
  CompozyOS kit through `scripts/kit-installer.mjs`, and the choice `compozy` installs it. The setup
  copies no checker into the project and names the version it installs. The skill `openspec-setup` is
  removed, with no alias: its scripts and templates moved under `skills/devkit/`, and every reply that
  named it (`not-set-up`, `design-pack-missing`, the merge-setup reasons) names `/devkit setup`. The CI
  snippet now pins `v0.48.0`, the release's tag.
- **devkit-compozy** 0.5.0: the skill `compozy-setup` is removed, with no alias. The kit installer
  (`install-kit.mjs`), its generator and its templates moved to `kit/`, and `/devkit setup` runs the
  installer. The kit's files change only in the generator path their comments name.
- **Docs**: the README files, `docs/getting-started.md`, `docs/openspec-flow.md`, `docs/compozy-kit.md`,
  `docs/conventions.md` and `CONTRIBUTING.md` name `/devkit setup`; `docs/coordination-design.md` records
  the answer to its "Project setup" open point.
- Projects: no step is needed; a project the removed skills set up keeps working as it is. The next
  re-run of the setup is `/devkit setup`.

## 0.52.2 — the suite script keeps its run root short enough for a Unix socket

- **devkit-openspec** 0.45.1: `scripts/test-suite.mjs` makes its run root under the real `/tmp` (`/private/tmp` on macOS), with one `run root:` line saying why, when the environment's `TMPDIR` would push a Unix socket path past 104 bytes; it exits 2 when neither folder fits. Test tooling only.

## 0.52.1 — forced-merge-path retro

- **devkit-core** 0.16.3: the review-change skill says how a further round the owner approves after a round-2
  deadlock runs (as round 1 of a new cycle, noted as the owner's round); the pr-verifier runs each gate part whole,
  as the one command `tasks.md` writes, since subsets of its test files or test names give no row for it.
- **devkit-openspec** 0.47.1: the ship-change skill no longer promises `blocked: item 5` for a merge conflict in a
  project with a delivery train (the train joins and renumbers; the session merges the base only when `next` asks);
  the `delivery-train P9 N2` test reads the push command per argument, so a temporary folder named with "force" no
  longer turns it red. The CI snippet now pins `v0.47.1`, the release's tag.

## 0.52.0 — an owner's forced merge leads the change to the archive

- **devkit-openspec** 0.46.0: the delivery checker recognises a change's own pull request that was merged while a
  required check was not green and a task stayed unticked as the owner's forced merge, by the pull request number or by
  its merge commit, and names the items it left open (the unticked tasks and the checks that were not green). The loop
  no longer answers `implement` for such a change: it leads it to the retro and then to the archive. `retro.md`
  records the open items; nothing is ticked.
- Docs: [ADR 0028](docs/adr/0028-an-owners-forced-merge-leads-the-change-to-the-archive.md) (accepted) amends ADR 0003,
  with a Note in it; `docs/openspec-flow.md` and the ADR list of `openspec/config.yaml` follow. The CI snippet now pins
  `v0.46.0`, the release's tag.

## 0.51.1 — fresh-base-check retro

- **devkit-core** 0.16.2: the pr-verifier reads a suite summary by each file's status; a `LEFT` file
  fails the run even with 0 failing tests, and a run that exits non-zero is never recorded as a pass.
- **devkit-openspec** 0.46.1: `nextAction` no longer reads the default branch twice. The CI snippet
  now pins `v0.46.1`, the release's tag.

## 0.51.0 — a status line for the session of a change or a roadmap run

- **devkit-openspec** 0.46.0: a new command, `hooks/status-line.mjs`, draws the one line under the message
  box of Claude Code. A session that conducts one change shows the change's name, its stage, a strip of
  marks, `<n> of <N>` and, while the change is stopped, the reason in words; the session that coordinates
  a roadmap run shows the counts (in play, working, waiting on the owner, blocked); a session that
  conducts nothing shows nothing. The owner turns it on once with the `statusLine` entry in
  `docs/openspec-flow.md` (the newest installed copy, so a plugin update needs no edit); the plugin
  writes no settings file. The bar reads only `state`, writes nothing and itself starts only `node` and
  `git` (`state` keeps its own reads), with a bound on each; at the bound, or when Claude Code stops it,
  it ends the `state` call and everything that call started. `state` gains a `stages` field (the stages
  that apply to the change, in order) and an `--offline` option (a listing with no GitHub call), and the
  offline stub that listing uses lives in one place. The CI snippet now pins `v0.46.0`, the release's
  tag.

## 0.50.1 — the grill and the readiness review refuse a criterion only the archive can prove

- **devkit-core** 0.16.1: `requirements-grill` never writes an acceptance criterion that only the archive or a later step can prove, and `plan-readiness-review` flags one as a Mandatory finding; the work goes in the plan's `## Workflow follow-up` (stage-ceiling-consecutive retro, proposal 1). Skill text only.

## 0.50.0 — the loop fetches the base before it judges

- **devkit-openspec** 0.45.0: `/devkit change` and `/devkit roadmap` fetch the base branch into its
  remote-tracking ref (`origin/<base>`, nothing else) before they judge a delivery, once per command
  call and at each poll of a wait, so a stale local copy of the base no longer decides whether a
  change is merged. When the fetch fails or times out, the reply says the step was decided from this
  machine's copy. The checkers (`conduct-check`, `deliver-check`) stay offline. The skills and the
  flow page state the rule. The CI snippet now pins `v0.45.0`, the release's tag.

## 0.49.2 — post-merge-validate's roadmap test accepts the ticked line

- **devkit-openspec** 0.44.2: the test `post-merge-validate 3` no longer asserts that the change's roadmap line stays unticked, so the archive, which ticks it, passes it (post-merge-validate retro, proposal 5). Test only.

## 0.49.1 — a stage's ceiling counts failures in a row

- **devkit-openspec** 0.42.1: `flow-check` blocks a stage with `ceiling-reached` only after its failures in a row reach
  the stage's ceiling. They are counted from the stage file's history in git since the file last carried `passed`;
  `attempt` is unchanged, there is no new header field and the flow version does not change. A stage that passed between
  failures starts again from zero. The readout and the replies of `change-loop` and `project-loop` say "failures in a row"
  (`failures` joins the reason params). It also delivers the roadmap line `evidence-attempts-by-failure` (fused).
- **Docs**: `docs/openspec-flow.md`, `plugins/openspec/README.md` and `docs/coordination-design.md` describe the count;
  the CI snippet pins `v0.42.1`.

## 0.49.0 — the jira-entry retro's fixes

- **devkit-openspec** 0.43.0:
  - `deliver-check` hands `commit` for a plan fix that touches only the change folder, then `review` at round 2:
    `next` no longer answers `fix-review` again after such a fix. A rejected verdict, or an approved one that
    still lists an undisposed `[blocking]` or `[important]` finding, goes stale after a commit of the plan files
    (outside its review record), as the rejected one already did.
  - `readFlowFile` compares a `flow.json`'s `version` with the newest the script reads before it checks the
    stage keys: a newer file is refused with the file's version, the newest the script reads and the update to
    make (and the release, when the file carries `readerRelease`), not as "malformed: unknown key". The shipped
    flow files are unchanged.
  - `write-back ask` compares the pull request number as `next` does; `change-loop.mjs reply` reads a
    parameter from standard input with `--stdin <name>`, and the devkit skill passes the connector's error
    through the quoted heredoc and not `--param error=`; the `task-taken` check of `open --task` runs inside the
    open lock. The CI snippet now pins `v0.43.0`, the release's tag.
- **devkit-core** 0.16.0: the review round takes the `Commit:` line's marker from git (`review-round.mjs tree`,
  `args.dirty`), not from the reviewer: `(uncommitted changes)` appears only when a path outside `openspec/` is
  uncommitted, the delivery check's own rule, so a tree dirty only in the change folder records plain verdicts.
- Docs: the flow doc and `CONTRIBUTING.md` state the reader's refusal and the `readerRelease` step of a new flow
  version; the review-change skill and the ship-change `review` row fill `args.dirty` from `review-round.mjs tree`.

## 0.48.1 — the state command and the board list a change they cannot place

- **devkit-openspec** 0.42.1: `change-loop.mjs state` (with or without `--change`), `/devkit status` and the roadmap
  decision no longer exit 3 on a change whose active folder is only in a checkout the main checkout does not read
  (a worktree on a branch that is neither `<id>` nor `chore/archive-<id>`): it is listed `blocked` with the reason
  `wrong-branch`, under Blocked on the board, with the checkout that holds it; when that folder is the stale copy of a
  change archived on the default branch it is listed `archived`; an id nothing knows still exits 3. `locate` reads a
  change in the worktree on `chore/archive-<id>`, else the worktree on branch `<id>`, else the checkout it is called
  from when that checkout holds the change's active folder and the main checkout holds none, else the main checkout.
  The CI snippet now pins `v0.42.1`, the release's tag.

## 0.48.0 — a project slice is claimed when it opens

- **devkit-openspec** 0.43.0: with an origin remote, `/devkit project <slice>` now claims the slice
  when it opens, as a change's open does: the open commits the slice's folder with the machine's name
  and pushes its branch by a push that only creates it, so a slice already open on another machine is
  refused, naming that machine, before any phase starts
  ([ADR 0029](docs/adr/0029-a-project-slice-is-claimed-on-github-when-it-opens.md)). The slice's
  readout shows the machine of its claim under its title; the board and `/devkit status` still list
  no slice. A slice's branch is public from its open, and a remote that refuses the new branch now
  fails the open. With no origin remote the open is unchanged, and so is the delivery.
- Docs: ADR 0029, with Notes in ADRs 0015 and 0020; the flow doc, the coordination design and the
  pack's README say it.

## 0.47.0 — the change folder is committed before the review round

- **devkit-openspec** 0.41.0: `deliver-check` hands the `commit` step before a review round while anything under the
  change folder is uncommitted, the `ship-change` rows `commit` and `review` say so, and the CI snippet now pins
  `v0.41.0`.

## 0.46.0 — post-merge validate

- **devkit-openspec** 0.41.0: after a merge of the base the delivery loop checks the plan before it hands the evidence. A new
  `merge-check` session step runs `change-loop.mjs merge-check <id>`, which runs `openspec validate <id> --type change --strict` and records
  the answer in `<git common dir>/devkit/merge-check/<id>.json`; a red check goes to `devkit-core:change-planner` as a merge
  defect (its brief quotes validate's errors) and spends no stage attempt, a green one lets the loop go on, and three reds in
  a row on the same merge, or a check that could not run (CLI missing, timed out, refused by the pin), end the run `blocked`
  with the new reasons `merge-defect` and `merge-check-failed`. No merge, no check. The roadmap line `evidence-attempts-by-failure`
  keeps the counting of attempts by real failures.
- Docs: the `devkit` skill, `docs/openspec-flow.md` ("The loop", the merge paragraph and two Troubleshooting rows) and the
  README of the pack describe the step; a Note on ADR 0017 (status proposed, accepted with the plan) names the merge-check record
  as one more input of its decision 1; the CI snippet now pins `v0.41.0`, the release's tag.

## 0.45.0 — the archive check lets the release pin lines pass unnamed

- **devkit-openspec** 0.40.0: the archive's file check no longer asks a retro proposal to name
  `docs/openspec-flow.md` when only its CI pin lines moved: the file passes when its text with every
  CI pin masked equals its text at the merge base masked the same way
  ([ADR 0027](docs/adr/0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md), as amended
  by [ADR 0030](docs/adr/0030-the-pin-test-reads-the-manifest-so-only-the-flow-page-pins-pass-unnamed.md)).
  Any other edit of the file, or the file missing or unreadable on either side, still stops the
  archive on `apply-proposals` and fails `devkit-reviews --ci`, which applies the same rule from the
  same place (`unnamedFiles`). The file does not join the release list, so a merge conflict in it is
  classified as before. The CI pin test (`change-loop docs: the design records the answers`) now
  derives the pin from `plugins/openspec/.claude-plugin/plugin.json` and holds no release number, so
  no release edits it and the delivery train can join several changes that release; a change to that
  test in an archive needs a named proposal, as any test file does. The pin definition
  (`PIN_MARKER`, `PIN_TOKEN`, `pinsIn`, `setPins`) now lives in `deliver-check.mjs`, and
  `release-merge.mjs` re-exports it, so the downloaded CI files stay three.
  The CI snippet now pins `v0.40.0`, the release's tag.
- Docs: ADR 0027 and ADR 0030, the Notes in ADR 0003 and ADR 0027, and the flow doc's file check (P13) and Classification bullet.

## 0.44.0 — release-merge leftovers

- **devkit-openspec** 0.39.2: a conduct-check test runs the release-merge override under the two-PR delivery model, with
  the base and the test branch apart; the CI snippet now pins `v0.39.2`, the release's tag.
- **devkit-panel** 0.3.1: the step table and the label table drop `push-rebased`, which no checker has returned since
  devkit-openspec 0.29.0.
- **Spec** (`commit-attribution`): drops the scenario and the mention of `push-rebased`.

## 0.43.1 — a change's own pull request may edit another change's archive

- **devkit-openspec** 0.39.1: `deliver-check` counts a merged pull request as the change's own when it
  also edits another change's archived files; only a file in the change's own archive folder
  (`openspec/changes/archive/<date>-<id>/`) refuses it, so `/devkit change` finds such a pull request
  after its merge instead of asking to open it again. The CI snippet now pins `v0.39.1`, the
  release's tag.

## 0.43.0 — a merge of the base stales only the change's own files

- **devkit-openspec** 0.39.0: the delivery checker, the stage checker and `deliver-check --ci` judge a
  merge of the base by the change's own files. A merge of `origin/<base>`, and the base commits it
  brings in, leave `evidence.md` and the approved or declined reviews current unless they touch a path
  the change changed against the base (a moved file counts on both sides; the release files are never
  own); the reason of a stale record names the merge and the own file. A rejected review keeps the
  strict rule. The rule fails safe to today's verdict when there is no `origin/<base>`, the base the
  merge brought in is not fetched, the merge is of another branch or the head is already in the base;
  the base is `GITHUB_BASE_REF`, else the configured `two-prs` base, else `origin/HEAD`, else `main` or
  `master`. A release merge that brings only release files no longer sends the loop back to `verify`
  and `review`: it hands the plain push. The delivery train judges each boarded change by the same
  rule, against the base of the train's pull request. The pull request's required `check` CI is the
  backstop for a base change the change depends on without touching its files
  ([ADR 0025](docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md), which amends
  [ADR 0002](docs/adr/0002-merge-without-the-owner-opt-in.md)). The CI snippet now pins `v0.39.0`, the
  release's tag.
- **devkit-core** 0.15.0: the `review-change` skill says that a merge of the base that brings none of
  the change's own files leaves an approved or declined review current.
- Docs: ADR 0025, with a Note in ADR 0002; the flow doc and `CONTRIBUTING.md` state the own-files rule.
- Projects: nothing to re-run; a change under way reads the new rule at once.

## 0.42.0 — the test suite runs by file, in parallel

- **Repository** (`scripts/test-suite.mjs`, `CLAUDE.md`, `CONTRIBUTING.md`, `openspec/config.yaml`): one command,
  `node scripts/test-suite.mjs`, replaces `node --test plugins/openspec/hooks/guard.test.mjs`. It runs every
  `*.test.mjs` of the four folders the old command ran, each file in a process of its own and several at once (as many as
  the machine has cores; `--concurrency=<n>` on a loaded machine), takes file arguments and `--test-name-pattern=`, and
  exits non-zero when a test fails, naming it ([ADR 0026](docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md)).
  `CLAUDE.md`, `CONTRIBUTING.md` and the agents' context in `openspec/config.yaml` quote it, with the time measured on an
  idle 8-core machine.
- **devkit-openspec** 0.38.0: the helpers that test files shared moved out of the test files into
  `plugins/openspec/hooks/test-fixtures.mjs` (no test, nothing made when it is imported), so no test file imports another
  and `guard.test.mjs` holds only the guard's own tests. The script refuses a `*.test.mjs` under `plugins/` that imports
  another, naming the file and the line, and gives each file its own empty `TMPDIR` (a real path, under one run root it
  removes at the end); a file that leaves anything there fails the run, and the summary names what it left.
- **devkit-core** 0.14.2: the header comment of the review round's test file names the new command (comment only).
- **CI**: the job `check` has one `Test suite` step, `node scripts/test-suite.mjs`, in place of `Hook tests` and
  `Hook tests left nothing in TMPDIR`.
- **`scripts/check.py`** refuses a skipped test (`skip`, `only` or `todo`) in the suite's files; `plugins/compozy` is
  exempt, its skips guard a missing `compozy` program.
- Docs: ADR 0026 (accepted); the CI snippet now pins `v0.38.0`, the release's tag.

## 0.40.0 — the CompozyOS driver

- **devkit-openspec** 0.36.0: a project that sets `driver: compozy` runs its changes on CompozyOS.
  `/devkit change` and `/devkit roadmap` start the run with `change-loop.mjs compozy-start` and
  `roadmap-loop.mjs compozy-start` and reply with where to follow it; the session runs no loop. Each
  turn of the CompozyOS loop asks the same checker the Claude driver asks (`change-loop.mjs next --view
  compozy`), has it confirm the reading, and runs the one step it names; the owner's gates (the grill,
  the mock-up and plan approvals, the retro answers) are CompozyOS requests whose answers are recorded by
  scripts, and no tool of a CompozyOS session writes `approval.md`. The new agent `change-coordinator`
  is the loops' hands. The CompozyOS driver does not carry the token budget, the Jira entry and
  write-back, the `state` command, the run markers, remote machines or the `flow` notice
  ([ADR 0024](docs/adr/0024-compozy-runs-the-short-loop.md), Consequences).
- **devkit-compozy** 0.4.0: the kit is twenty-one agents generated from the Claude agent files (one per
  devkit role, named as the role, each handing its work to the Claude agent of the same name) and three
  loops: `devkit-change`, `devkit-review` and `devkit-roadmap`. The twelve-stage loop `openspec-change`
  and the four role shells leave: `compozy-setup` run again removes the ones the project did not edit,
  keeps and names an edited one, and drops the inputs the new templates no longer have.
  `gen-agents.mjs --check` runs in CI.
- Docs: ADR 0024 (proposed) amends ADR 0008, ADR 0009 and ADR 0016, with Notes in ADRs 0008, 0009, 0010 and
  0016; `docs/compozy-kit.md` is rewritten for the three loops, the seat and reinstalling over the first
  kit; the flow page, the coordination design, the roles and the pack README follow. The CI snippet now pins
  `v0.36.0`, the release's tag.

## 0.39.0 — the model is chosen by stage

- **devkit-openspec** 0.35.0: every stage has a model, chosen by the loop. `models:` in the
  `devkit:` block of `openspec/config.yaml`, or in a change's own `.openspec.yaml` (which wins),
  overrides single stages of a built-in table (Opus for the grill, the ADRs and the plan, Haiku for
  the unit-test run and the delivery hand-off, Sonnet for the rest; `opus[1m]` and `sonnet[1m]` only
  as an opt-in, which reaches a session's own model and the retry's mapping, never a stage agent,
  whose Agent call drops the suffix); an unknown stage or value is refused with `setting-unknown`.
  Every hand-off `next` prints carries the stage's `model`, which the session sets on the Agent
  call. A stage agent that stops with `Outcome: failure` on Haiku or Sonnet
  without writing its stage file is handed again once on the next model up (one that records
  `result=failed` in its stage file takes the stage's usual fix, with no retry), read from the
  transcripts on a `next` called with `--after`; a second failure, or one on Opus, ends the run
  blocked, as the loop and no longer the session declares it. In a roadmap run with a session per
  change, the coordinating session starts each change session on its first stage's model and
  switches it only down, never below the strongest model among the stage and the session-run
  stages still ahead of it (`session-model`, `session-found`, `session-model-refused`).
  `flow-check` and `/devkit status` print the tokens spent per stage and per model, the retries and
  the total against the budget cap. The CI snippet now pins `v0.35.0`, the release's tag.
- Docs: [ADR 0023](docs/adr/0023-the-model-is-chosen-by-stage.md) amends ADR 0014 decision 1;
  `docs/openspec-flow.md` gains "The model of each stage", four troubleshooting rows and a new Cost
  bullet; `docs/coordination-design.md` records `devkit.models` as final.

## 0.38.0 — delivery train

- **devkit-openspec** 0.34.0: a project that runs `trunk` or `trunk-auto` can set `devkit.delivery.train`
  (the whole-suite command) to send its reviewed changes to the base branch together. A change boards
  when its review is approved at its own head; a boarded change is not updated, verified or reviewed
  again when the base moves, and a ready archive boards like a change. `/devkit train` runs the new
  `hooks/train-loop.mjs`: it cuts `train/<n>`, joins the boarded heads in boarding order (release files
  renumbered on the train only, by `release-merge.mjs --merge <rev>`; a conflict in any other path takes
  the change off with its path), runs the whole suite once, writes the record `openspec/trains/<n>.md`
  and opens one pull request, merged with a merge commit (by GitHub in `trunk-auto`, by the owner in
  `trunk`). A red train is bisected: the change at the end of the smallest red prefix leaves with the
  failure and the rest departs on a new train. On a train's pull request `devkit-reviews` judges each
  boarded change at its own head and the record; a change's own evidence no longer has to carry the
  gate parts the train proves. Without the key nothing changes.
- **devkit-core** 0.14.1: `pr-verifier` records a gate part the train proves as `train:` and never as a
  pass.
- Docs: ADR 0022 (accepted) amends ADR 0002, 0003, 0012 and 0018; the flow page, the coordination
  design, the roles, the pack README, CONTRIBUTING and the `ship-change` rows follow. The CI snippet
  now pins `v0.34.0`, the release's tag.

## 0.37.0 — every change of a roadmap run opens at its start

- **devkit-openspec** 0.33.0: a `/devkit roadmap` run on the desktop app opens every pending change
  at its start and starts each change's session with a one-use ticket, so the session runs its loop
  from its first turn with no typed command: the new `devkit-session` skill is the entry, and a hook
  on the Skill tool (`guard.mjs skill`) lets it run only on the run's unclaimed ticket
  ([ADR 0021](docs/adr/0021-a-roadmap-run-opens-every-change-at-its-start.md)). The grills, plan
  approvals and retro answers of every change are asked in the coordinating session; places count
  only the implementation, test, evidence and review stages; a change waits for a place, the load or
  its dependencies in its own session (title `⏳ <id>`) and merges the default branch before it plans;
  the run holds one periodic check while it lasts and cleans up its waits, cron and finished sessions
  at its end (`schedule-check` and `delete-check` are actions of a decision). New subcommands:
  `session-next`, `session-wait`, `merge-base`, `push` and `check`. A change session's `session-next`
  now honours the token budget as `next` does. The `devkit` and `devkit-lite` flows are released as flow version 2, which adds the `requirements-triage` helper to the grill: a change opened from this
  release records `x-devkit-flow: 2` and has the triage; a change opened before keeps flow 1 and its grill with no triage until the owner moves it with `change-loop.mjs flow <id>`;
  the `devkit-project` flow stays at version 1. With the machines setting set, a change session of this
  machine on the run's ticket takes its place from the run's own count: its plan on `origin` is no place
  taken, and the board's row of this machine counts those places and the places of this machine's changes
  counted from `origin`, which a run with both kinds at once can take above the run's number.
  The CI snippet now pins `v0.33.0`, the release's tag.
- **devkit-core** 0.14.0: the `requirements-triage` agent answers the grill's questions the project's
  files settle, with the file that settles each, and the `requirements-grill` skill asks it first.
- Docs: ADR 0021, with Notes in ADRs 0004, 0006, 0010, 0011, 0013, 0014 and 0017; the flow doc, the
  coordination design, the roles and the READMEs describe the new run.
- Projects: re-run `openspec-setup` to install `flows/2.json`; changes under way keep flow 1 and their grill
  with no triage until they are moved.

## 0.36.1 — retro proposals of remote-worker

- **devkit-core** 0.13.3: `plan-readiness-review` has a new core rule: a plan revision that follows a
  merge of `main` re-reads the project's rules (`openspec/config.yaml`) before it is reviewed.
- Docs: CONTRIBUTING says that a change that merges a base runs by name the tests that base added
  since the plan's base before the evidence run.

## 0.36.0 — remote worker

- **devkit-openspec** 0.32.0: a change can run on another machine. Opening a change in a repository
  with an `origin` commits its folder with the request and the machine's name and pushes its branch
  at once, so no machine opens an id that is open on another one (`claimed`); of two machines opening
  one id at the same moment, one wins. The new per-person `machines` setting lists the other machines
  (SSH connection, folder, places); with it set, `/devkit roadmap` opens each change on the machine
  with the fewest open changes, makes its worktree there over SSH (`roadmap-loop.mjs checkout`), and
  starts its session on that machine's connection. A change takes a place of its machine only from its
  implementation on (`change-loop.mjs place`); with none free it ends blocked (waiting for a place),
  and a freed place wakes one waiting change. `/devkit status` shows where each change is and reads
  "no answer" for a machine that does not answer (`status --json`, `machine-probe.mjs`).
- Docs: ADR 0020 (accepted) amends ADR 0013, ADR 0014 and ADR 0017 (decision 4: the title of a change waiting for a place); the flow page, the coordination design and
  the pack README follow. The CI snippet now pins `v0.32.0`, the release's tag.

## 0.35.1 — retro proposals of change-version-pin

- **devkit-core** 0.13.2: the stage-1 reviewer prompt of `review-change` now also says: run every
  test in the foreground and give your answer when it ends; start no background command and leave
  none running. A reviewer that started its own background wait loop delayed a round by hours; a
  test in `review-round.test.mjs` pins the sentence.
- Docs: CONTRIBUTING says how CI judges a test (an empty `TMPDIR` that must stay empty) and what a
  test that calls code in its own process has to do; the flow page says what a merge of the base
  costs a change in delivery and who holds the other merges off.

## 0.35.0 — change-version-pin

- **devkit-openspec** 0.31.0: a change follows the flow it was opened with. `change-loop.mjs open`
  records `x-devkit-version` and `x-devkit-flow` in the change's `.openspec.yaml`; every reader of
  the change's stages (the readout, the change, roadmap and project loops, the edit hook, the CI
  check, the conductor and the locks) reads `flows/<n>.json` of that version, and a change with no
  record follows version 1. Each schema folder keeps every released `flows/<n>.json`. When a newer
  flow is installed, the readout and the `resume` reply say so in one line, and the change moves
  only on the owner's request, with the new `change-loop.mjs flow <id>`; the `script` switch
  records the new script's flow. `scripts/check.py` refuses a `flow.json` changed with its version
  kept, against `scripts/released-flows.json`. The CI snippet now pins `v0.31.0`, the release's tag.
- Docs: `docs/openspec-flow.md` ("The flow a change follows", "Moving to a newer flow"),
  CONTRIBUTING.md (a flow change raises its version), the pack README and the setup skill.
- Projects: move the pinned `devkit-reviews` workflow to the commit of `v0.31.0` to honour the
  recorded flows in CI; re-run `openspec-setup` to get `flows/`.

## 0.34.1 — retro proposals of release-tags

- **devkit-openspec** 0.30.1: `accept-decisions` writes the acceptance line of an ADR whose status is
  a bulleted `- Status:` line as `- Accepted by: ...`, as ADR 0017 and 0018 read, not as a second
  `- Status: Accepted by: ...` line; a status line of another form keeps its prefix. The CI snippet
  now pins `v0.30.1`, the release's tag.
- Docs: CONTRIBUTING asks a change that reads a GitHub route for the first time to record one
  read-only live call of it in `evidence.md`; a fake-gh fixture alone does not prove the route or
  the shape.

## 0.34.0 — release tags

- **devkit-openspec** 0.30.0: a project that sets `devkit.release_tag` (a path from the repository
  root to a JSON file with a top-level `version`) has the tag of each release pushed by the delivery
  loop. After a merge that bumped the version, `deliver-check` answers the new `tag-release` step
  (before the retro; for the archive PR, before `archived`), and `ship-change` creates the
  lightweight tag `v<version>` on the merge commit and pushes it alone. A tag at another commit ends
  the run `blocked` and is never moved; a read GitHub does not answer stops, never passes. Without
  the key nothing changes. This repository sets it to devkit-openspec's `plugin.json`
  ([ADR 0019](docs/adr/0019-the-delivery-loop-tags-the-release-it-merged.md)). The CI snippet now
  pins `v0.30.0`, the release's tag.
- Docs: CONTRIBUTING step 5 and the flow page describe the key, rows R1 to R3 and the step.

## 0.33.0 — release conflicts resolved by a merge

- **devkit-openspec** 0.29.0: when a pull request conflicts with its base only in release files, the
  release-conflict step merges `origin/<base>` into the branch with `hooks/release-merge.mjs` (was
  `release-rebase.mjs`, which rebased), renumbers the release above the base's and commits the
  merge, never pushing. After the evidence and the review run again, the loop hands a plain
  `git push`. The `push-rebased` step and its force-with-lease push are gone. The CI-pin assertion
  of the hook tests reads the version from the manifest. The CI snippet now pins `v0.29.0`, the
  release's tag.
- Docs: the flow document, the `devkit` skill, the pack's README and CONTRIBUTING follow, and the
  roadmap gains a line for the live check.

## 0.32.3 — retro proposals of delivery-models

- **devkit-core** 0.13.1: `tdd-implementer` runs a long suite in the background and never waits with a
  polling loop; `pr-verifier` may let one green whole-suite run stand for the gate parts it imports.
- Project config: plans name an ADR number or version by rule, not by value.

## 0.32.2 — change-state retro fixes

- **devkit-openspec** 0.28.2: the `change-state ADR 0017: the documents follow` test finds
  `approval.md` in the archived change folder once the change is archived, so the archive pull
  request stays green. The repository check `scripts/check.py` now refuses an un-awaited
  `t.test(` subtest in a hook test file, and CONTRIBUTING says to await every subtest. The CI
  snippet now pins `v0.28.2`, the release's tag.

## 0.32.1 — retro of change-budget

- **devkit-openspec** 0.28.1: the `ship-change` `review` row commits every modified or untracked
  file under the change folder before a review round, so the verdicts are not recorded against
  uncommitted changes.
- Docs: `CONTRIBUTING.md` says to fetch `main` again right before each push of the delivery and
  before `enable-auto-merge`, since a sibling that merged in between took the release number.

## 0.32.0 — delivery models per project

- **devkit-openspec** 0.28.0: a project chooses its delivery model in `devkit.delivery.model` of
  `openspec/config.yaml`: `two-prs`, `trunk` or `trunk-auto` ([ADR 0018](docs/adr/0018-the-delivery-model-is-chosen-per-project.md)).
  In `two-prs` both pull requests open together from the task branch and the owner merges both; the
  test branch never enters the task branch (a hook refuses the command, and `devkit-reviews` fails a
  pull request to the base branch that holds a test-branch commit or whose test-branch pull request is
  not merged); a conflict is solved on the support branch `<id>-<test branch>`, reviewed on its own
  before it is pushed; the change is archived through two archive pull requests. A project on `two-prs`
  adds `pull-requests: read` and `GH_TOKEN` to its `devkit-reviews` workflow (the template has both).
  The CI snippet now pins `v0.28.0`, the release's tag.
- **devkit-core** 0.13.0: `review-change` reviews a support branch's resolution on its own, the
  `code-quality-reviewer` and `test-coverage-reviewer` read it, and `commit-and-pr` gains the two-PR
  call and the test-branch archive call.
- Docs: ADR 0018, with Notes in ADRs 0002, 0003, 0010 and 0012; the coordination design records the
  conflict answer and the built lock; `docs/openspec-flow.md` gains "Delivery models".

## 0.31.0 — gh version check

- **devkit-openspec** 0.27.0: `deliver-check` and the loops name a `gh` older than 2.50.0 (the
  first with `gh pr checks --json`) with its own blocked reason that gives the installed version
  and asks for an update, instead of "GitHub cannot be read"; `openspec-setup` step 1 checks `gh`
  once and warns without stopping the setup. The CI snippet now pins `v0.27.0`, the release's tag.

## 0.30.1 — a review fixed in the plan files

- **devkit-openspec** 0.26.1: a rejected verdict goes stale after any later commit outside the
  change's own review record (`reviews/`, `review.md`, `evidence.md`), `openspec/` and test files
  included, so a fix made in the plan files gets the next review round with no hand from the owner;
  a commit of the record alone keeps `fix-review`; approved and declined verdicts keep their rule.
  The CI snippet now pins `v0.26.1`, the release's tag.
- **devkit-core** 0.12.1: the `review-change` skill's stale definition names the rule for a rejected
  verdict.
- Docs: the staleness rule, the order of the delivery steps and the `update-branch` row of the flow
  document.

## 0.30.0 — the Jira entry

- **devkit-openspec** 0.26.0: `/devkit change <Jira key or link>` opens the change from that task.
  The session reads it through its own Atlassian connector; `change-loop.mjs` makes no call and
  keeps no token. `start` answers the `task` mode, `open --task <KEY>` writes a `Jira: <KEY> <link>`
  line and the quoted title, description and acceptance-criteria field under `## Request`, and the
  key resumes its unfinished change (a second change for it is refused). When the pull request
  opens, `next` carries `writeBack` and `write-back ask|answer` asks the developer once whether to
  comment the link and move the task; Jira is written only on that yes, and the question is
  recorded in the git common directory. New module `jira-task.mjs`.
- **devkit-core** 0.12.0: the `requirements-grill` skill asks only what a request copied from a
  task leaves open, recording the rest as assumptions answered by the task.
- Docs: the flow document, the design document and ADR 0010 (a dated Note: no task-source
  setting) record the entry; the roadmap gains round 20b (`jira-entry-live`).
- CI: the snippet now pins `v0.26.0`, the release's tag.

## 0.29.0 — the change budget

- **devkit-openspec** 0.25.0: a `/devkit change` run stops at a token budget. `budget:` in the
  `devkit:` block of `openspec/config.yaml`, or in a `devkit:` block of a change's own
  `.openspec.yaml` (which wins), is a whole number of tokens; the loop counts the session's
  spend from its transcripts and, between hand-offs, turns the next hand-off into an end waiting
  for the owner (`waiting-budget`) that names the spend, the cap and the file to raise. With no
  cap, no session id or an unreadable transcript, nothing is counted and nothing stops. An invalid
  value is refused with the settings reply. The roadmap loop maps the new end to a gate. The CI
  snippet now pins `v0.25.0`, the release's tag.
- Docs: `docs/openspec-flow.md` gains "The token budget" and a troubleshooting row;
  `docs/coordination-design.md` records the setting's name as final.

## 0.28.0 — one state per change

- **devkit-openspec** 0.24.0: the change loop derives one state per change in one place, and a new
  `change-loop.mjs state` command prints it (state, reason, stage and the session title) for one
  change or every unfinished one. A GitHub that does not answer is a wait on GitHub, not a block,
  and three failed reads in a row still end the wait blocked. A stopped change's session title
  carries its state icon (🙋, ⏳ or ⛔) before the stage icon, and `/devkit status` places its rows
  by the same state.
- Docs: ADR 0017 (a change's state is derived in one place, amends 0014), Notes in ADR 0010 and
  ADR 0014, the flow and design pages.

## 0.27.0 — commit attribution

- **devkit-core** 0.11.0: `commit-and-pr` takes an attribution block from the caller and writes exactly its
  commit trailer and pull-request footer lines over the ones its own environment gives it; with `none` it writes
  no attribution, and with no block it behaves as before.
- **devkit-openspec** 0.23.0: every hand-off to `commit-and-pr`, in `/devkit change`, `/devkit roadmap` and
  `/devkit project`, ends with a request that the session append its own attribution block; the `ship-change`
  skill gains an Attribution section and its `commit`, `open-pr`/`push` and `open-archive-pr` rows name it.
- Docs: `docs/openspec-flow.md` describes the Attribution paragraph. The CI snippet now pins `v0.23.0`, the
  release's tag.

## 0.26.1 — test fixtures clean up after themselves

- **devkit-openspec** 0.22.1: `test-tmp.mjs` makes every temporary folder of the hook tests and
  removes it when its test ends, passed or failed, and sweeps the rest at the end of the run or on
  `SIGINT` and `SIGTERM`; every hook and setup test file uses it. The CI snippet now pins `v0.22.1`.
- **devkit-core** 0.10.1: the same helper, a byte-identical copy, for the `review-round` tests.
- **devkit-compozy** 0.3.1: the same helper, a byte-identical copy, for the compozy tests.
- CI: the hook tests run on an empty `TMPDIR` and a new step fails the job when anything is left in
  it. `CONTRIBUTING.md` states the rule: a test makes its folders through `test-tmp.mjs`.

## 0.26.0 — the stage roles

- **devkit-core** 0.10.0: four stage roles, `screen-designer`, `adr-author`, `test-runner` and
  `e2e-tester`, with the skills `screen-mockup`, `adr-authoring` and `e2e-testing`. `pr-verifier`
  records the demonstration as text in `evidence.md`, with no image and no pull-request comment.
- **devkit-openspec** 0.22.0: the `devkit` script's mock-up, decisions, unit-tests and E2E stages
  run. The mock-up applies only when the grill flags `ui` and waits for the owner's answer; the
  decisions stage always runs; the unit and E2E stages run when the project declares
  `devkit.tests.unit` or `devkit.tests.e2e` (and `devkit.tests.coverage.command` and
  `devkit.tests.coverage.target`). A stage that does not apply, or that the change had already
  passed, leaves no file, and the readout says why. `change-loop.mjs` hands the new stages to their
  roles, adds `fix-tests` and the `accept-decisions` step (the loop's new subcommand, run once the
  plan approval is recorded). The edit lock lets `adr-author` write decision records and
  `e2e-tester` write test files. `devkit-lite` no longer lists the mock-up and decisions stages.
  The CI snippet now pins `v0.22.0`, the release's tag.
- **devkit-compozy** 0.3.0: the four role shells name the new agents, and the loop's design, review
  and implement prompts name the mock-up, the test agents and the decision records.
- Docs: ADR 0016 (stage roles write their own files, amends 0010 and 0011), `docs/roles.md`, the
  flow and design pages, the roadmap (round 16b `coordinator-loop-fixes` carries the retros' items).

## 0.25.2 — follow-ups of the project phases

- **devkit-openspec** 0.21.2: the slice contract refuses an ADR verdict recorded with uncommitted
  changes, from `devkit-reviews` and the `gh pr create` hook, and `/devkit project` neither records
  it nor moves on: it hands the review back to the ADR reviewer. New tests pin the contract's
  fail-closed branches and a merge that brings an ADR. The CI snippet now pins `v0.21.2`, the
  release's tag.
- Docs: the slice contract says what a current ADR verdict is; the archived `project-phases` plan
  and the pack README name ADR 0015 for the slice decision; the roadmap gives the dogfood of the
  first real slice a line of its own (`project-slice-dogfood`).

## 0.25.1 — retro of review-writer-prompt

- **devkit-openspec** 0.21.1: the `ship-change` `stop-plan-approval` row writes the owner's words
  inside backticks, so the language check never reads them as prose. The CI snippet now pins
  `v0.21.1`, the release's tag.
- Docs: the roadmap gains round 17h (`fresh-base-check`, `delivery-merge-hold`); the config context
  asks a plan that moves or writes a parser to decide what unterminated input does.

## 0.25.0 — review round tooling

- **devkit-core** 0.9.0: the review round script takes `args.head`, the full sha of HEAD, and
  refuses a stage-1 answer at another commit, with a short sha, or a partial one (files not read)
  before the verify stage; the stage-1 prompt asks for one sha per disposition, for the sha
  `git rev-parse HEAD` printed and for the files read; `review-round.mjs outcomes` returns each
  outcome's writer prompt as `jobs`, which leaves out the stage-1 `Verdict:` and `Commit:` lines;
  `check-file` refuses a second `Verdict:` or `Commit:` line. The six reviewer agents' Staged round
  paragraph says the same.
- **devkit-openspec** 0.21.0: a commit of test files only stales only `code-quality-reviewer` and
  `test-coverage-reviewer` (and the evidence), and `flow-check` reports the review stage stale
  while any reviewer is stale; `deliver-check` no longer counts a checkbox inside a fenced example
  of `tasks.md` as a task. The CI snippet now pins `v0.21.0`, the release's tag.
- Docs: the flow document and the `review-change` and `ship-change` skills follow.

## 0.24.1 — retro of project-phases

- **devkit-core** 0.8.2: the reviewer prompt of the review round names the finding id format and the
  commit command, so a stage-1 object is not refused for ids or a placeholder sha; `tdd-implementer`
  never stops a process by pattern.
- Docs: CONTRIBUTING covers version and ADR numbers when changes run in parallel; a roadmap line for the
  project flow's follow-ups.

## 0.24.0 — the project phases, /devkit project

- **devkit-openspec** 0.20.0: `/devkit project <slice>` takes a new project or one slice of it through
  its four design phases, in the owner's session, to one pull request. A slice is a change on the new
  `devkit-project` schema (installed by `openspec-setup` with the other two); a new script,
  `project-loop.mjs`, decides each call. The roadmap stage appends the rounds to `openspec/roadmap.md`
  only after the owner approves them, or is not applicable. The ADR reviewer is the slice's only review,
  and `devkit-reviews` and the `gh pr create` hook judge a slice's pull request by one slice contract. The
  CI snippet now pins `v0.20.0`, the release's tag: a project moves its CI pin to `v0.20.0` before it
  sets `ship: devkit-project: merge`, because an older check passes a slice with a note.
- **devkit-design** 0.2.0: the five skills ask for the slice and write under `docs/design/<slice>/`,
  and called by name they write no roadmap and open no pull request.
- Docs: ADR 0015 (accepted) amends ADR 0010 and ADR 0012; the coordination design, the flow
  document, the role document and both READMEs follow.

## 0.23.1 — merge staleness by the first parent

- **devkit-openspec** 0.19.1: a merge commit counts the files that differ between its first parent
  and itself (what it brought into the branch, edits made while resolving and moved files
  included), and the commits it brings in are still checked one by one; an update of the branch
  that brings only `openspec/` files leaves reviews and evidence current. The CI snippet now pins
  `v0.19.1`, the release's tag.
- Docs: the staleness rule and the `update-branch` row of the flow document say how a merge commit
  is read.

## 0.23.0 — follow-ups of the roadmap coordinator

- **devkit-openspec** 0.19.0: in the desktop app each change of a `/devkit roadmap` run runs in a
  session of its own, nested under the owner's session and titled with the icon of its stage; a
  session started by another session is held by the change run's locks; a start the app refuses
  waits for the owner's next message; `/devkit roadmap 2` takes its arguments as typed; the owner
  can tell the session to start the held changes anyway; a killed watch of the load holds nothing;
  the run file is locked while it is written, and the board says the others go on only when another
  change is under way. The CI snippet now pins `v0.19.0`, the release's tag.
- Docs: ADR 0014 (accepted) supersedes ADR 0013 decision 1 where the host can start sessions and
  amends ADR 0011 and ADR 0013; ADR 0013 decision 4 names every field of the run file; the flow
  document, the coordination design, the role document and the README follow.

## 0.22.1 — field fixes of 0.16.0, the rest

- **devkit-openspec** 0.18.1: `deliver-check --watch` also waits at `stop-merge-setup` when the
  change's open pull request has pending checks, and the step stays `stop-merge-setup` (field
  item 9); the verdict readers count the first `Verdict:` line of a review file and ignore a later
  one (field item 10); the openspec-setup line about the ruleset's checks always lists
  `devkit-reviews` and no longer says "none" (field item 11). The CI snippet now pins `v0.18.1`,
  the release's tag.
- Docs: the flow document says what the watch waits for and which `Verdict:` line counts.

## 0.22.0 — the roadmap coordinator, /devkit roadmap and /devkit status

- **devkit-openspec** 0.18.0: `/devkit roadmap [<n>]` runs the roadmap's ready changes, several at
  once, in the owner's session with each stage a subagent in the background; `/devkit status` shows
  where everything is and what waits on the owner. A new script, `roadmap-loop.mjs`, decides each
  call; a start is held while the processor load per core is at or above the new per-person
  `load_limit` option (80 by default); the stop, hand-off and edit locks follow every change of a
  roadmap run; one run's bookkeeping lives in the git directory; opening two changes at once is
  serialized. The CI snippet now pins `v0.18.0`, the release's tag.
- Docs: ADR 0013 (accepted) amends ADR 0010 and ADR 0011; the coordination design, the flow
  document, the role document and both READMEs follow.

## 0.21.1 — retro of coordinator-field-fixes

- **devkit-openspec** 0.17.1: the `ship-change` fix-step row says that a finding asking for a
  behaviour the spec deltas do not state sends the plan back for revision, readiness and the
  owner's approval before the fix. The CI snippet now pins `v0.17.1`, the release's tag.
- Docs: the flow document says a new change that reuses an archived id, created on a later day, is
  listed as unfinished; the roadmap carries the retro's findings into rounds 16 and 25.

## 0.21.0 — field fixes of 0.16.0

- **devkit-openspec** 0.17.0: the eight defects 0.16.0 showed in three other projects. An archived
  change is no longer listed as unfinished; a change is on the previous script when its earliest
  stage file has no header; a change is delivered when its own pull request is merged and every task
  is ticked (a further pull request carries tasks left); the `devkit-reviews` check judges only
  changes on a devkit script, each delivered change of a pull request that touches several, and
  explains a missing `retro.md` (ADR 0012); `github-setup` names Actions disabled, runs that fail
  without starting, refused rulesets and the checks the ruleset will require; every script and hook
  starts the project's pinned OpenSpec CLI, and `install-schemas.sh` refuses a project pin that is
  not 2.x; the new `changes-under-way.mjs` keeps a change under way from being sent back to the
  grill by a schema upgrade. The CI snippet pins `v0.17.0`.
- **devkit-compozy** 0.2.0: `compozy-setup` installs the kit with the new `install-kit.mjs` and a
  manifest, so a re-run keeps the files the project edited and replaces only the ones it did not.
- Projects: bump the pinned `devkit-reviews` workflow to the commit of `v0.17.0` to get the CI fix.
  `install-schemas.sh` now refuses a project pin of `@fission-ai/openspec` that is not 2.x.

## 0.20.1 — retro of change-coordinator

- **devkit-core** 0.8.1: the plan-readiness review runs every phase gate command that already exists
  on the base and counts a gate that is red there as a Mandatory finding; the planner's rule for
  `tasks.md` says a gate's command exits 0 when its phase is done, so a step that expects a failing
  run is a task with its own check, never a gate.
- Docs/roadmap: `openspec/roadmap.md` carries the retro's findings into rounds 16 and 25 and adds
  round 28 (`remote-worker`); `docs/coordination-design.md` records it as a proposed section, "Where
  a change runs", requested by the owner on 2026-11-20.

## 0.20.0 — the change coordinator and /devkit change

- **devkit-openspec** 0.16.0: the `devkit` skill, `/devkit change <what you want>`, runs one change
  from the owner's request to its archive in the owner's session. The new script `change-loop.mjs`
  (`start`, `open`, `script`, `next`, `wait`, `reply`) decides every step over `flow-check` and the
  delivery rows, opens the change in its own worktree, waits on GitHub with no time limit through a
  background command, and replies in the person's language with no internal terms. `guard.mjs` gains
  three modes and `hooks.json` three entries: `stop` and `subagent-stop` keep the session and a stage
  agent from stopping early (an end the run recorded with its `devkit-end:` line lets the turn end), and `agent` limits the hand-offs of a run to the script's roles by their pack; the edit and shell-write
  locks keep the session from writing product code in a run (ADR 0011). A user setting `language`
  (`pt-BR` or `en`) and a `devkit:` block in `openspec/config.yaml` (`language`, `driver`) hold the two
  languages. The CI snippet pins `v0.16.0`.
- **devkit-core** 0.8.0: `plan-readiness-reviewer`, `tdd-implementer` and `commit-and-pr` declare the
  skills of their stage in `skills:`.
- **devkit-panel** 0.3.0: the owner buttons fill `/devkit change <id>`, and the conducted change is
  also named by a typed `/devkit change <id>` (older `/conduct <id>` transcripts still count). The
  panel's test world names the panel in its band stand-in, so its tests pass on Claude Code 2.1.326.
- Replaces: `/conduct` (both modes) is removed; type `/devkit change <what you want>` to start a
  change, `/devkit change` to continue one; a change begun under the previous script is still
  finished with `ship-change`.
- Docs: ADR 0011 (the change coordinator is the owner's session, held by hooks) amends one sentence
  of ADR 0010 decision 8; dated Notes in ADRs 0005, 0006, 0007, 0009 and 0010;
  `docs/coordination-design.md` records four answered open points; `docs/openspec-flow.md` has the
  section "The change coordinator: `/devkit change`".

## 0.19.1 — retro of flow-script-checker

- **devkit-openspec** 0.15.1: a test of `guard.test.mjs` refuses a test env that blanks
  `DEVKIT_BRANCH` without also blanking `GITHUB_HEAD_REF` (so a pull-request CI run cannot change a
  fixture's branch), and the one `deliver-check.test.mjs` line that did is fixed. `deliver-check`
  no longer refuses the canonical `openspec/specs/<capability>/spec.md` that `openspec archive`
  writes for each capability the archived change has a spec delta for. The CI snippet
  pins `v0.15.1`.
- **devkit-core** 0.7.1: the plan-readiness review checks that every outcome row of a decision table
  in `design.md` has a scenario in the spec delta; `tdd-implementer` leaves no backup or scratch
  file in the tree.
- Docs/rules: `CONTRIBUTING.md` states the test-environment rule; `openspec/roadmap.md` carries the
  retro's findings into rounds 15 and 25.
## 0.19.0 — the script and the checker

- **devkit-openspec** 0.15.0: the `devkit` and `devkit-lite` schemas declare every stage of the flow
  in order (`flow.json` next to each `schema.yaml`), name roles instead of Claude tools, and start
  every stage file with a one-line stage header. `devkit-lite` now starts with the requirements
  grill, so `/conduct` grills a not-started lite change. `flow-check` reads the headers, OpenSpec's
  status, the task list (less fenced examples) and git, and says which stage passed and which comes
  next, with no AI; `conduct-check` reads the plan files from `flow.json`; the session text names the
  checker and the roles; `deliver-check` exports `currentBranch`, `defaultBranches` and `archiveHeads` so the
  "own branch" rule has one owner. `apply` requires `approval` in `devkit`. Projects re-run `openspec-setup` to
  get the new schemas; open changes finish on today's flow. The CI snippet pins `v0.15.0`.
- **devkit-core** 0.7.0: the plan-readiness reviewer, the verifier and the planner write the stage
  header line.
- **devkit-compozy** 0.1.1: the loop's and the tech-lead's grill wording (the grill runs when the
  schema has a `requirements` artifact).
- Docs: `docs/roles.md`, the flow page (the two schemas, the stage header and `flow-check`, OpenSpec
  2.x), the coordination design's tense. CI installs OpenSpec 2.0.0. Tagged `v0.15.0` after the merge.

## 0.18.2 — the verifier counts its own numbers

- **devkit-core** 0.6.4: `pr-verifier` records only numbers it counted at the verified commit (a
  count, a line range, a total), never one carried from memory, the plan or an earlier evidence file
  (orchestrator-replan retro).
- Docs/rules: `openspec/roadmap.md` gains rounds 25 (review round tooling, the withdrawn
  `review-writer-prompt` returned) and 26 (project setup); `docs/coordination-design.md` records
  both and the project-setup open point; `CLAUDE.md` points at the files holding the version rule.
  No other pack changes version.

## 0.18.1 — the coordination design recorded

- **devkit-openspec** 0.14.2: the pack README's first sentence names OpenSpec as the flow's harness
  and links ADR 0010, and one assertion of `guard.test.mjs` follows ADR 0007's new status. The CI
  snippet pins `v0.14.2`, as two tests of `deliver-check.test.mjs` require of any
  `devkit-openspec` bump.
- Docs/rules: ADR 0010 supersedes ADR 0001 and ADR 0007 (OpenSpec is the harness, driven by a
  roadmap coordinator and a change coordinator as a loop over files), `docs/coordination-design.md`
  holds the design and its build order, `openspec/roadmap.md` lists rounds 14 to 24 and drops the
  follow-ups of rounds 5, 11 and 13, and `openspec/config.yaml` quotes its third design rule so
  OpenSpec stops ignoring the design rules. No other pack changes version; this release is tagged
  `v0.14.2` on its merge commit.

## 0.18.0 — findChangePr's own branch

- **devkit-openspec** 0.14.1: `findChangePr` no longer treats a worktree branch that merely
  resolves to the single active change (`resolveChange`'s last fallback) as that change's own
  branch; the branch's own name must now name the change (exact tail or contained), so a merged
  PR is still found by its body link instead of reported as `none` (compozy-loop-v2 retro). The
  CI snippet pins `v0.14.1`, as two tests of `deliver-check.test.mjs` require of any
  `devkit-openspec` bump.
- **devkit-core** 0.6.3: `review-change` records `git status --porcelain` before stage 1 of a
  review round, and a stage-1 finding whose only evidence is an uncommitted edit that record does
  not show is refuted in stage 2 without a verifier.
- Docs/rules: `openspec/config.yaml` gains a proposal rule (a corrected factual claim names every
  file that repeats it) and two design rules (a sentence saying a test pins a behaviour names that
  test file; an ADR's rejected alternative needs its own ADR before readiness, never a line
  concluding none is needed); `openspec/roadmap.md` records round 12 (compozy-loop-v2) and queues
  round 13's two follow-ups. No other pack changes version; this release is tagged `v0.14.1` on
  its merge commit.

## 0.17.0 — the CompozyOS kit

- **devkit-compozy** 0.1.0: a new pack. `compozy-setup` installs `.compozy/` into a project (four
  role shells, the loop template, `config.toml`, the portable resolver `bin/devkit-kit`), and the
  `screen-design` and `screen-demo` skills back the new roles it calls. Loop v2 adds a design gate
  between the approved plan and implementation (a `screens-check` command gate, skipped for a
  change that declares no screen), a demo step (screenshots in both themes and widths plus a
  journey video, skipped without a `demo_command`), a wait on the pull request's checks with a
  CompozyOS pull-request monitor, and the `ship-change` archive steps and a worktree cleanup after
  the merge. This repository's own `.compozy/` is regenerated from the templates to prove them.
- **devkit-openspec** 0.14.0: `devkit-compozy` joins `PACKS` in `project-settings.mjs`, so
  `openspec-setup --packs devkit-compozy` installs the new pack instead of refusing it
  (`DEFAULT_PACKS` unchanged). The CI snippet pins `v0.14.0`.
- Docs: a new `docs/compozy-kit.md`, the pack row in `docs/conventions.md`, `README.md` and
  `CLAUDE.md`, a pointer from `docs/openspec-flow.md`'s `/conduct` section, and ADR 0009. No other
  pack changes version; this release is tagged `v0.14.0` on its merge commit.

## 0.16.0 — evidence before review

- **devkit-openspec** 0.13.0: `deliver-check` reports `verify` (`pr-verifier` records `evidence.md`) and `fix-defect` before `review`, so a review round never runs on code with missing or stale evidence or a failing criterion; the instructions, skills and docs of the flow follow. The CI snippet pins `v0.13.0`.
- **devkit-core** 0.6.2: the README names evidence before review.
- **devkit-panel** 0.2.1: `Provas` comes before `Revisão` in the ten steps.
- Docs: the flow doc, CONTRIBUTING's release tag rule (a release that changes devkit-openspec's version is tagged on its merge commit) and the CI pin at `v0.13.0`.

## 0.15.0 — retro of panel-conduct-view

- **devkit-core** 0.6.1: the `requirements-grill` skill numbers acceptance criteria `AC-<n>` (with the slug beside) and ends a change with a visible screen in a mock kept in `mock/`; `tdd-implementer` never ticks a `Gate:` task; `pr-verifier` copies each gate part verbatim into its Gates table; the stage-3 writer prompt of the review round names the verdict the round computed (`Verdict: approved` or `rejected`), pinned by a test.
- Docs: CONTRIBUTING's "Testing a mod pack" gains the version-agnostic binary form, live loading of a work-in-progress pack and what the desktop surface draws.

## 0.14.0 — panel: the conducted change

- **devkit-panel** 0.2.0: the pane draws the change this session conducts (its newest `/conduct <id>`, else its own child sessions) with the next step, who acts, the phases, the PR and its checks, the eight delivery items and the phase child sessions, and folds the other changes in progress below it; a press on a child opens it, a filled button shows it is filled, and the band shows the conducted change. The layout is the owner's approved mock: the change with its summary, an `Agora` box, ten `Passos` with where the change stands, the open tasks as `Pendências`, the change's documents, and a second detail pane (Escape or `✕` closes it) for a step, the pending list, a document, another change or an error line; the phase bar, the Delivery group and the Ship button are gone, and a phase marked `owner-run` reads as the owner acting. It calls `$.ui.copy` (`Copiar`, on your press) and `$.ui.scroll` (the document's section index) besides what it called before; nothing is sent. It loads in the npm `claude` too (`userConfig.language.options` and the hooks entry are gone). The round view, `Archived` and the `--change` probe are removed; devkit-openspec 0.10.0 or newer is needed. Read-only, as before.
- Docs: the panel's README and "The panel: devkit-panel" in `docs/openspec-flow.md` are rewritten; CONTRIBUTING says the npm `claude` validates the repository and the pack again but has no `plugin test`.

## 0.13.0 — reviews as a workflow

- **devkit-core** 0.6.0: the `review-change` round runs in three stages (the reviewers in parallel, three `finding-verifier` agents per blocking or important finding, the reviewers writing their own files), as one Workflow script (`review-round.workflow.js`) on the owner's typed turn and with the Agent tool on any other turn or when the tool is missing, through the same rules (`review-round.mjs`: `stage1`, `verify`, `outcomes`, `consolidate`, `check-file`). A new read-only agent, `finding-verifier`; a `### Staged round` paragraph in the six reviewers; `review.md` gains the path, the verified and refuted counts and the notes.
- **devkit-openspec** 0.12.0: an approved review with an undisposed blocking or important finding is `fix-review` in `deliver-check`, not `review`; the `review` rows of `ship-change` and `conduct` run the round through the Workflow tool as `review-change` describes, with the busy mark until its notice. The CI snippet pins `v0.12.0`.
- Docs: ADR 0008, ADR 0001's Note, "The review round" in `docs/openspec-flow.md`.

## 0.12.0 — release-rebase pin

- **devkit-openspec** 0.11.0: a conflict in `docs/openspec-flow.md` that is only the CI pin (pins masked, `git merge-file -p` clean) is `resolve-release-conflict` in `conduct-check` and is resolved by `release-rebase.mjs` at every stop; anything beyond the pin is still blocked in `conduct-check` and exit 2 in `release-rebase.mjs`. After every replay the pins follow the resolved devkit-openspec version. A new error, `cannot set the pin:`, when the base's version cannot be read. `RELEASE_FILE` and ADR 0003's exemption are unchanged. The CI snippet pins `v0.11.0`.

## 0.11.1 — retro of devkit-panel

- **devkit-openspec** 0.10.3: `scripts/check.py`'s language check blanks fenced blocks and backticked spans before scanning (a quoted UI string is a quotation, not prose), pinned by a guard test; the CI snippet pins `v0.10.3`.
- Docs: round 8 of `openspec/roadmap.md` is `release-rebase-pin` (the CI pin collision becomes a change); CONTRIBUTING gains "Testing a mod pack" (the app's bundled binary, the rollout-switch warm-up, how a gate line is read) and the rule to re-read what a change consumes from a sibling after a rebase; a troubleshooting row in `docs/openspec-flow.md` for a conducting session started in another folder.

## 0.11.0 — devkit panel

- **devkit-panel** 0.1.0: a new pack, a Claude Code mod for the desktop app. A side pane over `conduct-check --json` and `deliver-check <id> --json`: the round's changes with their state, next step and actor, the eight delivery items and the linked child sessions (`^<sessionPrefix>[0-9]+$`) of an unfolded row, the other and archived changes by name; a one-line band above the prompt with an `Open` / `Close` button; `/devkit-panel` (`status` prints the pane as text) and the `mcp__devkit-panel__status` tool. The `Conduct`, `Ship`, `Approve` and `Answer` buttons fill the prompt box with the owner's next command and never submit it. Read-only: no session start, no file write, no `prompt.submit`, no schedule beyond its 60 s refresh while the pane is open. It runs the repository's own `plugins/openspec/hooks/` in the devkit repository, else the `devkit-openspec` installed at project scope (user scope as the fallback). `userConfig.language` (`pt-BR` by default, `en`) selects its texts.
- **devkit-openspec** 0.10.2: `openspec-setup --packs` accepts `devkit-panel` (`PACKS` of `project-settings.mjs` lists it; `DEFAULT_PACKS` unchanged); the CI snippet pins `v0.10.2`.
- Docs: the pack row in `docs/conventions.md`, "The panel: devkit-panel" in `docs/openspec-flow.md`, `plugins/panel/README.md` and `docs/catalog.md`; `scripts/gen-catalog.py` lists the pack. No change to devkit-core.

## 0.10.1 — retro of conduct-one-change

- **devkit-core** 0.5.3: `commit-and-pr` opens the PR with `--body-file -` (the body as a heredoc on stdin), never `--body -`.
- **devkit-openspec** 0.10.1: the Auto-fix line says `/conduct <id>` (or `round <n>`); the CI snippet pins `v0.10.1`.
- Docs: ADR 0001's note names the single change and ADR 0007.

## 0.10.0 — one change on request

- **devkit-openspec** 0.10.0: `conduct-check --change <id>` restricts the report to the one change the owner names, with the same engine and row, and never reads the roadmap (`--round` does not combine with it, exit 3). A missing change is exit 3 with a prefix (`no change <id>:`, `change <id> has a worktree without a folder:`, `change <id> is on another branch:`). The JSON stays version 2 with `mode`, `change` and `unfinished` as additive fields.
- `/conduct` has three argument forms: `<id>` conducts exactly that change, `round <n>` is the explicit round mode, and a bare `/conduct` lists the open ids and asks, never sweeping. Before a change runs on a turn the owner typed, unfinished work in its worktree (uncommitted product paths, half-done phases) is reported and goes on only on the owner's own message. A missing change is created only after the owner confirms the id and the schema.
- Docs: ADR 0007 records one change on request and amends ADR 0006; round 7 of `openspec/roadmap.md` is this change; the CI snippet pins `v0.10.0`.

## 0.9.1 — retro of conduct-sessions

- **devkit-openspec** 0.9.1: the `ship-change` `commit` row names what to stage (`next.paths` plus every other modified or untracked file under `openspec/`).
- Repo: `scripts/check.py` requires a CHANGELOG heading for the marketplace version, pinned by a guard test.
- Docs: CONTRIBUTING notes updating the installed pack before dogfooding.

## 0.9.0 — phases as child sessions

- **devkit-openspec** 0.9.0: `conduct-check --json` is version 2 (**BREAKING** for consumers of the JSON: the `wake` field is removed, `version` is 2). In `host: app`, a change whose next step is `implement` carries `next.actor: "session"` and a `session` descriptor (title, name, cwd, branch, phase, brief, background), and every change row carries `sessionPrefix`; in `host: cli` the subagent actor is unchanged.
- `/conduct` starts one child session per phase in the change's worktree (`start_session` with `wake_when_done`), never a subagent in its place. A refused start ends that change's run as `waiting for the owner: start session <id> phase <n>`. Only the owner's typed `/conduct` is the go-ahead; a continuation turn after a child's end starts the next phase. Children join a sidebar group named after the change and are archived when the phase's gate is ticked. There is no session cron (the first run after the upgrade deletes a `/conduct` cron left by 0.8.0); waits on GitHub are one capped watch plus the app's PR Auto-fix.
- Docs: ADR 0006 records phases as child sessions and supersedes ADR 0005; ADR 0001 points to it; round 6 of `openspec/roadmap.md` is this change; the CI snippet pins `v0.9.0`.

## 0.8.0 — conduct rounds

- **devkit-openspec**: the `conduct` skill conducts every change of the current `openspec/roadmap.md` round from creation to archive. `conduct-check` (read-only, `--json`) computes each change's next step, who does it and whether the session should wake itself later; independent changes run their steps in parallel git worktrees (at most three at once, as background subagents), and a change with `after:` plans early and waits for its dependency's archive. `release-rebase` resolves release-file conflicts (versions, CHANGELOG, catalog) by rule, in the change's worktree. `/conduct round <n>` starts at a named round.
- The hooks are worktree-aware: the root comes from the edited file or from a command's own `cd`, not only from the session's folder, and the opt-in check applies to each target root.
- `approval.md`: the owner's recorded plan approval, written only by the main session from the owner's own message. `deliver-check` gains the `stop-plan-approval` stop for a `devkit` change not yet started whose readiness is APPROVED but has no current approval; a change with a ticked task is unaffected.
- Docs: ADR 0005 records parallel step subagents and a session wake-up (every 20 minutes) as an exception to ADR 0001; round 5 of `openspec/roadmap.md` is the dogfood round; the CI snippet pins `v0.8.0`.

## 0.7.1 — retro of devkit-opt-in

- **devkit-core** 0.5.2: `tdd-implementer` stops a hung command by its own PID only, never `pkill`/`killall` by pattern.
- **devkit-openspec** 0.7.1: the `devkit` schema's Request line says how to quote a request in another language (faithful translation marked "(translated from <language>)").
- Docs: the CI snippet pins `v0.7.1`; `docs/migrate-to-project-scope.md` items 3 and 4 keep the first backup (`cp -n`) and write through a temporary file, so they are safe to run twice; a test pins both.

## 0.7.0 — devkit per project

- **devkit-openspec** (BREAKING): the hooks (`session`, `edit`, `bash`) act only in projects whose `openspec/config.yaml` selects the `devkit` or `devkit-lite` schema; everywhere else they are silent, destructive git included. `ci` is unchanged. `install-schemas.sh` with no argument now installs into the current project (`--user` for machine-wide, the old default). New `project-settings.mjs` writes the project's `.claude/settings.json` opt-in; `openspec-setup` runs it and installs the schemas into the project.
- **devkit-core** 0.5.1, **devkit-design** 0.1.1, **devkit-stack** 0.1.1, **devkit-ai-engineering** 0.1.1: the READMEs install with `claude plugin install <pack>@devkit --scope project`.
- Docs: ADR 0004 records devkit as opt-in per project; `docs/migrate-to-project-scope.md` removes the old user-scope install from a machine, item by item; `scripts/check.py` refuses a `plugin install` line without `--scope project`; this repository opts in through its `.claude/settings.json`; the CI snippet pins `v0.7.0`.

## 0.6.0 — archive after merge

- **devkit-openspec**: after a change PR merges, `deliver-check` and `ship-change` go on to the archive steps (`retro`, `stop-retro-answers`, `archive`, `tick-roadmap`, `apply-proposals`, `open-archive-pr`, `archive-pr-ready`, `stop-archive`, `archived`): the owner answers each retro proposal, and the archive lands through a PR on `chore/archive-<id>` that GitHub auto-merges in `merge` mode (a file the owner did not approve stops the run). The guard hooks and `--ci` never select another change from an archive branch, so the archive PR passes `devkit-reviews`. In `pr` mode a merged PR now leads to the archive steps instead of `blocked: item 5`, and `merged` is no longer a final `next.step`.
- **devkit-core**: `retro` writes proposals in a format `deliver-check` reads (exact paths, `None.`, `Answer:` and `Applied:` lines); `commit-and-pr` gains the archive call; `tdd-implementer` gains the apply-proposals call.
- Docs: ADR 0003 records auto-merging the archive PR without 8/8, ADR 0002 notes round 3 has no bypass; the CI snippet pins `v0.6.0`.

## 0.5.1 — auto-merge retro

- **devkit-core**: `adr-reviewer` cites ADRs by repo-root path in backticks instead of relative links, which broke when a change folder was archived.
- Docs: ADR 0002 notes that GitHub records an auto-merge under the identity that enabled it; CONTRIBUTING asks to amend `design.md` when a readiness note is resolved differently.

## 0.5.0 — auto-merge

- **devkit-openspec**: new `merge` ship mode (with `merge_method`): at 8/8 `ship-change` enables GitHub auto-merge pinned to the checked head and disables it when the contract drops; `deliver-check` gains the merge steps and a `--ci` mode (the `devkit-reviews` check); new `merge-setup.mjs`, the `devkit-reviews` workflow template and the read-only-by-default `github-setup.mjs` in `openspec-setup`. `guard.mjs ci` now runs the same stale-aware check: it needs `deliver-check.mjs` beside it, the full history and the PR head checked out.
- **devkit-core**: `commit-and-pr`, `review-change` and the README say the merge is the owner's, or GitHub's in `merge` ship mode; `commit-and-pr` itself still never merges.
- Docs: ADR 0002 records merging without the owner by opt-in; the CI snippet and workflow template pin `v0.5.0`.

## 0.4.0 — ship modes

- **devkit-openspec**: new `ship-change` skill drives one approved change to a ready PR from your own session, configured by an optional `ship` key in `openspec/config.yaml`; new `deliver-check` module (JSON contract) computes the next step from the repository and GitHub; `guard.mjs` exports its checks for reuse.
- **devkit-core**: reviewers, `pr-verifier`, `commit-and-pr`, `tdd-implementer` and `review-change` gain the output formats (`Commit:` line, gates table, commit-only mode) that `deliver-check` parses.
- Docs: ADR 0001 records why coordination is allowed but a harness is not; the CI snippet pins `v0.4.0`.

## 0.3.0 — rounds without an orchestrator

- **devkit-openspec**: optional `openspec/roadmap.md` groups changes into rounds (`## ` headings, `- [ ] <change-id> (after: ...)` lines). The session hook prints the current round, `done/total` and each pending change's state (`not started`, `open`, `waiting on ...`, `archived, tick it`), with or without an active change. It reports only; no gate reads it. The setup template's archive guidance now ticks the line.

## 0.2.0 — lighter by default

A full-flow run on a one-function change took over an hour, mostly in review loops on Opus with mutation testing. Now:

- **devkit-openspec**: `devkit-lite` is the default schema in the project template and accepts an optional spec delta; the full `devkit` flow is for new capabilities, contract or data-model changes, sensitive areas, hard-to-revert or ambiguous changes. Full-flow tasks use as few phases as the work needs. The hooks follow `cd` inside a command and skip paths built from variables, fixing two false positives.
- **devkit-core**: reviewers and `plan-readiness-reviewer` run on Sonnet. Every reviewer has a Budget section (depth scaled to the diff, test suite at most once, re-review limited to previous findings). `test-coverage-reviewer` reads tests to judge seams and runs mutations only on request. `review-change` re-runs only reviewers that rejected, and `nit`s never trigger a round.

## 0.1.0 — first release

- **devkit-core**: 13 agents (`codebase-researcher`, `change-planner`, `plan-reality-auditor`, `plan-readiness-reviewer`, `tdd-implementer`, six reviewers, `pr-verifier`, `commit-and-pr`) and 8 skills (`requirements-grill`, `plan-readiness-review`, `review-change`, `test-and-coverage`, `test-driven-development`, `systematic-debugging`, `commit-message-guidelines`, `retro`).
- **devkit-openspec**: `devkit` and `devkit-lite` schemas for OpenSpec 1.16; hooks that give each gate file one writer (by subagent type), gate product code on an independently approved readiness and on the `tdd-implementer` agent, gate `gh pr create` on approved reviews plus evidence, and refuse destructive git; a `ci` mode for the same gates in CI; `openspec-setup` skill; `openspec-validator` agent.
- **devkit-design**: four DDD design phases plus `ddd-strategic-design`.
- **devkit-stack**: `postgres`, `neon-postgres`, `react-performance`, `vitest`, `saas-multi-tenant`, `threat-model`.
- **devkit-ai-engineering**: `llm-evaluation`, `multi-agent-patterns`, `agent-tool-design`, `agent-friendly-cli`, `context-compression`, `skill-scanner`.
