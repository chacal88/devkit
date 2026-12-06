<!-- devkit-stage tasks result=passed attempt=1 commit=17cae069959ca6a34d121ef62f3cb78817a7b728 -->
# Tasks

Change: `overlap-mediator` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md` with its Decisions 1 to 5, `requirements.md`, `release.md`, the spec delta
`specs/roadmap-conductor/spec.md`). Plan base: `17cae069`. Script: `devkit-lite` (no `design.md`:
the how is below, H-1 to H-12).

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
| AC-1 `two-overlap-one-mediator` | 2.1, 2.3, 2.5, 2.8 |
| AC-2 `no-overlap-no-mediator` | 2.1, 2.3, 2.5, 2.8 |
| AC-3 `mediator-read-only` | 2.4, 2.5, 2.8 |
| AC-4 `map-in-run-file` | 2.2, 2.3, 2.8 |
| AC-5 `shared-edit-set-helper` | 1.1, 1.2, 2.3 |
| AC-6 `approval-untouched` | 1.2, 2.3, 2.5, 2.6, 2.8 |
| AC-7 `docs-and-spec` | 2.6, 2.7, 2.9 |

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
those of today. `siblingsCmd` reads nothing of the run file but `queue`, never `overlaps`; the order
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

**H-6 The run-file field** (`plugins/openspec/hooks/run-file.mjs`). `emptyRun` gains `overlaps: {}`
after `liveChecked`, with a comment naming this change. `readConductor` reads `parsed.overlaps`
through a new private `overlapEntryOf(key, value)`: an entry is kept only when `value` is an object,
its `members` is an array of two or more distinct change ids (`isChangeId`), sorted, whose
`join('+')` equals `key`, its `fingerprints` is an object whose keys are exactly the members and whose
values match `^[0-9a-f]{16}$`, its `map` is a string of at most 4000 characters, and its `at` is a
string or null; anything else is dropped. A member's fingerprint is the first 16 hexadecimal characters
of the SHA-256 of `JSON.stringify([functions, requirements, tests, keys])` of its sets
(`fingerprintOf(sets)`, new, exported from `roadmap-loop.mjs`; `createHash` from `node:crypto`).

**H-7 `overlaps --change <id> [--lang <l>] [--load-limit <p>]`** (`overlapsCmd`, new). Reads the
queue of `runFileOfChange(start, id)`, each queued id's sets (`planOf` and `editSetsOf`, the same calls
as H-3), drops the ids `memberLeft` says left, and builds `overlapGroups`. Under the run file's lock
(`updateRun`), it deletes each `overlaps` entry whose key is not a current group; it writes nothing
else. Prints `{ version: 1, change, groups, removed }`, `removed` the deleted keys and `groups` only the
current groups whose members include `<id>`, each
`{ key, members, shared, edits, mediate, why, moved, prior }`: `edits` maps each member to its four
sets; with an entry of the same key, `mediate` is true and `why` `moved` when a member's fingerprint
differs from the entry's (`moved` those members, `prior` the entry's map), else `mediate` false,
`why` null, `moved` `[]`, `prior` the entry's map; with no entry of that key, `prior` is the map of the
first deleted or kept entry (by key) that shares two or more members with the group, `why` `moved` and
`moved` the members not in that entry or whose fingerprint differs, else `why` `new`, `moved` `[]`,
`prior` null; `mediate` is true in both cases. An `<id>` not in the queue prints `groups: []`. A
missing `--change` or a stray word exits 3 with the usage.

**H-8 `overlap-record --change <id> --group <key> --file <path> [--lang <l>] [--load-limit <p>]`**
(`overlapRecordCmd`, new). Exits 3 with a `LoopUsageError` naming the cause, and writes nothing, when
the file cannot be read, is blank, holds more than 4000 characters, or its last non-blank line is not
exactly `Outcome: mediated`, or when `<key>` is not the key of a current group (recomputed as H-7, with
no deletion) whose members include `<id>`. Else, under the run file's lock, writes
`overlaps[<key>] = { members, fingerprints, map, at }`: the current members, each member's current
fingerprint, the file's text without its last non-blank line and trimmed, and the time. Prints
`{ version: 1, change, group, recorded: true }`. No reply text and no message key is added: a refusal's
reply is the existing `request-unreadable`.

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
  says what `overlaps` and `overlap-record` do and that the mediator decides nothing.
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
`overlapGroups`, `memberLeft`, `overlapsCmd`, `overlapRecordCmd`, all in the sibling-order section. In
`plugins/openspec/hooks/run-file.mjs`: `emptyRun`, `readConductor`, new `overlapEntryOf`. Nothing else
of `tickCmd`, `helperNext`, `helperEnd`, `sweepRun` or the board is edited.

**Tests this change alters (searched by output, field and key names: `siblings`, `pathsOfTasks`,
`- Siblings:`, `first shared`, `liveChecked`, `emptyRun`, `Played today by`, `roles.md`).**
- `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`: `conductor AC-17 siblings: a queued
  change that names a path of this change's tasks is listed with the shared paths, and the approval
  line is given` (its `deepEqual` of `out.siblings` gains the four empty lists; the lines unchanged);
  `conductor AC-16 rows: stop-plan-approval names the request summary, the delegated words of the
  sweep, the siblings line and the one exception` (its regex reads `<first shared path or item>`).
- `plugins/openspec/hooks/roadmap-loop-followups.test.mjs`: `followups AC-8 next: start anyway starts
  what is held now, and a change ready later is held and said again` (`UPFRONT` gains `overlaps`).
- `plugins/openspec/hooks/roadmap-loop-followups.test.mjs`: `followups AC-3 run file: every field the run
  file holds is named in ADR 0013 decision 4 ...` (an `OWED` list exempts `overlaps` until the record
  `overlap-mediator-adr` lands).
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
and its suite (roadmap-loop), as the other test files do.

Estimate: optimistic 6 h, likely 9 h, pessimistic 13 h (phase 1 about 3 h, phase 2 about 6 h with the
real runs).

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

## Workflow follow-up

- The first roadmap run after the release whose queue holds two plans on one function shows one
  mediator for them and its map in the run file (dogfood; not provable before the merge).
- Archive the change after the review and the train; tick its roadmap line.
