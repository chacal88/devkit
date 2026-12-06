<!-- devkit-stage design result=passed attempt=3 commit=90a2c25ab26c4edc279c3d9b1335555b69ae1f27 -->
# Design

Change: `train-citation-either-rewrite` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [proposal.md](proposal.md), [requirements.md](requirements.md),
[decisions.md](decisions.md), [specs/reviews-check/spec.md](specs/reviews-check/spec.md),
[release.md](release.md)). Attempt 2 answers readiness attempt 1 (its five blockers; blocker 5 by the coordinator's
guidance: the earlier records are chosen per changed line). Line numbers are those read when this plan was written; a base merge may
move them, and the function names are the reference. Paths outside this folder are written in
backticks, not linked.

## Context

See [proposal.md](proposal.md), "Why".

**What the train check does today.** `trainOwnAccepts` (`deliver-check.mjs:4052`) lists what a train
commit may change; its last item, `join-citations`, calls `joinCitationEdit(root, before, after, path,
ctx)` (`:2613`). That function finds the records the commit numbered (`recordsNumbered`, `:2592`),
reads the renamed record at its unnumbered path before the rename (`renamedRecord`, `:2603`), then
builds `landed`, every record `before` holds numbered that the commit did not number, each with its
number from `landedNumber` (`:2492`, one `reader.dir` per folder of `ADR_DIRS`, a `git ls-tree` each),
and calls `citationLinesNumbered(was, now, path, records, ctx.changes, landed)` (`:2577`). That pure
function refuses unless `records` is not empty, both texts exist and hold citations for the boarded
changes, and the line counts match; then every line must be equal, or (not a changed `- ADR:` line of a
boarded change's folder) equal to the line before through `rewriteCitations` of every record of
`applied`, which is `[...records, ...landed]` outside the change folders and `records` inside one
(`:2585-2587`).

**What the join writes.** `numberRelease` of `plugins/openspec/hooks/release-merge.mjs` (`:470`) is
the one writer; the branch's `--assign` step (`:710`) and the train's `--merge` join (`:720`) both run
it. Its step 3 writes citations in three passes, listed in D-1. In the second pass the earlier records
it rewrites are only the slugs of `state.citations.cited` that have landed on the target
(`:595-599`): a slug is cited when an `ADR [<slug>]` stands in a file the branch changed or in its
release note (`citationsOf`, `deliver-check.mjs:2745`). An earlier record never cited that way keeps
both its forms as written, so `applied` above asks for a rewrite the join never made (code-quality F5
of `train-ci-citation-allowlist`).

**Why the whole-file mask does not cover it.** The `release-edit` item (`releaseOnlyEdit`, `:2546`)
already accepts such a file unless it quoted the new number before the commit, where masking the side
after turns that quote back into the slug. Only then does `join-citations` judge it, so the failure
needs three coincidences, but it fails closed on a commit the join made itself.

## Goals / Non-Goals

**Goals:**
- The line rule accepts every line each write pass of the join writes (D-1, D-2) and refuses nothing
  today's rule accepts (D-2, "No behaviour is narrowed").
- The earlier records are built only where the rule reads them (D-3).
- The spec's two requirements say the same thing as the rule (AC-4).

**Non-Goals:**
- No change to the rule inside a boarded change's folder: only the commit's records, and a changed
  `- ADR:` line refused (ADR 0040 decision 1). The width noted by spec-review F4 (the records a commit
  numbered apply in any boarded change's folder) is kept and only worded; narrowing it is not asked.
- No function of `deliver-check.mjs` other than `citationLinesNumbered` and `joinCitationEdit` is
  edited, moved or reordered; no function of `plugins/openspec/hooks/train-loop.mjs` is edited.
- The join, the branch's own rules (roadmap line `branch-numbering-line-rule`) and every ADR stay as
  they are.

## Decisions

### D-1 The write passes of the join, one scenario each

CONTRIBUTING.md asks a change to a checker that judges what a script writes to list every write pass
of that script, with one scenario per pass. `numberRelease` step 3 writes, besides the release lines
that other items of `trainOwnAccepts` judge (`release-file`, `ci-pin`, `release-edit`), these citation
passes:

| Pass | Where (`release-merge.mjs`) | What it writes | Rule after this change | Spec scenario | Tests (D-5) |
|---|---|---|---|---|---|
| P1 rename | `:588-592` | `git mv <dir>/<slug>.md <dir>/<NNNN>-<slug>.md`, then the record's own slug rewritten in it | the renamed record is read at its unnumbered path before the commit, its own slug at its own number only (unchanged, D-10 of `train-ci-citation-allowlist`) | "The renamed record that quoted its own number" | existing D-10 renamed-record tests; T10a, T10b, J1 |
| P2 citation scope | `:593-614` | in every tracked text file of `CITATION_PATHSPEC` (outside `openspec/changes/`, no test file or fixture), the renamed record included, both forms of each slug of `numbers`: the change's own records and each cited earlier slug that landed, over the whole file | the commit's records on every changed line; on each changed line, each earlier record rewritten or kept as written, both forms together (D-2) | "A line that quotes the path of a record numbered earlier", "A line that rewrites one record numbered earlier and keeps another's path", "The renamed record with a line that rewrites one earlier record and keeps another's path" | T1 to T9, T10a, T10b, T12, J1 |
| P3 own folder | `:615-636` | in `openspec/changes/<id>/` (no `release.md`), the change's own records only, line by line, every `- ADR:` line kept | unchanged: the commit's records only, a changed `- ADR:` line refused | "A join that numbers an ADR in the boarded change's own folder", "The same lines in the boarded change's folder" | existing D-2 rule 5 and D-10 landed folder tests; T7, J1 |

J1 runs the real join over all three passes in one departure and judges its commit with the train check
(D-5), so the table is proved against the writer, not only against hand-written texts.

### D-2 The per-record rule, per changed line

In `citationLinesNumbered`, a changed line (not equal, and not a changed `- ADR:` line of a boarded
change's folder) passes in this order:

1. when it equals the line before through `rewriteCitations` of every record of `records` (the
   commit's records alone): AC-1, inside or outside the change folders;
2. otherwise, inside a boarded change's folder, it is refused (as today);
3. otherwise, outside `openspec/changes/`, when it equals the line of step 1 further rewritten through
   each record of `chosen`, where `chosen` is the earlier records whose citation forms that changed
   line after the commit no longer holds: `rewriteCitations(now[i], r.slug, r.number, path) ===
   now[i]`. `chosen` is computed for each line that reaches this step; the list of earlier records it
   filters is built once per call (D-3).

Why this is the requirement's per-record choice. Rewriting a record removes every one of its forms from
the line and writes no form of any record (`ADR <NNNN>` and `<NNNN>-<slug>.md` match neither `ADR [<x>]`
nor `adrFileRe(x)`, whose bare form refuses a `-` before the name). So if any choice, per earlier
record, of "rewritten, both forms" or "kept as written" turns the line before into the line after,
every record rewritten by that choice has no form left in the line after (it is in `chosen`), every
record kept that the line cites still has its forms there (it is not), and a record the line does not
cite is a no-op either way: the candidate of step 3 is the line after. When no choice gives the line
after, the candidate, itself one such choice, differs, and the line is refused: a record rewritten in
one form only (its other form is left, so it is not chosen and neither form is rewritten), another
number, or a changed word. One linear pass, no subset enumeration.

**No behaviour is narrowed.** Every line today's rule accepts (the line before through all of
`records` and all of `landed`) holds no form of any earlier record the line cited, so `chosen` holds
them all and step 3 gives the same candidate; a line step 1 accepts is new (AC-1). Lines left
unchanged are not judged, as today, so a file where an earlier record is rewritten on one line and
cited as written on an unchanged line still passes (T12, guard of today), and so does one where it is
rewritten on one changed line and kept on another (T4, refused today).

Alternatives considered:
- Two whole-line candidates (the commit's records alone, or every earlier record too), as code-quality
  F5 proposed. Rejected by the grill (requirements.md, question 1): a mixed line, one earlier record
  rewritten and another's path kept, is a line the join writes and it would be refused.
- One choice per file, from the whole text after (attempt 1 of this plan). The join rewrites a cited
  slug in the whole file, so it is closer to the writer, but it refuses a text today's check accepts
  (an earlier record rewritten on one line and cited as written on an unchanged line), against AC-4's
  "no behaviour is narrowed"; dropped on the coordinator's guidance (see the header).
- Every subset of the earlier records per line. Exponential in the records a line cites, and it
  accepts exactly what step 3 accepts.
- Reading the join's `cited` list in the train check (the boarded branch's changed files and note at
  the join). Exact, but it needs the boarded head's diff and note in `trainCheck`, a function sibling
  changes edit.

### D-3 The earlier records are built lazily

`citationLinesNumbered(beforeText, afterText, path, records, changes, landed = [])` keeps its signature;
`landed` may now also be a function that returns the list. The function is called at most once per
call, only at step 3 of D-2, so it is never called when `records` is empty (the first guard returns
false), when the path is in a boarded change's folder, when a file guard or the line count refuses, or
when every changed line passes at step 1. An array is read as before, so every existing caller and test
keeps its meaning. The verdict for the same texts is the same with an array and with a function that
returns that array (T11).

### D-4 `joinCitationEdit` hands a function

`joinCitationEdit` keeps every statement up to the set `numbering` as it is and hands, as `landed`, a
function that runs today's expression (the slugs of `ctx.adrsAt(before)` not in `numbering`, each with
its `landedNumber`). `ctx.adrsAt` stays memoized per revision by `releaseContext` (`:2648`), unchanged.
No early return is added: `citationLinesNumbered` already returns false on an empty `records` before it
reads `landed`. Test T13 observes the hand-over through the `join-citations` item. This answers code-quality F6 without touching `recordsNumbered`, `renamedRecord`,
`trainOwnAccepts` or `releaseContext`.

### D-5 Tests

All new tests go in `plugins/openspec/hooks/delivery-train-after.test.mjs`, in a new section
`// ---- train-citation-either-rewrite` after the test `delivery-train citations AC-7 (guard of today)`
and before `delivery-train citations D-1: trainOwnAccepts lists the seven items`. Every name starts
`delivery-train citations either-rewrite `, so `--test-name-pattern="^delivery-train citations
either-rewrite"` selects exactly them. Each carries a comment naming its invariant, the layer that owns
it and its suite (CLAUDE.md). A test named "(guard of today)" passes on the code as found and says so;
the others fail there. Records: `ALPHA` (0001) as today, `BETA` (0012) as today, and a new `GAMMA`
(`{ number: '0013', slug: 'gamma' }`); every pure case is on `docs/x.md` with a first line `It was ADR
0001.` kept equal, so only the rule under test can decide.

| Id | Case | Layer | Today | AC |
|---|---|---|---|---|
| T1 | `See ADR [alpha], first drafted as docs/adr/beta.md.` becomes `See ADR 0001, first drafted as docs/adr/beta.md.`, earlier `[BETA]`: true | `citationLinesNumbered`, pure | fails | AC-1 |
| T2 | the mixed line `ADR [alpha] builds on ADR [gamma], first drafted as docs/adr/beta.md.` becomes `ADR 0001 builds on ADR 0013, first drafted as docs/adr/beta.md.`, earlier `[BETA, GAMMA]`: true | pure | fails | AC-2 |
| T3 | one form only: `ADR [alpha] follows ADR [beta] (docs/adr/beta.md).` becomes `ADR 0001 follows ADR 0012 (docs/adr/beta.md).`: false | pure | guard of today | AC-2 |
| T4 | per line: beta rewritten on one changed line (`ADR [alpha] follows ADR [beta].` to `ADR 0001 follows ADR 0012.`) and its path kept on another changed line (`ADR [alpha] replaces docs/adr/beta.md.` to `ADR 0001 replaces docs/adr/beta.md.`): true | pure | fails (the second line is refused today) | AC-1, AC-2 |
| T5 | T2 with `builds` changed to `rests`: false | pure | guard of today | AC-2 |
| T6 | T2 with `ADR 0014` for gamma: false | pure | guard of today | AC-2 |
| T7 | T1's lines in `openspec/changes/alpha/notes.md` (a boarded change's folder): true; T2's lines there: false | pure | guard of today | AC-1, AC-2 |
| T8 | T1's lines with `records` empty: false | pure | guard of today | AC-3 |
| T9 | over revisions: `before` holds `docs/adr/0012-beta.md`, `docs/adr/0013-gamma.md`, `docs/adr/alpha.md` and `docs/x.md` with T1's and T2's lines; `after` renames alpha to `docs/adr/0001-alpha.md` and holds the join's text of `docs/x.md`: the `join-citations` item accepts `docs/x.md` | `joinCitationEdit` through `trainOwnAccepts`, over revisions (`acceptsFiles`) | fails | AC-1, AC-2 |
| T10a | over revisions, the renamed record, both sides holding `docs/adr/0012-beta.md` and `docs/adr/0013-gamma.md`: `docs/adr/alpha.md` holding `RECORD` and `Builds on ADR [gamma], first drafted as docs/adr/beta.md.` renamed to `docs/adr/0001-alpha.md` holding `RENAMED` and `Builds on ADR 0013, first drafted as docs/adr/beta.md.`: accepted | over revisions | fails | AC-2 |
| T10b | T10a with `Builds` changed to `Rests` on that line: refused (a test of its own) | over revisions | guard of today | AC-2 |
| T11 | laziness: a counting function as `landed` is not called for `records` empty, for the path `openspec/changes/alpha/notes.md`, for a test-file path, for a line added, or for T1's lines (step 1 passes); it is called once for a file with two lines that reach step 3 (T2's line twice); and for each case of T1 to T7 and T12 the verdict with the function equals the verdict with the array | pure | fails (today a function is not a list) | AC-3 |
| T12 | an earlier record rewritten on a changed line and cited as written on an unchanged line: `ADR [alpha] follows ADR [beta].` to `ADR 0001 follows ADR 0012.`, beside the unchanged line `See ADR [beta].`: true | pure | guard of today | AC-2 |
| T13 | laziness through the `join-citations` item, over revisions: the test installs, with `useGit` of `guard.mjs` (the git seam of ADR 0041), a runner that counts each `ls-tree` call naming an ADR folder and hands every call to the runner it replaces, or, under `realGit(t)` where no runner is installed, to real git (`spawnSync('git', args, options)` and `execFileSync('git', args, options)`), and restores it after. Two scratch repositories differ only in three earlier records (`docs/adr/0010-b1.md`, `0011-b2.md`, `0012-b3.md`) present on both sides of one; each numbers alpha and changes `docs/x.md` by T1's lines (step 1 passes). The item's `accepts` on `docs/x.md` makes the same count in both repositories. Control in the same test: with T2's line (it reaches step 3) the repository with the three records counts at least three more | `joinCitationEdit` through `trainOwnAccepts` | fails (today the list is built eagerly, at least one `ls-tree` per earlier record) | AC-3 |
| J1 | the real join: a noted project whose base holds `docs/adr/0001-beta.md` and `docs/adr/0002-gamma.md`; change `alpha` (`notedFiles`) also holds `docs/x.md` (`It was ADR 0003.`, T1's line and T2's line with alpha's number 0003) and its record `docs/adr/alpha.md` holding `# ADR [alpha]: alpha`, `It was ADR 0003.` and T10a's line, and its `design.md` gains `Builds on ADR [gamma].`. The quoted `ADR 0003` makes the whole-file mask refuse `docs/x.md` and the record, so `join-citations` judges them. `departIn` joins it; the test asserts what the join wrote (beta's path kept and gamma rewritten in `docs/x.md` and in `docs/adr/0003-alpha.md`; `ADR [gamma]` kept in the change's `design.md`) and that `ciIn` on the train exits 0 | `trainCheck` behind `--ci`, after the real `numberRelease` (P1, P2, P3) | fails (`docs/x.md` and `docs/adr/0003-alpha.md` refused) | AC-1, AC-2 |

The existing tests of `delivery-train citations D-2` and `D-10` and the AC-6 and AC-7 `--ci` tests are
the controls of the rules this change keeps (no record numbered, a file guard, the line count, the
folder, a wrong number, a changed word, the renamed-record conditions); none of them changes. If one
must change, it goes back to this design with a test for each side before the next gate
(CONTRIBUTING.md).

Mutation checks (task 1.5), each a hand edit of the finished code, one run of the new tests, then the
edit undone and the diff compared with the one saved before:

| Mutation | Tests that must fail |
|---|---|
| M1 every earlier record applied (`chosen` = all of `landed`) | T2, T9, T10a, J1 |
| M2 no earlier record (`chosen` empty) | T2, T4, T9, T10a, T12, J1 |
| M3 `chosen` decided once per file, from the whole text after instead of the changed line | T4, T12 |
| M4 `landed` read at the top of the function | T11, T13 |
| M5 step 1 removed (every line goes through `chosen`) | T7 (the folder case of T1's lines) |
| M6 `joinCitationEdit` hands the built array instead of a function | T13 |

### D-6 Docs

`docs/openspec-flow.md` says that outside `openspec/changes/` "a changed line may also turn the
citation of an ADR numbered earlier into its number, when that commit numbered one, as the join does";
that stays true and names no per-line or per-file detail, so the flow page is not edited (it is a shared
page that sibling changes edit). The spec delta carries the detail.

### D-7 Overlap with sibling changes

Sibling changes edit other functions of `deliver-check.mjs`. This change edits only the bodies of
`citationLinesNumbered` and `joinCitationEdit` and the comments directly above them, so a merge with a
sibling conflicts only if the sibling edits those two. Task 2.1 merges `origin/main` before the last
verification; a conflict inside these two functions is resolved by keeping both sides' behaviour, with
a test for each side before the next review round (CLAUDE.md).

### D-8 Gates and the test map

`scripts/test-map.json` covers both touched files: `plugins/openspec/hooks/deliver-check.mjs` has a
`files` and a `direct` entry, and `plugins/openspec/hooks/delivery-train-after.test.mjs` is a suite test,
selected by itself (rule S1 of `scripts/test-suite.mjs`), with the map's `scanners` (rule S8). No file
is added or moved, so the map is not edited (ADR 0036, ADR 0037 decision 5). The phase-1 gate is
`node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (the two parts the
"Gates:" context of `openspec/config.yaml` asks of a phase gate), (about 4 to 5 minutes, 246 s and 255 s measured for
the sibling's 22-file selection); the evidence gate is `node scripts/test-suite.mjs --own-files` (6 to
10 minutes measured there). No whole-suite run: no repository rule asks one of a change, and the train
runs it. Every run has a time limit (tasks.md).

### D-9 Release

`devkit-openspec: patch` ([release.md](release.md)): a fix of a check, no new option or output. No task
bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR; the delivery writes them once,
at the merge.

## Risks / Trade-offs

- [A record cited in the file after the commit under a form `adrFileRe` does not match (a path outside
  an ADR folder) reads as rewritten] → that form is not a citation for the join either, so both sides
  agree; T1 and T3 hold the two forms the join does rewrite.
- [The per-line choice accepts texts the join does not write: an earlier record it does not cite
  rewritten anyway, or a cited one rewritten on one line and kept on another] → each such text differs
  from the one before only by an earlier record's real number (as held at `before`) in place of its
  citation, the width the whole-file mask of `releaseOnlyEdit` already accepts (ADR 0034 decision 5);
  today's rule accepts the first shape too. D-2, alternatives.
- [A sibling edit of `citationLinesNumbered` or `joinCitationEdit` lands first] → D-7; task 2.1 merges
  the base before the last verification and re-runs the gate.

## Migration Plan

None: a check of a CI run, effective in the release that carries it. Rollback is reverting the two
function bodies and the new tests.

## Implementation plan

**Per surface.** `devkit-openspec` only: the two functions of D-2 to D-4 and the tests of D-5. No
frontend, worker or integration.

**File structure.**
- Modify `plugins/openspec/hooks/deliver-check.mjs` (`citationLinesNumbered`, `joinCitationEdit`, and
  their comments).
- Modify `plugins/openspec/hooks/delivery-train-after.test.mjs` (new section, D-5).
- Create, under this folder: `proof/red-1.txt`, `proof/green-1.txt`, `proof/mutations.txt`,
  `proof/fix-1.diff`, `proof/gate-1.txt`, `proof/gate-1-merged.txt` (only when task 2.1 merges),
  `proof/gate-2.txt`.
- No file deleted.

**Estimate.** Optimistic 3.5 h, likely 5 h, pessimistic 7.5 h (a base merge that conflicts inside the two
functions).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Tests T1 to T13 and J1, red run | 2.5 | Testing | MEDIUM (J1's departure fixture) |
| `citationLinesNumbered` and `joinCitationEdit` (D-2 to D-4) | 1 | Core | LOW |
| Mutation checks M1 to M6 | 0.5 | Testing | LOW |
| Base merge, gates and their proof files | 1 | Integration | MEDIUM |

**Risks.**
- J1's join does not give alpha the number 0003 that its texts quote beforehand (LOW × MEDIUM) → the
  test first asserts that the train holds `docs/adr/0003-alpha.md` (the next number above the base's
  0002, ADR 0034 decision 3), so a different number fails with that message, not as a refusal.
- The release-edit item accepts a case meant for `join-citations`, so a test cannot fail (MEDIUM ×
  MEDIUM) → every case quotes alpha's new number on an unchanged line, and the red run of task 1.2
  shows each non-guard test failing.
- A sibling merge moves the two functions (LOW × MEDIUM) → D-7.

**Assumptions.**
- The join writes citations only in the three passes of D-1 (`release-merge.mjs:588-636`, read for this
  plan).
- A slug is cited only through `ADR [<slug>]` in the branch's changed files or note (`citationsOf`,
  `deliver-check.mjs:2745`).
- `departIn` with `NOTED_TRAIN` runs the real `--merge` join (as the test `release-note AC-5 departure`
  of the same file shows).

**Dependencies.** `train-ci-citation-allowlist` (archived 2026-12-04) delivered `citationLinesNumbered`,
`joinCitationEdit` and the `join-citations` item; ADR 0034 decision 3 and ADR 0040 decision 1 define
what the join writes.
