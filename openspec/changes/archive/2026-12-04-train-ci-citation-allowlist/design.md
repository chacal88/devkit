<!-- devkit-stage design result=passed attempt=5 commit=a395875b11bdb865c43b6e80555a447167a3f274 -->
# Design

Change: `train-ci-citation-allowlist` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [proposal.md](proposal.md), [requirements.md](requirements.md),
[decisions.md](decisions.md), [specs/reviews-check/spec.md](specs/reviews-check/spec.md),
[release.md](release.md)). Plan base `b8871bcd`; every path and line number in D-1 to D-9 was read
there. Phases 1 and 2 are implemented at `a395875b`; D-10 is the revision after code review round 1
([review.md](review.md)) and reads line numbers at `a395875b`.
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
- Superseded by D-10 (code review round 1 showed it false): this bullet said that a record the base
  or an earlier join numbered needed no place in the new rule because `releaseOnlyEdit` accepts its
  rewrite. That holds only for a file with no quoted number of the record the commit numbers; a file
  holding both is refused by both items. D-10 has the line rule apply those rewrites outside
  `openspec/changes/`, as the join does.
- The assign-release step (a change's own branch, no train) keeps the whole-file mask: a file there
  that already quoted its number still reads as an edit of the change's own records. Left to a later
  change (tasks.md, Workflow follow-up), since the branch's own rules are out of this change's scope.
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

1. `records` is not empty, and both texts are strings (a file added or deleted is not this rule's;
   since D-10 (b) the record the commit renamed is read at its unnumbered path before the rename).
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
rule. D-10 (f) replaces the parenthesis about `- ADR:` lines and adds the two rewrites of D-10. No other document states the train's rule; ADR 0042 and ADR 0044 keep their text (proposal,
Why).

### D-9 Overlap with sibling changes

Edited here: `deliver-check.mjs#trainCheck` (`:3865-3922`, the own-commit loop and its message),
new `trainOwnAccepts`, `trainCommitOutside`, `joinCitationEdit`, `citationLinesNumbered`,
`rewriteCitations` and, after review round 1, `landedNumber` (moved in, D-10);
`release-merge.mjs` (both removed there, imported and re-exported); `delivery-train-after.test.mjs` (`numberingTrain` options, the docs test's list, new
tests), `release-note.test.mjs` (two tests: the `rewriteCitations` and `landedNumber` identities); `docs/openspec-flow.md` `:751`, `:759`. Spec: ADDED
requirements of `reviews-check`, "The train's citation rewrites are judged line by line" and, after
review round 1, "The train's line rule follows every rewrite of the join", placed after
"The train's own commits change only releases, the roadmap and its record", which this change does not
modify; a sibling that modifies that requirement does not touch this one. `train-failure-record` adds
a row to `trainOwnAccepts` and edits the same loop; it should land after this one, as the roadmap
plans.

### D-10 After code review round 1: every rewrite the join writes, and the tests that could not fail

Code review round 1 ([review.md](review.md), `reviews/*.md`) found two shapes the join writes that the
line rule still refused, one test that cannot fail and five wording nits. The coordinator's answer on
the owner's delegation ([requirements.md](requirements.md), question 6) is to fix them, not to declare
limits. Line numbers below are at `a395875b`.

**(a) A record numbered before the commit, outside `openspec/changes/` (AC-6).** The join rewrites,
outside `openspec/changes/`, the citations of the records it numbers and of each slug the change
cites that the train's tip already numbered (`release-merge.mjs:597-618`, `landedNumber` at `:342`);
in a change's own folder only its own records (`:627-638`, ADR 0040 decision 1). The line rule now
mirrors that:

- `landedNumber(reader, rev, slug)` moves unchanged from `release-merge.mjs:342-348` to
  `deliver-check.mjs` (exported, written with its `esc`); `release-merge.mjs` imports it and adds it
  to its `export { ... }` line, as for `rewriteCitations`. Like
  `rewriteCitations` (D-4) it is the join's own choice, so the check cannot drift from it; what the
  join writes does not change.
- `joinCitationEdit` (`deliver-check.mjs:2504`) builds `landed`: for each slug of `ctx.adrsAt(before)`
  that is not a slug of `records`, `{ slug, number: landedNumber(reader, before, slug) }`, once per
  call. It reads the records of `before`, never of `after`: a record the commit itself adds already
  numbered (no unnumbered file before it, so not one of `records`) is neither landed nor numbered by
  the commit, and its citation rewritten in that commit stays refused.
- `citationLinesNumbered(beforeText, afterText, path, records, changes, landed = [])`
  (`deliver-check.mjs:2479`) takes `landed` as a new optional sixth parameter. Rule 4 applies
  `records`, then `landed` only when `ownChangeOf(path, changes)` is null (outside the change
  folders). Rule 1 is unchanged: with no record numbered by the commit it returns false whatever
  `landed` holds. A caller that passes five arguments gets the rule of phases 1 and 2.

The set of landed slugs is every record numbered at `before`, where the join takes only the slugs the
change cites. That is no wider in effect: a changed line still has to equal the join's rewrite of the
line before, so the only text it accepts for `ADR [<slug>]` is the number `landedNumber` gives that
slug, the number the join would write.

**(b) The renamed record itself (AC-7).** The join renames `<dir>/<slug>.md` to
`<dir>/<NNNN>-<slug>.md` and rewrites its text (`release-merge.mjs:600`, then the citation pass at
`:618`, which reaches the renamed file too, with the change's records and the landed slugs).
`joinCitationEdit` now reads, for a `path` absent at `before` whose name is `<number>-<slug>.md` of a
record `{ number, slug }` of `records` and whose folder `<dir>` (the folder of `path` itself) is one of
`ADR_DIRS`, and only when `<dir>/<slug>.md` is absent at `after` (a rename, not a copy), the text of
`<dir>/<slug>.md` at `before` as the text before, and judges it through
`citationLinesNumbered` with `path` (the numbered path, as the join passes `a.to`). The unnumbered file
is looked up only in the folder of `path`, never in another ADR folder: a numbered file added beside the
record in a second folder has no text before and stays refused, even when the commit numbered that
slug in the first. For the renamed record's own slug only the number in the file's name applies:
another number the commit gave the same slug is left out, so a second numbered file of it in the same
folder that holds the first number's text stays refused (two numbered copies, each holding its own
number, would both pass; the join never writes that). Any other path absent at `before` stays refused
(rule 1). A numbered copy added while `<dir>/<slug>.md` stays is no rename: it has no text before
and stays refused, as `releaseOnlyEdit` refuses it (its added-file branch asks that the former form be
gone at `after`, `:2468`) and as the unchanged requirement "The train's own commits change only
releases, the roadmap and its record" says (only "the file renamed"). Readiness attempt 5 found this
condition missing (F-7); `recordsNumbered` stays unchanged, the condition lives in the renamed-record
lookup of `joinCitationEdit`. The deletion of `<dir>/<slug>.md` is already accepted by the
`release-edit` item (`releaseOnlyEdit`, `:2471`).

**(c) The `- ADR:` sentence (spec-reviewer F1).** The spec delta now says this rule does not take a
changed `- ADR:` line of a boarded change's folder; the `release-edit` item, unchanged, still accepts
one when the whole-file mask finds the texts equal (no quoted number), as it has since `b7169356`.

**(d) Width (spec-reviewer F4, adr-reviewer F1).** The records a commit numbered apply in every
boarded change's folder, not only the folder of the change whose `decisions.md` lists them, though
the join writes only the latter. This is deliberate: the `release-edit` item has accepted the same
rewrite in any boarded folder since `b7169356` (the mask of `releaseContext` covers every boarded id),
so narrowing the new item alone would make a file that quoted the number stricter than one that did
not, and narrowing both changes `releaseOnlyEdit`, out of scope. The spec delta says "a boarded
change's folder" for this reason; the unchanged requirement's "that change's folder" is the main
spec's wording since round 29.

**(e) Tests, first, one per condition and label (test-coverage F1-F3).** All but one in
`plugins/openspec/hooks/delivery-train-after.test.mjs`, beside the phase-1 tests; the names of the
existing tests stay as they are. "Over revisions" is the `acceptsOver` helper of the "D-2 selection"
tests (two commits of a scratch repository, the `join-citations` item of `trainOwnAccepts` alone),
extended to name the judged path and its texts.

| Test | Kind | Covers |
| --- | --- | --- |
| rule 3: `after` is the exact rewrite of every line of `before`, the trailing empty one included, followed by extra lines (`judged(CITE, CITED + 'more' + newline) === false`) | unit, added to "D-2 rule 3" | test-coverage F1 |
| rule 4, the path reaches `rewriteCitations`: `(alpha.md)` to `(0001-alpha.md)` accepted in `docs/adr/other.md`, refused in `docs/x.md` | unit, added to "D-2 rule 4" | test-coverage F2 |
| selection with `docs/decisions/alpha.md` to `docs/decisions/0001-alpha.md`, accepted | over revisions, added to "D-2 selection" | test-coverage F3 |
| landed, accepted: outside the change folders, a file holding the new number with `ADR [alpha]` (numbered by the commit) and `ADR [beta]` (landed) both rewritten | unit (`landed` given) | AC-6 |
| landed, refused: the same `ADR [beta]` line with no record numbered by the commit | unit | AC-6 |
| landed, refused: the same two lines in a boarded change's folder | unit | AC-6 |
| landed, refused: the `ADR [beta]` line turned into a number that is not beta's | unit | AC-6 |
| landed, refused: the `ADR [beta]` line rewritten and a word changed | unit | AC-6 |
| landed through `joinCitationEdit`: `before` holding `docs/adr/0001-beta.md` and `docs/adr/alpha.md`, `after` `docs/adr/0002-alpha.md`, `docs/x.md` quoting `ADR 0002` with both rewrites: accepted; with `before` already holding `docs/adr/0002-alpha.md` and no `docs/adr/alpha.md` (no record numbered by the commit), the `ADR [beta]` rewrite refused | over revisions | AC-6 |
| landed read at `before`, not at `after`: `before` holds `docs/adr/alpha.md` and no beta record; `after` holds `docs/adr/0001-alpha.md` and adds `docs/adr/0012-beta.md`; `docs/x.md`, quoting `ADR 0001`, rewrites `ADR [alpha]` to `ADR 0001` and `ADR [beta]` to `ADR 0012`; the `join-citations` item alone refuses it (a `landed` read at `after` would accept it) | over revisions | AC-6 |
| `landedNumber` moved: `R.landedNumber === D.landedNumber`, and with `docs/adr/0003-beta.md` and `docs/decisions/0004-beta.md` it returns the number of the first folder of `ADR_DIRS` (in `release-note.test.mjs`, beside the `rewriteCitations` identity test) | unit | D-10 (a) |
| renamed record, accepted: `docs/adr/alpha.md` holding `# ADR [alpha]: alpha` and a line quoting `ADR 0001`, renamed to `docs/adr/0001-alpha.md` with only the heading rewritten; the numbered path accepted | over revisions | AC-7 |
| renamed record with a landed rewrite as well (`ADR [beta]` in its text turned into beta's number), accepted | over revisions | AC-7 |
| renamed record, refused: the same rename with a word changed on another line | over revisions | AC-7 |
| renamed record, refused: a numbered copy beside the kept record. `before` and `after` both hold `docs/adr/alpha.md`; `after` adds `docs/adr/0001-alpha.md` whose text is the exact rewrite of `docs/adr/alpha.md`; the `join-citations` item alone refuses `docs/adr/0001-alpha.md`. Its accepting control is the "renamed record, accepted" row above, which removes `docs/adr/alpha.md`; together they hold the condition "`<dir>/<slug>.md` absent at `after`" of D-10 (b) | over revisions | AC-7 (readiness F-7) |
| renamed record, refused: a numbered file in another ADR folder, beside a legitimate numbering. `before` holds `docs/adr/alpha.md` (and no `docs/decisions/alpha.md`); `after` holds `docs/adr/0001-alpha.md` and also `docs/decisions/0001-alpha.md`, whose text is the exact rewrite of `docs/adr/alpha.md`; `records` is then `{ 0001, alpha }`, so only the folder condition of D-10 (b) can refuse: the item refuses `docs/decisions/0001-alpha.md` (and accepts `docs/adr/0001-alpha.md`, the control) | over revisions | AC-7 |
| `--ci`: the AC-6 file passes on a hand train (a project whose `origin/main` holds `docs/adr/0012-beta.md`, `alpha`'s branch citing `ADR [beta]`), and the same lines in `openspec/changes/alpha/notes.md` fail naming the join and that path | `--ci`, `realGit(t)` | AC-6 |
| `--ci`: the renamed record that quoted its number passes on a hand train; with a word changed it fails naming the join and `docs/adr/0001-alpha.md` | `--ci`, `realGit(t)` | AC-7 |
| docs: two more pairs in the CI-section list of "delivery-train docs: the documents follow" (`:199`), for the landed citation and the renamed record | changed | AC-5 |

Unchanged and still green: every test of D-6, including "delivery-train citations D-1: trainOwnAccepts
lists the six items in order with what each says" and "delivery-train citations AC-4: the refusal line
reads in full" (the list, the order, the ids, the `says` and the refusal text do not change); the
`rewriteCitations` identity test and the existing `R.rewriteCitations` tests of
`release-note.test.mjs`.

**(f) Docs (spec-reviewer F3).** The CI-section sentence of `docs/openspec-flow.md` no longer reads
"(an `- ADR:` line of a boarded change's folder excepted)", which read as if such a line were free to
change. It reads: a file passes when no line is added or removed and every changed line is the line
before with the unnumbered citation of an ADR that commit numbered turned into its number, even where
the file already quoted that number (keeping the phrase the docs test matches); outside
`openspec/changes/` a changed line may also turn the citation of an ADR numbered earlier into its
number, when that commit numbered one, as the join does; the record the commit renamed to its number
is judged the same way, its text before the rename against its text after; a changed `- ADR:` line of
a boarded change's folder does not pass this way.

**(g) Follow-up (adr-reviewer F2).** tasks.md, Workflow follow-up, records the remaining gap of the
branch's own rules (assign-release, Non-Goals).

**For the sibling `train-failure-record`.** Nothing it builds on changes: `trainOwnAccepts` keeps its
six items, their ids, order and `says`; the refusal text is the same; the test names "trainOwnAccepts
lists the six items in order" and "AC-4: the refusal line reads in full" stay. `citationLinesNumbered`
gains an optional sixth parameter and `joinCitationEdit` reads more; neither is a list item.

## Implementation plan

Dependency order: the shared rewrite (D-4), the line rule (D-2), the list and `trainCheck` (D-1, D-3),
the docs (D-8), then the replay (D-5) on the finished code.

**Surface: `devkit-openspec` hooks.** `plugins/openspec/hooks/deliver-check.mjs` (modify),
`plugins/openspec/hooks/release-merge.mjs` (modify). No worker, frontend or endpoint.

**Files.** Modify: the two hooks above, `plugins/openspec/hooks/delivery-train-after.test.mjs`,
`plugins/openspec/hooks/release-note.test.mjs`, `docs/openspec-flow.md`. Create (this folder):
`proof/red-1.txt`, `proof/train-32-replay.mjs`, `proof/train-32-replay.txt`, the gate output files
the evidence names. Delete: none.

**Estimate.** Phases 1-2: optimistic 5 h, likely 7 h, pessimistic 11 h. Phase 3: optimistic 4 h, likely 5.5 h, pessimistic 8 h.

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| Tests of D-6, red run | 2 | Testing | LOW |
| `rewriteCitations` move and re-export (D-4) | 0.5 | Core | LOW |
| `citationLinesNumbered`, `joinCitationEdit` (D-2) | 1.5 | Core | MEDIUM |
| `trainOwnAccepts`, `trainCommitOutside`, `trainCheck` and its message (D-1, D-3) | 1 | Core | MEDIUM |
| `docs/openspec-flow.md` (D-8) | 0.5 | Documentation | LOW |
| Replay script and its output (D-5) | 0.5 | Integration | LOW |
| Gates and evidence rows | 1 | Testing | LOW |
| Phase 3 tests of D-10 (e), red run | 2 | Testing | LOW |
| `landedNumber` move, `landed` in `citationLinesNumbered` and `joinCitationEdit`, the renamed record (D-10 (a), (b)) | 1.5 | Core | MEDIUM |
| `docs/openspec-flow.md` sentence (D-10 (f)) | 0.5 | Documentation | LOW |
| Phase 3 gates, replay again, evidence rows | 1.5 | Testing | LOW |

**Risks** (probability × impact, mitigation):

- The new item accepts an edit the mask refused for a good reason (LOW × HIGH): it accepts only lines
  equal to the join's own rewrite of a record that commit numbered, in the mask's own scope and not on
  an `- ADR:` line of a boarded change's folder (D-2 rule 5); the AC-2, AC-6 and AC-7 tests and the
  guard tests of D-2 and D-10 (e) fail otherwise.
- A train passing today fails after the refactor (LOW × HIGH): the first five items are today's code
  in today's order, and the tests of D-6's second list stay unchanged and green at both gates.
- The record selection is written loosely and accepts a rewrite for a record the commit did not
  number (LOW × HIGH): the selection tests of D-6 run the `join-citations` item alone over revisions,
  one case per selection condition, so dropping a condition turns a test red. A record numbered
  before the commit is applied only beside one the commit numbered and only outside the change
  folders (D-10 (a)), each condition with its own refusing test.
- A guard of the line rule has no test that can fail (MEDIUM × HIGH; round 1 found it for rule 3):
  each guard's refusing case is built so that only that guard can refuse it (otherwise the record's
  exact rewrite), and D-10 (e) adds the missing rule-3 case.
- The renamed record's text before is read from the wrong path (LOW × MEDIUM): only `<slug>.md` in
  the folder of the judged path is read; the other-folder case has a refusing test in which the commit
  numbers the record legitimately, so only the folder condition can refuse it.
- A numbered copy added beside a kept unnumbered record passes as a rename (LOW × MEDIUM; readiness
  attempt 5, F-7): the lookup applies only when `<dir>/<slug>.md` is gone at `after`, with a refusing
  test beside its accepting control.
- `landed` is read from the records of `after` (LOW × HIGH): a citation of a record the commit itself
  added already numbered would pass; the "landed read at `before`" case of D-10 (e) refuses it and
  would turn red.
- `deliver-check.mjs` stops loading alone in the consumer CI (LOW × HIGH): it gains no import;
  `delivery-train-after.test.mjs:561`, `merge-setup.test.mjs:205` and
  `deliver-check-archive-summary.test.mjs:525` run at the evidence gate.
- The replay cannot run on a clone without train 32's commits (MEDIUM × LOW): it exits 3 naming the
  commit; the committed output is the proof.

**Assumptions** (where the plan breaks if reality differs):

- Train 32's join is `66dda833` with parents `e1a8a7b7` and `a1bb10e3`, and the base's rule refuses
  exactly the two files (the planner's scratch replay on `b8871bcd`; `git log -1 66dda833`).
- The join writes a citation only through `rewriteCitations` (`release-merge.mjs:607`, `:625`, `:645` at `b8871bcd`; `:600`, `:618`, `:638` at `a395875b`), and picks a landed slug's number only through `landedNumber` (`:605-607` at `a395875b`).
- Rule S1 of `selectTests` selects an own test file before the map (`scripts/test-suite.mjs:138`).

**Dependencies.** `git-seam-tests` (delivered; train 32's commits are in the local history);
`round-29-link-and-criteria-fixes` (the boarded ids in `trainCheck`, ADR 0040); the `reviews-check`
spec at `openspec/specs/reviews-check/spec.md:346`.

**Rollback.** Revert the merge: `trainCheck` goes back to the mask alone and a train with such a file
fails again as train 32 did; no data, record or setting changes.
