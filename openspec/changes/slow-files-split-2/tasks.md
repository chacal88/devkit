<!-- devkit-stage tasks result=passed attempt=1 commit=129ed55dc1a170c1ddae03980884ca8e33054a81 -->
# Tasks

Change: `slow-files-split-2` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `129ed55d` on `origin/main` `d71e7644`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-10).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every cut,
every moved helper, every map line and every edited list is fixed below. No product script is edited
(AC-5): the edited files are test files, fixtures modules, `scripts/test-map.json`, the `live:` line of
`openspec/config.yaml` and comment lines. No test is renamed, removed or added, and no line inside a
test block (H-9, AC-5) changes. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or
writes an ADR: `release.md` carries the release (`packs: []`). `CLAUDE.md` is never edited.

Every suite command of this plan runs as a background command of the tool (never with a shell `&`),
on the fake git (no `DEVKIT_SUITE_GIT`), prefixed `env TMPDIR=/private/var/tmp/devkit-suite` on this
machine (the gate tasks write the command without the prefix). Before a suite command, `df -h /` shows
free space, and while `/var/tmp/devkit-suite/whole-suite.lock` exists with another holder's id no suite
file runs at all. A run that this plan says holds the lock writes its own id first and releases it
only if it still holds it:
`mkdir -p /var/tmp/devkit-suite; L=/var/tmp/devkit-suite/whole-suite.lock; while [ -e "$L" ]; do sleep 30; done; echo slow-files-split-2 > "$L"; <runs>; [ "$(cat "$L" 2>/dev/null)" = slow-files-split-2 ] && rm -f "$L"`
(the runs and the release are joined with `;`, so a red run releases it too). Proof files are saved,
as printed, under `openspec/changes/slow-files-split-2/proof/`; scratch scripts and probe worktrees live
in the session's scratchpad or under `/var/tmp/devkit-suite/`, never in the tree. End every task with
`git status --short`.

## Plan approval

Approved on 2026-12-05 by the coordinator session, which answers for the owner on the owner's standing
delegation (the owner's words, quoted: `Você tem que responder. Eu não vou responder.`). The coordinator's
words: `Coordinator: plan approved`. Its conditions, folded into the tasks below:

1. `python3 scripts/check.py` and `python3 scripts/gen-catalog.py --check` are green on the base before the
   implementer starts (both exit 0 on `d71e7644`, run by the conducting session on 2026-12-05).
2. The old file names, the test-file count and the suite's minutes are searched before the first commit
   (H-8, H-8c); `scripts/test-map.json` gains each new file and module in the commit that creates it.
3. Each of the nine parts is run alone and its seconds go into the evidence; a part above 120 s is cut
   further in this change, never left as a follow-up.
4. The AC-5 proof is a script whose output is in `proof/`.
5. The two whole-suite runs happen once each, after the last merge of the base, under the lock, with
   nothing else running; their minutes are the numbers any document states.
6. The open line `suite-tmpdir-symlink` of `openspec/roadmaps/train.md` gets the new file name, and only
   that, in the commit of the split.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `parts-under-two-minutes` | 1.2, 1.3, 1.4, 1.5, 1.8, 2.1 |
| AC-2 | `same-tests-per-file` | 1.1, 1.2, 1.3, 1.4, 1.5, 2.1 |
| AC-3 | `map-names-the-parts` | 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.4 |
| AC-4 | `direct-pair-measured` | 2.2 |
| AC-5 | `no-behaviour-change` | 1.2, 1.3, 1.4, 1.5, 1.7, 2.1, 2.3 |

## The how

**H-1 The seconds the split rests on.** Each original file was run alone today on an idle 14-core
machine, fake git, `env TMPDIR=/private/var/tmp/devkit-suite node scripts/test-suite.mjs <file>`, all
green (the coordinating session's runs, at the plan base): `change-loop-compozy` 214.1 s (219 tests),
`change-loop-declared` 124.4 s (74), `change-loop-remote-state` 107.3 s (243: 159 top-level tests and 84
subtests) and `change-loop-remote` 107.5 s (40). A file's tests run one after the other in one process,
so the sum of its top-level tests' durations in the spec output is its time (214.0, 124.3, 107.2 and
107.4 s). The seconds per section below are those sums, each test placed in the section whose heading
precedes it at the plan base (line numbers at `129ed55d`; a heading is a column-0 comment line of 20 or
more `-` or `=`). Target: about 75 s per part alone, so that a part stays well below 120 s beside other
files under load, with no more parts than that needs. The four logs are
`/private/tmp/claude-501/s/395999257468/scratchpad/base/{compozy,declared,remote-state,remote}.log`
(task 1.1 commits them).

| File | Heading line: section | Tests | Seconds |
|---|---|---|---|
| compozy | 35: the command, the wiring | 19 | 0.1 |
| compozy | 296: /conduct retired, the documents and ADR 0011 | 20 | 5.2 |
| compozy | 592: stage-roles: the four agents, the skills, the verifier and the roles page | 24 | 0.0 |
| compozy | 721: stage-roles: the loop | 32 | 9.1 |
| compozy | 1079: stage-roles docs | 5 | 0.0 |
| compozy | 1178: roadmap-coordinator-followups: phase 1 | 2 | 0.1 |
| compozy | 1211: roadmap-coordinator-followups, phase 3 | 5 | 6.4 |
| compozy | 1302: compozy-driver: the entry, the view and the record steps | 14 | 6.8 |
| compozy | 1522: the view (D-3), pure | 20 | 0.0 |
| compozy | 1780: the run record and the view command (D-3), real files | 5 | 12.6 |
| compozy | 1838: confirm (D-3) | 5 | 33.1 |
| compozy | 1909: the record steps (D-4) | 17 | 48.5 |
| compozy | 2161: the record steps under a handed key (task 4.11) | 13 | 29.5 |
| compozy | 2314: roadmap-sessions-upfront, phase 2: the wait loop | 1 | 0.0 |
| compozy | 2348: roadmap-sessions-upfront, phase 3: a lone change | 1 | 0.0 |
| compozy | 2370: roadmap-sessions-upfront, phase 4: the triage and the drift | 17 | 16.6 |
| compozy | 2696: compozy-driver-gaps, phase 1: the view and the run record | 19 | 46.1 |
| declared | 35 to 340: AC-1 (five headings), AC-1 and AC-10 | 23 | 30.5 |
| declared | 341: AC-7: one more review round on the owner's word | 12 | 56.2 |
| declared | 591 to the end: AC-13 to blocked-why-held (17 headings) | 39 | 37.6 |
| remote-state | 29 to 401: write-back, reply --stdin, the Jira skill and docs (before the first heading) | 23 | 4.2 |
| remote-state | 402: the token budget | 42 | 21.1 |
| remote-state | 845: change-state: phase 1 | 29 | 6.5 |
| remote-state | 1289: change-state: phase 2, the state command | 5 | 12.9 |
| remote-state | 1375: change-state AC-2: every change in play | 3 | 5.1 |
| remote-state | 1414: change-state AC-3, AC-5: the command against next | 4 | 40.1 |
| remote-state | 1494: change-state AC-4: the run file through the command | 4 | 6.3 |
| remote-state | 1534: state-skips-unlocated (phase 1) | 21 | 10.9 |
| remote-state | 1787: commit-attribution | 20 | 0.0 |
| remote-state | 1882: roadmap-sessions-upfront, phase 5: the held state | 8 | 0.0 |
| remote | 25: remote-worker: the claim at open | 10 | 18.1 |
| remote | 269: remote-worker: the place on the change's side | 10 | 42.4 |
| remote | 465: jira-entry: the entry (start and open) | 14 | 22.9 |
| remote | 684: jira-entry: the write-back (next) | 6 | 23.9 |

(Tests are top-level tests; the remote-state counts leave out the subtests.) No section takes more than
120 s, so no section is cut between two tests and no new subheading is written.

**H-2 The parts.** All in `plugins/openspec/hooks/`. A part holds its sections in the original order,
each from its heading line to the line before the next part's first heading; the three original files
other than `change-loop-compozy.test.mjs` are deleted (`git rm`). Expected seconds alone = the H-1 sums
(about 1 s more for the process and its imports).

| Original file | Part | Sections (heading lines at `129ed55d`) | Tests | Expected s |
|---|---|---|---|---|
| `change-loop-compozy.test.mjs` | `change-loop-compozy.test.mjs` (kept name) | 35 to 1908: the command and the wiring to confirm (D-3) | 151 | 73.5 |
| | `change-loop-compozy-record.test.mjs` | 1909 to 2313: the record steps (D-4), the record steps under a handed key | 30 | 77.9 |
| | `change-loop-compozy-triage.test.mjs` | 2314 to the end: roadmap-sessions-upfront phases 2, 3 and 4, compozy-driver-gaps phase 1 | 38 | 62.6 |
| `change-loop-declared.test.mjs` | `change-loop-declared-ends.test.mjs` | 35 to 340, then 591 to the end (every section but AC-7) | 62 | 68.1 |
| | `change-loop-declared-rounds.test.mjs` | 341 to 590: AC-7, one more review round on the owner's word | 12 | 56.2 |
| `change-loop-remote-state.test.mjs` | `change-loop-remote-state-budget.test.mjs` | 29 to 1413: the write-back and Jira tests before the first heading, the token budget, change-state phases 1 and 2, change-state AC-2 | 165 (102 top-level, 63 subtests) | 49.8 |
| | `change-loop-remote-state-locate.test.mjs` | 1414 to the end: change-state AC-3/AC-5 and AC-4, state-skips-unlocated, commit-attribution, roadmap-sessions-upfront phase 5 | 78 (57 top-level, 21 subtests) | 57.3 |
| `change-loop-remote.test.mjs` | `change-loop-remote-worker.test.mjs` | 25 to 464: remote-worker phases 1 and 2 | 20 | 60.5 |
| | `change-loop-remote-jira.test.mjs` | 465 to the end: jira-entry, the entry and the write-back | 20 | 46.8 |

Totals per original: 219, 74, 243 and 40 tests, as at the base. The largest single tests: 23.5 s
(`declared-rounds`) and 23.2 s (`compozy`). The kept part holds `change-loop docs: the design records the
answers` (line 349, the pin test that `deliver-check-archive-summary.test.mjs` reads by the file name,
ADR 0027 and ADR 0030, `openspec/specs/reviews-check/spec.md`) and every line the test `change-loop
retire: /conduct is not shipped and nothing points at it` flags: its scan exempts only
`change-loop-compozy.test.mjs`, and the regex `/\/(?:[\w-]+:)?conduct\b(?!-check)/` without `/devkit
change` matches lines 296, 302 and 306 only, all in section 296. No other part, fixtures module or new
header comment may hold such a line (H-7 headers name no `/conduct`).

Each part starts with three comment lines, then the original's import block narrowed to the names the
part uses (an unused name is dropped, the order kept), then the original preamble statements
(`fakeGitFile();`, and where the original has it, the `IDENT` comment and loop), then its sections:

1. `// node scripts/test-suite.mjs plugins/openspec/hooks/<part>.test.mjs` (the kept part keeps its line 1);
2. `// slow-files-split-2: part <k> of <n> of <original>.test.mjs, split at its section headings: <the
   sections of the H-2 row>. The other parts are <names>; what they share is in <the fixtures modules it
   imports>.`;
3. `// The header of the file before the split: ` followed by the original's header prose: line 2 for
   compozy, remote-state and remote; lines 1 to 8 for declared, as further comment lines, with the path
   of its `alone:` command changed to the part's own.

**H-3 The shared helpers.** A top-level declaration of an original that a part other than its own uses
moves to the new fixtures module of that file, the whole statement and the comment lines directly
above it (a section heading and its `Invariant:` block stay in the part), its text unchanged but for an
`export ` prefix; every part (the declaring one included)
imports the names it uses from the module. The lists come from a scope-aware scan of each file (every
identifier reference resolved to a top-level binding, shadowed names left out), with the parts of H-2:

- `plugins/openspec/hooks/change-loop-compozy-fixtures.mjs`: `frontmatterOf` (line 36), `agentSkills`
  (39), `assetOf` (595), `neverOf` (601), `planNext` (728), `ADR_FOLDER` (835), `adrRecord` (836),
  `adrChange` (837), `treeOf` (855), `emptyRec` (1524), `rec` (1525), `cview` (1526), `endAction` (1528),
  `recFile` (1782), `viewOf` (1783), `readRec` (1784), `approvalPlan` (1785), `confirmRun` (1840), `step`
  (1911). (`frontmatterOf` and `agentSkills` only because `assetOf` calls them.)
- `plugins/openspec/hooks/change-loop-declared-fixtures.mjs`: `errorOf` (32), `declare` (216), `linesOf`
  (217), `recordOf` (218), `stepsOf` (219), `withTasks` (223). `LANGS`, `reply` and `DECISION` (30, 31,
  33) stay in `change-loop-declared-ends.test.mjs`, the only part that uses them.
- `plugins/openspec/hooks/change-loop-remote-state-fixtures.mjs`: the statement of line 847
  (`changeState`, `runFactsOf`, `githubSilent`, `sessionTitle: titleOf`, `STATE_ICON` destructured from
  `changeLoopModule`, exported as one `export const { ... } = changeLoopModule;`), `stateOf` (848),
  `planStage` (849), `grillOf` (850), `approvalEnd` (851), `ceilingEnd` (853), `stateCmd` (1291),
  `entriesOfRun` (1292), `entryOf` (1293), `noGh` (1294), `answeringGh` (1295), `writeRunFile` (1296),
  `TASK_REC` (1301), `nowIso` (1302), `roadmapOfIds` (1303), `withRoadmap` (1304), `OPEN` (1377).
  `silentEnd` (852), `ownerEnd` (855) and `noMarker` (1305) stay in place.
- `change-loop-remote.test.mjs`: its two parts share no top-level helper of the file, so no module is
  made; `change-loop-remote-fixtures.mjs` (already shared with remote-state) keeps its code.

Each module starts with two comment lines in the form of `change-loop-remote-fixtures.mjs`: `What the
parts of <original>.test.mjs share (slow-files-split-2): the top-level helpers more than one part uses,
moved here unchanged. No test lives here and nothing is made when the module is imported: a folder, a
spawn or a git call happens only when one of its functions runs. A test file never imports another
test file; what two test files share is moved to a module like this one.` It imports only what the
moved text uses (the scan's list: for compozy `node:fs`, `node:path`, `./test-fixtures.mjs`,
`./deliver-check.mjs` `approvalState`, `./change-loop.mjs` `main` and the namespace `changeLoopModule`,
`./change-loop-fixtures.mjs` `readRepo`; for declared `node:fs`, `node:path`, `./test-fixtures.mjs`,
`./change-loop-fixtures.mjs`, the namespace `CL` of `./change-loop.mjs`; for remote-state
`node:assert/strict`, `node:fs`, `node:path`, `./test-fixtures.mjs`, `./change-loop.mjs` `main` and the
namespace `changeLoopModule`), with the local names the original used (`cleanEnvLoop as cleanEnv`, `head
as stageHead`). It does not import `scripts/git-fake.mjs`, calls no `fakeGitFile()`, imports no test
file, and makes no folder at import (`test-tmp.test.mjs`, `git-seam.test.mjs` C-1 and `suite-speed AC-3
no test file under plugins imports another test file` read every fixtures module). If a part fails
with a `ReferenceError` the scan missed, the name moves the same way and the task's note says so.

**H-4 The test map** (`scripts/test-map.json`; keys and lists stay sorted in byte order, as now):

- `slow`: the four originals out, the nine parts in (50 entries become 55).
- `files`: in each of the 48 lists that name an original (`change-loop-compozy` 42, `change-loop-declared`
  25, `change-loop-remote-state` 22, `change-loop-remote` 18), the original is replaced by all of its
  parts, so every key selects the same tests as before, as parts; except the two live-document keys,
  which list the parts that read the live file (H-8): `openspec/config.yaml` gets
  `change-loop-compozy.test.mjs` (as now), `change-loop-declared-ends.test.mjs` and
  `change-loop-remote-state-locate.test.mjs`; `openspec/roadmap.md` gets `change-loop-compozy.test.mjs`
  (as now) and `change-loop-remote-state-budget.test.mjs`.
- New `files` keys: `plugins/openspec/hooks/change-loop-compozy-fixtures.mjs` with the three compozy
  parts, `plugins/openspec/hooks/change-loop-declared-fixtures.mjs` with the two declared parts,
  `plugins/openspec/hooks/change-loop-remote-state-fixtures.mjs` with the two remote-state parts (M5: a
  file under a suite folder needs a key).
- `direct`: in `plugins/openspec/hooks/change-loop.mjs`, the four originals replaced by the nine parts
  (M8 holds: each is in that key's `files` list).
- `shared` and `scanners`: unchanged.

**H-5 The stem lists of `plugins/openspec/hooks/test-suite.test.mjs`** (names that point at the moved
tests; no assertion changes). Each original stem is replaced in place by the stems of H-2, in the H-2
order: `change-loop-compozy` by `change-loop-compozy`, `change-loop-compozy-record`,
`change-loop-compozy-triage`; `change-loop-declared` by `change-loop-declared-ends`,
`change-loop-declared-rounds`; `change-loop-remote-state` by `change-loop-remote-state-budget`,
`change-loop-remote-state-locate`; `change-loop-remote` by `change-loop-remote-worker`,
`change-loop-remote-jira`. Where: `KEPT_HUB_READERS` (both hubs, lines 1203 to 1216; `hubLinkProblems`
compares exactly with the map's two hub keys), `HUB_DROPPED['plugins/openspec/hooks/train-loop.mjs']`
(1281 to 1283) and `DIRECT_ENTRIES['change-loop.mjs']` (2161 to 2164; compared exactly with the map's
`direct` entry). The live-reader lists get the reader parts only: `readers['openspec/roadmap.md']`
(line 1167) `change-loop-remote-state` becomes `change-loop-remote-state-budget`;
`readers['openspec/config.yaml']` (1169) `change-loop-declared` becomes `change-loop-declared-ends` and
`change-loop-remote-state` becomes `change-loop-remote-state-locate` (`change-loop-compozy` stays);
`CONFIG_LIVE_READERS` (2013 to 2016) the same two replacements; the loop of line 2024
`['change-loop-remote-state', 'guard']` becomes `['change-loop-remote-state-budget', 'guard']`.
`SPLIT_PARTS` is not edited (it records fast-suite's split; `suiteStem` and `stem` need each written
stem to name exactly one file, which the parts do). Two comments above lists gain a sentence: above
`KEPT_HUB_READERS`, `A file slow-files-split-2 split is written as its part stems too.`; above
`CONFIG_LIVE_READERS`, `The files slow-files-split-2 split are named by the part that holds the reading
test (its proof/live-readers.txt).`

**H-6 `openspec/config.yaml`**: in the `live:` command of `devkit.delivery`, only the file list changes:
`plugins/openspec/hooks/change-loop-declared.test.mjs` becomes
`plugins/openspec/hooks/change-loop-declared-ends.test.mjs`, and
`plugins/openspec/hooks/change-loop-remote-state.test.mjs` becomes
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`
(both read a live document); `change-loop-compozy.test.mjs` stays. `guard.test.mjs` `conductor AC-22
live-check: every file of this repository's delivery.live command exists and is mapped in
scripts/test-map.json` then holds: each named file exists and is in the map's `slow` list.

**H-7 Comments that state a fact about the tree** (outside test blocks; each names the part that now
holds what it describes):

- `Suite: change-loop-declared` (lines 38 to 1406, 24 comments, one of them over lines 1321 and 1322)
  becomes `Suite: change-loop-declared-ends` or `Suite: change-loop-declared-rounds` by the part the
  comment lands in (only line 346 lands in `-rounds`); `Suite: change-loop-remote-state` (382) becomes
  `Suite: change-loop-remote-state-budget`. The existing `Suite: change-loop` comments of the compozy
  sections are not edited (they named another file before this change).
- `plugins/openspec/hooks/status-line.test.mjs` line 5: `change-loop-remote-state.test.mjs` becomes
  `change-loop-remote-state-budget.test.mjs and change-loop-remote-state-locate.test.mjs` (the state
  command's tests are in both).
- `plugins/openspec/hooks/change-state-stages.test.mjs` line 4: `change-loop-remote-state.test.mjs (E-1)`
  becomes `change-loop-remote-state-budget.test.mjs (E-1)`.
- `plugins/openspec/hooks/test-fixtures.mjs` line 687: `shared with change-loop-declared.test.mjs` becomes
  `shared with change-loop-declared-rounds.test.mjs` (`conflictOnTest` is called at line 525, in AC-7).
- `plugins/openspec/hooks/change-loop-remote-fixtures.mjs` line 1: the two halves it names become the two
  parts that import it, `change-loop-remote-jira.test.mjs` and `change-loop-remote-state-budget.test.mjs`
  (the rest of the line unchanged).

Not edited, and why: the line-3 headers of `change-loop-guard-modes`, `-next`, `-open`, `-post-merge` and
`-release-note` quote the header of a file before an earlier split; ADRs 0027, 0030, 0034 and 0037 (ADR
0037 stays as written, requirements.md) and `openspec/specs/reviews-check/spec.md` name the kept file
or past figures; `openspec/trains/*.md`, `CHANGELOG.md`, `openspec/changes/archive/` and the fixture
text of `plugins/panel/hooks/fixtures/phases.ts` are records; the open roadmap line `suite-tmpdir-symlink`
(`openspec/roadmaps/train.md` line 38) names `change-loop-remote-state.test.mjs` for a test that moves to
`change-loop-remote-state-budget.test.mjs`: task 1.4 changes that file name in it, and nothing else
(coordinator's condition 6). `CONTRIBUTING.md` names only the kept file (the pin-test sentence) and states no count of
these files; its minutes are checked in task 2.2.

**H-8 The search for tests that pin names, stems, counts and times** (run at the plan base; task 1.7
runs the old-name grep again on the result):

| Grep | Hits | Effect |
|---|---|---|
| `git grep -nE "change-loop-(compozy\|declared\|remote)" -- . ':(exclude)openspec/changes/archive/**' ':(exclude)CHANGELOG.md'` | `scripts/test-map.json` (H-4); `test-suite.test.mjs` 1167, 1169, 1204-1205, 1214-1215, 1282-1283, 2014, 2024, 2162-2163 (H-5); `openspec/config.yaml` 33 (H-6); `deliver-check-archive-summary.test.mjs` 378, 551, 562, 573 (the kept file: no edit); `status-line.test.mjs` 5, `change-state-stages.test.mjs` 4, `test-fixtures.mjs` 687, `change-loop-remote-fixtures.mjs` 1 (H-7); the four files' own headers and `Suite:` lines (H-2, H-7); line 312 of the compozy file (the scan's exemption of the kept name: no edit); ADRs, spec, trains, roadmaps, `CONTRIBUTING.md` 68, `plugins/panel/hooks/fixtures/phases.ts` (H-7, not edited) | as listed |
| `grep -nE "SPLIT_PARTS\|partsOf\|suiteStem\|function stem\|KEPT_HUB_READERS\|CONFIG_LIVE_READERS\|HUB_DROPPED\|HUB_OWN\|DIRECT_ENTRIES" plugins/openspec/hooks/test-suite.test.mjs` | `SPLIT_PARTS` (34), `partsOf` users (189, 1181, 1191, 1193-1194, 1303-1308): none expands a split stem of this change; `suiteStem`/`stem` (1157, 1229) need one file per written stem | H-5 |
| `grep -n "delivery.live\|readLiveSetting" plugins/openspec/hooks/guard.test.mjs` | `conductor AC-22 live-check` (2219): every `delivery.live` file exists and is in `slow` | H-6 and H-4 together |
| The scanners of every test and fixtures file: `test-tmp.test.mjs` `rawTempCalls` (134, `*.test.mjs` and `*-fixtures.mjs`); `git-seam.test.mjs` `fakeServedFiles`, `scanFakeAware`, `REAL_GIT_SITES` (127: only `test-fixtures.mjs`); `test-suite.test.mjs` `suite-speed AC-3 no test file under plugins imports another test file`; `guard.test.mjs` `no test env blanks DEVKIT_BRANCH without also blanking GITHUB_HEAD_REF`; `scripts/check.py` `check_awaited_subtests`, `check_no_skipped_tests`; the compozy file's `/conduct` scan (302) | moved text is unchanged; new headers and modules add no raw temp call, git spawn, test-file import or `/conduct` line | none |
| `grep -nE "import\.meta\|fileURLToPath\|\.test\.mjs" <the four files>` | no test reads its own file name; only comments name test files | none |
| `git grep -nE "about 3 minutes\|about 4 on real\|about 5 minutes\|under about 180 s\|largest selected\|\b(383\|342\|324\|295) s\b"` (archive and this change excluded) | `CLAUDE.md` 34-35, `CONTRIBUTING.md` 48 and 52, `docs/openspec-flow.md` (the phase gates sentence), ADR 0037 105 and 165, ADR 0046 72, the roadmap line of this change; no test pins any of them (`grep` of the test files and fixtures modules for the same phrases: no hit) | task 2.2 checks the direct figure; ADRs untouched |
| `grep -rnE "slow\.length\|suiteFiles\(REPO_ROOT\)\.length" plugins/openspec/hooks/*.test.mjs` | no test pins the number of suite files or slow files | none |

**H-8b The live readers** (the hits of `grep -nE "roadmap\.md|config\.yaml"` that join the checkout's
root): compozy 379 (`readRepo('openspec', 'config.yaml')`), 393 and 1149 (`readRepo('openspec',
'roadmap.md')`), 1135 (config), all in the kept part; declared 1303 and 1397 (`join(REPO_ROOT, 'openspec',
'config.yaml')`), both in `-ends`; remote-state 386 (roadmap) in `-budget` and 1767 (config) in
`-locate`; remote none. The other hits are fixture copies, written files or text (as fast-suite's
`proof/live-readers.txt` classed them). The parts with no hit read `REPO_ROOT` only for other files.

**H-8c Test-file count and suite minutes** (searched at the plan base, `grep -rnoE "[0-9]+(:[0-9]+)?
minutes|[0-9]+ (suite )?test files|[0-9]+ suite files|[0-9]{4} tests"` over `CONTRIBUTING.md`, `CLAUDE.md`,
`docs/openspec-flow.md`, `docs/conventions.md`, `openspec/config.yaml`, the READMEs and
`scripts/test-suite.mjs`; the suite has 82 test files before the split, 87 after it):

| Hit | What it gets |
|---|---|
| `CONTRIBUTING.md` line 48, "about 6 minutes" (whole suite, fake git; 12:39 real) and "11 minutes" / "8" (sum over pool) | the fake-git figure is restated from the two whole runs of task 2.3 when, rounded up to whole minutes, it moves; the real-git figures are not measured here and stay |
| `CONTRIBUTING.md` line 52, "about 3 minutes" (direct) and "about 5 minutes" (`--own-files`) | the direct figure: task 2.2; the selective figure is not measured by a pair here and stays |
| `docs/openspec-flow.md` line 347 (3, 5, 6 minutes) | as the two rows above |
| `docs/openspec-flow.md` lines 366, 414 (5 and 15), 499, 517, 689 (9) | figures of other mechanisms, not of the split files: no edit |
| `CLAUDE.md` lines 33 to 35 (6, 5, 3 minutes) | never edited; a figure that moved is reported to the coordinator as an owner pending item |
| `docs/adr/0037-fast-suite.md` "70 suite files" and the like | accepted record: no edit |
| any test | none pins a count of suite files or one of these minutes (H-8) |

**H-9 The proofs.**

- AC-1: each part alone, one at a time, under the lock, `node scripts/test-suite.mjs
  plugins/openspec/hooks/<part>.test.mjs`, the 1-minute load below 7 (half the cores) when it starts
  (`sysctl -n vm.loadavg`; at or above, wait 30 s and read again). Its log is
  `proof/parts/<part>.log`: `# uptime before: <uptime>`, the run's output as printed, `# exit <code>`,
  `# uptime after: <uptime>`. The figure is the seconds of its `suite:` line; AC-1 holds when each is at
  most 120.0. A part above 120 s alone is cut further at once, at a section heading (or between two tests under
  a new subheading), with this part table, the map and the stem lists revised in the same commit; the
  coordinator hears of it in the next report.
- AC-2: the names of a spec-reporter log, a subtest written `<parent> > <name>`, by this awk program
  (saved in the scratchpad as `names.awk`, quoted verbatim in the proof):

  ```awk
  /^▶ / { p = $0; sub(/^▶ /, "", p); next }
  /^  (✔|✖) / { s = $0; sub(/^  (✔|✖) /, "", s); sub(/ \([0-9.]+ms\)$/, "", s); print p " > " s; next }
  /^(✔|✖) / { s = $0; sub(/^(✔|✖) /, "", s); sub(/ \([0-9.]+ms\)$/, "", s); print s; p = "" }
  ```

  On the four base logs it prints 219, 74, 243 and 40 names, none twice, equal to their `ℹ tests` lines.
  Per original: `awk -f names.awk proof/base/<original>.log | LC_ALL=C sort > base.names`;
  `cat proof/parts/<part>.log ... | awk -f names.awk | LC_ALL=C sort > head.names`; `diff base.names
  head.names` prints nothing, and `wc -l` gives the same count, which equals the sum of the parts'
  `ℹ tests` lines. `proof/same-tests.txt` holds, per original, the commands, both counts and the
  `diff` output (empty). No whole-suite run is needed.
- The base `B` of every comparison below is `B=$(git merge-base origin/main HEAD)` (`d71e7644` at the
  plan base; the four files are the same there and at `129ed55d`), so a later merge of the base moves it.
- AC-5: a scratch script (`bodies.mjs` in the scratchpad, quoted verbatim in the proof) run as
  `node bodies.mjs "$B" plugins/openspec/hooks/<original>.test.mjs <its parts> <its new fixtures module>`
  from the repository root (it reads the original with `git show "$B:<path>"`). A block starts at a
  column-0 line that begins `test(` or `for (`; it is that line alone when the line ends with `;`, else
  it runs to the first later line that begins with `}`; only blocks that hold `test(` count. The script:

  ```js
  import { execFileSync } from 'node:child_process';
  import { readFileSync } from 'node:fs';
  const [base, original, ...heads] = process.argv.slice(2);
  const blocks = (text) => {
    const lines = text.split('\n');
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      if (!/^(test\(|for \()/.test(lines[i])) continue;
      let j = i;
      if (!lines[i].endsWith(';')) { j = i + 1; while (j < lines.length && !lines[j].startsWith('}')) j++; }
      const block = lines.slice(i, j + 1).join('\n');
      if (block.includes('test(')) out.push(block);
      i = j;
    }
    return out.sort();
  };
  const baseText = execFileSync('git', ['show', `${base}:${original}`], { encoding: 'utf8' });
  const headTexts = heads.map((f) => readFileSync(f, 'utf8'));
  const before = blocks(baseText);
  const after = headTexts.flatMap(blocks).sort();
  const same = before.length === after.length && before.every((b, i) => b === after[i]);
  console.log(`blocks: base ${before.length}, head ${after.length}, identical: ${same}`);
  const count = (lines) => lines.reduce((m, l) => m.set(l, (m.get(l) ?? 0) + 1), new Map());
  const b = count(baseText.split('\n'));
  const h = count(headTexts.flatMap((t) => t.split('\n')));
  for (const l of new Set([...b.keys(), ...h.keys()])) {
    const d = (h.get(l) ?? 0) - (b.get(l) ?? 0);
    if (d !== 0 && l.trim() !== '') console.log(`${d > 0 ? '+' : '-'}${Math.abs(d)}\t${l}`);
  }
  ```

  It prints `blocks: base <n>, head <n>, identical: true|false` for
  the sorted blocks of the original at the base against those of the parts, then every non-blank line
  whose count differs between the original and the parts with the module, as `+<n>` or `-<n>`. On the
  base files against themselves it prints 206, 74, 148 and 40 blocks, identical. The expected result
  per original: `identical: true`, and differing lines only of these kinds: header comment lines, import
  lines, the preamble repeated per part (`fakeGitFile();`, the `IDENT` comment and loop), a moved
  declaration's first line with and without `export `, the module's header, and `Suite:` comments
  (H-7). `proof/same-bodies.txt` holds the script and its four outputs, each differing line classed.
  With it, `git diff --name-only "$B" -- plugins scripts | grep -vE '\.test\.mjs$|-fixtures\.mjs$|^scripts/test-map\.json$'`
  prints nothing (no product script changed), and `git diff -U0 "$B" -- plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/status-line.test.mjs plugins/openspec/hooks/change-state-stages.test.mjs`
  shows only the stem and comment lines of H-5 and H-7.
- AC-3: the map edits are checked by `test-suite.test.mjs` (`mapProblems` M1 to M8 on the repository's
  map, the hub, direct and live-reader tests) and `guard.test.mjs` (`delivery.live`), and the
  `--own-files` run of the evidence gate passes; `proof/live-readers.txt` holds the H-8b grep re-run on
  the parts and modules with each hit classed.
- AC-4: the method of `openspec/changes/archive/2026-11-29-fast-suite/proof/gate-pair.txt`, task 2.2.

**H-10 Estimate and risks.** Estimate (implementer and conductor): optimistic 3 h, likely 5 h,
pessimistic 8 h, of which about 45 minutes are test runs (nine parts alone about 9.5 minutes, two gates,
two whole runs about 6 minutes each, the pair).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| compozy split, module, map and lists (1.2) | 1.5 | Core | MEDIUM |
| declared split (1.3) | 0.75 | Core | LOW |
| remote-state split (1.4) | 0.75 | Core | LOW |
| remote split (1.5) | 0.5 | Core | LOW |
| comments and pinned files (1.6, 1.7) | 0.5 | Documentation | LOW |
| proofs AC-1, AC-2, AC-5 (1.2 to 1.5, 2.1) | 0.75 | Testing | LOW |
| pair, whole runs, gates (1.8, 2.2 to 2.4) | 1.25 | Testing | MEDIUM |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A test depends on state an earlier test of another section left (a file, an env value) | LOW × MEDIUM | the original order is kept inside each part; each part runs alone in its task, so a failure shows before the gate; the task stops and reports the pair of tests to the coordinator before any test moves to another part, and no body is edited |
| The scope scan missed a helper | LOW × LOW | a `ReferenceError` names it at the part's first run; it moves as H-3 says |
| A base merge brings a change to one of the four files | MEDIUM × MEDIUM | the conductor merges `origin/main` before readiness; a later merge that touches them redoes the cut of the touched sections, the H-9 proofs of that file and the evidence (CLAUDE.md, base renames) |
| A part is above 120 s alone | LOW × MEDIUM | the largest expected is 77.9 s; above 120 s stops the task for a plan revision |
| The direct pair stays above 180 s because of `change-loop-guard-modes` or `guard.test.mjs` | MEDIUM × LOW | AC-4 records it and the largest file; the retro writes the follow-up line |

Assumptions: the base logs are of the plan base (the four files are the same at `129ed55d` and
`d71e7644`: `129ed55d` adds only the change's `.openspec.yaml` and `requirements.md`); the per-test spec durations add up to the file
time (they do within 0.1 s for each of the four logs); the fake git is the default (ADR 0041).

## 1. The split (phase 1)

- [x] 1.1 Conductor: copy the four base logs of H-1 to `openspec/changes/slow-files-split-2/proof/base/`
  as `change-loop-compozy.log`, `change-loop-declared.log`, `change-loop-remote-state.log` and
  `change-loop-remote.log`, each with a first line `# alone at 129ed55d on the fake git, env
  TMPDIR=/private/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/<file>; the
  coordinating session's run of 2026-12-05`. If the scratchpad no longer holds them, make them again:
  `git worktree add /var/tmp/devkit-suite/base-129ed55d 129ed55d`, each original run alone there under the
  lock, then `git worktree remove /var/tmp/devkit-suite/base-129ed55d` (the session's own scratch only).
  Check: each log ends with its `suite:` line, 219, 74, 243 and 40 tests passing, and `awk -f names.awk`
  (H-9) prints that many names for each (AC-2).
- [x] 1.2 Split `change-loop-compozy.test.mjs` (H-2, H-3, H-7): write
  `plugins/openspec/hooks/change-loop-compozy-fixtures.mjs`, `change-loop-compozy-record.test.mjs` and
  `change-loop-compozy-triage.test.mjs`, and cut the kept file to its sections; edit its stems in
  `scripts/test-map.json` (H-4, with the new module's key) and in `plugins/openspec/hooks/test-suite.test.mjs`
  (H-5). Check: `node bodies.mjs "$B" plugins/openspec/hooks/change-loop-compozy.test.mjs` with the
  three parts and the module prints `blocks: base 206, head 206, identical: true` and only the H-9
  kinds, saved as the compozy section of `proof/same-bodies.txt` (AC-5); the three parts each run alone
  as H-9 says, logs in `proof/parts/`, each pass and at most 120.0 s (AC-1); `node scripts/test-suite.mjs
  plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` passes (the pin test read by file
  name, AC-3).
- [x] 1.3 Split `change-loop-declared.test.mjs` the same way: `change-loop-declared-fixtures.mjs`,
  `change-loop-declared-ends.test.mjs`, `change-loop-declared-rounds.test.mjs`; `git rm` the original;
  its stems in the map (H-4 with the `openspec/config.yaml` key rule and the new key) and in
  `test-suite.test.mjs` (H-5); its `live:` entry in `openspec/config.yaml` (H-6); its `Suite:` comments
  (H-7). Check: `bodies.mjs` prints `blocks: base 74, head 74, identical: true` and only the H-9 kinds
  (AC-5); both parts alone, logs in `proof/parts/`, each pass and at most 120.0 s (AC-1).
- [x] 1.4 Split `change-loop-remote-state.test.mjs` the same way: `change-loop-remote-state-fixtures.mjs`,
  `change-loop-remote-state-budget.test.mjs`, `change-loop-remote-state-locate.test.mjs`; `git rm` the
  original; map (H-4, both live keys and the new key), `test-suite.test.mjs` (H-5),
  `openspec/config.yaml` `live:` (H-6), the `Suite:` comment (H-7), the file name in the
  `suite-tmpdir-symlink` line of `openspec/roadmaps/train.md` (condition 6). Check: `bodies.mjs` prints `blocks:
  base 148, head 148, identical: true` and only the H-9 kinds (AC-5); both parts alone, logs in
  `proof/parts/`, each pass and at most 120.0 s, 165 and 78 tests (AC-1).
- [x] 1.5 Split `change-loop-remote.test.mjs` into `change-loop-remote-worker.test.mjs` and
  `change-loop-remote-jira.test.mjs` (no new module, H-3); `git rm` the original; map (H-4) and
  `test-suite.test.mjs` (H-5). Check: `bodies.mjs` with the two parts prints `blocks: base 40, head 40,
  identical: true` and only the H-9 kinds (AC-5); both parts alone, logs in `proof/parts/`, each pass
  and at most 120.0 s (AC-1).
- [x] 1.6 The comments of H-7 outside the four files: `plugins/openspec/hooks/status-line.test.mjs`,
  `plugins/openspec/hooks/change-state-stages.test.mjs`, `plugins/openspec/hooks/test-fixtures.mjs`,
  `plugins/openspec/hooks/change-loop-remote-fixtures.mjs`; and the two comment sentences of H-5 in
  `test-suite.test.mjs`. Check: each touched test file passes run alone:
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`, then
  `plugins/openspec/hooks/status-line.test.mjs`, then `plugins/openspec/hooks/change-state-stages.test.mjs`,
  then `plugins/openspec/hooks/guard.test.mjs` (the `live:` line), each its own command (AC-3).
- [x] 1.7 Re-run the old-name search on the result and save it, as printed, as `proof/old-names.txt`:
  `git grep -nE "change-loop-(declared|remote-state|remote)\.test\.mjs|'change-loop-(declared|remote-state|remote)'" -- . ':(exclude)openspec/changes/**' ':(exclude)CHANGELOG.md' ':(exclude)openspec/trains/**' ':(exclude)docs/adr/**'`.
  Check: every hit is one of these, each classed in the file: an `openspec/roadmaps/*.md` line (H-7,
  not edited), or a header comment that names the file before a split (lines 2 and 3 of a part, H-2, and
  line 3 of the five earlier parts `change-loop-guard-modes`, `-next`, `-open`, `-post-merge` and
  `-release-note`); no hit is in `scripts/test-map.json`, `openspec/config.yaml` or a line of a test
  outside its header. And `proof/live-readers.txt` holds `grep -nE "roadmap\.md|config\.yaml"` over the
  nine parts and the three new modules, each hit classed as H-8b (AC-3, AC-5).
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green
  (AC-1, AC-3); its `selected` lines and `suite:` line are its own `pass` row in `evidence.md` (no own
  file of this change has a `direct` entry, so it selects what `--own-files` selects).

## 2. The proofs, the pair and the evidence gate (phase 2)

- [x] 2.1 Write `proof/same-tests.txt` (H-9, AC-2: per original, the commands, the two counts 219, 74,
  243 and 40, the empty `diff`) from `proof/base/` and `proof/parts/`, and `proof/parts/summary.txt`: one
  line per part, `<part> <tests> tests <seconds> s alone`, from each log's `suite:` line, with the
  largest. Then the AC-5 product check of H-9 (`git diff --name-only "$B" -- plugins scripts | grep
  -vE ...` prints nothing; the `-U0` diff of the three edited test files) appended to
  `proof/same-bodies.txt`. Check: `git status --short` lists only these proof files, and no part or
  fixtures module as modified since phase 1 (a part edited after its log is run alone again and its
  log replaced) (AC-1, AC-2, AC-5).
- [x] 2.2 Conductor: the direct pair on the committed head (AC-4), as
  `openspec/changes/archive/2026-11-29-fast-suite/proof/gate-pair.txt` did. Head `H` = `git rev-parse
  HEAD`. Two scratch worktrees under `/var/tmp/devkit-suite/` on new branches from `H`: probe-a commits
  one comment line in `plugins/openspec/hooks/change-loop.mjs` and one in a test of
  `plugins/openspec/hooks/change-loop-next.test.mjs`; probe-b one comment line in
  `plugins/openspec/hooks/deliver-check.mjs`. `git update-ref refs/remotes/origin/slow-files-split-2-probe-base H`.
  Under the lock, `uptime`, then in each worktree
  `env GITHUB_BASE_REF=slow-files-split-2-probe-base TMPDIR=/private/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct`,
  b started 2 s after a, both to the end, then `uptime`. `proof/gate-pair.txt` holds `H`, the probe
  commits, the base ref, the commands, `uptime` before and after, each exit code and each run's output
  as printed, then a closing section: each run's seconds (its `suite:` line) and its largest selected
  file with its seconds (the largest `pass <s> <file>` line). Afterwards the two worktrees, their
  branches and the scratch ref are removed by name (the session's own scratch only). The figure is
  probe-a's. If probe-a's seconds, rounded up to whole minutes, are not 3, the number of minutes is
  edited to that figure, and nothing else, in the sentence of `CONTRIBUTING.md` that holds "about 3
  minutes for a change on" (the fake-git figure; its "about 4 on real git" is not measured here and
  stays) and in the sentence of `docs/openspec-flow.md` that holds "about 3 minutes on the fake git for a
  change on", and the `CLAUDE.md` figure is reported to the owner as a pending item (`CLAUDE.md` is not
  edited); no test pins either sentence (H-8). Above 180 s, the evidence's AC-4 row says
  so and the retro writes the roadmap follow-up line. Check: the proof file holds both runs with exit
  codes and the closing section (AC-4).
- [x] 2.3 Conductor: the two whole-suite runs `CONTRIBUTING.md` asks of a change to a fixtures module,
  each once, alone, under the lock, the load low (below 7 when it starts), after the last merge of the base
  and before the first review round; their minutes are the ones H-8c lets a document state:
  `proof/whole-default-env.txt`, with no `TMPDIR` override and no `DEVKIT_*` or
  `CLAUDE_PLUGIN_OPTION_*` variable (`env $(env | grep -oE '^(DEVKIT_|CLAUDE_PLUGIN_OPTION_)[A-Z0-9_]*' | sed 's/^/-u /') node scripts/test-suite.mjs`);
  and `proof/whole-leaked-env.txt`, from the conducting session with its own `DEVKIT_*` and
  `CLAUDE_PLUGIN_OPTION_*` settings left set (when it has none, the six of helper-conductor's
  `proof/gate-final-leaked-env.txt`: `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT=400 CLAUDE_PLUGIN_OPTION_MACHINES=[]
  CLAUDE_PLUGIN_OPTION_LANGUAGE=pt-BR DEVKIT_HOOK_LOG=<scratch>/hook.jsonl DEVKIT_STATE_DIR=<scratch>/state
  DEVKIT_CLAIM_STALE_MS=120000`), `node scripts/test-suite.mjs`. Each file starts with a header line
  naming the head, the environment and `uptime`, and ends with the run's `suite:` line, `# exit <code>`
  and `uptime`. Check: both exit 0 (AC-5: the moved tests pass in both environments).
- [x] 2.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-3); its
  `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan); a
  merge that touches one of the four files redoes the cut of the touched sections and their proofs.
- The pr-verifier writes `evidence.md`: one AC-2 row per original file (`proof/same-tests.txt`), the AC-1
  seconds of every part (`proof/parts/summary.txt`), the AC-4 figure and largest file
  (`proof/gate-pair.txt`), the AC-5 rows (`proof/same-bodies.txt`, the two whole runs), and each
  selective gate part as its own `pass` row with its `selected` and `suite:` lines.
- If AC-4's figure is above 180 s, the retro adds a follow-up line to `openspec/roadmaps/suite.md`
  naming the largest selected file of the pair.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
