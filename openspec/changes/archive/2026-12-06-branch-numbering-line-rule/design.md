# Design

Change: `branch-numbering-line-rule` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)).
The `devkit-lite` script has no design stage; this file holds the how the proposal leaves out. Every
path and line number was read at the plan base `c74689a7`. Paths outside this folder are written in
backticks, not linked.

## Context

**Where the branch reads a release edit.** `releaseFacts(root, id, facts)`
(`plugins/openspec/hooks/deliver-check.mjs:2439`) gives a noted change `edit: releaseEdit(root, file, id)`
(`:2448`); `releaseEdit` (`:2684`) builds one `releaseContext(root, file, undefined, [id])` and returns
`(before, after, path) => releaseOnlyEdit(root, before, after, path, ctx)`. `releaseEditOf` (`:2456`)
hands it to `staleness` as `release` (`:536`; used at `:562` as `release(parents[0], c, f)` for every
commit since the recorded one, the step's commit and its merge of the base included) from
`readReviews` (`:611`, approved or declined verdicts with no undisposed finding), `tasksItem` (`:718`,
the evidence), `acceptanceItem` (`:928`) and `flow-check.mjs:342` (the stage headers, read only for the
code-bound stages at `flow-check.mjs:549`). The forced-merge read builds its own context over GitHub
contents (`:1235`) and calls `releaseOnlyEdit(null, recordedRev, head, file, ctx)` (`:1258`). The train's
list calls `releaseOnlyEdit` in its `release-edit` item and `joinCitationEdit` in its `join-citations`
item (`:4109`, `:4110`).

**Why the mask refuses a quoted number.** `releaseOnlyEdit` (`:2578`) masks each side with the records
that side holds (`ctx.adrsAt(rev)`) and compares whole texts (`:2587`). Before the step `docs/adr/` holds
`feat.md`, so `ADR 0002` stays literal; after it holds `0002-feat.md`, so every `ADR 0002` becomes
`ADR [feat]`. A planning replay on the plan base (the fixtures `noteRepo`, `ciProve` and the real
`release-merge.mjs --assign` of `STEP_COMMAND`, in a scratch folder) with `docs/x.md` =
`See ADR [feat] for the rule.\nAn earlier run quoted ADR 0002.\n` gave, after the step,
`stale, stale, open` for the evidence, the acceptance proof and the reviews, and `releaseEditOf(...)
('HEAD^', 'HEAD', 'docs/x.md') === false`; the same with the quote in `docs/adr/feat.md` named
`docs/adr/0002-feat.md`.

**What the train already has.** `citationLinesNumbered(beforeText, afterText, path, records, changes,
landed)` (`:2609`) and `joinCitationEdit(root, before, after, path, ctx)` (`:2645`) accept a file whose
every line is equal or the line before through `rewriteCitations` for each record the commit numbered
(`recordsNumbered`, `:2624`), outside the change folders also for the records numbered before it, with
no line added or removed, no changed `- ADR:` line in the change's folder (ADR 0040 decision 1) and the
renamed record judged against its unnumbered text. The step rewrites exactly those forms:
`release-merge.mjs:588-633` renames each record and rewrites its citations, the cited landed records'
outside `openspec/changes/`, and the change's own folder line by line keeping `- ADR:` lines.

## Goals / Non-Goals

**Goals:** the step's commit is a release edit for a file that already quoted the number (AC-1), any
other edit of that file still is not (AC-2), the release lines are judged as before (AC-3), one test per
rule red before and green after (AC-4).

**Non-Goals:** the train check (requirements.md, Out of scope); `citationLinesNumbered` and
`joinCitationEdit` (sibling `train-citation-either-rewrite`); the approval's and the readiness's digests
(proposal.md, Escalated); `release-merge.mjs`; any ADR or spec.

## Decisions

### D-1 `branchReleaseEdit`: the mask, then the train's line rule

A new internal function beside `releaseEdit` in `deliver-check.mjs`:

```text
branchReleaseEdit(root, before, after, path, ctx) -> boolean
  releaseOnlyEdit(root, before, after, path, ctx)                      true -> true
  path !== PIN_FILE  -> joinCitationEdit(root, before, after, path, ctx)
  path === PIN_FILE  -> joinCitationEdit(root, before, after, path, pinned(ctx))
pinned(ctx) = { ...ctx, reader: { file(rev, p): ctx.reader.file(rev, p), with setPins(text, '0.0.0') when
                p === PIN_FILE and the text is not null; dir(rev, p): ctx.reader.dir(rev, p) } }
```

`releaseEdit` (`:2684`) returns `(before, after, path) => branchReleaseEdit(root, before, after, path, ctx)`;
its context is built as now. The mask runs first, so every path it accepts today is accepted with no
extra read; the line rule runs only on a path the mask refuses. `ctx.adrsAt` keeps the memo of the
unwrapped reader. Both readers (`repoReader`, `:2328`, and the GitHub reader, `:1212`) are plain objects
of `file` and `dir` with no `this`, so the wrapper keeps them. `releaseOnlyEdit`, `joinCitationEdit`,
`citationLinesNumbered`, `recordsNumbered`, `renamedRecord`, `releaseContext`, `maskRelease`,
`maskCitations`, `setPins` and `staleness` are called as they are.

Why the line rule adds no acceptance a commit could abuse: `recordsNumbered` is empty unless the commit
renames `<slug>.md` to `<NNNN>-<slug>.md` in an ADR folder, and `citationLinesNumbered` returns false with
no record; a test file or fixture (`holdsCitationText`) and the change's `release.md` are out of scope;
a merge is judged against its first parent, so a line the base changed is not a rewrite and the merge is
judged by the mask, as today. The planning replay of the Context with this function in a scratch copy gave
`current, current, met` and `true` for `docs/x.md`, `docs/adr/0002-feat.md` and a flow page whose pins and
quoted citation the step changed together; with a second line also changed, a line added or the
rewritten line also reworded, `false` and `evidence.md is stale (..., which touches docs/x.md)`.

Carries out ADR 0034 decision 5 (a release edit leaves the records current) and ADR 0040 decision 2 (the
rewritten citations in the change's own folder are release edits, "judged current exactly as before the
step ran") with ADR 0040 decision 1's kept `- ADR:` lines, as `train-ci-citation-allowlist` carried them
out for the train with no new record.

### D-2 The forced merge takes the same predicate

`behind` in the forced-merge read (`:1258`) calls `branchReleaseEdit(null, recordedRev, head, file, ctx)`.
The `change-delivery` scenario "The step's commit" has the delivery checker, the stage checker,
`deliver-check --ci` and an owner's forced merge of that head read the records as current; one predicate
keeps them agreeing. Over GitHub the line rule reads the path at both revisions (already read by the
mask, memoized by `contents`) and the folders `docs/adr` and `docs/decisions` at both (read by `adrsAt`
already when the mask ran). A read that fails sets `readError`, and `behind` returns `{ error }` as for
any failed read (forced-merge-release-edit D-2), never "current". ADR 0028 (the forced merge leads to the
archive) is unchanged.

### D-3 The train is untouched

`trainOwnAccepts` keeps `releaseOnlyEdit` in its `release-edit` item. Putting the line rule inside
`releaseOnlyEdit` instead would change that item and, through the pin masking of D-1, accept in a train
commit a flow page whose pins and quoted citation changed together, which the train refuses today:
a change of the train's rule, out of scope (requirements.md). The train's own line rule stays the
`join-citations` item.

### D-4 Tests

One test per rule, each with its positive and its negative case, so each is red before D-1 (its positive
case fails) and green after (AC-4). Each carries a comment naming its invariant, its layer and its suite
(CLAUDE.md). Temporary folders come from `tmpFolder`, through the fixtures. No fixtures module changes.

| Rule | File | Positive (red before) | Negative (guard of today inside the same test) |
|---|---|---|---|
| R1 the step's predicate (`releaseEditOf`, no train) | `plugins/openspec/hooks/deliver-check-records.test.mjs`, after "release-note AC-5 staleness: a citation of the change's own record moved..." | `noteRepo({ extra })` with `docs/x.md` = `See ADR [feat] for the rule.\nAn earlier run quoted ADR 0002.\n`, `docs/adr/feat.md` = `ADR_FEAT` plus `\nAn earlier run quoted ADR 0002.\n`, `docs/openspec-flow.md` = `flowPage('1.0.0')` plus `\nSee ADR [feat]; an earlier run quoted ADR 0002.\n`; `ciProve`; the real step (`STEP_COMMAND`, exit 0, the file texts asserted); the predicate `true` at `HEAD^`..`HEAD` for those three paths and for `CHANGELOG.md` and the three manifests (AC-3) | a repository of the same layout, `ciProve`, then one hand commit (`git mv` and `put`) that numbers the record and changes the quoted line too (`quoted ADR 0002 twice`): `false` for `docs/x.md`; another where the commit adds a line to `docs/x.md`: `false`; another where the renamed record also changes its `Status` line: `false` for `docs/adr/0002-feat.md`; another where the flow page's pins move and a sentence changes: `false` for `docs/openspec-flow.md` |
| R2 the staleness of the records | same file, after R1 | the repository of R1 after the step: `tasksItem` and `acceptanceItem` evidence `current`, `reviewsItem` `met`, every `readReviews` `why` `null` | the first negative repository of R1: evidence `stale`, `reviewsItem` `open`, the reason matching `<commit sha7>, which touches docs/x.md` |
| R3 an owner's forced merge | `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, after "forced-merge-release-edit AC-2 ..." | `releaseStepAt` gains the option `quoted` (both sides of `FLOW_PATH` carry `An earlier run quoted ADR 0035.` on their own line, and the head's first line is the rewrite): `gatesOf(t)` is `{ gates: [] }` | `quoted` with `flow: 'sentence'`: each gate file names `behindWhy(FLOW_PATH)` |

The stage checker (`flow-check.mjs:342`) calls the same `staleness` with the same predicate; R2 covers it
and no flow-check test is added. Existing tests that pin the mask stay as they are and are run: the
`release-note AC-4/AC-5 staleness` tests of `deliver-check-records.test.mjs` (`:114` to `:281`, AC-3 among
them: the consumer's release file, the flow page sentence, the renumbering), the `forced-merge-release-edit`
tests (`deliver-check-archive-review-fix.test.mjs:818` on), `release-note.test.mjs` and
`delivery-train-after.test.mjs` (the train, unchanged by D-3). A test name that already contains a field
of what this change touches was searched: no test pins `releaseEdit`'s identity or the text of the two doc
sentences of D-5 (grep for `its citations rewritten` and `equal once the release lines are masked` finds
only code comments).

### D-5 Docs

`docs/openspec-flow.md:439`, the sentence "For a change with a release note ... a commit that only writes
release lines is a release edit ...": after "or an unnumbered ADR renamed to its number with its
citations rewritten" add ", a file that already quoted that number judged line by line as the train's
check judges the join (each changed line the line before with the step's citations numbered, the CI pins
masked first)". `:505`, the forced-merge sentence "a path whose texts ... are equal once the release lines
are masked counts as unchanged": add "or that the same line rule accepts". The code comments above
`releaseFacts` (`:2435`) and `staleness` (`:535`) name `branchReleaseEdit` where they name the predicate.

### D-6 Gates and the test map

No script or test file is added or moved, so `scripts/test-map.json` is not edited. Both test files are
`direct` entries of `plugins/openspec/hooks/deliver-check.mjs`, so the phase gate
`node scripts/test-suite.mjs --own-files --direct` selects them; `delivery-train-after.test.mjs` and
`release-note.test.mjs` are in its `files` list and run at the evidence gate `--own-files`. The time of
either gate for `deliver-check.mjs` is not stated in the repository; the evidence records the measured
time with the machine's load (CLAUDE.md).

### D-7 Overlap with the sibling

`train-citation-either-rewrite` changes how `citationLinesNumbered` treats a line outside the change
folders and when `joinCitationEdit` builds the earlier records. This change edits neither, so the two
merge without a textual conflict, and the branch rule follows the train's line rule whichever lands
first. If it lands first, task 2.1's base merge brings it and the gates of phase 2 run on it.

## Alternatives considered

| Option | Why not |
|---|---|
| The line rule inside `releaseOnlyEdit` | Also changes the train's `release-edit` item (D-3), out of scope. |
| Replace the mask with the line rule for citation files | Loses the renumbering after a base took the number, the give-back and the shared-number match (`sharedNumberMatch`), which the line rule does not accept. |
| A copy of the line rule for the branch | Two rules to keep in step; the sibling's fix would reach only the train. |
| Leave the forced merge on the mask | The forced merge and the delivery checker would disagree on the same head (D-2). |

Rollback: revert the commit; the predicate goes back to the mask, no data or record changes.

## Implementation plan

Order: tests (red), `deliver-check.mjs`, docs, then the evidence. One surface: the `devkit-openspec` pack.

**File structure.** Modify `plugins/openspec/hooks/deliver-check.mjs`,
`plugins/openspec/hooks/deliver-check-records.test.mjs`,
`plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, `docs/openspec-flow.md`. Create
nothing outside this folder (its `proof/` and `evidence.md` come from the run). Delete nothing.

**Estimate.** Optimistic 3 h, likely 5 h, pessimistic 9 h (a second base merge, or a forced-merge
fixture read the wrapper needs).

| Component | Hours | Type | Risk |
|---|---|---|---|
| R1 and R2 tests, red run | 1.5 | Testing | LOW |
| R3 test and the `quoted` option, red run | 1 | Testing | MEDIUM |
| `branchReleaseEdit` and its two callers, comments | 1 | Core | LOW |
| Docs sentences | 0.5 | Documentation | LOW |
| Gates, alone runs, evidence | 1 | Testing | MEDIUM |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| A forced-merge fixture answers no contents key the line rule reads, so a test that expected a gate gets `{ error }` | LOW × MEDIUM | The line rule runs only after the mask refused and reads keys the mask and `adrsAt` read; the phase gate runs `deliver-check-archive-review-fix.test.mjs`; a test that changes is a defect of D-2, not a test edit. |
| The sibling lands first and changes `citationLinesNumbered`'s answer for a line of R1 | LOW × LOW | R1's lines hold only the change's own record; task 2.1 merges the base and phase 2 runs every test again. |
| The real step refuses a file that already quotes the number | LOW × HIGH | The planning replay ran the step to exit 0 on that layout; R1 asserts its exit code first. |
| The machine's load stretches the gates | MEDIUM × LOW | Gates run alone on the machine, as CLAUDE.md asks; the time is recorded with the load. |

**Assumptions.** The step writes the rewrite `joinCitationEdit` reads (`release-merge.mjs:588-633`); the
GitHub reader has only `file` and `dir` (`deliver-check.mjs:1212`); `origin/main` at `a2dc26d0` touches no
function D-1 names (`git diff c74689a7...a2dc26d0 -- plugins/openspec/hooks/deliver-check.mjs`).

**Dependencies.** `train-ci-citation-allowlist` (archived) for `joinCitationEdit`; ADR 0034 decision 5 and
ADR 0040 decisions 1 and 2; the `change-delivery` requirement "A plain commit on the branch keeps its rule".
