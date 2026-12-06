<!-- devkit-stage tasks result=passed attempt=2 commit=28c52862961a89b589aa290026ca4147105ac1c2 -->
# Tasks

Change: `overlap-mediator` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md` with its Decisions 1 to 5, `requirements.md`, `release.md`, the spec delta
`specs/roadmap-conductor/spec.md`). Plan base: `17cae069`; revised after review round 1 at
`28c52862` (phase 3, approved by delegation of the owner to the coordinator, session message of
2026-12-06). Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-13). H-6, H-7, H-8,
H-11 and H-12 state the design after the revision; phases 1 and 2 built the first form (the map in a
run-file field), and phase 3 moves it.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
name, field, rule and test is fixed below; a case the plan does not settle stops the task and goes to
the conducting session. Tests come first in every task (test-first: write the test, see it fail for
the reason the task names, then the code). No task bumps a version, edits a `CHANGELOG.md` line or a
CI pin, or writes or numbers an ADR: `release.md` carries the release. `docs/adr/0044-helper-conductor.md`
and `CLAUDE.md` are never edited. No message key is added to `MESSAGES` of
`plugins/openspec/hooks/change-loop.mjs`, and `PACKS` there is not edited. Every check reads the
working tree (`git diff origin/main`, `git status --short`), never a commit. End every task with
`git status --short`.

**Suite rules on this machine (every task and every brief that runs a test).** Run `df -h /` first.
Run no suite file at all while `/var/tmp/devkit-suite/whole-suite.lock` exists, and look again after
each run. Start a run only when the 1-minute load (`sysctl -n vm.loadavg`, first number) is under 8.
Run every suite command prefixed `env TMPDIR=/var/tmp/devkit-suite` and with `--concurrency=3`, as a
background command of the tool, never with a shell `&`. No whole-suite run (no
`node scripts/test-suite.mjs` without `--own-files` or a file argument). "Run alone" means
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 <file>`. The gate tasks
write their command without the prefix and the flag; the run adds both. In a conducted run every test
command goes through the run's `test-run` as the brief says. Each gate part is its own `pass` row in
`evidence.md`, copying the run's `selected` lines and its `suite:` line.

| AC | Tasks |
| --- | --- |
| AC-1 `two-overlap-one-mediator` | 2.1, 2.3, 2.5, 2.8, 3.1, 3.2, 3.5, 3.6 |
| AC-2 `no-overlap-no-mediator` | 2.1, 2.3, 2.5, 2.8, 3.5, 3.6 |
| AC-3 `mediator-read-only` | 2.4, 2.5, 2.8, 3.5 |
| AC-4 `map-in-run-file` (read as the overlaps file beside the run file, `proposal.md`) | 2.2, 2.3, 2.8, 3.1, 3.2, 3.5, 3.6 |
| AC-5 `shared-edit-set-helper` | 1.1, 1.2, 2.3, 3.1 |
| AC-6 `approval-untouched` | 1.2, 2.3, 2.5, 2.6, 2.8, 3.1, 3.5 |
| AC-7 `docs-and-spec` | 2.6, 2.7, 2.9, 3.3, 3.6 |

## The how

**H-1 The plan reader, `planOf(start, id)`** (new, `roadmap-loop.mjs`, in the section of the sibling
order after `pathsOfTasks`). Returns `{ tasks, specs }`: `tasks` the text of the change's `tasks.md`
(`locateChange(locate(start, id).root, id)?.dir`, as `siblingsCmd`'s local `tasksOf` does today), or
`null` when the folder or the file cannot be read; `specs` the list `{ capability, text }` of every
`specs/**/spec.md` under the change folder, `capability` the folder path between `specs/` and
`/spec.md`, sorted by capability; `[]` when `tasks` is `null` (a plan is read only once its `tasks.md`
is written). It is the only function of the module that reads a change's `tasks.md`; `siblingsCmd`'s
`tasksOf` goes.

**H-2 The edit sets, `editSetsOf({ tasks, specs, main, keys })`** (new, exported, pure but for the
`existsSync` that `pathsOfTasks` already does). Returns
`{ paths, functions, requirements, tests, keys }`, each sorted and unique; all five empty when
`tasks` is `null`. The backtick scan is the one `pathsOfTasks` does today, moved to a private
`backtickTokens(line)` that both call: an unclosed backtick ends its line's scan, and a trailing
`:<n>` or `:<n>-<m>` is cut. Order: `paths` keeps the order `pathsOfTasks` gives it (tasks order, then the `#` path parts), so the
siblings line and its tests read as before; the other four sets are sorted. Fenced blocks of `tasks.md` are read as any other line, as today.

- `paths`: `pathsOfTasks(tasks, main)`, plus the path part of every `<path>#<name>` token that the
  path rule of `pathsOfTasks` accepts.
- `functions`: a token `<path>#<name>` (the path accepted as above, `<name>` matching
  `^[A-Za-z_$][\w$]*$`) gives `<path>#<name>`; a token `<name>()` gives `<p>#<name>` for each path `<p>`
  of the same line whose name ends in `.mjs`, `.cjs`, `.js`, `.py` or `.sh`; a `<name>()` on a line with
  no such path gives nothing.
- `requirements`: in each spec text, every line `### Requirement: <name>` and every line
  `- FROM: ` followed by a backticked `### Requirement: <name>`, outside fenced blocks, gives
  `<capability>: <name>` (the name trimmed). A line starting with three backticks opens or closes a fence;
  every line after a fence that is never closed is ignored.
- `tests`: the `paths` whose name ends in `.test.mjs` or `.test.js`, or whose file name matches
  `^test_[^/]+\.py$`.
- `keys`: every token equal to a key of `keys` (the caller passes `Object.keys(MESSAGES.en)`, imported
  from `./change-loop.mjs`).

**H-3 `siblings` on the edit sets** (`siblingsCmd`, rewritten). Mine and each other queued change's
sets come from `editSetsOf(planOf(...))`. A queued change other than `<id>` is listed when it shares
an entry of any of the five sets, as
`{ change, paths, functions, requirements, tests, keys }`, each list holding the shared entries in the
order of `<id>`'s sets. The line keeps its form and its 200-character cut; its items are
`[...paths, ...functions, ...requirements, ...keys]` (a test file is already a path), the first item
shown and `+<k> more` counting the others. With only shared paths the output's `paths` and the line are
those of today. `siblingsCmd` reads nothing of the run file but `queue`, and never the overlaps file; the order
is `--order`, else the default rule.

**H-4 The groups, `overlapGroups(sets)`** (new, exported, pure). `sets` is
`{ <id>: { functions, requirements, tests, keys } }`. Two ids are joined when they share an entry of
any of those four sets (not `paths`); groups are the joined components of two or more ids. Returns
`[{ key, members, shared }]`, `members` sorted, `key` = `members.join('+')`, `shared` the four sets'
entries held by two or more members, groups sorted by key.

**H-5 A member that left, `memberLeft({ hold, folder, tasks, part })`** (new, exported, pure): true
when `hold` is `archived` or `skipped`, when `folder` is false (no change folder found), when `tasks`
is false (no `tasks.md`), or when `part` is `close` (the change's next stage is its retro: its pull
request merged). The command gives `part` as `partOfStage(locate(start, id), id, action.stage)` of
`nextAction(start, id, { env: ctx.env, lang, gh: ctx.gh, openspec: ctx.openspec })`, computed only for
ids whose sets share an entry with another id; an id `nextAction` throws for has `part` `null`.

**H-6 The overlaps file** (`plugins/openspec/hooks/run-file.mjs`; revised after review round 1). The
run file holds no overlap field: `emptyRun` and `readRun` carry exactly the closed list of ADR 0013
decision 4 with its helper-conductor Note (ADR 0044 decisions 8 and 13), 26 fields: `version`,
`session`, `places`, `stopping`, `asking`, `inflight`, `declared`, `announced`, `starting`, `held`,
`holding`, `placed`, `updatedAt`, `occupied`, `queued`, `anyway`, `waits`, `task`, `ended`, `queue`,
`claims`, `holds`, `ownerWaits`, `train`, `capacity`, `liveChecked`; `overlaps: {}`, its comment and
the `parsed.overlaps` lines of `readConductor` go, so a run file an earlier build wrote with an
`overlaps` key is read without it (and the next `updateRun` writes it without it). The map lives in
the overlaps file, in the run file's folder, through three new exports of `run-file.mjs`, the
module that is its one reader and writer:
- `overlapFilePath(runFile)`: `join(dirname(runFile), base)`, `base` the run file's base name with its
  leading `roadmap-run` replaced by `roadmap-overlaps` (`roadmap-run.json` gives `roadmap-overlaps.json`,
  `roadmap-run-<name>.json` gives `roadmap-overlaps-<name>.json`); a base name that does not start with
  `roadmap-run` throws an `Error` naming it. The name holds no `roadmap-run-` prefix, so `runFiles`
  (`^roadmap-run-(.+)\.json$`) and `localRunFiles` of `guard.mjs` never list it as a run.
- `readOverlaps(file)`: `{ <key>: entry }`, each entry of the file's `overlaps` object kept through the
  private `overlapEntryOf(key, value)` (unchanged from phase 2: an object whose `members` is an array of
  two or more distinct change ids (`isChangeId`), sorted, whose `join('+')` equals `key`; whose
  `fingerprints` has exactly the members as keys, each value matching `^[0-9a-f]{16}$`; whose `map` is a
  string of at most 4000 characters; whose `at` is a string or null); `{}` when the file is missing or
  cannot be parsed, when it is no object, or when its `overlaps` is no object.
- `updateOverlaps(file, change, { times, sleep } = {})`: `mkdirSync(dirname(file), { recursive: true })`,
  then `withLockFile` (imported from `./change-loop.mjs`, beside `LoopUsageError`: the one lock
  mechanism, no second copy) with `lock: runLockPath(file)` (`roadmap-overlaps.lock` or
  `roadmap-overlaps-<name>.lock`), `...times` (the caller passes `LOCK` of `roadmap-loop.mjs`, the run
  file's wait, so the timings are one constant), `sleep`, and `timeout: () => new LoopUsageError('the
  overlaps file is locked by another call')` (exit 3). Under the lock: `map = readOverlaps(file)`,
  `next = change(map) ?? map`, written as `{ version: 1, overlaps: next, updatedAt: <ISO time> }`
  (`JSON.stringify(…, null, 2)` and a newline) to `${file}.${process.pid}.tmp`, then renamed over `file`;
  on an error the temporary file is removed (`rmSync(…, { force: true })`) and the error thrown, as
  `updateRun` does. Returns `next`.
Only `overlapState`, `overlapsCmd` and `overlapRecordCmd` of `roadmap-loop.mjs` call `readOverlaps`
and `updateOverlaps`; nothing else of the repository reads or writes the overlaps file. A member's
fingerprint is the first 16 hexadecimal characters of the SHA-256 of
`JSON.stringify([functions, requirements, tests, keys])` of its sets (`fingerprintOf(sets)`, exported
from `roadmap-loop.mjs`; `createHash` from `node:crypto`), unchanged.

**H-7 `overlaps --change <id> [--lang <l>] [--load-limit <p>]`** (`overlapsCmd`, new). Reads the
queue of `runFileOfChange(start, id)`, each queued id's sets (`planOf` and `editSetsOf`, the same calls
as H-3), drops the ids `memberLeft` says left, and builds `overlapGroups` (all in `overlapState`,
which reads the queue and holds with `readRun(runFileOfChange(start, id))` and the map with
`readOverlaps(overlapFilePath(<that run file>))`, and writes nothing). The entries to drop are
`staleOverlaps(map, groups)` (new, exported, pure, in the sibling-order section): the keys, sorted, of
the entries whose key is no current group's key and that no current group without an entry of its
own (`!Object.hasOwn(map, group.key)`) holds two or more members of. An entry a changed group still
needs is so kept as that group's `prior` until `overlap-record` writes the group's own entry (review
round 1, F2). When `staleOverlaps` gives one or more keys, `updateOverlaps(<overlaps file>, (cur) =>
…, { times: LOCK })` deletes the keys `staleOverlaps(cur, groups)` gives on the map read under the
lock; with none, the command writes nothing (no overlaps file is created). It writes nothing else.
Prints `{ version: 1, change, groups, removed }`, `removed` the deleted keys and `groups` only the
current groups whose members include `<id>`, each
`{ key, members, shared, edits, mediate, why, moved, prior }`: `edits` maps each member to its four
sets; with an entry of the same key, `mediate` is true and `why` `moved` when a member's fingerprint
differs from the entry's (`moved` those members, `prior` the entry's map), else `mediate` false,
`why` null, `moved` `[]`, `prior` the entry's map; with no entry of that key, `prior` is the map of the
first entry (by key) of the map as read, other than a current group's own entry, that shares two or
more members with the group, `why` `moved` and `moved` the members not in that entry or whose
fingerprint differs, else `why` `new`, `moved` `[]`, `prior` null; `mediate` is true in both cases.
An `<id>` not in the queue prints `groups: []`. A missing `--change` or a stray word exits 3 with the
usage. The run file is never written by `overlaps`.

**H-8 `overlap-record --change <id> --group <key> --file <path> [--lang <l>] [--load-limit <p>]`**
(`overlapRecordCmd`, new). Exits 3 with a `LoopUsageError` naming the cause, and writes nothing, when
the file cannot be read, is blank, holds more than 4000 characters, or its last non-blank line is not
exactly `Outcome: mediated`, or when `<key>` is not the key of a current group (recomputed as H-7, with
no deletion) whose members include `<id>`. Else, through `updateOverlaps(<overlaps file>, (cur) => …,
{ times: LOCK })`, writes `cur[<key>] = { members, fingerprints, map, at }` (the current members, each
member's current fingerprint, the file's text without its last non-blank line and trimmed, and the
time), then deletes from `cur` the keys `staleOverlaps(cur, groups)` gives, so the entry this group
superseded goes once its new map is in, and an entry another changed group still needs stays. The run
file is never written by `overlap-record`. Prints `{ version: 1, change, group, recorded: true }`
(unchanged). No reply text and no message key is added: a refusal's reply is the existing
`request-unreadable`.

**H-9 The hand-off lock** (`conductedAgent`, `roadmap-loop.mjs`). A new constant
`MEDIATOR = 'devkit-openspec:overlap-mediator'` beside `RESEARCHER`; right after the researcher's
line, `subagent_type` equal to `MEDIATOR` or to `overlap-mediator` returns `allow('mediator', change)`,
with no `inflight` entry. It comes after the typed-session, claim, brief and other-change checks, so
each of them still refuses first; `devkit-core:overlap-mediator` falls through to `handOffFor` and is
refused `not-a-role`. The mediator's stop goes through `roadmapSubagentStopDecision` unchanged: its
role has no stage file, so `subagentStopFor` allows it (`no-stage-file`), and a mediator that ends
with no usable reply blocks nothing (Decision 5).

**H-10 The agent file** `plugins/openspec/agents/overlap-mediator.md`. Frontmatter: `name:
overlap-mediator`; `description:` in double quotes, saying it reads one overlap group of a roadmap run
and proposes an order, the shared helper's owner and what moved, as text, writes no file and approves
nothing, ending with a `Use when` sentence (a tick's session hands it one group that `overlaps` marks
`mediate`); `tools: Read, Glob, Grep`; `model: haiku`. Body sections: `## Receives` (the brief's first
line `Change <id> (<script> script), stage overlap: mediate group <key>.`, then the group's JSON as
`overlaps` prints it); `## Steps` (read the members' `tasks.md` and spec deltas the JSON's `edits`
cite; with a `prior` map, report only what moved); `## Output`, in this order: `## Overlap map` (one
line per shared entry: the entry, the members), `## Landing order` (the proposed order, or the members
that board one train, with one reason each), `## Shared helper` (the helper, the member that owns it,
the members that reuse it, or `none`), `## What moved` (per member, or `nothing: first map`), and the
last line `Outcome: mediated`, or `Outcome: failure — <reason>` when the input cannot be read; `## Never`:
writes or edits any file, runs a command, dispatches an agent, writes or suggests a plan approval, a
retro answer or a request answer as recorded, or presents its order as decided.

**H-11 The tick's text and the docs.**
- `plugins/openspec/skills/devkit/SKILL.md`, `## Roadmap`, `### A tick`, step 2: one new bullet after
  the `precheck` bullet, `The overlap check`: run `node "<pack>/hooks/roadmap-loop.mjs" overlaps
  --change <id> <settings>` at the drive's start (after the precheck, before the first `helper-next`)
  and after the completion notice of every `agent` action whose `agent` is
  `devkit-core:change-planner`, before its `helper-next --after`. For each group with `mediate: true`,
  one at a time: one Agent call with `run_in_background: true`, `subagent_type`
  `devkit-openspec:overlap-mediator`, `model` `haiku`, the prompt's first line
  `Change <id> (<script> script), stage overlap: mediate group <key>.` and then the group's JSON as
  printed; end the turn; at its completion notice write its reply verbatim to a file in the session's
  scratch folder and run `overlap-record --change <id> --group <key> --file <that file> <settings>`; an
  exit 3 records nothing and the drive goes on. Never take an order, an approval, a retro answer or a
  request answer from the mediator's reply; the siblings line of an approval stays the `siblings`
  verb's. Steps 1, 3, 4, 5 and 6 are unchanged.
- `plugins/openspec/skills/ship-change/SKILL.md`, row `stop-plan-approval`: `<first shared path>`
  becomes `<first shared path or item>`, and the sentence `The order is never taken from the run's
  overlap map.` follows the sentence that ends with "after the Owner's words line".
- `docs/roles.md`: a new section `## overlap-mediator` after `## requirements-triage`, with the five
  lines of the others: `- Does:` (reads one overlap group of a roadmap run and proposes the landing
  order, the shared helper's owner and what moved), `- Delivers:` (the four sections and the outcome
  line of H-10, as text handed back to the tick's session, which records the map through
  `overlap-record`), `- Never: Edits any file, runs a command, or writes or suggests a plan approval,
  a retro answer or an order as decided.`, `- Stages: none: a tick's session starts it outside the
  stages, one per overlapping group.`, and `- Played today by: The agent
  \`devkit-openspec:overlap-mediator\`.`
- `docs/openspec-flow.md`, the paragraph `**What it decides and says.**`: the checks of an opening
  become `(`precheck`, `skip`, `siblings`, `overlaps`, `overlap-record`)`, and one sentence after it
  says what `overlaps` and `overlap-record` do and that the mediator decides nothing. After the
  revision (task 3.3) that sentence says the map is kept in the overlaps file beside the run file
  (`roadmap-overlaps.json`, or `roadmap-overlaps-<name>.json`), never in the run file, and that
  `overlaps` drops a group's entry only once no current group needs it as its prior map; it no longer
  says "the run file's entry".
- Checked for the revision and left as they are (none says the map is in the run file): the tick
  bullet of `plugins/openspec/skills/devkit/SKILL.md`, the `stop-plan-approval` row of
  `plugins/openspec/skills/ship-change/SKILL.md` ("the run's overlap map", pinned by the AC-6 text
  test), the `hooks/roadmap-loop.mjs` row of `plugins/openspec/README.md`, `## overlap-mediator` of
  `docs/roles.md`, and `plugins/openspec/agents/overlap-mediator.md`.
- `plugins/openspec/README.md`, the `hooks/roadmap-loop.mjs` row: the same two verbs in its list of
  the checks of an opening. The agents table of that README and `docs/catalog.md` are written only by
  `python3 scripts/gen-catalog.py`.

**H-12 What this change edits, for the order of siblings on the same files.**
`roadmap-run-preopens-sessions` is in flight on `roadmap-loop.mjs`. Here, in
`plugins/openspec/hooks/roadmap-loop.mjs`: the header comment (the list of the conductor's verbs);
the `import` from `./change-loop.mjs` (adds `MESSAGES`) and a new `import { createHash } from
'node:crypto'`; `USAGE`; `conductedAgent` and a new `MEDIATOR` constant; `pathsOfTasks` (its scan
moved to `backtickTokens`, its result unchanged); `siblingsCmd`; `main` (two dispatch lines for
`overlaps` and `overlap-record`); new `backtickTokens`, `planOf`, `editSetsOf`, `fingerprintOf`,
`overlapGroups`, `memberLeft`, `overlapState`, `staleOverlaps`, `overlapsCmd`, `overlapRecordCmd`, all
in the sibling-order section; the import from `./run-file.mjs` (adds `overlapFilePath`,
`readOverlaps`, `updateOverlaps`). `updateRun` and `LOCK` are read, not edited. In
`plugins/openspec/hooks/run-file.mjs`: the `node:fs` import (adds `mkdirSync`, `writeFileSync`,
`renameSync`, `rmSync`), the import from `./change-loop.mjs` (adds `withLockFile`), and new
`overlapEntryOf`, `overlapFilePath`, `readOverlaps`, `updateOverlaps`; after the revision `emptyRun`
and `readConductor` are back to their text on `origin/main`. Nothing else of `tickCmd`, `helperNext`,
`helperEnd`, `sweepRun` or the board is edited.

**Tests this change alters (searched by output, field and key names: `siblings`, `pathsOfTasks`,
`- Siblings:`, `first shared`, `liveChecked`, `emptyRun`, `Played today by`, `roles.md`).**
- `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`: `conductor AC-17 siblings: a queued
  change that names a path of this change's tasks is listed with the shared paths, and the approval
  line is given` (its `deepEqual` of `out.siblings` gains the four empty lists; the lines unchanged);
  `conductor AC-16 rows: stop-plan-approval names the request summary, the delegated words of the
  sweep, the siblings line and the one exception` (its regex reads `<first shared path or item>`).
- `plugins/openspec/hooks/roadmap-loop-followups.test.mjs`: altered in phase 2 (`UPFRONT` of `followups
  AC-8 next: start anyway starts what is held now, and a change ready later is held and said again`
  gained `overlaps`; `followups AC-3 run file: every field the run file holds is named in ADR 0013
  decision 4 ...` gained an `OWED = ['overlaps']` exemption), and returned to its text on
  `origin/main` in phase 3 (H-13): after the revision this change does not alter it.
- `scripts/test-map.json` key `docs/roles.md` lists only `roadmap-overlaps.test.mjs`: the test-map hub-links
  test (`test-map-hub-links AC-1 ...`) refuses a document key that lists a slow test, so the slow readers of
  `docs/roles.md` (`flow-check`, `change-loop-compozy`, ...) are left out of the key.
- `plugins/openspec/hooks/test-suite.test.mjs`: `fast-suite AC-8 the repository's map gives each hook
  script its direct entry` (its literal `DIRECT_ENTRIES['roadmap-loop.mjs']` gains `'roadmap-overlaps'`,
  because the new test file is a `direct` entry of that script).

**Tests that pin what this change keeps, run unchanged.** In `roadmap-loop-conductor.test.mjs`:
`conductor AC-17 siblings: a missing tasks.md names no path, an unclosed backtick ends its line's scan,
and a word that is no path is not one`, `conductor AC-17 siblings: the line is cut at 200 characters`,
`conductor AC-17 siblings: deliver-check answers the same for an approval with and without the
Siblings line`, `conductor AC-4 run file: emptyRun carries the conductor fields and readRun keeps an
entry only when it is whole and of the right type`, `conductor AC-4 run file: a broken run file reads
as emptyRun and the tick verb reads no-task from it`, the three `conductor locks agent:` tests, and
`conductor skill tick: the tick part runs tick, carries out its output and drives one claimed change
with helper-next, in the background, ending the turn after each hand-off`. In
`change-loop-guard-modes.test.mjs`: `change-loop lock agent: the accepted packs are the ones
docs/roles.md names` (passes because `PACKS` gains no key: a named role outside every script is not
checked against `PACKS`). In `flow-check.test.mjs`: `flow-check AC-2: the role document covers every
role`. No test renders every message key: no key is added.

**The new test file** `plugins/openspec/hooks/roadmap-overlaps.test.mjs` builds its worlds with
`projectWith`, `put`, `cmd`, `FLAGS`, `jsonOf`, `git` and `fakeGh` of `test-fixtures.mjs`, the `lk*`
helpers, `BRIEF` and `PLANNER_TYPE` of `roadmap-loop-fixtures.mjs`, and a run file written as the
conductor tests' `lockRun` does (copied locally); no fixtures module is edited. Its first lines name
its invariant, its layer (the roadmap loop's overlap check, its run-file field and the tick's lock)
and its suite (roadmap-loop), as the other test files do. After the revision its layer reads "the
roadmap loop's overlap check, its overlaps file beside the run file and the tick's lock".

**H-13 The rework after review round 1, test by test.** Searched mechanically on the branch at
`28c52862` (`grep -n overlaps` on the hook tests, then by the names of the run-file reads `runOf(`,
`readRun(`, `emptyRun(`, and `grep -n "run file"` on the documents the change edits): 51 mentions in
`plugins/openspec/hooks/roadmap-overlaps.test.mjs`, `roadmap-loop-followups.test.mjs:410` (`UPFRONT`)
and `:616-618` (`OWED`), and one sentence of `docs/openspec-flow.md`. `test-suite.test.mjs` names only
the direct entry `'roadmap-overlaps'` and is unchanged; `scripts/test-map.json` is unchanged (no test
or script file is added or moved: `roadmap-overlaps.test.mjs` is already listed under
`plugins/openspec/hooks/run-file.mjs` and, in `files` and `direct`, under
`plugins/openspec/hooks/roadmap-loop.mjs`). What each becomes, in `roadmap-overlaps.test.mjs` unless
named:
- Helpers. The import from `./run-file.mjs` adds `overlapFilePath` and `readOverlaps`; the import of
  `roadmap-loop.mjs` gives `updateRun`, `LOCK` and `staleOverlaps`. The local helper `readOverlaps`
  (the run-file section) is renamed `overlapsRead(overlaps)`: it writes `{ version: 1, overlaps }` to
  `overlapFilePath(runFilePath(root))` and returns `readOverlaps` of that file. `siblingWorld(files,
  queue, extra)` writes `extra.overlaps`, when given, to the overlaps file and the rest of `extra` to the
  run file. `overlapWorld(plans, { holds, overlaps })` writes the run file with no `overlaps` key and,
  when `overlaps` has an entry, the overlaps file `{ version: 1, overlaps }`. A new `overlapsFileOf(root)`
  gives the overlaps file's text, or null when it does not exist; `runOf` and `holdRun` are unchanged.
  The file's header comment says "its overlaps file beside the run file" for "its run-file field".
- `overlap AC-6 siblings: a recorded overlap entry whose map says b first changes neither the output
  nor the line`: body unchanged; its entry now lies in the overlaps file through `siblingWorld`.
- `overlap AC-6 record-delegated: the words of a delegated gate are the same with and without a
  recorded overlap entry`: the entry is written to the overlaps file instead of the run file; the
  assertions are unchanged.
- `overlap AC-4 run file: emptyRun carries overlaps as an empty object`: replaced by `overlap AC-4 run
  file: emptyRun and a run read from a file holding overlaps carry the closed field list and no
  overlaps`: `Object.keys(emptyRun()).sort()` deep-equals the 26 fields of H-6, sorted, held as a literal
  whose comment cites ADR 0013 decision 4 and its helper-conductor Note; `readRun` of a file holding
  `{ ...emptyRun(), overlaps: { 'a+b': entry() } }` has the same keys and no `overlaps`; after
  `updateRun(file, (run) => run)` the file parsed has no `overlaps` key.
- `overlap AC-4 run file: readRun keeps a whole entry`, `overlap AC-4 run file: readRun drops an entry,
  one case each` and `overlap AC-4 run file: a whole entry beside a broken one is kept`: renamed
  `overlap AC-4 overlaps file: readOverlaps keeps a whole entry`, `overlap AC-4 overlaps file:
  readOverlaps drops an entry, one case each` and `overlap AC-4 overlaps file: a whole entry beside a
  broken one is kept`; the same cases and assertions, through `overlapsRead`.
- `overlap AC-4 overlaps: a member whose hold is archived leaves, and the two-member entry is deleted
  and listed`: its last assertion reads the overlaps file (`JSON.parse(overlapsFileOf(root)).overlaps`
  deep-equals `{}`) and the run file parsed has no `overlaps` key.
- `overlap AC-4 overlaps: a three-member group that loses a member gets a new key, moved and the old
  map as prior, and the old key is removed`: renamed `... and the old entry is kept as prior until the
  new group's map is recorded`: `removed` is `[]`, the overlaps file still holds the old key, a second
  `overlaps` call gives the same `why: 'moved'` and `prior`, and after `overlap-record` of the new key
  the overlaps file holds only the new key (F2).
- `overlap AC-4 overlaps: the command writes nothing when no entry is stale`: the run file is
  byte-equal and the overlaps file text is the same before and after (null stays null).
- `overlap AC-4 overlap-record: the entry holds the members, the current fingerprints, the map
  without its outcome line and the time`: the entry is read from the overlaps file; the run file is
  byte-equal before and after the record.
- `overlap AC-4 overlap-record: each refusal exits 3 naming its cause and leaves the run file as it
  was`: renamed `... leaves the overlaps file and the run file as they were`: both texts compared per
  case (an absent overlaps file stays absent).
- `overlap AC-4 overlaps: a member whose pull request merged, at its retro, leaves; a member still
  before its close stays`: the stale three-member entry is written to the overlaps file; `removed` is
  `[]` (the group `other+third` has no entry and holds two of its members, so the entry is its prior),
  the `groups` assertion is unchanged, and the overlaps file still holds `feat+other+third`.
- Unchanged, reading the field only through the helpers: `overlap AC-1 overlaps: a and b sharing a
  function give one group to mediate, and once a recorded it b is told it is mapped`, `overlap AC-2
  overlaps: no overlap gives no group, and a change in another group is told only its own`, `overlap
  AC-2 overlaps: a change not in the queue is in no group, and a change with no tasks.md is in none`,
  `overlap AC-4 overlaps: a member whose plan gained a shared function is moved, with the recorded map
  as prior`, `overlap AC-4 overlaps: a member whose hold is skipped leaves, and one whose hold is github
  stays`, `overlap AC-4 overlap-record: a file of exactly 4000 characters is taken`, and every other
  test of the file.
- New, one per guard: `overlap AC-4 overlaps file: overlapFilePath puts the default and a named
  roadmap's file beside its run file, and runFiles and localRunFiles list neither as a run` (the two
  names of H-6; a folder holding `roadmap-overlaps.json` and `roadmap-overlaps-x.json` gives `runFiles`
  and `localRunFiles` only the default run; a base name not starting with `roadmap-run` throws);
  `overlap AC-4 overlaps file: readOverlaps reads a missing file, a broken file, a file that is no
  object and an overlaps that is no object as no entry`; `overlap AC-4 overlaps file: updateOverlaps
  writes the map whole under its own lock and leaves no lock or temporary file` (the file parses as
  `{ version, overlaps, updatedAt }`, no `roadmap-overlaps.lock` and no `.tmp` file remains in the
  folder, the run file is untouched); `overlap AC-4 overlaps file: a held lock makes updateOverlaps fail
  as busy and leaves the file as it was` (a fresh `roadmap-overlaps.lock` exists, `times: LOCK` and a
  `sleep` that returns at once: a `LoopUsageError` matching `locked by another call`, the change never
  called, the file byte-equal); `overlap AC-4 staleOverlaps: an entry whose key is a current group is
  kept`; `... an entry a current group without its own entry holds two members of is kept`; `... the
  same entry is dropped once that group has its own entry`; `... an entry no current group holds two
  members of is dropped`; `... the dropped keys are sorted`; `overlap AC-4 overlaps: a member joins, its
  mediator fails, and the next check still gives the old entry as prior` (`a`+`b` recorded, `c`'s tasks
  gain the function: `overlaps --change a` gives key `a+b+c`, `why: 'moved'`, `moved: ['c']`, the
  recorded map as `prior` and `removed: []`; `overlap-record` of a reply ending `Outcome: failure —
  unreadable` exits 3 and the overlaps file is byte-equal; the next `overlaps --change a` gives the same
  `prior`; a good record of `a+b+c` leaves only the key `a+b+c`); `overlap AC-4 overlap-record: an entry
  two changed groups need is kept until both have their map` (an entry `a+b+c+d` written directly, `a`+`b`
  sharing a function and `c`+`d` a key: after the record of `a+b` the file holds `a+b` and `a+b+c+d`, and
  `overlaps --change c` gives the old map as `prior`; after the record of `c+d` it holds `a+b` and `c+d`);
  `overlap AC-4 one writer: run-file.mjs locks the overlaps file with withLockFile and no lock of its
  own, and only overlapState, overlapsCmd and overlapRecordCmd read or write it` (source test: the body of
  `updateOverlaps` calls `withLockFile(` and holds no `openSync(` or `'wx'`; in `roadmap-loop.mjs` every
  `readOverlaps(` and `updateOverlaps(` lies inside those three functions, and neither `overlapsCmd` nor
  `overlapRecordCmd` calls `updateRun(`; no other non-test `.mjs` file under `plugins/` names
  `roadmap-overlaps`).
- `roadmap-loop-followups.test.mjs:410`: `UPFRONT` of `followups AC-8 next: start anyway starts what is
  held now, and a change ready later is held and said again` loses `'overlaps'`. `:616-618`: the
  `OWED` comment, the constant and `&& !OWED.includes(k)` of `followups AC-3 run file: every field the
  run file holds is named in ADR 0013 decision 4 ...` go. After both, `git diff origin/main --
  plugins/openspec/hooks/roadmap-loop-followups.test.mjs` is empty.
- Documents: the one sentence of `docs/openspec-flow.md` H-11 names; `release.md` is the planner's and
  is already revised. No roadmap line `overlap-mediator-adr` is proposed at the retro: no record is
  owed.

Estimate: optimistic 8 h, likely 12 h, pessimistic 17 h (phase 1 about 3 h, phase 2 about 6 h with the
real runs, phase 3 about 3 h with the real runs again).

## 1. The edit-set reader and siblings

- [x] 1.1 Write the reader's tests in the new `plugins/openspec/hooks/roadmap-overlaps.test.mjs`, one per guard of H-2, through the exported `editSetsOf` and, for `planOf`, through the `siblings` command: a `<path>#<name>` token gives the function and its path; `<name>()` with a script path on the line gives one key per script path; `<name>()` with only a `.md` path, and with no path, gives none; a function token after an unclosed backtick is not read; requirements from an `ADDED`, a `MODIFIED`, a `REMOVED` and a `RENAMED` (`- FROM:`) block; a requirement line inside a closed fence is not read, and none after a fence that never closes; `x.test.mjs` and `scripts/test_x.py` are tests, `docs/a.md` is not; a known `MESSAGES.en` key is a key, an unknown backticked word is not; a change with a spec delta and no `tasks.md` has five empty sets; and a source test that `roadmap-loop.mjs` reads `tasks.md` in `planOf` only and that `siblingsCmd` calls `planOf` and `editSetsOf` (AC-5). Add the file to `scripts/test-map.json` in the same commit: in `files` and in `direct` under `plugins/openspec/hooks/roadmap-loop.mjs`, and under `plugins/openspec/hooks/run-file.mjs` in `files`. Check: run alone, each new test fails for the missing export or behaviour it names; `node scripts/test-suite.mjs --own-files --direct` refuses no map entry.
- [x] 1.2 Implement H-1, H-2 and H-3 in `plugins/openspec/hooks/roadmap-loop.mjs` (`backtickTokens`, `pathsOfTasks`, `planOf`, `editSetsOf`, `siblingsCmd`, the `MESSAGES` import), and add to the new file the siblings tests of H-3: a change sharing only a spec requirement is listed with it as the line's first item; a change sharing only a message key in another file is listed; with a recorded `overlaps` entry whose map says `b first`, the line and the output are byte-equal to the same call with no entry (AC-6). Update the one assertion of `conductor AC-17 siblings: a queued change that names a path of this change's tasks is listed with the shared paths, and the approval line is given` in `roadmap-loop-conductor.test.mjs` as H-12's list says, and nothing else of it. Check: the new file and `roadmap-loop-conductor.test.mjs` each run alone green; `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` shows no `readFileSync(join(dir, 'tasks.md')` outside `planOf`.
- [x] 1.3 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; covers AC-5 and the siblings part of AC-6.

## 2. The overlap check, the mediator, the run file and the docs

- [x] 2.1 Write, in `roadmap-overlaps.test.mjs`, the tests of H-4 and H-5, then implement `overlapGroups` and `memberLeft`: two ids sharing a function give one group (AC-1); no shared entry gives none (AC-2); `a`+`b` sharing a test file and `c`+`d` sharing a key give two groups (AC-2); a chain `a`-`b`-`c` gives one group of three; a shared path alone gives none; `memberLeft` true for each of `archived`, `skipped`, no folder, no `tasks.md` and part `close`, and false for a hold `github`, a part `delivery` and a part `null`. Check: the new file runs alone green.
- [x] 2.2 Write, in `roadmap-overlaps.test.mjs`, the run-file tests of H-6, then implement `emptyRun`, `readConductor` and `overlapEntryOf` in `plugins/openspec/hooks/run-file.mjs` and `fingerprintOf` in `roadmap-loop.mjs`: `emptyRun().overlaps` is `{}`; `readRun` keeps a whole entry and drops, one case each, a key that is not the members joined, one member, a member that is no change id, unsorted members, a fingerprint missing for a member, a fingerprint that is not 16 hexadecimal characters, a map that is not a string, a map of 4001 characters, and a non-object entry. Update `UPFRONT` of `followups AC-8 next: start anyway starts what is held now, and a change ready later is held and said again` in `roadmap-loop-followups.test.mjs` (adds `overlaps`), and nothing else of it. Check: the new file and `roadmap-loop-followups.test.mjs` each run alone green (AC-4).
- [x] 2.3 Write, in `roadmap-overlaps.test.mjs`, the command tests of H-7 and H-8 (through `main([...], { cwd, gh })` of `roadmap-loop.mjs`), then implement `overlapsCmd`, `overlapRecordCmd`, their two dispatch lines in `main`, `USAGE` and the header comment: `a` and `b` sharing a function: `overlaps --change a` gives one group with `mediate: true`, `why: 'new'`, and after `overlap-record` by `a`, `overlaps --change b` gives the same key with `mediate: false`, so the run starts one mediator (AC-1); no overlap gives `groups: []` (AC-2); with `a`+`b` and `c`+`d`, `overlaps --change c` gives only the `c+d` group (AC-2); a member's new shared function gives `why: 'moved'`, `moved: ['b']` and the recorded map as `prior` (AC-4); a member with hold `archived`, and one whose pull request merged (`pm()` of `test-fixtures.mjs` with its fake gh, the change at its retro), leave, the two-member entry is deleted and listed in `removed`, and a member at its delivery stays (AC-4); a three-member group losing one member gets a new key, `why: 'moved'`, the old map as `prior`, and the old key in `removed`; a change not in the queue gives `groups: []`; no `--change` exits 3; a change with no `tasks.md` is in no group; `overlap-record` writes the entry with the current fingerprints and the map without its outcome line, and exits 3 leaving the run file byte-equal for each of: an unknown key, a key whose group does not hold `--change`, a missing file, a blank file, 4001 characters, and a last line `Outcome: failure — unreadable` (Decision 5); `overlapsCmd` and `overlap-record` read the sets through `planOf` and `editSetsOf` (the AC-5 source test of 1.1 extended to `overlapsCmd`). Check: the new file runs alone green.
- [x] 2.4 Write `plugins/openspec/agents/overlap-mediator.md` as H-10 says, test-first: a test in `roadmap-overlaps.test.mjs` reads its frontmatter and asserts `name` `overlap-mediator`, `model` `haiku`, `tools` exactly `Read, Glob, Grep` (no `Write`, `Edit`, `MultiEdit`, `NotebookEdit`, `Bash` or `Agent`), and that the body names the four output headings and the line `Outcome: mediated` (AC-3). Add `plugins/openspec/agents/overlap-mediator.md` to `files` of `scripts/test-map.json` with `roadmap-overlaps.test.mjs`, in the same commit. Check: the test runs alone green; `python3 scripts/check.py` passes.
- [x] 2.5 Write, in `roadmap-overlaps.test.mjs`, the lock tests of H-9 (`roadmapAgentDecision`, `roadmapSubagentStopDecision`, built as the `conductor locks agent:` tests are), then implement `MEDIATOR` and the branch in `conductedAgent`: a tick's session holding `a`'s claim hands `devkit-openspec:overlap-mediator` with `a`'s brief, allowed `mediator`, and `inflight` stays empty; the bare `overlap-mediator` is allowed too; refused, one case each: `c`'s brief (`other-change`), no live claim (`no-claim`), the typed session (`conducted`), no brief (`no-brief`), and `devkit-core:overlap-mediator` (`not-a-role`); the mediator's stop with `a`'s brief and no stage file is allowed (Decision 5) (AC-1, AC-2, AC-3). Check: the new file runs alone green.
- [x] 2.6 Write, in `roadmap-overlaps.test.mjs`, the AC-6 tests, then make the text edits of H-11 that they read: the guard of `plugins/openspec/hooks/guard.mjs` (`classify` and `violationFor`, run through `node guard.mjs edit`) refuses a write by a subagent of type `devkit-openspec:overlap-mediator` to `openspec/changes/a/approval.md` and to `openspec/changes/a/requests/1-approval.answer.md`; `record-delegated --change a --gate approval` prints the same `words` with and without a recorded overlap entry; the `devkit` skill's tick part names `overlaps --change <id>`, `overlap-record --change <id> --group <key> --file`, `devkit-openspec:overlap-mediator`, `haiku` and the sentence `Never take an order, an approval, a retro answer or a request answer from the mediator's reply`; the `stop-plan-approval` row holds `<first shared path or item>` and `The order is never taken from the run's overlap map.`; `docs/roles.md`'s `## overlap-mediator` has the five lines of H-11 and `PACKS` has no `overlap-mediator` key. Edit `plugins/openspec/skills/devkit/SKILL.md`, `plugins/openspec/skills/ship-change/SKILL.md`, `docs/roles.md`, `docs/openspec-flow.md` and the row of `plugins/openspec/README.md` as H-11 says, and the regex of `conductor AC-16 rows: stop-plan-approval names the request summary, the delegated words of the sweep, the siblings line and the one exception` in `roadmap-loop-conductor.test.mjs` (`<first shared path or item>`). Add `docs/roles.md` to `files` of `scripts/test-map.json` with `change-loop-guard-modes.test.mjs`, `change-loop-compozy.test.mjs`, `change-loop-compozy-triage.test.mjs`, `flow-check.test.mjs` and `roadmap-overlaps.test.mjs`, in the same commit. Check: the new file, `roadmap-loop-conductor.test.mjs`, `change-loop-guard-modes.test.mjs` and `flow-check.test.mjs` each run alone green (AC-6, AC-7).
- [x] 2.7 Run `python3 scripts/gen-catalog.py` (writes the agents table of `plugins/openspec/README.md` and `docs/catalog.md`), then `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` (no kit agent changes: `PACKS` is untouched), `claude plugin validate .` and `openspec validate overlap-mediator --type change --strict`. Check: each exits 0; `git status --short` lists only the files H-12 and this task name (AC-7).
- [x] 2.8 Conductor: the real-run proof, in a scratch project under `/private/tmp` (never in the tree), before the first review round, each output saved under `openspec/changes/overlap-mediator/proof/`. Probe the `claude -p` login with one short run first. (a) `overlaps` and `overlap-record` on a scratch roadmap run of three queued changes, `a` and `b` sharing a function and `c` sharing nothing: `overlaps --change a` gives one group with `mediate: true`, `overlaps --change c` gives none. (b) The agent for real: `claude -p --plugin-dir <worktree>/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku` with the brief of H-11 and the group JSON of (a); its reply holds the four sections and `Outcome: mediated`, its transcript shows no Write, Edit or Bash call, and `overlap-record` records it. (c) The moved case: `b`'s tasks gain a second shared function; `overlaps --change a` gives `why: 'moved'` with the recorded map as `prior`, and a second real run reports what moved. (d) The failure path: a real run on a group JSON cut short; its reply, recorded with `overlap-record`, exits 3 and the run file is byte-equal, and `roadmapSubagentStopDecision` on that agent's stop input allows it. (e) The tick's own part: one real tick's session on the scratch run (the worktree's pack through `--plugin-dir`), claim of `a`, the overlap check at the drive's start, the mediator handed in the background and recorded, and the drive going on to its `helper-next`; the hooks' log (`DEVKIT_HOOK_LOG`) shows the hand-off allowed `mediator` and the session's stop not blocked. Check: the five outputs are in `proof/` and `git status --short` shows nothing outside the change folder (AC-1 to AC-4, AC-6).
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate .` green; the evidence gate, run once after the last merge of the base; covers AC-1 to AC-7 before the verifier's run.

## 3. Rework after review round 1

Approved by delegation of the owner to the coordinator (session message of 2026-12-06). The map
leaves the run file for the overlaps file beside it (H-6, H-7, H-8, H-13), and finding F2 of the
code-quality reviewer is fixed (a superseded entry is kept as the prior map until it is replaced).
Tasks 1.x and 2.x stay as they were. Tests come first: 3.1 is the red half, 3.2 the green. The suite
rules of the preamble ("Suite rules on this machine") hold for every task of this phase and every
brief it hands: `df -h /` first, no run while `/var/tmp/devkit-suite/whole-suite.lock` exists (looked
at again after each run), the 1-minute load under 8, `env TMPDIR=/var/tmp/devkit-suite` and
`--concurrency=3` on every suite command, run as a background command of the tool and never with a
shell `&`, no whole-suite run, and in a conducted run every test command through the run's
`test-run`. No proof file under `proof/` and no `evidence.md` is written by the implementer.

- [x] 3.1 Write the tests of H-13 first, in `plugins/openspec/hooks/roadmap-overlaps.test.mjs` (the helpers, the renamed and altered tests and the new ones, each as H-13 names it) and `plugins/openspec/hooks/roadmap-loop-followups.test.mjs` (`UPFRONT` and `OWED` back to `origin/main`), and nothing else of either file. Check: each file run alone; the closed-list test and `followups AC-3 run file: every field the run file holds is named in ADR 0013 decision 4 ...` fail because the run file still holds `overlaps`, the `overlapFilePath`, `readOverlaps`, `updateOverlaps` and `staleOverlaps` tests fail for the missing export, the F2 tests fail on `removed` or the kept entry, and every test H-13 lists as unchanged still passes or fails only through its helper; `git diff origin/main -- plugins/openspec/hooks/roadmap-loop-followups.test.mjs` is empty; `git status --short`.
- [x] 3.2 Implement H-6, H-7 and H-8 as revised: in `plugins/openspec/hooks/run-file.mjs`, remove `overlaps` from `emptyRun` and from `readConductor`, and add `overlapFilePath`, `readOverlaps` and `updateOverlaps` (the existing `overlapEntryOf` now called by `readOverlaps`, `withLockFile` imported from `./change-loop.mjs`); in `plugins/openspec/hooks/roadmap-loop.mjs`, add `staleOverlaps` and make `overlapState`, `overlapsCmd` and `overlapRecordCmd` read and write the map only through the three exports, with `{ times: LOCK }`. Check: `roadmap-overlaps.test.mjs`, `roadmap-loop-followups.test.mjs` and `roadmap-loop-conductor.test.mjs` each run alone green; `git diff origin/main -- plugins/openspec/hooks/run-file.mjs` shows no line adding `overlaps` to `emptyRun` or `readConductor`; `grep -n "overlaps" plugins/openspec/hooks/roadmap-loop.mjs` shows no `run.overlaps` and no `cur.overlaps`; `git status --short` (AC-1, AC-4, AC-5, AC-6).
- [x] 3.3 Edit the sentence of `docs/openspec-flow.md` that H-11 names (the map in the overlaps file beside the run file, never in the run file; an entry dropped only once no current group needs it as its prior map), and nothing else of the documents H-11 lists as checked. Check: `grep -n "run file's entry" docs/openspec-flow.md` finds nothing; `python3 scripts/check.py` passes; `python3 scripts/gen-catalog.py --check` exits 0; `git status --short` (AC-7).
- [x] 3.4 Phase 3 gate (the product state before the real runs): `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, as its own `pass` row in `evidence.md` with the run's `selected` lines and its `suite:` line; covers AC-4 and AC-5 after the move.
- [x] 3.5 Conductor: redo the real-run proofs (a) to (e) of task 2.8, which read the map in the run file, on the revised build, in a scratch project under `/private/tmp` (never in the tree), after a one-short-run probe of the `claude -p` login. Each proof now reads the overlaps file beside the scratch run file (`roadmap-overlaps.json`), and shows the run file with no `overlaps` key: (a) `overlaps` and `overlap-record` on the three queued changes; (b) the agent for real, recorded by `overlap-record`; (c) the moved case, with the recorded map as `prior`; (d) the failure path, with the overlaps file and the run file byte-equal after the exit 3, and `roadmapSubagentStopDecision` allowing the stop; (e) one real tick's session, the hand-off allowed `mediator` in the hooks' log and the stop not blocked. The coordinator rewrites the files under `openspec/changes/overlap-mediator/proof/`; the implementer writes none of them. Check: the five files under `proof/` are rewritten and name the overlaps file; `git status --short` shows nothing outside the change folder (AC-1 to AC-4, AC-6).
- [x] 3.6 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate .` green; the evidence gate of the revised product, run once after the last merge of the base (the only `--own-files` gate of this phase), as its own `pass` row in `evidence.md` with the run's `selected` lines and its `suite:` line; covers AC-1 to AC-7 before the verifier's run and review round 2.

## Workflow follow-up

- The first roadmap run after the release whose queue holds two plans on one function shows one
  mediator for them and its map in the overlaps file beside the run file (dogfood; not provable before
  the merge).
- Archive the change after the review and the train; tick its roadmap line.
