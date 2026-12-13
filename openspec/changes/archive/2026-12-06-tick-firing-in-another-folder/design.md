# Design

Change: `tick-firing-in-another-folder` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `specs/roadmap-conductor/spec.md`, `release.md`). Plan base:
`e143d53b`; `origin/main` `a2dc26d0` touches none of the files below but `docs/openspec-flow.md`,
away from the paragraph this change edits (task 1.1 merges it).

## Context

`plugins/openspec/hooks/tick-gate.mjs` is the `UserPromptSubmit` hook of a roadmap run's scheduled
task (helper-conductor D-4; ADR 0044, decision 2). Its exported `gate(raw, env)` (line 97) reads the
prompt's root with `rootOfPrompt`, or a D-33 unread tag with `unreadTaskOf`, then imports `findRoot`
and `optedIn` from `guard.mjs` and computes
`found = findRoot(typeof payload.cwd === 'string' ? payload.cwd : process.cwd())` (line 106). For a
read root, line 112 returns `null` (no output) when
`found === null || !sameFolder(found, root) || !optedIn(root)`. Three different situations share that
one silent exit: the session runs in another project, the session runs in no project, and the named
root did not choose devkit. Only the last should be silent: a scheduled task runs in the folder of
the session that created it (ADR 0044, Context, task 3.6), so a task created from a session opened
outside the project fires there every five minutes, reaches the model and does nothing.

## Decisions

**D-1 The split.** In `gate`, after the D-33 branch (lines 107 to 111, unchanged), line 112 becomes
two exits, in this order:

1. When `found === null || !sameFolder(found, root)` (the session is not in the root's project): if
   `!optedIn(root)` return `null` as today; otherwise log and return the block of D-2.
2. Otherwise, when `!optedIn(root)` return `null` as today.

The rest of `gate` (the run files, `tickReady`, the note) is unchanged. `optedIn(root)` is read once on
each path, as today. The order keeps a root that did not choose devkit silent from every folder
(AC-4) and makes the block precede every read of the run files, so a ready run does not let a firing
through from another folder (AC-1).

**D-2 The reason.** One line, the folder as D-3 gives it and the root as the prompt names it:

`devkit roadmap: this scheduled task runs in <folder>, not in the project its prompt names (<root>); delete it in the app and type /devkit roadmap in a session of <root>`

It follows the D-33 reason's form (`devkit roadmap: ...; delete it in the app and type /devkit roadmap
again`) and, like every reason of this hook, is English and built in the module: the hook imports
nothing before the prompt matched (D-4), so it takes no message table. The root comes from the prompt
line's `(.+?)\s*$` match and holds no line break; the folder is the host's `cwd` string.

**D-3 The folder named.** One local `cwd` in `gate`: `payload.cwd` when it is a string, else
`process.cwd()`. `findRoot` reads it (replacing the inline expression of line 106) and the reason
names it as given, not its project root, so a session in `<other>/src` reads `<other>/src` (AC-2:
"naming the folder it fired in").

**D-4 The log.** `logDecision(env, session, 'block', 'folder-mismatch')` with `session` read as the
other branches read it (`payload.session_id` when a string, else `null`). One line per refused firing;
nothing for a silent one (AC-5).

**D-5 `optedIn(root)` from another folder.** `optedIn` calls `projectSchema(root)`, which reads
`join(root, 'openspec', 'config.yaml')` (`guard.mjs`, lines 506 to 513): the root's own file, by the
root's path. The roots a task's prompt carries are absolute: `promptOf` is called with
`start = findRoot(cwd)` (`roadmap-loop.mjs`, line 697), and `findRoot` resolves its start. So the read
does not depend on the session's folder or on the hook process's folder. The AC-4 test proves it with
the hook's process running in an opted-in project while the named root is not opted in. A relative
root (never written by `promptOf`) is read against the hook process's folder, as `sameFolder` reads it
today; this change adds no rule for it.

**D-6 The D-33 branch is untouched.** A tag whose name is no task id of its root keeps its exit
`found === null || !sameFolder(found, unread.root) || !optedIn(unread.root)`: blocked with
`task-id-unread` in the root's folder, silent elsewhere. Its own firing from another folder stays
silent (the requirements keep that branch as it is); the AC-6 test pins that silence so the split
cannot leak into it. Folding it into the new block would be a separate decision, left to a later line.

**D-7 A linked worktree is another folder.** `findRoot` stops at the first folder holding
`openspec/changes`, so a session in a linked worktree of the root's clone has that worktree as its
project, and a firing naming the main checkout blocks there. A task created in a worktree names the
worktree (D-5), so the host's rule never produces that pair; the AC-1 test pins the block for it as a
consequence of the rule, not as a new case. A subfolder of the root is the root's own folder and
passes as before (AC-6 test).

**D-8 One new ADR, proposed (accepted by the owner on 2026-12-06).** ADR 0044 decision 2 says the prompt hook recognises only the tick's envelope,
that every other prompt passes with no output, and that it blocks only when no run file has an item ready; its
amendment of ADR 0004 says the hook acts only on its own envelope. This change still acts only on that envelope;
it changes what the hook does with its envelope in the wrong folder, from silence to a block. The amendment's
premise that the envelope "exists only in a project where a run installed the task" was disproved by the real
run, and ADR 0004's note of 2026-11-23 says every other hook "still blocks nothing outside a devkit project".
The first review round (`adr-reviewer`, F1 and F2, both confirmed by the verifiers) found that this contradicts
two accepted records, so the change records the rule in a new ADR,
[tick-firing-in-another-folder](../../../../docs/adr/0051-tick-firing-in-another-folder.md), status `proposed` (accepted by the owner on 2026-12-06), which
amends ADR 0004's note and ADR 0044 decision 2 and records the disproved premise. It carries no number: the
delivery numbers it at the merge (ADR 0034, `devkit.release_tag`). The accepted records are not edited, and the
owner accepts the new one. `decisions.md` lists it.

**D-9 No map edit.** No file is added or moved, and the test file already imports `guard.mjs` (the
new `findRoot` import joins that line), so `scripts/test-map.json` is unchanged: `tick-gate.mjs` maps
to `git-seam.test.mjs`, `roadmap-loop-conductor.test.mjs` and `tick-gate.test.mjs` (`files`) and to
`tick-gate.test.mjs` (`direct`).

## Tests

All in `plugins/openspec/hooks/tick-gate.test.mjs` (the hook's tests, run by
`node scripts/test-suite.mjs`); the layer is `gate`, run as the hook's process through `fire`.

Helpers (edits of the file's existing helpers block, line 322 on):

- `fire(world, prompt, { cwd, env, session, rawPayload, processCwd })`: `processCwd`, when given, is
  the `cwd` of `spawnSync`; without it the call is today's.
- `MISMATCH(folder, root)`: `{ decision: 'block', reason: <the D-2 line> }`.
- `otherProject(world, schema)`: makes `join(world.base, 'Other Project')` with `openspec/changes` and
  `src`, writes its `openspec/config.yaml` as `schema: <schema>\n`, returns `{ root, src }`.
- `findRoot` joins the existing import from `./guard.mjs`.

| Id | Test name | Where | What it asserts |
|---|---|---|---|
| F1 | `tick-gate folder-mismatch AC-1 hook (${form}): a firing of an opted-in root inside another project's folder blocks naming both folders and /devkit roadmap, whatever that project chose, and from a linked worktree of the same clone` | the three-form loop | `world.put(runOn())` (an item ready); other project `spec-driven`, fire `world.main`'s prompt with `cwd` and `processCwd` `src`: `deepEqual MISMATCH(src, world.main)`; the reason has no `\n` and contains `/devkit roadmap`; the same with the other project's config `devkit-lite`; from `cwd: world.wt1`: `MISMATCH(world.wt1, world.main)` |
| F2 | `tick-gate folder-mismatch AC-2 hook (${form}): a firing of an opted-in root from a folder in no project blocks naming that folder, from the payload's cwd or, with none, the hook's own folder` | the loop | `assert.equal(findRoot(world.base), null)` first; `cwd: world.base`: `MISMATCH(world.base, world.main)`; a `rawPayload` with no `cwd` and `processCwd: world.base`: the same |
| F3 | `tick-gate folder-mismatch AC-3 hook: the envelope, the real firing and the bare stored prompt give the same block from another project and from no project` | after the loop | for `src` and `world.base`, `ENVELOPE`, `FIRING` and `STORED` of `world.main` give three outputs, each `deepEqual MISMATCH(folder, world.main)` |
| F4 | `tick-gate folder-mismatch AC-4 hook (${form}): a root that is not opted in prints nothing and logs nothing from its own folder, another project's, a folder in no project, or with the hook in an opted-in project` | the loop | other project `devkit-lite`; every firing with `processCwd` its root and `DEVKIT_HOOK_LOG` set; root `join(world.base, 'elsewhere')` from `world.main`, `src`, `world.base`; then `world.main` with config `schema: spec-driven` from `world.main`, `src`, `world.base`; then with its config removed, the same three: each `null`; the log file does not exist |
| F5 | `tick-gate folder-mismatch AC-5 hook (${form}): DEVKIT_HOOK_LOG gets one block line with why folder-mismatch per refused firing and none for a silent one` | the loop | the F1 firing (`sess-a`), the F2 firing (`sess-b`) and the F4 firing of `elsewhere` from `world.base` (`sess-c`): two lines, `{ mode, session, change, decision, why }` equal `[{ 'prompt', 'sess-a', null, 'block', 'folder-mismatch' }, { 'prompt', 'sess-b', null, 'block', 'folder-mismatch' }]`, each `at` a date |
| F6 | `tick-gate folder-mismatch AC-6 hook: the project's own folder and a folder inside it answer as before, and a tag whose name is no task id keeps task-id-unread at home and nothing elsewhere` | after the loop | `runOn()`: `ENVELOPE(world.main)` from `world.main` and from `join(world.main, 'openspec')` give the tick's note, equal; a blocked hold: `BLOCK('nothing-ready')`; `ENVELOPE(world.main, 'devkit-roadmap-tick-other-12345678')` with a log: from `world.main` the D-33 block, from `world.base` and from `src` `null`; the log holds one line, why `task-id-unread` |

Each test carries the file's comment form above it: `// Invariant: <the rule>.`, then the layer
(`gate`), then "Suite: the hook's tests."

### Tests that pin the old behaviour

Searched with `grep -rn "elsewhere" plugins/openspec/hooks/*.test.mjs`, `grep -rln "tick-gate"` over the
repository, `grep -rln "UserPromptSubmit"` over the test files (only `tick-gate.test.mjs` runs the hook
as a process) and `grep -rn "[^a-zA-Z]gate("` (the other hits are local functions of
`roadmap-loop-conductor.test.mjs` and `change-loop-compozy.test.mjs`; no test imports this `gate`).

| Test (`plugins/openspec/hooks/tick-gate.test.mjs`) | Invariant, layer, suite | Fate |
|---|---|---|
| line 427, `tick-gate AC-3 hook (${form}): a first line naming another root, or a project that is not opted in, prints nothing` (three instances, one per form) | A tick prompt prints nothing unless the session is in the named root's project and that root is opted in. Layer `gate`. Suite: the hook's tests. | Replaced by F1, F2, F4 and F5. Its assertion of line 431 (`world.main`'s prompt from `cwd: world.base`, `null`) is the old silence and flips to the F2 block; lines 430 (a root `elsewhere` from `world.main`) and 432 to 433 (`world.main` not opted in) move into F4 unchanged in outcome. |
| line 521, the D-33 test (`... a tag of another task's name or a line of another root prints nothing`) | D-33's branch. | Unedited and green: its line 536 (`ENVELOPE(elsewhere, 'devkit-roadmap-tick-other-12345678')`) goes through `unreadTaskOf`, and `elsewhere` is not opted in. |
| line 553, any other prompt | Prompts that are no tick print nothing. | Unedited: `rootOfPrompt` and `unreadTaskOf` are null for them. |
| line 565, no common git folder | The session in the root, no run file listed. | Unedited: the session is the root's own folder. |
| lines 351 to 425, the loop's own-folder tests, 439 to 513, 540, 573 | The own folder's answers and the log of them. | Unedited, green: AC-6 evidence. |
| `roadmap-loop-conductor.test.mjs` lines 1809 and 1825 | `rootOfPrompt` and guard's copy agree. | Unedited: they call `rootOfPrompt` only. |

No test pins the doc sentences edited by task 1.5 (grepped: "passes untouched", "every firing is
refused there", "reads the run files before the model" over every `*.test.mjs`).

## Alternatives considered

| Option | Why rejected |
|---|---|
| Block whenever the folders differ, opted in or not | AC-4 and ADR 0004: a root that did not choose devkit gets no output. |
| Name the session's project root instead of its folder | AC-2 names the folder it fired in; a folder in no project has no root to name. |
| Fold the D-33 branch's other-folder case into the new block | The requirements keep that branch unchanged; a later line can decide it (D-6). |
| A MODIFIED requirement for "An empty tick is refused before the model" | It would restate ten scenarios to change one clause; the ADDED requirement states its precedence, as D-33's requirement already does. |
| No new ADR; a retro roadmap line only | The first review round refused it: the code would contradict two accepted records (D-8). |

## Implementation plan

**Per surface.** One surface, the `devkit-openspec` pack: the hook (`gate`), its test file, its
README row; plus the flow page. No worker, no frontend, no data model.

**File structure.** Modify: `plugins/openspec/hooks/tick-gate.mjs` (function `gate` only),
`plugins/openspec/hooks/tick-gate.test.mjs` (helpers, the replaced test, F1 to F6),
`docs/openspec-flow.md` (paragraph **The conductor**, one sentence),
`plugins/openspec/README.md` (the `hooks/tick-gate.mjs` row, one sentence). Create: none outside the change's folder.
Delete: none.

**Estimate.** Optimistic 2 h, likely 3 h, pessimistic 5 h (the evidence gate's mapped tests run several
minutes each on this Mac, and a lock wait adds to it).

| Component | Hours | Type | Risk |
|---|---|---|---|
| F1 to F6 and the helpers, red run | 1.0 | Testing | LOW |
| The split in `gate` (D-1 to D-4) | 0.5 | Core | LOW |
| Real hook run on this repository (proof) | 0.25 | Testing | LOW |
| Flow page, README row | 0.5 | Documentation | LOW |
| Gates and validation | 0.75 | Testing | MEDIUM |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| The fixture's base folder lies under a folder holding `openspec/changes` on some machine, so F2's "no project" is false | LOW × MEDIUM | F2 asserts `findRoot(world.base) === null` first, so a failure names the cause; the suite's `TMPDIR` is under `/var/tmp/devkit-suite`. |
| `process.cwd()` in the child differs from `world.base` by a symlink (`/var` and `/private/var`) | LOW × LOW | `world.base` is already `realpathSync`'d by `repo()`, and the child's `process.cwd()` returns the real path. |
| The evidence gate's mapped tests (compozy files, `test-suite.test.mjs`, `guard.test.mjs`) are slow or flaky under load | MEDIUM × LOW | The Mac rule of `tasks.md` (load under 8, `--concurrency=3`, lock check); a lone failure is re-run alone before it counts. |
| A sibling merges into `main` a change to `tick-gate.mjs` | LOW × MEDIUM | Task 1.1 merges the base first; a later base merge that brings an own file is handled by the base-merge rules of `CLAUDE.md`. |

**Assumptions.** The roots in a task's prompt are absolute (`roadmap-loop.mjs` line 697, D-5). The host
passes the session's folder as the payload's `cwd`, as helper-conductor's run recorded
(`openspec/changes/archive/2026-11-30-helper-conductor/proof/run-1-tick-payload.json`); when it does not, `process.cwd()`
stands in, as today. A `UserPromptSubmit` block is shown and costs no model turn (ADR 0044, Context,
`p5-empty-tick.md`).

**Dependencies.** helper-conductor (archived): `tick-gate.mjs`, D-4, D-33, the `roadmap-conductor` spec.

## Rollback

Revert the commit: the hook goes back to silence for a firing in another folder; no file, state or
format outside the repository changes.
