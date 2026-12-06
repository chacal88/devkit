<!-- devkit-stage tasks result=passed attempt=1 commit=4717b94a2c85b04f4ef47e7b107d49dd2814caed -->
# Tasks

Change: `guard-adrs-line-pin-order` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `4717b94a` (the merge of `origin/main`
`a2dc26d0`). Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Edited: `plugins/openspec/hooks/guard.test.mjs` and
`plugins/openspec/hooks/release-note.test.mjs`, nothing else outside this change's folder. Not edited:
any product code, `openspec/config.yaml` (its `ADRs:` line included), any ADR, any document,
`scripts/test-map.json`, and every test of the two files other than those H-3 and H-4 name. No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the
release (`packs: []`, ADR 0034).

**How every test run is made (the Avell).** Run every test file through `node scripts/test-suite.mjs`,
never bare `node --test`, always as `env TMPDIR=/var/tmp/devkit-guard-adrs-line-pin-order node scripts/test-suite.mjs --concurrency=3 ...`
after `mkdir -p /var/tmp/devkit-guard-adrs-line-pin-order`. Before each run,
`pgrep -fa "[s]cripts/test-suite.mjs$"` shows no whole-suite run (while it does, start no run and
wait for it to end). Run each command as a background command of the tool, never with a shell `&`,
and save its output, as printed, with the `/proc/loadavg` read just before it, under
`openspec/changes/guard-adrs-line-pin-order/proof/`. A file that fails or times out under load is
run again alone before it counts. No whole-suite run. Leave no scratch file in the tree, and end
every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.6, 2.1, 2.4 |
| AC-2 | 1.4, 1.5, 1.6, 2.2, 2.4 |
| AC-3 | 1.2, 1.3, 1.4, 1.5, 1.6, 2.1, 2.2, 2.4 |

## The how

**H-1 The base.** The plan reads the branch at `4717b94a`, which holds `origin/main` `a2dc26d0`. On
it, the D-14 config pin (`guard.test.mjs`, test "multi-roadmaps D-14 config: the ADRs line holds the
multi-roadmaps entry and then the entry of the round-29 change", about line 2432) already finds the
multi-roadmaps entry by name (`findIndex`) but reads the round-29 entry at `entries[at + 1]`; and
`ADRS_LINE_TAIL` (`release-note.test.mjs`, about line 1031) matches `; <first> ..., amended by
<second>; <second> ..., amends <first>` followed by any entries and the closing `)`, so the pair may
stand anywhere but only side by side. On the live line the round-29 record is `ADR 0040 the numbering
of an unnumbered ADR also rewrites its citations ..., amends 0034`, the multi-roadmaps record is
`ADR 0039 several named roadmaps, ...`, and the pair is `ADR 0034 a change carries a release note and
an unnumbered ADR, ..., amends 0022 and 0025, amended by ADR 0035` and `ADR 0035 the release step's
commits record the lines they wrote, ..., amends ADR 0034`. When `origin/main` has moved by the time
task 1.2 starts, task 1.1 merges it and corrects this plan in the same commit (CLAUDE.md, the
base-merge rules).

**H-2 The tests this change touches: invariant, layer, suite.** (CLAUDE.md: named before a test
changes.)

| Test (file) | Invariant | Layer | Suite | Change |
|---|---|---|---|---|
| `multi-roadmaps D-14 config: ...` (`guard.test.mjs`) | the `ADRs:` line holds the multi-roadmaps entry (amends 0003, 0010 and 0013) and the round-29 entry (amends 0034), each with its number or its unnumbered name, each anywhere on the line | config text, `openspec/config.yaml` | `guard` (`plugins/openspec/hooks/guard.test.mjs`) | its body calls `assertD14Line`; its title and invariant comment lose "then" / "directly followed by" (H-3) |
| new: `guard-adrs-line-pin-order AC-1 AC-3: the D-14 config pin finds both entries by name, with an entry between them and one at the end` (`guard.test.mjs`) | the D-14 pin depends on the entries' names, not on their places: green with an entry between the two, one at the end, the two reversed and the unnumbered forms; red without either entry or when the round-29 entry no longer amends 0034 | the test file's helper, on sample lines | `guard` | added after the D-14 config test (H-3) |
| `release-note AC-14 texts: the ADRs line keeps the two records linked and lets later records follow them` (`release-note.test.mjs`) | the pair stays linked (the first names the second as its amender, the second names the first); later records may follow | the test file's predicate, on sample lines | `release-note` (`plugins/openspec/hooks/release-note.test.mjs`) | its samples carry the records' real leading words and it calls `adrsPairLinked` (H-4); its title is unchanged |
| `release-note AC-14 texts: the agents, the documents and the records ...`, subtest `documents: CONTRIBUTING step 5, the config and the flow page` (`release-note.test.mjs`) | the live `ADRs:` line holds the change's two records, linked, and the `0030 ...` entry before them | config text, `openspec/config.yaml` | `release-note` | only the `ADRS_LINE_TAIL` assertion changes, to `assert.ok(adrsPairLinked(adrs), ...)` with the message of H-4; the `0030` assertion is unchanged |
| new: `guard-adrs-line-pin-order AC-2 AC-3: the AC-14 pin finds the linked pair by name, with a record between them and one at the end, and a broken link stays red` (`release-note.test.mjs`) | the AC-14 pin depends on the records' names and their mutual citations, not on their places | the test file's predicate, on sample lines | `release-note` | added after the sample test (H-4) |

Searched, out of scope and unedited (requirements, Out of scope): every other reader of the `ADRs:`
line, by `startsWith('ADRs:')` over every test file: `guard.test.mjs` (the `helper-conductor config`
pin, which requires 0039 to 0044 in number order and lets entries follow 0044, the
`train-draft-boarding config` pin, and the reader near line 1248), `project-loop-documents`,
`compozy-driver`, `change-loop-remote-state-locate`, `release-tags`, `roadmap-loop-upfront-board`,
`deliver-check-archive-summary`, `train-head-gate`, `roadmap-board`, `roadmap-loop-followups`,
`stage-models-spend`, `change-loop-compozy`, `delivery-models-archive` (all `*.test.mjs` under
`plugins/openspec/hooks/`); each matches by number or name. The name `ADRS_LINE_TAIL` appears in no
other file of the tree outside `openspec/changes/archive/`.

**H-3 The guard pin.** In `plugins/openspec/hooks/guard.test.mjs`, just above the D-14 config test,
add:

```js
// guard-adrs-line-pin-order: the D-14 config pin finds each entry by its number or unnumbered name and its leading words,
// wherever it stands on the ADRs line; an entry between them or after them does not matter.
const MULTI_ROADMAPS_ENTRY = /^ADR (\[multi-roadmaps\]|\d{4}) several named roadmaps\b/;
const ROUND_29_ENTRY = /^ADR (\[round-29-link-and-criteria-fixes\]|\d{4}) the numbering of an unnumbered ADR\b/;
function assertD14Line(line) {
  const entries = line.split('; ');
  const roadmaps = entries.find((e) => MULTI_ROADMAPS_ENTRY.test(e));
  assert.ok(roadmaps, `the multi-roadmaps entry: ${line.slice(-500)}`);
  assert.ok(roadmaps.includes('amends 0003, 0010 and 0013'), roadmaps);
  const round29 = entries.find((e) => ROUND_29_ENTRY.test(e));
  assert.ok(round29, `the round-29 entry: ${line.slice(-500)}`);
  assert.ok(round29.includes('amends 0034'), round29);
}
```

In two steps (task 1.2, then 1.3): first `assertD14Line` holds today's body unchanged (the
`findIndex` on `MULTI_ROADMAPS_ENTRY`'s pattern, then `entries[at + 1]` matched against
`/^ADR (\[round-29-link-and-criteria-fixes\]|\d{4}) /` and `includes('amends 0034')`), and the live
test's body becomes the line read plus `assertD14Line(line)`; then the body above replaces it. The
live test's title becomes `multi-roadmaps D-14 config: the ADRs line holds the multi-roadmaps entry and
the entry of the round-29 change`, and its invariant comment reads: "the ADRs line holds the
multi-roadmaps entry (amends 0003, 0010 and 0013) and the round-29 entry (amends 0034), each with its
number or its unnumbered name, each anywhere on the line (guard-adrs-line-pin-order AC-1)". The
`Layer:` and `class E` comment lines stay.

The new test, right after the live one, with a comment naming its invariant, layer and suite (H-2):
the samples are `head = '  ADRs: docs/adr/ (0038 a base merge stales, amends 0025'`,
`roadmaps = 'ADR 0039 several named roadmaps, each run on its own file, amends 0003, 0010 and 0013'`,
`round29 = 'ADR 0040 the numbering of an unnumbered ADR also rewrites its citations, amends 0034'`,
`extra = 'ADR 0041 an extra record, amends 0026'`, `last = 'ADR 0042 a last record, amends 0017'`.
Each green case is `assert.doesNotThrow(() => assertD14Line(<line>), '<label>')`, in this order:

1. `${head}; ${roadmaps}; ${extra}; ${round29}; ${last})`, label `an entry between them and one at the end`;
2. `${head}; ${round29}; ${extra}; ${roadmaps})`, label `the two in reverse order`;
3. the line of case 1 with `ADR 0039` written `ADR [multi-roadmaps]` and `ADR 0040` written
   `ADR [round-29-link-and-criteria-fixes]`, label `the unnumbered forms`;
4. `${head}; ${roadmaps}; ${round29})`, label `the two side by side at the end`.

Each red case is `assert.throws(() => assertD14Line(<line>), assert.AssertionError, '<label>')`:

5. `${head}; ${roadmaps}; ${extra}; ${last})`, label `no round-29 entry`;
6. `${head}; ${extra}; ${round29}; ${last})`, label `no multi-roadmaps entry`;
7. case 1 with `amends 0034` of `round29` written `amends 0035`, label `the round-29 entry no longer amends 0034`.

**H-4 The release-note pin.** In `plugins/openspec/hooks/release-note.test.mjs`, the comment above
`ADRS_LINE_TAIL` and the constant are replaced by:

```js
// The change's two records on the `ADRs:` line of openspec/config.yaml, each found by its number or unnumbered name and its leading
// words, wherever it stands (guard-adrs-line-pin-order AC-2): the line keeps them linked when the first names the second as its amender
// and the second names the first. Other records may stand before, between and after them.
const FIRST_NAME = 'a change carries a release note and an unnumbered ADR';
const SECOND_NAME = 'the release step\'s commits record the lines they wrote';
const FIRST_ENTRY = new RegExp(`^(${CITED}) ${FIRST_NAME}\\b[^;]*, amends 0022 and 0025, amended by (${CITED2})$`);
const SECOND_ENTRY = new RegExp(`^(${CITED2}) ${SECOND_NAME}\\b[^;]*, amends (${CITED})$`);
const adrsPairLinked = (line) => {
  const entries = line.replace(/\)$/, '').split('; ');
  const first = entries.map((e) => FIRST_ENTRY.exec(e)).find(Boolean);
  const second = entries.map((e) => SECOND_ENTRY.exec(e)).find(Boolean);
  return Boolean(first && second && first[2] === second[1] && second[2] === first[1]);
};
```

In two steps (task 1.4, then 1.5): first `adrsPairLinked` is `(line) => ADRS_LINE_TAIL.test(line)`
with `ADRS_LINE_TAIL` and its comment kept as they are; then the block above replaces the constant,
its comment and the wrapper, and `ADRS_LINE_TAIL` is gone from the file.

In task 1.4 also, the sample test (`... keeps the two records linked and lets later records follow
them`): `first` becomes ``(amended) => `; ADR 0034 ${FIRST_NAME}, and the delivery numbers both once, amends 0022 and 0025${amended}` ``,
the second record's text `ADR 0035 a step record` becomes `` `ADR 0035 ${SECOND_NAME}, so a branch is numbered again` ``
in `pair` and in both red lines, and each `assert.match(x, ADRS_LINE_TAIL, m)` becomes
`assert.ok(adrsPairLinked(x), m)` and each `assert.doesNotMatch(x, ADRS_LINE_TAIL, m)` becomes
`assert.ok(!adrsPairLinked(x), m)`, the lines and messages otherwise as they are. In the documents
subtest, `assert.match(adrs, ADRS_LINE_TAIL, 'the ADRs line ends with this change\'s two records, the
first naming the second as its amender')` becomes `assert.ok(adrsPairLinked(adrs), 'the ADRs line holds
this change\'s two records, the first naming the second as its amender and the second naming the
first')`.

The new test, right after the sample test, with a comment naming its invariant, layer and suite
(H-2): `head = '  ADRs: docs/adr/ (0033 a setting, amends 0023'`,
``first = `ADR 0034 ${FIRST_NAME}, and the delivery numbers both once, amends 0022 and 0025, amended by ADR 0035` ``,
``second = `ADR 0035 ${SECOND_NAME}, so a branch is numbered again, amends ADR 0034` ``,
`extra = 'ADR 0036 an extra record, amends 0026'`, `last = 'ADR 0037 a last record, amends 0022'`.
Green, `assert.ok(adrsPairLinked(<line>), '<label>')`, in this order:

1. `${head}; ${first}; ${extra}; ${second}; ${last})`, label `a record between the pair and one at the end`;
2. the line of case 1 with `ADR 0034` written `ADR [release-at-merge]` and `ADR 0035` written
   `ADR [release-at-merge-step-record]` everywhere, label `the unnumbered forms`;
3. `${head}; ${first}; ${second})`, label `the pair alone at the end`.

Red, `assert.ok(!adrsPairLinked(<line>), '<label>')`, each with `extra` between the pair and `last`
after it:

4. `first` without `, amended by ADR 0035` (then ending `amends 0022 and 0025`), label `the first record no longer names the second as its amender`;
5. `second` without `, amends ADR 0034`, label `the second record no longer names the first`;
6. `first` with `amended by ADR 0099`, label `the first record names another amender`;
7. `second` with `amends ADR 0033`, label `the second record names another record`;
8. `second` with its leading words `a step record` in place of `SECOND_NAME`, label `the second record's name is gone`.

**H-5 The map and the gates.** No test file is added, moved or deleted, so `scripts/test-map.json`
needs no edit. Both touched files are suite tests (rule S1 selects each itself), and both are test
files under `plugins/`, so rule S8 adds the map's `scanners` (`git-seam.test.mjs`, `guard.test.mjs`,
`test-suite.test.mjs`, `test-tmp.test.mjs`); the change's own folder is under `openspec/` (rule S5,
no test). The direct tier narrows only an exact `files` key with a `direct` entry, which neither path
is, so `--own-files --direct` (phase 1's gate, ADR 0037 decision 5) and `--own-files` (the evidence
gate, phase 2) select the same five files: `git-seam.test.mjs`, `guard.test.mjs`,
`release-note.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, all under
`plugins/openspec/hooks/`. Each gate is still its own run and its own `pass` row (CLAUDE.md).

## 1. The two pins, test first

- [x] 1.1 Conductor: when `origin/main` has moved past `a2dc26d0`, merge it (H-1) and commit the merge
  with the plan corrections it calls for (`proposal.md`, `tasks.md` when a test named in H-2 moved or
  changed). Check: `git status --short` is empty after the commit, and
  `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.2 Guard, red: add `assertD14Line` holding today's positional body, make the live D-14 test call
  it, and write the new guard test of H-3 (H-2 names its invariant, layer and suite in its comment).
  Run `node scripts/test-suite.mjs --test-name-pattern="D-14 config" plugins/openspec/hooks/guard.test.mjs`
  (with the prefix), saved as `proof/red-guard.txt`. Check: the live D-14 config test passes; the new
  test fails on the assertion labelled `an entry between them and one at the end`. This run is the
  task's check, never a gate. Files: `plugins/openspec/hooks/guard.test.mjs` (AC-1, AC-3).
- [x] 1.3 Guard, green: replace `assertD14Line`'s body with the one of H-3 and reword the live test's
  title and invariant comment (H-3). Check: the command of 1.2, saved as `proof/green-guard.txt`,
  passes both tests; `grep -c "entries\[at + 1\]" plugins/openspec/hooks/guard.test.mjs` prints 0.
  Files: `plugins/openspec/hooks/guard.test.mjs` (AC-1, AC-3).
- [x] 1.4 Release note, red: add the wrapper `adrsPairLinked = (line) => ADRS_LINE_TAIL.test(line)`,
  move the sample test and the documents-subtest assertion onto it with the real names (H-4), and
  write the new release-note test of H-4 (comment per H-2). Run
  `node scripts/test-suite.mjs --test-name-pattern="AC-14 texts|guard-adrs-line-pin-order" plugins/openspec/hooks/release-note.test.mjs`
  (with the prefix), saved as `proof/red-release-note.txt`. Check: the sample test and the AC-14
  documents subtest pass; the new test fails on the assertion labelled `a record between the pair and
  one at the end`. This run is the task's check, never a gate. Files:
  `plugins/openspec/hooks/release-note.test.mjs` (AC-2, AC-3).
- [x] 1.5 Release note, green: replace the constant, its comment and the wrapper with the block of H-4.
  Check: the command of 1.4, saved as `proof/green-release-note.txt`, passes all the tests it selects;
  `grep -c "ADRS_LINE_TAIL" plugins/openspec/hooks/release-note.test.mjs` prints 0. Files:
  `plugins/openspec/hooks/release-note.test.mjs` (AC-2, AC-3).
- [x] 1.6 The map: `git diff --name-only origin/main -- scripts/test-map.json` prints nothing, and
  `git status --short` lists only the two test files and paths under
  `openspec/changes/guard-adrs-line-pin-order/` (H-5). Check: both outputs saved as `proof/map.txt`
  (AC-1, AC-2, AC-3).
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files --direct` green (run with the prefix and
  `--concurrency=3`, as stated above); output saved as `proof/gate-1.txt`; its `tier: direct` line and
  `selected` lines name the five files of H-5 and no `selected the whole suite` line; its own `pass`
  row in `evidence.md` copies the `selected` lines and the `suite:` line; covers AC-1, AC-2, AC-3.

## 2. Validation

- [x] 2.1 Run the guard file alone:
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` (with the prefix), saved as
  `proof/guard-alone.txt`. Check: it passes, and its `suite:` line is in its own `pass` row of
  `evidence.md` (AC-1, AC-3).
- [x] 2.2 Run the release-note file alone:
  `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs` (with the prefix), saved
  as `proof/release-note-alone.txt`. Check: it passes, and its `suite:` line is in its own `pass` row
  of `evidence.md` (AC-2, AC-3).
- [x] 2.3 Run `openspec validate guard-adrs-line-pin-order --type change --strict` (the fnm node bin
  first on `PATH` when `openspec` is not found). Check: it exits 0, output saved as
  `proof/validate.txt`.
- [ ] 2.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (the
  evidence gate; run with the prefix and `--concurrency=3`, as stated above); output saved as
  `proof/gate-2.txt`; its `selected` lines name the five files of H-5 and no `selected the whole
  suite` line. Each part is its own `pass` row in `evidence.md`, the own-files row with the run's
  `selected` lines and `suite:` line; covers AC-1, AC-2, AC-3.

## Workflow follow-up

- After the reviews, the delivery reads `release.md` (`packs: []`) at the merge.
- Archive the change after the train that carries it merges; the archive ticks the line in
  `openspec/roadmaps/compozy.md`.
