<!-- devkit-stage design result=passed attempt=2 commit=b8871bcd307985f1ff65483739551596e7ba72cf -->
# Design

Change: `train-ci-citation-allowlist` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [proposal.md](proposal.md), [requirements.md](requirements.md),
[decisions.md](decisions.md), [specs/reviews-check/spec.md](specs/reviews-check/spec.md),
[release.md](release.md)). Plan base `b8871bcd`; every path and line number below was read there.
Paths outside this folder are written in backticks, not linked.

## Context

See [proposal.md](proposal.md), "Why", for the failure and the correction of its premise.

**What the train check does today.** `deliver-check.mjs#trainCheck` (`:3865`) walks every commit
of `HEAD ^origin/<base> ^<each boarded head>` (`:3892`). For a merge it compares Git's own merge of
the two parents (`autoMergeTree`, `:1440`) with the commit, for any other commit the parent
(`touchedPaths`, `:405`), and refuses each changed path that neither `allowed` (`:3886`: a release
file, the CI pin, a roadmap file, the record `openspec/trains/<n>.md`) nor
`releaseOnlyEdit(root, before, c, path, ctx)` (`:2442`) accepts, `ctx` being
`releaseContext(root, releaseFile, undefined, <boarded change ids>)` (`:3891`). The refusal is one
line (`:3901`): `<sha7> (<subject>) changes <paths>: the train's own commits change only release
files, the CI pin, the roadmap files and openspec/trains/<n>.md`.

**Why the mask refuses train 32's two files.** `releaseOnlyEdit` masks each side with the records
that side holds (`ctx.adrsAt(rev)`, `:2446-2447`) and compares the whole texts. Git's merge of
`e1a8a7b7` (the train tip) and `a1bb10e3` (the boarded head) is tree `2c5bd0c1`, which still holds
`docs/adr/git-seam-tests.md`, so its side has no record 0041 and keeps a literal `ADR 0041` as it is;
the join's side holds `0041-git-seam-tests.md` and masks every `ADR 0041` to `ADR [git-seam-tests]`.
Line 20 of `openspec/changes/git-seam-tests/evidence.md` read, before and after the join:

```text
three seam copies (`guard.mjs`, `machine-probe.mjs`, `git-seam.mjs`) from `ADR [git-seam-tests]` to `ADR 0041`; it does
three seam copies (`guard.mjs`, `machine-probe.mjs`, `git-seam.mjs`) from `ADR 0041` to `ADR 0041`; it does
```

Masked, the first stays as it is and the second becomes `from ADR [git-seam-tests] to ADR [git-seam-tests]`:
they differ, though the join only turned the placeholder into the number. `proof/train-head.txt`
fails the same way on lines 7, 15 and 39. The replay made for this plan (the planner's scratch run of
the base's exported `releaseOnlyEdit` over `66dda833`, the 21 paths of `git diff --name-only --no-renames
2c5bd0c1 66dda833`, as `trainCheck` lists them; without `--no-renames` Git prints 20) accepted 19 paths (5 by `allowed`, 14 as release edits) and refused exactly those two.

**Who calls `releaseOnlyEdit`.** Three callers, each with its own context:

| Caller | Context | Sees this change? |
| --- | --- | --- |
| `trainCheck` (`:3900`) | the boarded ids | yes, through the new item of D-1 |
| `staleness` with `release` (`:530`), from `releaseEditOf` (`:2336`) for the verdicts (`:579`), the evidence (`:686`, `:808`) | the change's own id (`releaseEdit`, `:2490`) | no |
| the forced-merge read, `behind` (`:1138`) | the GitHub reader | no |

The record's own staleness in `trainCheck` (`:3882`) calls `staleness` with no `release` and is not
touched either.

**Constraints.** `deliver-check.mjs` is one of the three files the consumer CI downloads
(`guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`; the comment at `release-merge.mjs:23-24`, test
`delivery-train-after.test.mjs:561`), so it imports nothing from `release-merge.mjs`;
`release-merge.mjs` imports from it. ADR 0040 decision 1 has the join rewrite, in the boarded
change's own folder, only that change's own records, line by line, keeping the `- ADR:` lines of
`decisions.md` (`release-merge.mjs:634-651`); outside `openspec/changes/` it rewrites the change's
records and the foreign slugs the target numbered (`:609-630`), all through
`release-merge.mjs#rewriteCitations` (`:323`).

## Goals / Non-Goals

**Goals:**

- A train commit passes for a file whose changed lines are each the join's own rewrite of a record
  that commit numbered, whatever else the file held before (AC-1), and still fails for the three
  other edits (AC-2), on the train check only.
- What a train commit may change is one list, so `train-failure-record` adds one item.
- The replay of train 32 is a command anyone can run again (AC-3).

**Non-Goals:**

- `releaseOnlyEdit`, `releaseContext`, `maskRelease`, `maskCitations`, `staleness`, `releaseEdit`,
  `releaseEditOf` and the forced-merge read are not edited: a change's own evidence, reviews,
  approval and readiness are judged as today.
- A foreign record the base numbered, which the join also rewrites outside `openspec/changes/`, is not
  in the new rule (the owner's wording: "a record the train numbered"), nor is a record an earlier
  join of the same train numbered. Neither needs it: such a record is numbered at `before` too, so
  `releaseOnlyEdit` masks its literal number and its placeholder alike on both sides and already
  accepts the rewrite, even in a file that quoted the number before (Risks).
- The join, `train-loop.mjs` and the record format do not change.

## Decisions

### D-1 The new acceptance is one item of the train's list, after `releaseOnlyEdit`

A new exported function in `deliver-check.mjs`, `trainOwnAccepts(root, { record, releaseFile,
changes })`, returns, in order, what a train's own commit may change, each item `{ id, says,
accepts(path, before, after) }`:

| id | says (in the refusal) | accepts |
| --- | --- | --- |
| `release-file` | `release files` | `RELEASE_FILE.test(path)` |
| `ci-pin` | `the CI pin` | `path === TRAIN_PIN_FILE` |
| `roadmap` | `the roadmap files` | `isRoadmapFile(path)` |
| `record` | the record's path, `openspec/trains/<n>.md` | `path === record` |
| `release-edit` | none (silent, as today) | `releaseOnlyEdit(root, before, after, path, ctx)` |
| `join-citations` | `the citations of an ADR numbered at the join` | `joinCitationEdit(root, before, after, path, ctx)` (D-2) |

`ctx` is built once per call, `releaseContext(root, releaseFile, undefined, changes)`, and shared by
the last two items, so `adrsAt` stays memoized per revision. The first five items are today's
`allowed` and `releaseOnlyEdit`, unchanged and in today's order; the new one runs only for a path all
five refused, so every train that passes today passes with the same calls.

A second exported function, `trainCommitOutside(root, c, parents, accepts)`, returns the paths of
commit `c` that no item accepts: for a merge, against `autoMergeTree(root, parents[0], parents[1]) ??
parents[0]` with `git diff --name-only -z --no-renames`, for any other commit `touchedPaths` against
its parent, as `:3895-3899` do now. `trainCheck` calls both (D-3), so the exported functions the
replay and the tests call are the ones the check runs.

Callers that see the new acceptance: only `trainCheck`, that is `deliver-check --ci` on a
`train/<n>` branch. None of the callers of the table in Context but the first.

`train-failure-record` adds `openspec/trains/<n>/` as one more row of this list (an id, its words
and its test), with no edit to the rows above.

Rejected: widening `releaseOnlyEdit` itself (every caller of the Context table would accept the new
shape, which changes the branch's own rules, against [requirements.md](requirements.md), assumption 2);
changing the mask to read a number present on both sides as itself (the same three callers, and a
rename that moved one citation to another record's number would then pass); having the join number
nothing in a change folder (the owner's answer to question 1; ADR 0040 decision 1 stays).

### D-2 The line rule, `joinCitationEdit` and `citationLinesNumbered`

`joinCitationEdit(root, before, after, path, ctx)` (internal) reads both texts with `ctx.reader`,
finds the records the commit numbered and calls the exported pure function
`citationLinesNumbered(beforeText, afterText, path, records, changes)`.

The records the commit numbered: each `{ number, slug }` that `after` holds as
`<dir>/<NNNN>-<slug>.md` in a folder of `ADR_DIRS`, that `before` does not hold with that number, and
whose unnumbered file `<dir>/<slug>.md` `before` holds. A record renumbered (a number at `before`
too, as `depart --update` writes it above the base's) and a record the base numbered earlier are not
among them.

`citationLinesNumbered` is true when all of these hold, false otherwise:

1. `records` is not empty, and both texts are strings (a file added or deleted is not this rule's).
2. The path holds citations for the boarded ids: `holdsCitations(path, ownChangeOf(path, changes))`
   and no NUL byte in either text, the scope `maskCitations` uses: outside `openspec/changes/` but
   test files and fixtures, or in a boarded change's folder but its `release.md`. Another change's
   folder and the archive stay refused.
3. Both texts split on `\n` into the same number of lines (the rewrite never adds or removes one; an
   empty file is one empty line, and a missing final newline is a last line with no `\n` on both
   sides alike; a `\r` stays part of its line on both sides).
4. Every line `i` is equal on both sides, or `afterLines[i]` equals `beforeLines[i]` with
   `rewriteCitations(line, slug, number, path)` applied for each record in turn.
5. In a boarded change's folder, no changed line is an `- ADR:` line (`new RegExp(ADR_LINES.source)`
   matches `beforeLines[i]`), because the join keeps those lines as written there
   (`release-merge.mjs:639-643`, ADR 0040 decision 1). Outside `openspec/changes/` the join rewrites
   such a line like any other (`:625`), so it passes there.

So a number turned back (`ADR 0027` to `ADR [alpha]`), a number where the line held no unnumbered
citation, and a line with any other edit beside the citation all fail rule 4 (AC-2), while a line
that held both the literal number and the placeholder passes (AC-1). Rule 5 keeps the new item from
accepting what the join never writes: without it, a `decisions.md` that also held the literal number
(which `releaseOnlyEdit` refuses) would newly pass with a rewritten `- ADR:` line.

The scope of rules 1, 2 and 5 is the spec's ("files that hold citations": no test file or fixture,
no NUL byte, not a boarded change's `release.md`, not an `- ADR:` line of a boarded change's folder,
a file present on both sides), so the requirement and the code state the same set.

Rejected: the inverse through `maskNumbers` (`maskNumbers(afterLine) === beforeLine`), which fails on
the very line of train 32 that held the number before; a diff by hunks (`git diff -U0`), which adds a
git call per path and a parser of its output for no gain, the line count being equal.

### D-3 `trainCheck` uses the list, and the refusal is built from it

`trainCheck` (`:3865`) keeps its record reading, containment and boarded judging as they are. It
replaces `allowed` (`:3886`), `ctx` (`:3889-3891`) and the loop body (`:3893-3901`) with
`trainOwnAccepts(root, { record: file, releaseFile, changes: <boarded change ids> })` and, per commit,
`trainCommitOutside`. The refusal (AC-4) joins the `says` of the items in order, the last with `and`:

```text
<sha7> (<subject>) changes <paths>: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/<n>.md and the citations of an ADR numbered at the join
```

The JSON report keeps its fields; `train.problems` holds the same line. No test pins the end of the
old line: `delivery-train-after.test.mjs:494` matches up to `changes docs/alpha\.md:` and
`roadmap-named.test.mjs:1420` and `:1426` match `changes [^\n]*<path>`; a new test pins the whole
line (D-6).

### D-4 One rewrite: `rewriteCitations` moves to `deliver-check.mjs`

The rule must be the join's own rewrite, and `deliver-check.mjs` cannot import `release-merge.mjs`
(Context). `rewriteCitations` moves, unchanged, from `release-merge.mjs:323-326` to `deliver-check.mjs`
beside `adrFileRe` and `adrNumberRe`; `release-merge.mjs` imports it and re-exports it in its existing
`export { ... }` line (`:26`), as it does for the pin helpers, so `R.rewriteCitations` of
`release-note.test.mjs:385`, `:386`, `:571` and `:575` is the same function. What the join writes does
not change. Rejected: a second copy in `deliver-check.mjs` (two definitions of one rewrite that can
drift; the check would stop matching the join without a failing test).

### D-5 The replay of train 32 (AC-3)

`openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs`, run from the worktree root
as `node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs`, imports
`plugins/openspec/hooks/deliver-check.mjs` from the working tree and judges the join `66dda833`
(parents `e1a8a7b7`, `a1bb10e3`) with `trainOwnAccepts(root, { record: 'openspec/trains/32.md',
releaseFile: releaseTagOf(root), changes: ['git-seam-tests'] })` and `trainCommitOutside`:

- one line per changed path with the id of the first item that accepts it, or `refused`;
- `new rule refuses:` with the paths `trainCommitOutside` returns for the full list;
- `base rule refuses:` with the paths it returns for the list without `join-citations` (the rule of
  the plan's base, the first five items being today's code unchanged, D-1).

It exits 3 naming the commit when one of the three commits is not in the local history (no fetch),
and 0 otherwise. Its output is saved to `proof/train-32-replay.txt`. It is not a test: a test never
reads the repository's history (`openspec/config.yaml`, "Test history"), and it lives under
`openspec/`, outside the suite's folders, so `scripts/test-map.json` does not list it.

### D-6 Tests

Every new test carries a comment naming its invariant, its layer and its suite. The integration tests
build on `numberingTrain` and `notedFiles` of `delivery-train-after.test.mjs` (`:452-483`) and call
`realGit(t)` first, like `:486`, since the train and `main` run on real git. `numberingTrain` gains
options for the lines a join writes into a file that already held the number; its present options
keep their output.

| Test (file) | Kind | Covers |
| --- | --- | --- |
| a boarded change's file that already held `ADR 0001` passes when the join rewrites `ADR [alpha]` on another line (`delivery-train-after.test.mjs`) | new, `--ci` on a hand train | AC-1 |
| the same outside the change folders, `docs/alpha.md` (`delivery-train-after.test.mjs`) | new, `--ci` | AC-1, triage answer 1 |
| a number turned back to `ADR [alpha]` fails naming the join and the path (`delivery-train-after.test.mjs`) | new, `--ci` | AC-2 |
| a number written on a line with no `ADR [alpha]` fails naming the join and the path (`delivery-train-after.test.mjs`) | new, `--ci` | AC-2 |
| a line with the rewrite and a changed word fails naming the join and the path (`delivery-train-after.test.mjs`) | new, `--ci` | AC-2 |
| the refusal line reads in full as D-3 says (`delivery-train-after.test.mjs`) | new, `--ci` | AC-4 |
| `citationLinesNumbered`, one test per guard of rules 1-5 of D-2, each with lines that are otherwise the record's rewrite so only that guard can refuse: no records; an added file and a deleted file; a path in an unboarded change's folder, a boarded change's `release.md`, a test file (`docs/x.test.mjs`), a fixtures module; a NUL byte; a line count that differs; a changed `- ADR:` line in a boarded change's `decisions.md` refused and the same line in `docs/x.md` accepted; and the accepting cases: a line equal, the file form `docs/adr/alpha.md` to `docs/adr/0001-alpha.md`, two records on one line (`delivery-train-after.test.mjs`) | new, unit | AC-1, AC-2 |
| the record selection of D-2, over two commits of a scratch repository through the `join-citations` item of `trainOwnAccepts` alone (its `accepts(path, before, after)`), the file's changed line being `ADR [alpha]` turned into the number in each case: accepted when `before` holds `docs/adr/alpha.md` and `after` holds `docs/adr/0001-alpha.md` in its place (the control); refused when `before` holds no `docs/adr/alpha.md` and `after` merely adds `docs/adr/0001-alpha.md`; refused when `before` already holds `docs/adr/0001-alpha.md` beside `docs/adr/alpha.md` (a record already numbered there); refused when `before` holds `docs/adr/0001-alpha.md` and `after` `docs/adr/0002-alpha.md` (renumbered) (`delivery-train-after.test.mjs`, `realGit(t)` first) | new, unit over revisions | AC-1, AC-2 (the selection) |
| `trainOwnAccepts` lists the six ids in D-1's order, and the `says` of each (`delivery-train-after.test.mjs`) | new, unit | AC-4, the sibling's one-item shape |
| `R.rewriteCitations === D.rewriteCitations` (`release-note.test.mjs`) | new, unit | D-4 |
| the CI section of `docs/openspec-flow.md` names the line rule (`delivery-train-after.test.mjs:199`, one more pair in its list) | changed | AC-5 |

Tests that pin the rules this change touches, kept unchanged and green at the gates:
`delivery-train-after.test.mjs:199` (its pattern `release files, the CI pin, \`openspec\/roadmap\.md\`
and the record` stays a phrase of the CI section), `:406`, `:485`, `:500`, `:519`, `:561` (the three
downloaded files still load); `roadmap-named.test.mjs:1414`, `:1420`, `:1426`; `release-note.test.mjs:385`,
`:571`; `merge-setup.test.mjs:205` and `deliver-check-archive-summary.test.mjs:525` (the download
set). A grep of the test files for `own commits change only`, `the roadmap files and` and
`rewriteCitations` finds no other.

### D-7 Gates and the test map

Phase 1's gate is `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`. The
direct entry of `deliver-check.mjs` in `scripts/test-map.json` does not list
`delivery-train-after.test.mjs`, which holds the `trainCheck` tests; the gate still runs it because
the change edits it, and an own path that is a suite test selects itself (rule S1 of
`scripts/test-suite.mjs#selectTests`, before the map). It selects as well the direct entry of
`deliver-check.mjs` (14 files, `release-note.test.mjs` among them), the one of `release-merge.mjs`
(`release-merge.test.mjs`) and, for `docs/openspec-flow.md`, which has no direct entry, its three
`files` tests. The evidence row copies the `selected` lines, which must name
`plugins/openspec/hooks/delivery-train-after.test.mjs`. The map is not edited: adding a `slow`
train file to the direct entry of `deliver-check.mjs` would put it in every later phase gate on that
file, beyond this change's scope, and no script or test file is added or moved under the suite's
folders. The evidence gate is `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`,
with the other repository checks of CLAUDE.md.

### D-8 Docs

`docs/openspec-flow.md`, CI section (`:759`): the sentence listing what a train commit may change
keeps the phrase "release files, the CI pin, `openspec/roadmap.md` and the record" and its
parenthesis, and adds the line rule: a file that holds citations (not a test file or fixture, not a
boarded change's `release.md`), outside `openspec/changes/` or in a boarded change's own folder, whose
every changed line (an `- ADR:` line of a boarded change's folder excepted) is the line before with the unnumbered citation of an ADR the join
numbered turned into its number, even where the file already quoted that number, and that the
refusal says so. The delivery-train subsection (`:751`, its last sentence "The renamed record and the
rewritten citations are the train's own work, like the release files.") gains a pointer to that
rule. No other document states the train's rule; ADR 0042 and ADR 0044 keep their text (proposal,
Why).

### D-9 Overlap with sibling changes

Edited here: `deliver-check.mjs#trainCheck` (`:3865-3922`, the own-commit loop and its message),
new `trainOwnAccepts`, `trainCommitOutside`, `joinCitationEdit`, `citationLinesNumbered`,
`rewriteCitations` (moved in); `release-merge.mjs` (`rewriteCitations` removed, imported and
re-exported); `delivery-train-after.test.mjs` (`numberingTrain` options, the docs test's list, new
tests), `release-note.test.mjs` (one test); `docs/openspec-flow.md` `:751`, `:759`. Spec: one ADDED
requirement of `reviews-check`, "The train's citation rewrites are judged line by line", placed after
"The train's own commits change only releases, the roadmap and its record", which this change does not
modify; a sibling that modifies that requirement does not touch this one. `train-failure-record` adds
a row to `trainOwnAccepts` and edits the same loop; it should land after this one, as the roadmap
plans.

## Implementation plan

Dependency order: the shared rewrite (D-4), the line rule (D-2), the list and `trainCheck` (D-1, D-3),
the docs (D-8), then the replay (D-5) on the finished code.

**Surface: `devkit-openspec` hooks.** `plugins/openspec/hooks/deliver-check.mjs` (modify),
`plugins/openspec/hooks/release-merge.mjs` (modify). No worker, frontend or endpoint.

**Files.** Modify: the two hooks above, `plugins/openspec/hooks/delivery-train-after.test.mjs`,
`plugins/openspec/hooks/release-note.test.mjs`, `docs/openspec-flow.md`. Create (this folder):
`proof/red-1.txt`, `proof/train-32-replay.mjs`, `proof/train-32-replay.txt`, the gate output files
the evidence names. Delete: none.

**Estimate.** Optimistic 5 h, likely 7 h, pessimistic 11 h.

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| Tests of D-6, red run | 2 | Testing | LOW |
| `rewriteCitations` move and re-export (D-4) | 0.5 | Core | LOW |
| `citationLinesNumbered`, `joinCitationEdit` (D-2) | 1.5 | Core | MEDIUM |
| `trainOwnAccepts`, `trainCommitOutside`, `trainCheck` and its message (D-1, D-3) | 1 | Core | MEDIUM |
| `docs/openspec-flow.md` (D-8) | 0.5 | Documentation | LOW |
| Replay script and its output (D-5) | 0.5 | Integration | LOW |
| Gates and evidence rows | 1 | Testing | LOW |

**Risks** (probability × impact, mitigation):

- The new item accepts an edit the mask refused for a good reason (LOW × HIGH): it accepts only lines
  equal to the join's own rewrite of a record that commit numbered, in the mask's own scope and not on
  an `- ADR:` line of a boarded change's folder (D-2 rule 5); the AC-2 tests and the guard tests of
  D-2 fail otherwise.
- A train passing today fails after the refactor (LOW × HIGH): the first five items are today's code
  in today's order, and the tests of D-6's second list stay unchanged and green at both gates.
- The record selection is written loosely and accepts a rewrite for a record the commit did not
  number (LOW × HIGH): the selection tests of D-6 run the `join-citations` item alone over revisions,
  one case per selection condition, so dropping a condition turns a test red. A foreign record the
  base numbered, or one an earlier join of the train numbered, is no gap: it is numbered at `before`,
  so `releaseOnlyEdit` already accepts its rewrite, even in a file that quoted the number before
  (Non-Goals).
- `deliver-check.mjs` stops loading alone in the consumer CI (LOW × HIGH): it gains no import;
  `delivery-train-after.test.mjs:561`, `merge-setup.test.mjs:205` and
  `deliver-check-archive-summary.test.mjs:525` run at the evidence gate.
- The replay cannot run on a clone without train 32's commits (MEDIUM × LOW): it exits 3 naming the
  commit; the committed output is the proof.

**Assumptions** (where the plan breaks if reality differs):

- Train 32's join is `66dda833` with parents `e1a8a7b7` and `a1bb10e3`, and the base's rule refuses
  exactly the two files (the planner's scratch replay on `b8871bcd`; `git log -1 66dda833`).
- The join writes a citation only through `rewriteCitations` (`release-merge.mjs:607`, `:625`, `:645`).
- Rule S1 of `selectTests` selects an own test file before the map (`scripts/test-suite.mjs:138`).

**Dependencies.** `git-seam-tests` (delivered; train 32's commits are in the local history);
`round-29-link-and-criteria-fixes` (the boarded ids in `trainCheck`, ADR 0040); the `reviews-check`
spec at `openspec/specs/reviews-check/spec.md:346`.

**Rollback.** Revert the merge: `trainCheck` goes back to the mask alone and a train with such a file
fails again as train 32 did; no data, record or setting changes.
