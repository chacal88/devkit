<!-- devkit-stage tasks result=passed attempt=1 commit=79ab2044ce18966bffb61267adecb12985e474c7 -->
# Tasks

Change: `roadmap-named-nits` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/roadmap-coordination/spec.md`, `release.md`). Plan base:
`79ab2044` on `origin/main` `c9d1feb2`. Script: `devkit-lite` (no `design.md`: the how is below, H-1
to H-8).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Not edited: `CLAUDE.md`; `roadmap-loop.mjs`; `project-loop.mjs`;
`deliver-check.mjs`; `guard.mjs#roadmapReport`; every existing test except the AC-14 test and the
seven D-13/D-14 tests named in H-6 and H-8, and the one invariant comment named in H-3. No task bumps
a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release
(ADR 0034).

**How every test run is made (this Mac).** Run every test file through `node scripts/test-suite.mjs`,
never bare `node --test`, always as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs ...`.
Before each run: `df -h /` shows free space, and `/var/tmp/devkit-suite/whole-suite.lock` does not
exist (while it exists, run no suite file at all and wait); check the lock again after each run. Run
each command as a background command of the tool, never with a shell `&`, with no other suite running
on the machine, and save its output, as printed, under `openspec/changes/roadmap-named-nits/proof/`.
No whole-suite run. Leave no scratch file in the tree (scratch copies go to the session's scratchpad),
and end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.8, 1.9, 1.12 |
| AC-2 | 1.2, 1.4, 1.8, 1.9, 1.12 |
| AC-3 | 1.5, 1.6, 1.8, 1.10, 1.12 |
| AC-4 | 1.7, 1.8, 1.9, 1.12 |
| AC-5 | 1.3, 1.4, 1.9, 1.10, 1.12 (H-2 lists what stays unedited and green) |

## The how

**H-1 The base.** The plan reads `origin/main` at `c9d1feb2` (the merge of `coordination-cleanup`,
which is on the base and touches none of the functions below; its `scripts/check.py` panel parity
check keeps no copy of the roadmap grammar). No sibling change in flight names `parseRoadmap`,
`crossProblems`, `runFileOfChange`, `stateEntries` or the D-13/D-14 tests at plan time. When
`origin/main` has moved by the time task 1.2 starts, task 1.1 merges it and corrects this plan in the
same commit (CLAUDE.md, the base-merge rules).

**H-2 What the plan searched, and what stays green unedited.** Searched by name over every test
file, fixture and script: `parseRoadmap`, `readRoadmap`, `listRoadmaps`, `crossProblems`,
`after-roadmap`, `after-missing`, `line.`, `LINE_TEXT`, `unresolved`, `MESSAGES[`, `Object.keys(MESSAGES`,
`runFileOfChange`, `stateEntries`, `stateFactsOf`, `DEFAULT_RUN_FILE`, `emptyRun`, and each sentence
the D-13/D-14 tests pin. The item shape stays today's `{ id, done, after, text, notes }` for every
line whose tokens are all well formed; `afterMalformed` appears only on a line with a refused token
(H-3), so no `deepEqual` of a well-formed item changes.

| Existing test (file) | What it reads | Effect of this change |
|---|---|---|
| `D-2 parseRoadmap keeps a qualified after token as written` (`roadmap-named.test.mjs`) | `after` of `alpha/x, z` | unchanged |
| `D-2 parseRoadmap drops a token whose roadmap name is invalid (guard of today, stays so)` (`roadmap-named.test.mjs`) | `after` of `Beta/x, z` is `['z']` | still true: the refused token stays out of `after`; the item also carries `afterMalformed: ['Beta/x']`, which the test does not read; not edited |
| `D-2 parseRoadmap keeps an unclosed after list as text ...` and `D-2 parseRoadmap of a bare after token is as before ...` (`roadmap-named.test.mjs`) | `after` and text of an unclosed list; the whole item of `x, z.1` by `deepEqual` | unchanged: no refused token, so no new field |
| `D-1 listRoadmaps lists an empty file as a roadmap with no round` (`roadmap-named.test.mjs`) | `rounds: []` | unchanged |
| the six `D-1 crossProblems ...` tests (`roadmap-named.test.mjs`) | `duplicate`, `after-roadmap`, `after-missing` by `deepEqual`; empty maps of a clean set | every token there is well formed: unchanged |
| the `D-8 classifyLines ...` tests (`roadmap-named.test.mjs`) | hand-made items and a `duplicate` problem | unchanged |
| the `AC-8 ...` and `AC-9 ...` tests (`roadmap-named.test.mjs`) | `LINE_TEXT('after-roadmap' / 'after-missing' / 'duplicate')` in events, end reply and board | unchanged |
| `readRoadmap parses rounds, ticks and dependencies, skipping junk` (`guard.test.mjs`) | the whole items by `deepEqual` | well-formed tokens only: unchanged |
| `readRoadmap keeps the description as text and the indented lines as notes`, `field-fixes 12 roadmap: ...` (`guard.test.mjs`) | fields by name; the live roadmap's `after` | unchanged; no live roadmap line holds a refused token (scanned at the plan base) |
| `change-loop replies: no internal term in either language` (`change-loop-next.test.mjs`) | renders every key of both tables with its `SAMPLE` (`id`, `after` are in it); the same keys in both languages; each key translated | the new key `line.after-malformed` is in both tables, holds no backtick, file name, option, `name=value`, lone `?`, hyphenated internal id or refused word, and differs between the languages (H-3) |
| `project-loop start: every new message key renders ...` (`project-loop-rounds.test.mjs`) | the same keys in both languages | the key is added to both |
| `T-6 ...`, `T-11 ...` and the `facts` builder (`roadmap-board.test.mjs`); `roadmap-loop draft ...` (`roadmap-loop.test.mjs`); the `ROUND` helper (`test-fixtures.mjs`) | `duplicate` problems; well-formed lines; `id`, `done`, `after` | unchanged |
| the live-roadmap reads of `change-loop-compozy.test.mjs` and `change-loop-remote-state-budget.test.mjs` | rounds and items by field | unchanged |
| `conductor AC-4 runFileOfChange: ...` (`roadmap-loop-conductor.test.mjs`) | `runFileOfChange(main, id)`, two arguments | the no-index path, unchanged |
| `T-26 the state command's entry is stateEntryOf ...` (`roadmap-board.test.mjs`), `D-3 stateEntries names the changes of two run files ...`, `D-3 stateListing ...` (`roadmap-named.test.mjs`), the `stateEntries` call of `change-loop-release-note.test.mjs` | the entries of the state command | the same entries (R1 pins it with four ids) |
| `roadmap-loop-followups.test.mjs` (the skill description sentence), `roadmap-loop-conductor.test.mjs` (`devkit-roadmap: alpha round 2 3`) | the same texts the D-14 tests read | no text changes: unchanged, not edited |

Consumers of the item shape outside the tests: `roadmap-loop.mjs#classifyLines` copies named fields
only (a refused token reaches the run through `crossProblems` alone); `roadmap-loop.mjs` (the open
change's merge wait), `guard.mjs#roadmapReport` and `project-loop.mjs` (its roadmap listing) read
`after`, which keeps today's well-formed tokens; `run-file.mjs#runFileOfChange` (`roadmapOfId`),
`change-loop.mjs#stateEntries` and `deliver-check.mjs` read ids or files. `scripts/check.py` keeps no
roadmap grammar (its panel copies are the tasks headings, the change-id rule and the change-folder
names). None reads `afterMalformed`.

**H-3 The malformed token** (AC-1). Exact code; nothing else changes.

`plugins/openspec/hooks/guard.mjs#parseRoadmap`: replace the line that builds `after` and the item
with:

```js
      const tokens = (m[3] || '').split(',').map((d) => d.trim()).filter((d) => d !== '');
      const wellFormed = (d) => /^(?:[a-z0-9][a-z0-9-]*\/)?[A-Za-z0-9][\w.-]*$/.test(d);
      item = { id: m[2], done: m[1] !== ' ', after: tokens.filter(wellFormed), text: m[4].replace(/^\s*[—:-]?\s*/, '').trim(), notes: '' };
      const malformed = tokens.filter((d) => !wellFormed(d));
      if (malformed.length > 0) item.afterMalformed = malformed;
```

The parser's edge input (config.yaml, "Parsers"): an empty token (`(after: x, )`, `(after: )`) is no
token, as today, and gives no `afterMalformed`; an unclosed list (`(after: Alpha/x`) is not matched by
the line's pattern, stays text with no dependency and no `afterMalformed`, as today; a refused token
keeps its trimmed text as written (`Alpha/x`, `a b`), in the order written.

`guard.mjs#crossProblems`: right after the `duplicate` line (`if (other) { ...; continue; }`) insert:

```js
      if (item.afterMalformed?.length) { found.set(item.id, { why: 'after-malformed', params: { after: item.afterMalformed[0] } }); continue; }
```

So a duplicate id wins over a refused token, and a refused token wins over a qualified token that
does not resolve, wherever each is written. An item built by hand with no `afterMalformed` gives no
problem (the optional chaining).

Comments: the readRoadmap header's `Returns [{ title, items: [{ id, done, after }] }]` becomes
`` Returns [{ title, items: [{ id, done, after, text, notes }] }], an item with an `after:` token that is neither `<id>` nor `<roadmap>/<id>` also carrying `afterMalformed` (those tokens, as written) ``;
the crossProblems comment's `or \`after-missing\` (the roadmap is listed and has no such id).` becomes
`` `after-missing` (the roadmap is listed and has no such id) or `after-malformed` (a token of the line's `afterMalformed`, checked after `duplicate` and before the qualified tokens). ``
In `plugins/openspec/hooks/roadmap-named.test.mjs` the invariant comment above the D-2 parser tests,
`any other bad token is dropped; the item shape is today's.`, becomes
`` any other bad token stays out of `after` and is kept in `afterMalformed`; a line with only well-formed tokens has today's item shape. `` (no assertion edited).

`plugins/openspec/hooks/change-loop.mjs`: in the English table, right after `'line.after-missing'`:

```js
    'line.after-malformed': '{id} waits for {after}, which names no change in a form the roadmap can read: it stays blocked',
```

and in the Brazilian Portuguese table, right after its `'line.after-missing'`:

```js
    'line.after-malformed': '{id} espera {after}, que não nomeia uma change numa forma que o roadmap saiba ler: fica bloqueada',
```

`roadmap-loop.mjs#problemParams` already gives `{ id, after: params.after }` for every problem but
`duplicate`, so the events, the end reply and the board say the new text with no edit there.

`docs/openspec-flow.md`, the **Named roadmaps.** paragraph: replace
`` a change listed twice, or an `after:` that names an unknown roadmap or change, is blocked and announced, never started. ``
with
`` a change listed twice, an `after:` that names an unknown roadmap or change, or an `after:` entry that is neither a bare id nor `<roadmap>/<id>`, is blocked and announced, never started. ``
No test pins that sentence (searched); the reworded D-14 docs test reads only the paragraph's keys,
which stay.

**H-4 The run files read once** (AC-2). Exact code.

`plugins/openspec/hooks/run-file.mjs`: above `runFileOfChange` add

```js
// The run files of `runFiles(cwd)`, each read once: [{ name, file, run }]. A call that looks up several changes reads them here (roadmap-named-nits).
export const runIndexOf = (cwd) => runFiles(cwd).map(({ name, file }) => ({ name, file, run: readRun(file) }));
```

and make the first line of `runFileOfChange` take an optional index (its comment gains
`` With `index` (runIndexOf's list) the records are read from it and no run file is read. ``):

```js
export function runFileOfChange(cwd, id, index = null) {
  const recorded = index !== null ? index.find(({ run }) => records(run, id)) : runFiles(cwd).find(({ file }) => records(readRun(file), id));
```

The fallback lines (the roadmap that lists the id, else the default) are unchanged.

`plugins/openspec/hooks/change-loop.mjs`: import `runIndexOf` beside `runFileOfChange` from
`./run-file.mjs`; `stateFactsOf` becomes

```js
export function stateFactsOf(start, id, { roadmapIds, index = null }) {
  const file = runFileOfChange(start, id, index);
  return runFactsOf(index?.find((e) => e.file === file)?.run ?? readRun(file), id, { onRoadmap: roadmapIds.has(id) });
}
```

and in `stateEntries` the line `const runs = runFiles(start).map(({ file }) => readRun(file));` becomes
`const index = runIndexOf(start);` followed by `const runs = index.map((e) => e.run);`, and its last
call becomes `stateFactsOf(start, cid, { roadmapIds, index })`. The lookup order is today's (the run
file that records the change, the default first; else its roadmap's; else the default's,
helper-conductor D-36); all lookups of one call now read one snapshot of the files. A fallback file
that does not exist is not in the index and is read as today (`readRun` gives the empty run). The
other callers (`placeFacts`, `placeChange`, `roadmap-loop.mjs#collectRoadmap`) pass no index.
`runFiles` stays imported in `change-loop.mjs` (the `state` listing uses it).

**H-5 The new tests** (`plugins/openspec/hooks/roadmap-named.test.mjs`). A new section at the end of
the file, after the last test, opening with:

```js
// ================================================================ roadmap-named-nits (AC-1, AC-2)
// Invariant: an `after:` token that is neither `<id>` nor `<roadmap>/<id>` is kept on its item and blocks its line with the problem
// `after-malformed`, said once and never started; a line of well-formed tokens never gets it. `stateEntries` reads each run file once
// per call. Layer: guard.mjs#parseRoadmap and #crossProblems, change-loop.mjs#stateEntries, run-file.mjs#runFileOfChange. Suite: roadmap-named.
```

and the import `import { countReads } from './stage-models-fixtures.mjs';` added after the file's
other imports (the one helper that counts `readFileSync` calls; no second copy is written). Every
name starts `roadmap-named-nits `. The section reuses the file's `ROUND_ONE`, `listing`,
`projectWithRoadmaps`, `twoRoadmaps`, `writeRunAt`, `decided`, `startsOf`, `events`, `jsonOf`,
`doNext`, `LINE_TEXT`, `render`, `cleanEnvLoop`, `OFFLINE`, `RUN`, `CHANGE` and `GUARD`.

| T | Name (after `roadmap-named-nits `) | What it asserts |
|---|---|---|
| N1 | `AC-1 N1 parseRoadmap keeps a malformed after token on the item and out of after` | the item of `## Round 1: a` / `- [ ] y (after: Alpha/x, z, a b)` has `after` `['z']` and `afterMalformed` `['Alpha/x', 'a b']` |
| N2 | `AC-1 N2 parseRoadmap gives a line with only well-formed tokens no afterMalformed field` | for `(after: alpha/x, default/z, w.1)` and for a line with no `after:`, `'afterMalformed' in item` is false |
| N3 | `AC-1 N3 parseRoadmap reads an empty token and an unclosed list as no malformed token` | `(after: x, )` gives `after` `['x']`; `(after: )` gives `[]`; `(after: Alpha/x` with no `)` gives `[]` and text holding `(after: Alpha/x`; none has `afterMalformed` |
| N4 | `AC-1 N4 crossProblems names a malformed token after-malformed` | `crossProblems(listing({ alpha: ROUND_ONE('[ ] a1 (after: Alpha/x)') }))`: `alpha`'s `a1` is `{ why: 'after-malformed', params: { after: 'Alpha/x' } }` by `deepEqual` |
| N5 | `AC-1 N5 crossProblems gives no after-malformed to well-formed tokens` | with `default` listing `x` and `alpha` `a1 (after: default/x, x)`: both maps have size 0 |
| N6 | `AC-1 N6 crossProblems: a duplicate wins over a malformed token, and a malformed token over an unresolved qualified one` | `default` `x (after: Alpha/y)` with `alpha` `x`: `default`'s `x` has `why` `duplicate`; `alpha` alone with `a1 (after: beta/x, Alpha/y)`: `a1` is `{ why: 'after-malformed', params: { after: 'Alpha/y' } }` |
| N7 | `AC-1 N7 a run blocks a line with a malformed token, says so once and never starts it` | `projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: Alpha/x)') })`, `r = decided(root, 'alpha 2')`: `startsOf(r)` is `[]`; `events(r.stdout)` includes `` `▸ ${LINE_TEXT('after-malformed', { id: 'a1', after: 'Alpha/x' })}` ``; `jsonOf(r.stdout).end.reply` includes that text; a second `doNext(root, ['--roadmap', 'alpha'])` prints no event holding it |
| N8 | `AC-1 N8 a run of a line with only well-formed tokens says no after-malformed line` | `alpha` `a1 (after: default/x)`, `default` `x`: after `decided(root, 'alpha 2')` no event and not the end reply hold `LINE_TEXT('after-malformed', { id: 'a1', after: 'default/x' })` |
| N9 | `AC-1 N9 line.after-malformed names the line and the token in both languages` | for `en` and `pt-BR`, `render(lang, 'line.after-malformed', { id: 'a1', after: 'Alpha/x' })` holds `a1` and `Alpha/x` and no `{`; the two texts differ |
| R1 | `AC-2 R1 stateEntries reads each run file once per call whatever the number of ids, with the same entries` | `twoRoadmaps()`; the default run file declares `d1` and `d2` (`blocked`, `tests-red`, phases `1` and `2`), `RUN.runFilePath(root, 'alpha')` declares `a1` and `a2` (`waiting-for-owner`, `waiting-pr-decision`, gate `decision`); `countReads([RUN.runFilePath(root), RUN.runFilePath(root, 'alpha')], ...)` around `CHANGE.stateEntries(root, { lang: 'en', env: cleanEnvLoop, gh: OFFLINE })`: `entries.map((e) => [e.change, e.state, e.reason.code])` is `[['a1', 'waiting-for-owner', 'waiting-pr-decision'], ['a2', 'waiting-for-owner', 'waiting-pr-decision'], ['d1', 'blocked', 'tests-red'], ['d2', 'blocked', 'tests-red']]` and the counts are exactly 1 and 1; the same with `{ id: 'a2' }` gives the one `a2` entry and counts 1 and 1 |
| R2 | `AC-2 R2 runFileOfChange reads no run file with an index and reads them as before without one` | the same two run files with `d1` and `a1`; `index = RUN.runIndexOf(root)` lists `[['default', <default file>], ['alpha', <alpha file>]]` by name and file; under `countReads` of both files, `runFileOfChange(root, 'a1', index)` is the alpha file and `runFileOfChange(root, 'zz', index)` the default file, with counts 0 and 0; without the index, `runFileOfChange(root, 'a1')` is the alpha file with counts 1 and 1 (today's walk: the default, then alpha) |

`scripts/test-map.json`, same task: `"plugins/openspec/hooks/roadmap-named.test.mjs"` is added as the
first entry of `files["plugins/openspec/hooks/stage-models-fixtures.mjs"]` (the list stays sorted), so
a change of `countReads` selects this file. No file is added or moved.

**H-6 The reworded pins** (AC-3; `plugins/openspec/hooks/guard.test.mjs`, suite `guard`). Each test keeps
its name and its place; its comment states the invariant, layer and suite below; its assertions are
replaced by the ones below, on file names, step names, flags, keys and the order of entries, never a
whole sentence. Each still goes red when its invariant breaks: the mutation in its row (H-7) breaks
the invariant and fails it. The section gains two helpers right after `GUIDANCE`, which is deleted
(no other test reads it):

```js
const shipRows = (start) => readFileSync(join(here, '..', 'skills', 'ship-change', 'SKILL.md'), 'utf8').split('\n').filter((l) => l.startsWith(start));
// The `- ` items of the `archive:` block of a config text (its guidance list), trimmed.
function archiveGuidance(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => /^\s*archive:\s*$/.test(l));
  assert.ok(at >= 0, 'an archive: block');
  const indent = lines[at].search(/\S/);
  const items = [];
  for (const l of lines.slice(at + 1)) {
    if (l.trim() !== '' && l.search(/\S/) <= indent) break;
    if (l.trim().startsWith('- ')) items.push(l.trim());
  }
  return items;
}
```

| Test (name kept) | Invariant · layer · suite | New assertions |
|---|---|---|
| D13-1 `multi-roadmaps D-13: the tick-roadmap row ticks the line in next.file` | the one `tick-roadmap` row of the delivery skill ticks the line the step reports (`next.file`, `next.line`), not a fixed file · `plugins/openspec/skills/ship-change/SKILL.md` · guard | `rows`, the `shipRows` of the row whose first cell is `` `tick-roadmap` `` (the start string the test reads today), has length 1; `rows[0]` includes each of `` `next.file` ``, `` `next.line` ``, `` `- [x] <id>` ``; `rows[0]` does not include `` `openspec/roadmap.md` `` |
| D13-2 `multi-roadmaps D-13: the open-archive-pr row stages the roadmap file tick-roadmap changed, openspec/roadmap.md when none` | the archive pull request stages the roadmap file `tick-roadmap` changed, the default file when none · ship-change skill · guard | `rows`, the `shipRows` of the row whose first cell is `` `open-archive-pr` `` (the start string the test reads today), has length 1; `rows[0]` includes `` `tick-roadmap` ``, `` `next.file` `` and `` `openspec/roadmap.md` ``; the index of `` `tick-roadmap` `` is below that of `` `next.file` ``, which is below that of `` `openspec/roadmap.md` `` |
| D13-3 `multi-roadmaps D-13: both config files carry the archive guidance line that names the named roadmaps` | in both config files the archive guidance names both places a roadmap lives, and no guidance item names the default file alone · `openspec/config.yaml` and `plugins/openspec/skills/devkit/templates/config.yaml` · guard | for each file, `g = archiveGuidance(text)`; exactly one item of `g` includes `openspec/roadmaps/<name>.md`, and it includes `openspec/roadmap.md`; no item of `g` includes `openspec/roadmap.md` without `openspec/roadmaps/<name>.md` |
| D14-1 `multi-roadmaps D-14 skill: the description names the roadmap name and round` | the devkit skill's description and hint name the roadmap's optional name and round, and the Use when list keeps its end · `plugins/openspec/skills/devkit/SKILL.md` frontmatter · guard | in `skillPart('---\n', '\n---\n')`, the `description:` line holds S1 before `Use when`; its part from `Use when` on holds S2 and matches E1; the `argument-hint:` line holds S3 (the strings below the table) |
| D14-2 `multi-roadmaps D-14 skill: the Roadmap section names the files, the flags, the replies and the run line` | the Roadmap section gives the command's words in order, both roadmap files, the flags of the calls after `run` (no `--round`), the three replies the session says and ends the turn on, and the run line with its named-and-round form; Status says the roadmaps lines come first · devkit skill · guard | in `roadmap = skillPart('\n## Roadmap\n', '\n## Status\n')`, the line that starts with a backtick and `/devkit roadmap ` holds S4, `` `openspec/roadmap.md` `` and `` `openspec/roadmaps/<name>.md` `` (the bracket order of S4 is the word order); `roadmap` holds `--gate task-left` and `--roadmap <name>` and no `--round`; the sentence `roadmap.match(E2)?.[0]` exists and holds `` `roadmap-unknown` ``, `` `roadmap-round-unknown` `` and `end the turn`; `roadmap` holds `` `devkit-roadmap: <n>` `` and `` `devkit-roadmap: alpha round 2 3` ``; `skillPart('\n## Status\n', '\n## Project\n')` holds `roadmaps lines come first` |
| D14-3 `multi-roadmaps D-14 docs: the flow page has the named-roadmap paragraph and the file rows name roadmap files` | the flow page says what a named roadmap is (its file, its own run file, the round word, the shared pool) and its rows name the roadmap files; the pack README names the command form · `docs/openspec-flow.md`, `plugins/openspec/README.md` · guard | the `**Named roadmaps.**` line holds `` `openspec/roadmaps/<name>.md` ``, `` `roadmap-run-<name>.json` ``, `` `round <k>` `` and `one pool`; the line starting S5 holds `` `openspec/roadmap.md` ``, `` `openspec/roadmaps/` `` and `` `tick-roadmap` ``; the line starting S6 holds `` `openspec/roadmap.md` `` and `` `openspec/roadmaps/*.md` ``; the line starting S7 holds `` `next.file` ``; some README line holds `` `/devkit roadmap [<name>] [round <k>] [<n>]` `` |
| D14-4 `multi-roadmaps D-14 config: the ADRs line holds the multi-roadmaps entry and then the entry of the round-29 change` | the ADRs line holds the multi-roadmaps entry (amends 0003, 0010 and 0013), directly followed by the round-29 entry (amends 0034), each with its number or its unnumbered name · `openspec/config.yaml` · guard | `entries = line.split('; ')`; `at` is the index of the entry matching E3, and `at >= 0`; `entries[at]` holds `amends 0003, 0010 and 0013`; `entries[at + 1]` matches E4 and holds `amends 0034` |

The strings (S) and regular expressions (E) the table names, exactly:

```js
const S1 = '/devkit roadmap [<name>] [round <k>] [<n>] ';
const S2 = '/devkit roadmap [<name>] [round <k>] [<n> | stop]';
const S3 = 'roadmap [<name>] [round <k>] [<n> | stop]';
const S4 = '`/devkit roadmap [<name>] [round <k>] [<n> | stop]`';
const S5 = '| P11 |';
const S6 = '| P13 |';
const S7 = '| `tick-roadmap` |';
const E1 = /\/devkit project \[<name>\]\."$/;
const E2 = /[^.]*`roadmap-round-none`[^.]*\./;
const E3 = /^ADR (\[multi-roadmaps\]|\d{4}) several named roadmaps\b/;
const E4 = /^ADR (\[round-29-link-and-criteria-fixes\]|\d{4}) /;
```

They are written inline in their tests (no shared constants), as the table says.

The comment lines of D13-1 to D13-3 (one shared, as today) and of D14-1 to D14-4 are rewritten to
`// <Invariant> Layer: <layer>. Suite: guard.` from the middle column, each with
`(roadmap-named-nits AC-3: keys, not sentences)` at its end. D14-2's word order is now read from the
command form `[<name>] [round <k>] [<n> | stop]`, which holds it, instead of the sentence that
repeats it.

**H-7 The mutation runs** (AC-1, AC-2, AC-3, AC-4). For each row: copy the file to the session's
scratchpad and record its `shasum -a 256`, make the one edit, run the row's command, copy the file
back and check the `shasum` matches. Save every run's output under a line naming the row in
`proof/mutations.txt`. A mutation row must fail exactly its test(s); a control row must pass.

| Row | File: the edit | Command (with the run rules above) | Expected |
|---|---|---|---|
| G13-1 | `plugins/openspec/skills/ship-change/SKILL.md`: in the `tick-roadmap` row, `` In `next.file`, `` becomes `` In `openspec/roadmap.md`, `` | `--test-name-pattern="^multi-roadmaps D-1[34]" plugins/openspec/hooks/guard.test.mjs` | D13-1 fails |
| G13-2 | same file: in the `open-archive-pr` row delete `` (`next.file` of that step, `openspec/roadmap.md` when none) `` | same | D13-2 fails |
| G13-3 | `plugins/openspec/skills/devkit/templates/config.yaml`: `(openspec/roadmap.md or openspec/roadmaps/<name>.md)` becomes `openspec/roadmap.md` | same | D13-3 fails |
| C13 (control) | same template: `tick its line there after archiving` becomes `tick that line once the change is archived` | same | all seven pass (the old D13-3 would fail) |
| G14-1 | `plugins/openspec/skills/devkit/SKILL.md`: in the description, `/devkit roadmap [<name>] [round <k>] [<n>] runs` becomes `/devkit roadmap [<n>] runs` | same | D14-1 fails |
| G14-2 | same file, Roadmap section: delete `` (`devkit-roadmap: alpha round 2 3`) `` | same | D14-2 fails |
| C14 (control) | same file, Roadmap section: `The words come in this order:` becomes `Give the words in this order:` | same | all seven pass (the old D14-2 would fail) |
| G14-3 | `docs/openspec-flow.md`, P11 row: `` `openspec/roadmap.md` or a file of `openspec/roadmaps/` `` becomes `` `openspec/roadmap.md` `` | same | D14-3 fails |
| G14-4 | `openspec/config.yaml`: `amends 0003, 0010 and 0013; ADR 0040` becomes `amends 0003 and 0010; ADR 0040` | same | D14-4 fails |
| M-AC1 | `plugins/openspec/hooks/guard.mjs`: delete the `after-malformed` line of `crossProblems` (H-3) | `--test-name-pattern="^roadmap-named-nits AC-1 " plugins/openspec/hooks/roadmap-named.test.mjs` | N4, N6 and N7 fail; N1 to N3, N5, N8, N9 pass |
| M-AC2 | `plugins/openspec/hooks/change-loop.mjs`: in `stateEntries`, `stateFactsOf(start, cid, { roadmapIds, index })` becomes `stateFactsOf(start, cid, { roadmapIds })` | `--test-name-pattern="^roadmap-named-nits AC-2 " plugins/openspec/hooks/roadmap-named.test.mjs` | R1 fails on the counts (above 1), its entries assertion holding; R2 passes |
| M-AC4 | `plugins/openspec/hooks/roadmap-named.test.mjs`: in `DEFAULT_RUN_FILE` (H-8), `places: 2` becomes `places: 3` | `--test-name-pattern="^AC-14 a default run" plugins/openspec/hooks/roadmap-named.test.mjs` | the AC-14 test fails |

Every command is `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs <the column's arguments>`.

**H-8 The default run file** (AC-4; `roadmap-named.test.mjs`, test `AC-14 a default run prints,
returns and writes what it did before this change (guard of today, passes on the base)`, name kept).
Invariant: a default run's run line and JSON are the base's, and its run file is the empty run with
the fields the run sets. Layer: `roadmap-loop.mjs#runCmd`. Suite: roadmap-named. Replace the
`DEFAULT_RUN_FILE` constant with:

```js
// The run file a default run writes: emptyRun() with the fields this run sets; `updatedAt` and `capacity` move and are checked apart (roadmap-named-nits AC-4).
const DEFAULT_RUN_FILE = (() => {
  const { updatedAt, capacity, ...fields } = RUN.emptyRun();
  return JSON.stringify({ ...fields, session: 'S1', places: 2, starting: ['a', 'b'], queue: ['a', 'b', 'c'] });
})();
```

(the spread keeps `emptyRun()`'s key order, which the written file follows), and the test's last
`assert.equal(JSON.stringify(rest), DEFAULT_RUN_FILE.replace(/}$/, ...))` becomes
`assert.equal(JSON.stringify(rest), DEFAULT_RUN_FILE);`. The comment line above the two constants
becomes `// The reply is a constant captured by running the base's \`run\` on this project; the file is emptyRun() with the fields the run sets, and its \`updatedAt\` and \`capacity\` move.`;
the invariant line above becomes `// Invariant: a default run's run line and JSON are what they were before multi-roadmaps (AC-14), held as constants captured on the base, and its run file is the empty run with the fields the run sets.`
`DEFAULT_RUN_STDOUT` and the other assertions are not edited.

Estimate: 3 h optimistic, 5 h likely, 8 h pessimistic (the own-files gate selects most of the suite
through `guard.mjs` and `change-loop.mjs`, about 5 to 8 minutes on the fake git, CLAUDE.md).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-3 the token: parser, problem, messages, comments, docs | 1 | Core | LOW |
| H-5 N1 to N9 | 1 | Testing | LOW |
| H-4 the index, R1, R2, the map line | 1 | Core | MEDIUM |
| H-6 the seven reworded pins | 1 | Testing | LOW |
| H-8 the default run file | 0.25 | Testing | LOW |
| H-7 twelve mutation runs | 0.75 | Testing | LOW |
| the alone runs, validations and the gate | 1 | Testing | MEDIUM |

Risks: `countReads` keys by the path string, so a path written differently would count 0 and R1
would pass for nothing (MEDIUM × MEDIUM; R1 asserts exactly 1, not at most 1, and task 1.2's red run
on the base shows counts above 1 for the same keys); the new text trips the replies test with a word
it refuses (LOW × LOW; task 1.3 runs `change-loop-next.test.mjs` alone before the gate); a sibling
merge moves an anchor of H-3 or H-6 (LOW × MEDIUM; task 1.1 merges and corrects the plan in the same
commit); a mutation run leaves a file edited (LOW × HIGH; the `shasum` check of every row and the
`git diff --stat` comparison of task 1.8).

Assumptions (each is where the plan breaks if reality differs): `crossProblems` is the only path
from a roadmap line to the run's blocked lines (`roadmap-loop.mjs#collectRoadmap`, read at the plan
base); `stateEntries` makes no run-file read through `unfinished` or `listingIds` (read at the plan
base: they read checkouts and the `runs` already read); the four ids of R1 have no change folder, so
`nextAction` is not called and the counts measure `stateEntries`'s own reads, which is the nit's
scope (a read inside `nextAction` for an open change is that function's own and is not changed,
AC-5); `countReads` of `stage-models-fixtures.mjs` counts `readFileSync` calls made through the
modules' named imports (its use in `stage-models-retry.test.mjs`).

## 1. The token, the run-file index, the pins, the default run file, and the evidence gate

- [x] 1.1 Conductor: when `origin/main` has moved past `c9d1feb2`, merge it (H-1) and commit the merge
  with the plan corrections it calls for. Check: `git status --short` is empty after the commit, and
  `git merge-base --is-ancestor origin/main HEAD` exits 0. Files: the merge; `proposal.md`, `tasks.md`
  when an anchor moved (AC-5).
- [x] 1.2 Write N1 to N9, R1 and R2 (H-5), add the `countReads` import, and add the map line of H-5 to
  `scripts/test-map.json`; run them on the code as it is:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^roadmap-named-nits " plugins/openspec/hooks/roadmap-named.test.mjs`,
  saved as `proof/red.txt`. Check: N1, N4, N6, N7, N8 and N9 fail (no `afterMalformed`, no problem, no
  message: N7's line starts, and `render` refuses the unknown key in N8 and N9); N2, N3 and N5 pass; R1 fails on the counts only, with the counts above 1 printed in
  its assertion message and its entries assertion holding (the entries of the base); R2 fails on
  `RUN.runIndexOf` (not a function). This run is the task's check, never a gate. Also
  `python3 -c "import json; m=json.load(open('scripts/test-map.json')); assert m['files']['plugins/openspec/hooks/stage-models-fixtures.mjs'][0] == 'plugins/openspec/hooks/roadmap-named.test.mjs'"`
  exits 0. Files: `plugins/openspec/hooks/roadmap-named.test.mjs`, `scripts/test-map.json` (AC-1, AC-2).
- [x] 1.3 Make the token rule (H-3): `parseRoadmap`, `crossProblems` and their comments, the two
  message lines, the D-2 invariant comment, the flow-page sentence. Check: the command of 1.2 with
  `--test-name-pattern="^roadmap-named-nits AC-1 "` passes N1 to N9; and
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs`
  passes (the message tables, H-2), saved as `proof/message-tables.txt`. Files:
  `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/hooks/roadmap-named.test.mjs` (comment only), `docs/openspec-flow.md` (AC-1, AC-5).
- [x] 1.4 Make the run-file index (H-4). Check: the command of 1.2 with
  `--test-name-pattern="^roadmap-named-nits AC-2 "` passes R1 and R2; `git diff --stat -- plugins/openspec/hooks/roadmap-loop.mjs`
  is empty. Files: `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/hooks/change-loop.mjs` (AC-2, AC-5).
- [x] 1.5 Reword D13-1 to D13-3 and their comment, add `shipRows` and `archiveGuidance`, delete
  `GUIDANCE` (H-6). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^multi-roadmaps D-13" plugins/openspec/hooks/guard.test.mjs`
  passes the three on today's text; `grep -c "GUIDANCE" plugins/openspec/hooks/guard.test.mjs` prints 0.
  Files: `plugins/openspec/hooks/guard.test.mjs` (AC-3).
- [x] 1.6 Reword D14-1 to D14-4 and their comments (H-6). Check: the command of 1.5 with
  `--test-name-pattern="^multi-roadmaps D-14"` passes the four on today's text. Files:
  `plugins/openspec/hooks/guard.test.mjs` (AC-3).
- [x] 1.7 Derive `DEFAULT_RUN_FILE` (H-8). Check:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^AC-14 a default run" plugins/openspec/hooks/roadmap-named.test.mjs`
  passes; `grep -n "RUN.emptyRun()" plugins/openspec/hooks/roadmap-named.test.mjs` shows the
  constant. Files: `plugins/openspec/hooks/roadmap-named.test.mjs` (AC-4).
- [x] 1.8 Run the twelve rows of H-7 and save `proof/mutations.txt`. Check: each mutation row fails
  exactly its tests, on the mutated key; C13 and C14 pass all seven; every `shasum` matches after the
  restore; and `git diff --stat` after the last restore equals the one taken before the first row
  (saved in the same file). These runs are in `evidence.md` before the first review round
  (AC-1, AC-2, AC-3, AC-4).
- [x] 1.9 Run the touched test file alone:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs`,
  saved as `proof/roadmap-named-alone.txt`. Check: it passes, and its `suite:` line is in its own
  `pass` row of `evidence.md` (AC-1, AC-2, AC-4, AC-5).
- [x] 1.10 Run the other touched test file alone:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs`,
  saved as `proof/guard-alone.txt`. Check: it passes, and its `suite:` line is in its own `pass` row
  of `evidence.md` (AC-3, AC-5).
- [x] 1.11 Run `openspec validate roadmap-named-nits --type change --strict` and `claude plugin validate .`.
  Check: both exit 0, outputs saved as `proof/validate.txt` (AC-1).
- [ ] 1.12 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files && python3 scripts/check.py`
  green, run only after `df -h /` shows free space and while `/var/tmp/devkit-suite/whole-suite.lock`
  does not exist (checked again after the run), as a background command with no other suite running;
  output saved as `proof/gate-own-files.txt`; no `selected the whole suite` line. Each part is its own
  `pass` row in `evidence.md`, the own-files row with the run's `selected` lines and `suite:` line
  (AC-1, AC-2, AC-3, AC-4, AC-5).

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/roadmap-coordination/spec.md` into `openspec/specs/roadmap-coordination/spec.md` and ticks the
  line in `openspec/roadmaps/coordinator.md`.
- At the retro: the board's own per-id run-facts lookup (`roadmap-loop.mjs#collectRoadmap`) could take
  the same index; a roadmap line is proposed only if the owner wants it.
