<!-- devkit-stage tasks result=passed attempt=1 commit=f73419bd77346f9aa4d0a53cb7719b2496118b37 -->
# Tasks

Change: `sweep-absence-phrase-test` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
`f73419bd`, cut from `origin/main` at `5728575d`. Script: `devkit-lite` (no `design.md`: the how is H-1 to H-4 below).
One phase, one selective gate, as `docs/conventions.md` asks of a devkit-lite plan.

After the owner approves this plan, the plan files (`proposal.md`, `release.md`, `.openspec.yaml` and this `tasks.md`)
are not edited but for ticks: each task's box is ticked in this file when the task is done, the loop reads the ticks
here, and a tick does not make the approval stale, while any other edit of a plan file does. Result notes go to
`evidence.md` and `proof/`, never into a task line.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the reader** (helpers inside the new test file, exported by nothing, read by nothing else):
  - `fold(text)`: `’` (U+2019) becomes `'`, every run of whitespace one space, the whole lower case.
  - `trailingComment(line)`: the text after the first `//` that is preceded by whitespace and lies outside a `'...'`,
    `"..."` or `` `...` `` span opened on that line (a backslash skips the next character inside a span); null when
    there is none. A quote left open at the end of the line means no trailing comment on it.
  - `commentBlocks(source)`: `[{ line, text }]`, line numbers from 1. A comment line is a line whose trimmed text
    starts with `//` (its text after the `//`), a line of a `/* */` comment (from the line whose trimmed text starts
    with `/*` through the line holding `*/`; its text drops a leading `/*` or `*` and a trailing `*/`), or a line with
    a trailing comment. Consecutive comment lines join, with one space, into one block whose `line` is the first
    one's; any other line ends the block. Unterminated input: a `/*` never closed reads to the end of the file as one
    block. Limits, stated in the file's header: a `/*` after code on its line is not read, and a regex literal holding
    a quote can hide a trailing comment on its line.
  - `proseHits(name, blocks)`: for each block, its folded text is searched for every occurrence of `the conductor's`
    and of `conductor reads`. An occurrence of `the conductor's` is excused when the folded text at it starts with
    `the conductor's tick`; one of `conductor reads` when the eight characters before it are `roadmap `. Each other
    occurrence is a hit, rendered `<name>:<line>: ...<up to 40 folded characters on each side>...`.
  - `scan(read)`: the hits of the four scanned files, `read(path)` giving each file's text. It reads
    `docs/openspec-flow.md` (the literal path, so `test-map-documents.test.mjs` finds the read) as one block at line
    1, and the three scripts through `commentBlocks`; it also returns each file's block count. The real scan is
    `scan` with `read` the checkout's file through `node:fs`. No git, no child process, no temporary folder.
- **H-2, the tests** of `plugins/openspec/hooks/removed-reader-prose.test.mjs`: a header in the form of
  `unnumbered-adr-citations.test.mjs` (the run line, the purpose, `Invariant: ... Layer: ... Suite: ...`, the limits
  of H-1). Seven tests, every one prefixed `removed-reader-prose`:
  - **T-1** `removed-reader-prose AC-1 a comment or the flow page holding either phrase is a hit naming the file and
    the text around it`. Cases: `// the conductor's reason` (full-line), `/* the conductor reads it */` (block),
    `x(); // the conductor reads it` (trailing), and the doc text `the conductor's reason`. Each gives one hit that
    starts with the case's name and includes the folded phrase with its neighbouring words; `THE CONDUCTOR’S REASON`
    in a comment gives one hit too (letter case and `’`). It asserts each phrase, each comment form and the doc.
  - **T-2** `removed-reader-prose AC-1 a phrase wrapped over two lines is a hit`. Cases: `// the` then
    `// conductor's reason`; a `/*` comment with `conductor` on one line and ` * reads it */` on the next; the doc
    text `the\nconductor's reason`. One hit each. A negative: `// the`, `const x = 1;`, `// conductor's reason` gives
    none (a code line ends the block).
  - **T-3** `removed-reader-prose AC-2 the roadmap conductor of ADR 0044 is not a hit`. Cases, each in a comment and
    in the doc text: `by the conductor's tick (ADR 0044)`, `the roadmap conductor reads the run file`, and the
    excuse wrapped (`// by the conductor's` then `// tick`). No hit. One block holding `the conductor's tick` and
    `the conductor's reason` gives exactly one hit, on the second. It asserts each excuse.
  - **T-4** `removed-reader-prose AC-1 a string literal of a script is not read`. Source lines
    `const S = "the conductor's reason";`, `const T = 'conductor reads';`, `` const U = `the conductor's reason`; ``
    and `const V = "a // b the conductor's reason";` give no hit; `const W = 1; // the conductor's reason` gives one.
  - **T-5** `removed-reader-prose AC-3 the flow page and the comments of the three scripts hold no removed reader`.
    The real scan: the hit list equals `[]`, its message the hits joined by newlines; each of the three scripts gives
    at least one comment block and the doc a non-empty text, so an empty read cannot pass. Red at the plan base: one
    hit, `plugins/openspec/hooks/deliver-check.mjs:3253: ...` holding `the conductor's reason`.
  - **T-6** `removed-reader-prose AC-1 an unclosed block comment reads to the end of the file` (the parser rule of
    `openspec/config.yaml`). `/* open` then `the conductor's reason` with no `*/` gives one hit at line 1.
  - **T-7** `removed-reader-prose AC-1 a hit added to each scanned file fails the scan, naming that file`. For each
    of the four files in turn, `scan` with a `read` that returns the checkout's text, that file's with a last line
    added (`// the conductor's reason` for a script, `the conductor's reason` for the doc): against `scan` of the
    checkout's texts, the hits gain exactly one, which starts with that file's path. It asserts each of the four
    file variants of AC-1 and that the real scan reads each file. Green at the plan base.
- **H-3, the comment and the map.** The same file's `DIRECT_ENTRIES` table also gains `'removed-reader-prose'` in the
  `delivery-row.mjs`, `deliver-check.mjs` and `release-merge.mjs` lists (test `fast-suite AC-8 the repository's map
  gives each hook script its direct entry`). `plugins/openspec/hooks/deliver-check.mjs` line 3253: `: the loop's, the
  checker's and the conductor's reason.` becomes `: the loop's and the checker's reason.`; nothing else in the file
  changes. `scripts/test-map.json`: `plugins/openspec/hooks/removed-reader-prose.test.mjs` is inserted, keeping each
  list sorted, into `files` of `docs/openspec-flow.md`, `plugins/openspec/hooks/deliver-check.mjs`,
  `plugins/openspec/hooks/release-merge.mjs` and `plugins/openspec/hooks/delivery-row.mjs`, and into `direct` of the
  three scripts; the file stays in `JSON.stringify(map, null, 2)` form with a final newline. Recomputed on the
  planned diff: eight lines added and one removed (`direct` of `release-merge.mjs` ends with the new path, so its
  former last line gains a comma); the path occurs seven times. `plugins/openspec/hooks/test-suite.test.mjs` line 1584
  (the `deliver-check.mjs` list of `KEPT_HUB_READERS`): `'removed-reader-prose', ` is inserted after
  `'release-tags', `; one line added, one removed. The test file and both map edits land in one commit (CLAUDE.md:
  `--own-files` refuses a map that misses a test file).
- **H-4, pins and files checked** (`git grep` at the plan base, outside `openspec/changes/archive/`; run again after
  any merge of the base):
  - `conductor's reason` and `the checker's and`: only `deliver-check.mjs:3253`; no test pins that comment.
    `planApprovalReason` is asserted by return value only (`deliver-check-records.test.mjs`), unchanged.
  - `conductor's tick`: `TRAIN_WAIT` (`deliver-check.mjs:3068`, a string literal, not read by H-1) is pinned by
    `delivery-train-next.test.mjs` (lines 909 and 956) and `flow-check.test.mjs` (line 1558); untouched.
    `docs/openspec-flow.md` line 695 holds `by the conductor's tick (ADR 0044)`, the excuse; untouched.
  - The map's pins, by key names (`files[`, `direct`, `KEPT_HUB_READERS`, `HUB_OWN`, `HUB_DROPPED`, `readers`):
    `test-map-hub-links AC-4` in `test-suite.test.mjs` compares the `deliver-check.mjs` list exactly, so H-3 edits
    `KEPT_HUB_READERS`; `fast-suite AC-8` (`HUB_OWN`, `HUB_DROPPED`) and the D-3 readers of `docs/openspec-flow.md`
    check subsets and stay; the map test that runs `mapProblems` on the repository's map needs the new test linked,
    which H-3 does; `test-map-documents.test.mjs` needs `docs/openspec-flow.md` keyed, which it is, and the new test
    is not `slow`. The three `direct` lists are pinned by `DIRECT_ENTRIES` (test `fast-suite AC-8 the repository's map
    gives each hook script its direct entry`), which H-3 edits; no other test pins the four lists.
  - The scanners the new test file selects (rule S8: `git-seam`, `guard`, `test-map-documents`, `test-suite`,
    `test-tmp`, `unnumbered-adr-citations`): the file spawns no git, makes no temporary folder and cites only numbered
    ADRs.
  - Grep checks below are scoped to the four scanned files, so the new test file, which holds both phrases in its
    cases, is never among their hits.

Every test run below is the session's, under the machine slot the coordinator grants and never while
`/var/tmp/devkit-suite/whole-suite.lock` exists, with `env TMPDIR=/var/tmp/ds` and `--concurrency=3`, both named in
the evidence row's result column; the implementer runs no test file. Proof files hold extracted lines only (the
`selected` and `suite:` lines, the `# pass` and `# fail` lines, each failing test's name and assertion line, the exit
line), home paths written `$HOME`, before the first commit.

## Tests

| Test or run | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| T-1 (new) | each phrase is a hit in each comment form and in the doc, whatever its case or apostrophe, and the hit names the file and the text around it; asserts the doc variant, the script-comment variant and each phrase | `commentBlocks`, `proseHits` | `removed-reader-prose.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 |
| T-2 (new) | a phrase wrapped over two comment lines or two doc lines is a hit; a code line ends a block | `commentBlocks`, `proseHits` | same | AC-1 (wrap variant) |
| T-3 (new) | `the conductor's tick` and `roadmap conductor reads` are not hits, wrapped or not, in a comment and in the doc; asserts each excuse; an excuse does not hide another hit in its block | `proseHits` | same | AC-2 |
| T-4 (new) | a string literal is not read, a `//` inside one included; a trailing comment is | `trailingComment`, `commentBlocks` | same | AC-1 (comments only) |
| T-5 (new) | the four real files hold no hit, and each gives a non-empty text | the real scan | same | AC-3 |
| T-6 (new) | an unclosed `/*` reads to the end of the file | `commentBlocks` | same | AC-1 |
| T-7 (new, green at the base) | a hit added to any one of the four scanned files adds one hit naming that file; asserts each file variant of AC-1 (`docs/openspec-flow.md`, `deliver-check.mjs`, `release-merge.mjs`, `delivery-row.mjs`) | `scan` on the checkout's texts | same | AC-1 (file variants) |
| `test-map-hub-links AC-4` (existing, list edited) | the map links `deliver-check.mjs` to exactly its kept readers, the new test among them | the data of `scripts/test-map.json` | `test-suite.test.mjs` | AC-4 (`deliver-check.mjs` variant) |
| Run 1.3, red on the base comment | T-5 fails naming `deliver-check.mjs:3253` and `the conductor's reason`; the other six pass | the base | real run, `proof/red.txt` | AC-1, AC-3 |
| Run 1.5, green on the real files | the new file and the map pins pass | the branch | real run, `proof/green.txt` | AC-1 to AC-4 |
| Run 1.6 (a), the excuses removed | T-3 and T-5 fail (T-5 on `docs/openspec-flow.md`, its `the conductor's tick`); the other five pass | `proseHits`, scratch edit | real run, `proof/mutation-no-excuse.txt` | AC-2 |
| Run 1.6 (b), the join removed | T-2, T-3 (the wrapped excuse) and T-6 (the hit's line) fail; the other four pass | `commentBlocks`, scratch edit | real run, `proof/mutation-no-join.txt` | AC-1 (wrap variant) |
| Run 1.6 (c), the quote spans ignored | T-4 fails (at `"a // b ..."`); the other six pass | `trailingComment`, scratch edit | real run, `proof/mutation-no-quotes.txt` | AC-1 (comments only) |
| Check 1.2, the map's seven entries | each of the four `files` lists and the three `direct` lists holds the new test and stays sorted; asserts the `docs/openspec-flow.md`, `release-merge.mjs` and `delivery-row.mjs` variants, whose `files` lists no test pins | the data of `scripts/test-map.json` | named command, `proof/map-entries.txt` | AC-4 |
| Gate 1.8 | every test the change's own files map to passes, the new test selected by `deliver-check.mjs` | the selection of `scripts/test-map.json` | `node scripts/test-suite.mjs --own-files`, `proof/evidence-gate-own-files.txt` | AC-1 to AC-4 |

## 1. The removed-reader prose test, the comment and the map (phase 1)

- [x] 1.1 Add `plugins/openspec/hooks/removed-reader-prose.test.mjs` with H-1's helpers and T-1 to T-7, as H-2 says (AC-1, AC-2, AC-3). Check: `grep -c "^test('removed-reader-prose" plugins/openspec/hooks/removed-reader-prose.test.mjs` prints `7`; `grep -c "child_process\|tmpFolder\|mkdtemp" plugins/openspec/hooks/removed-reader-prose.test.mjs` prints `0`.
- [x] 1.2 Edit `scripts/test-map.json` and line 1584 of `plugins/openspec/hooks/test-suite.test.mjs` as H-3 says (AC-4). Check: `node -e "const m=require('./scripts/test-map.json'),t='plugins/openspec/hooks/removed-reader-prose.test.mjs',h='plugins/openspec/hooks/';for(const k of ['docs/openspec-flow.md',h+'deliver-check.mjs',h+'release-merge.mjs',h+'delivery-row.mjs'])console.log('files',k,m.files[k].includes(t),m.files[k].join()===[...m.files[k]].sort().join());for(const k of [h+'deliver-check.mjs',h+'release-merge.mjs',h+'delivery-row.mjs'])console.log('direct',k,m.direct[k].includes(t),m.direct[k].join()===[...m.direct[k]].sort().join())"` prints seven lines, each ending `true true`, saved as `openspec/changes/sweep-absence-phrase-test/proof/map-entries.txt`; `git diff --numstat origin/main -- scripts/test-map.json` prints one line: 8 added, 1 deleted; `grep -c "removed-reader-prose" scripts/test-map.json` prints `7`; `git diff --numstat origin/main -- plugins/openspec/hooks/test-suite.test.mjs` prints one line: 4 added, 4 deleted.
- [x] 1.3 Conductor: red run of the new test on the real files at the base comment, before 1.4 (AC-1, AC-3). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/removed-reader-prose.test.mjs` exits non-zero with 7 tests, T-5 failing with a message holding `plugins/openspec/hooks/deliver-check.mjs:3253` and `the conductor's reason`, the other six passing; the extracted lines saved as `openspec/changes/sweep-absence-phrase-test/proof/red.txt`.
- [x] 1.4 Edit the comment above `planApprovalReason` in `plugins/openspec/hooks/deliver-check.mjs` as H-3 says (AC-3). Check: `grep -c "the loop's and the checker's reason" plugins/openspec/hooks/deliver-check.mjs` prints `1`; `grep -c "conductor's reason" plugins/openspec/hooks/deliver-check.mjs` prints `0`; `git diff --numstat origin/main -- plugins/openspec/hooks/deliver-check.mjs` prints one line: 1 added, 1 deleted; `grep -c "by the conductor's tick (ADR 0044)" docs/openspec-flow.md` prints `1`.
- [x] 1.5 Conductor: green smoke run on the real files before the gate (AC-1, AC-2, AC-3, AC-4). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/removed-reader-prose.test.mjs plugins/openspec/hooks/test-map-documents.test.mjs` exits 0 with no failing test, and `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^test-map-hub-links" plugins/openspec/hooks/test-suite.test.mjs` exits 0 with no failing test; the extracted lines of both saved as `openspec/changes/sweep-absence-phrase-test/proof/green.txt`.
- [x] 1.6 Conductor: three scratch mutations of the new test file, each run with `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/removed-reader-prose.test.mjs` and restored before the next (AC-1, AC-2). Copy the file to a folder outside the repository under `/var/tmp` first. (a) In `proseHits`, make both excuses false: T-3 and T-5 fail, T-5 naming `docs/openspec-flow.md`, the other five pass, saved as `openspec/changes/sweep-absence-phrase-test/proof/mutation-no-excuse.txt`. (b) In `commentBlocks`, end the block after every line (no two lines joined): T-2, T-3 and T-6 fail, the other four pass, saved as `openspec/changes/sweep-absence-phrase-test/proof/mutation-no-join.txt`. (c) In `trailingComment`, take the text after the first `//` preceded by whitespace whatever the quotes: T-4 fails, the other six pass, saved as `openspec/changes/sweep-absence-phrase-test/proof/mutation-no-quotes.txt`. Each restore copies the saved file back. Check: the three files hold those lines; after the last restore `cmp` of the saved copy and the file prints nothing and the same command exits 0 with 7 passing, its lines appended to `openspec/changes/sweep-absence-phrase-test/proof/mutation-no-quotes.txt`.
- [x] 1.7 Scope and plan check (AC-3, AC-4). Check: `git diff --name-only origin/main -- plugins/ docs/ scripts/` and `git ls-files --others --exclude-standard -- plugins/ docs/ scripts/` together list exactly `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/removed-reader-prose.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs` and `scripts/test-map.json`; `openspec validate sweep-absence-phrase-test --type change --strict` passes; output saved as `openspec/changes/sweep-absence-phrase-test/proof/scope.txt`.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session under its slot after the last merge of the base, its `selected` lines (the new test among them) and `suite:` line saved as `openspec/changes/sweep-absence-phrase-test/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2, AC-3 and AC-4.
- [x] 1.9 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/sweep-absence-phrase-test/proof/evidence-check.txt`.

## Estimate and risks

Estimate: optimistic 1 h, likely 2 h, pessimistic 3.5 h (the slot waits and the gate's run included; the gate selects
every test `deliver-check.mjs` maps to).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| The test file (1.1) | 0.5 | Testing | LOW |
| The map and the hub pin (1.2) | 0.2 | Testing | LOW |
| Red run, comment fix, green run (1.3 to 1.5) | 0.3 | Core | LOW |
| The three mutations (1.6) | 0.3 | Testing | LOW |
| Scope check and the gates (1.7 to 1.9) | 0.7 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| The reader misses comments (a bad block rule), so the test passes on nothing | LOW × MEDIUM | T-5 asserts a non-empty read of each file; T-1, T-2, T-4 and T-6 pin each comment form; mutations (b) and (c) prove the join and the quote rule red |
| A quote inside a regex literal hides a trailing comment on its line | LOW × LOW | stated as a limit in the file's header; the requirement reads comments, and the plan-time probe of H-1 found the one known hit |
| A sibling change edits the same map lists or `KEPT_HUB_READERS` and conflicts | MEDIUM × LOW | the later merge keeps both entries sorted, runs check 1.2's command and the H-4 greps again, and reruns the gate |
| A later edit brings a phrase back in a scanned file | MEDIUM × LOW | the intended failure: T-5 names the file and the text; the map runs the test for any edit of the four files |

Assumptions: `mapProblems` of `scripts/test-suite.mjs` refuses a suite test linked to nothing, so the new test needs a
`files` entry (its M6 rule); `test-map-hub-links AC-4` compares `files` of `deliver-check.mjs` with
`KEPT_HUB_READERS` exactly (`test-suite.test.mjs`, lines 1576 to 1588 and 1621 to 1627); a `direct` entry must name a
test its `files` key lists (M8); `node scripts/test-suite.mjs` takes `--concurrency` and `--test-name-pattern` with
file arguments (its usage line); the base holds one hit only (a plan-time probe of H-1's rules on the four files,
outside the suite).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: the gate parts 1.8 and 1.9 are each their own `pass` row, 1.8 with its
  `selected` and `suite:` lines; `proof/red.txt` and each mutation file are rows worded "pass: red ... as the plan
  expects" with the measured numbers; check 1.2's seven lines are a row of their own.
- The delivery reads `release.md` (`devkit-openspec: patch`): the version, the `CHANGELOG.md` entry and the pins are
  written at the merge; no task bumps them. The train runs the whole suite on real git.
- After the archive, tick the line `sweep-absence-phrase-test` in `openspec/roadmaps/coordinator.md`.
