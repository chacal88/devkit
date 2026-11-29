<!-- devkit-stage design result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Design

Change: `round-29-link-and-criteria-fixes` · Date: 2026-11-29 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a. Motivation: [proposal.md](proposal.md), "Why". Behaviour: the five deltas under
[specs/](specs/). Record: `ADR [round-29-link-and-criteria-fixes]`
(`docs/adr/round-29-link-and-criteria-fixes.md`). Plan base: `3638fbc9` on `origin/main` `33db695e`;
every line number below was read at that commit.

## Context

- **The numbering.** `numberRelease` (`plugins/openspec/hooks/release-merge.mjs:485`) is the core of
  the train's join (`--merge`, called through `RELEASE_MERGE` of `train-loop.mjs:27`) and of
  `assign-release` (`--assign`). Step 3 renames each record `changeAdrs` lists and rewrites
  `ADR [<slug>]` and `<slug>.md` (`rewriteCitations`, `release-merge.mjs:322`) in the files `git grep`
  finds over `CITATION_PATHSPEC` (`release-merge.mjs:618`). `CITATION_PATHSPEC` and `holdsCitations`
  (`deliver-check.mjs:35`, `:36`) exclude `openspec/changes/`, and so do every reader that goes
  through them: `maskCitations` (`deliver-check.mjs:2355`), hence `maskRelease` (`:2368`),
  `releaseOnlyEdit` (`:2383`) and the train's own-commit rule (`trainCheck`, `:3787`, its context at
  `:3813`); `citationsOf` (`:2524`); `citedAt` (`:2454`). The give-back reads the same scope:
  `assignBlocking` skips every path under `openspec/changes/` (`release-merge.mjs:379`), and the
  give-back of a merge by hand masks through `maskCitations` (`givenBack`, `:551`).
- **The gates that read the plan's bytes.** `planDigest` and `planDigestAt` (`deliver-check.mjs:2829`,
  `:2834`, both through `digestPlan`, `:2814`) hash `proposal.md`, `design.md`, `tasks.md` and
  `specs/**/*.md`; `approvalState` (`:2777`) hashes `readiness.md` and, through `releaseNoteHash`
  (`:2179`), `release.md`; `planRevisedSince` (`:2848`) compares two `planDigestAt`. Their readers:
  `planRevision` (`:2863`), `recordApproval` (`change-loop.mjs:3175`), `flow-check.mjs:323` and
  `:346`, `conduct-check.mjs:234`, `deliver-check.mjs:3295`. The evidence and the reviews are judged
  by `staleness` (`deliver-check.mjs:496`), whose default `allowed` (`isOpenspec`, `:266`) already
  lets every edit under `openspec/` pass; the train judges each boarded change at its own head
  (`judgeBoarded`, `checkOne`), not at the join.
- **The step's inputs.** On every run the step reads the change's records from the `- ADR:` lines of
  `decisions.md` (`changeAdrs`, `deliver-check.mjs:2318`, also read by `conduct-check.mjs:396` and
  `deliver-check.mjs:2547`, `:2606`) and its release from `release.md` (`release-merge.mjs:116`,
  `releaseFacts`). Commit `1fcd12d9` (multi-roadmaps) numbered `0039` by hand in the change's folder
  and in `openspec/config.yaml`; `openspec/config.yaml` is inside `CITATION_PATHSPEC`, so the train
  would have rewritten it: there is no gap there, only the change folder's.
- **The archive.** The `archive` step (`deliver-check.mjs:2760`) carries `branch`, `base` and
  `create`; the session runs it from the `archive` row of `plugins/openspec/skills/ship-change/SKILL.md`
  (`openspec archive <id> --yes`) and nothing runs after the move. `scripts/check.py` reads links in
  `check_links` (`:74`): every `*.md` file, fenced blocks (a ```` ``` ```` to the next) and backtick
  spans blanked, then `](target)` with no space in the target, `http:`, `https:`, `mailto:` and `#`
  skipped, the target resolved from the file's folder with its `#` part cut.
- **The criteria.** `acceptanceItem` (`deliver-check.mjs:777`) reads `/\bAC-\d+/g` over the whole
  section `acceptanceSection` (`:764`) returns, `proposal.md` first, then `requirements.md`; the
  pull-request body item and the two-pull-request reading take `details.ids` (`:3285`, `:3311`).
  In the criteria sections of `openspec/changes/archive/` (read on 2026-11-29), 1 369 list items start
  `- AC-<n>` (in the forms `- AC-1: x`, `` - AC-1 `slug` — x ``, `- AC-1, "quoted": x`,
  `- AC-5b ...`) and 16 start `- **AC-<n>**`; the 7 table rows (`| AC-3 | ... |`, all in
  `2026-11-26-archive-release-pin/proposal.md`) and the prose lines that start with an id are
  coverage notes, not criteria. No criterion item is indented.
- **The board.** `boardRows` (`roadmap-loop.mjs:613`) builds the blocks from the default roadmap's
  lines; the loop at `:657` puts every other unfinished change under "Outside the roadmap" with
  `outside.other` (`change-loop.mjs:392`, `:707`). `collectRoadmap` (`:809`) already knows the ids of
  the other roadmaps (`otherIds`, `:823`) but reads no action for them. `stateRow` (`:702`) turns an
  entry's action into a block and a text through `changeState` and `BLOCK_OF_STATE` (`:701`).
  `status --json` (`statusJson`, `:1638`) reads no roadmap.

## Goals / Non-Goals

**Goals:** each fix as its delta states, with a test red on the base before it; every gate of the
change's own plan current after its own numbering.

**Non-Goals:** a refactor of the numbering beyond the scope it reads; a foreign landed slug rewritten
inside the change's own folder (D-1); links into a change folder from elsewhere; the archive of a
project slice; a board for a named roadmap's queue.

## Decisions

### D-1 The own folder joins the rewrite, but the step's two inputs (ADR [round-29-link-and-criteria-fixes] decision 1)

Step 3 of `numberRelease` runs a second `git grep -I -l -z -F` over a new
`ownCitationPathspec(id)` (`deliver-check.mjs`, beside `CITATION_PATHSPEC`, which is unchanged):
`openspec/changes/<id>`, minus `:(exclude)openspec/changes/<id>/release.md` and the test and
fixture excludes of `CITATION_PATHSPEC`. Its patterns are the change's own records only
(`computed.adrs`), not the foreign landed slugs step 3 also rewrites outside the folder: the mask of
D-2 knows only the change's own records, so a foreign number written in the plan would stale the
approval. In `decisions.md` every line that `ADR_LINES` matches is kept as written and the other
lines are rewritten. Each own-folder path the step changes is recorded as a `Release-citation:`
trailer of `assign-release`'s commit, like any other citation path (ADR 0035; the join's commit
carries no trailers, as today).

Why the two inputs stay: `decisions.md`'s `- ADR:` lines are how every later run, the delivery
checker (`deliver-check.mjs:2547`, `:2606`) and `conduct-check.mjs:396` know the change's own records
(`changeAdrs` keeps only unnumbered paths, because a numbered path there may be a record the change
amends), and they are the source of D-2's mask; `release.md` is read again on a later run
(`release-merge.mjs:116`) and its hash is the approval's `- Release note:` line, while its citations
reach `CHANGELOG.md`, where the step rewrites them. Neither holds a Markdown link `scripts/check.py`
reads (`- ADR:` paths are backtick spans; a relative link in `release.md` would be wrong in
`CHANGELOG.md`). ADR 0034 rejected renumbering on the branch partly because each renumber "edits
`decisions.md` and stales reviews and, sometimes, the owner's approval"; this keeps that file's
record lines out of it.

The record (`ADR [round-29-link-and-criteria-fixes]`, decision 1 and its Consequences) carries the
exceptions: the `- ADR:` lines of `decisions.md`, the file `release.md` and a citation of another
change's record stay as written in the own folder, and AC-1 states the same exceptions.

Alternatives: rewrite `decisions.md` too and teach `changeAdrs` to read a numbered own record back
(rejected: a numbered `- ADR:` path cannot be told from an amended record without the base, and four
readers would change); rewrite `release.md` and mask it on read in `numberRelease`, `releaseFacts`
and `releaseNoteHash` (rejected: three readers for citations no link needs).

### D-2 How the gates stay current (record decision 2)

One helper in `deliver-check.mjs`, `ownNumbers(dir, { root, rev })`: for each unnumbered path the
`- ADR:` lines of `<dir>/decisions.md` list (at `rev`, or on disk with none), the record
`{ number, slug }` when its folder holds no `<slug>.md` and exactly one `<NNNN>-<slug>.md`; `[]`
otherwise. A second helper, `maskNumbers(text, path, numbers)`, is the loop `maskCitations` runs
today, split out so `maskCitations` keeps its scope check and calls it.

- **Plan digest.** `digestPlan` gains the list: `planDigest(dir)` passes `ownNumbers(dir, { root:
  changeRoot(dir) })`, `planDigestAt(root, dir, rev)` passes `ownNumbers(dir, { root, rev })`; each
  entry's bytes are hashed through `maskNumbers` when the list is not empty and the text holds no
  NUL byte, and as raw bytes otherwise. With no numbered own record the digest is byte for byte
  today's, so every approval written before this change stays current; after a join or an
  `assign-release` run the masked text is the text the owner approved. `planRevision`,
  `planRevisedSince`, `recordApproval` and the flow readers go through these two functions and
  change no line.
- **Readiness hash.** `approvalState` hashes `readiness.md` the same way (`ownNumbers(dir, { root:
  changeRoot(dir) })`), so the `- Readiness:` line `recordApproval` writes and every reader compares
  stay equal after the rewrite.
- **Release note hash.** `release.md` is never rewritten (D-1), so `releaseNoteHash` is unchanged.
- **Evidence and reviews.** Their staleness already lets every edit under `openspec/` pass
  (`isOpenspec`); the own folder is under it, so no line changes. For a reader that passes another
  `allowed`, the release predicate covers it: `releaseEdit(root, file)` becomes `releaseEdit(root,
  file, id)` and `releaseContext(root, file, reader, changes = [])` carries `changes` into the mask
  map of `maskRelease` (`map.changes`), so a numbered own-folder citation is a release edit there too.
- **The train.** `trainCheck` builds its context with the boarded ids,
  `releaseContext(root, releaseFile, reader, boardedIds)`, so a join's rewrite of a boarded change's
  own folder passes the own-commit rule (masked with every numbered record of each side, as outside
  the folder), a sentence edited beside it fails, and a rewrite in a folder the train does not board
  fails. The boarded changes are judged at their own heads, as today.
- **The scope rule.** `holdsCitations(path, change = null)` is true for a file of
  `openspec/changes/<change>/` other than its `release.md` (and other than a test or fixture name);
  `maskCitations(text, path, adrs, change = null)` passes it on; `citationsOf` and `citedAt` keep
  the one-argument scope, so a slug quoted only in a plan neither refuses the step nor counts as
  "still cited".
- **The give-back.** With a merge (step 2), `assignBlocking` gains `change: id` and no longer skips
  `openspec/changes/<id>/` (it still skips every other path under `openspec/changes/`), so a text of
  the own folder the side numbered is merged with its numbers masked; with no merge (the D-20 path of
  ADR 0035), `givenBack` masks through `maskCitations(..., id)`, so the recorded own-folder citations
  are given back like any other. `givenBackBySpan` reads `adrNumberRe` and `adrFileRe` directly and
  needs no change. `assignBlockingAt` passes its `id`.

### D-3 `archive-links.mjs` and how the session reaches it

A new script `plugins/openspec/hooks/archive-links.mjs`, run in the change's worktree at the
repository root: `node <hooks>/archive-links.mjs --change <id> [--json]`, exporting
`rewriteArchivedLinks(root, id)` for the tests.

- **The folder.** The one folder of `openspec/changes/archive/` named `<YYYY-MM-DD>-<id>`. None:
  exit 2, `no archived folder of <id> under openspec/changes/archive/`, nothing written. Two or more:
  exit 2 naming them, nothing written. A missing `--change` or an unknown option: exit 3 with the
  usage, nothing written.
- **The reading** is `check_links`', so the two agree on what a link is: every `*.md` file of the folder,
  recursively; fenced blocks paired as `check.py` pairs them (a ```` ``` ```` to the next) and
  backtick spans are not read; a target is `](target)` with no space; `http:`, `https:`, `mailto:`,
  `#` and an absolute target are skipped. An unterminated fence hides nothing, as in `check.py`: the
  lines after it are read, so a link there that leaves the folder is rewritten and `check.py`, which
  reads it too, finds it resolving.
- **The rule.** Let `p` be the target before `#`. When `p` resolves from the file's new folder, the
  link is left. Otherwise, when `p` resolved from the file's old folder (the same relative place under
  `openspec/changes/<id>/`) to an existing path outside `openspec/changes/<id>/`, the link becomes
  `../` + target (the `#` part kept). Every other link is left: one inside the folder resolves from
  its new place, and one broken before the move resolves from neither. Because a rewritten link
  resolves from its new place, a second run changes nothing. A non-Markdown file is not read.
- **Its output.** Text: one line per rewritten link, `<file>: <from> -> <to>`, and a last line with the
  count; `--json`: `{ version: 1, change, folder, rewritten: [{ file, from, to }] }`. Exit 0 also with
  nothing to rewrite. It stages nothing: `open-archive-pr` stages the moved folder.
- **The step.** `step('archive', ...)` (`deliver-check.mjs:2760`) adds `command: ['node',
  fileURLToPath(new URL('./archive-links.mjs', import.meta.url)), '--change', id, '--json']`, the
  pattern of `assign-release` (`:3071`). The `archive` row of `ship-change` becomes: `git fetch`,
  `git switch`, `openspec archive <id> --yes`, then `next.command` in the worktree; a non-zero exit of
  either stops as `blocked: archive (archive): <stderr's first line>`. Under `/devkit change` the
  session reads the same row; the CompozyOS driver hands no archive step.

Alternatives: rewrite the links in `deliver-check` on the next call after the move (rejected: the
checker never writes the tree); compute `relative(newDir, target)` for every link (rejected: it
rewrites links that already work, and the roadmap line asks for one `../`).

### D-4 Criteria ids from the list items

`acceptanceItem` reads ids through a new `criteriaIds(section)`: the section's lines in order; a line
that opens a fence (```` ``` ```` or `~~~` at its start) toggles a fenced state, and no line inside a
fence is read; a line outside a fence matching `^[-*][ \t]+(?:\*\*)?(AC-\d+)(?![0-9])` gives its id
(`- AC-5b` still gives `AC-5`, as today's match does); the ids are kept once, in order. A fence never
closed hides every line after it to the section's end: with no id before it the item answers its
existing `no acceptance criteria ids found ...` block, which the session sees, rather than reading a
fenced example as a criterion. The `proposal.md`-then-`requirements.md` order and every message stay.
The pull-request body item and the two-pull-request reading need no change: they take
`details.ids`. `plugins/core/skills/requirements-grill/SKILL.md:103` says `deliver-check` reads
`` `/\bAC-\d+/` ``; it becomes "reads the id that starts each list item of the section".

Alternative: keep the bare match and skip text inside backticks (rejected: a test name quoted without
backticks still counts, and the roadmap line asks for the list items).

### D-5 The board names a named roadmap's change

- **Facts.** With `wheres === 'board'` (only `status` passes it), `collectRoadmap` also reads, for each
  unfinished change in `otherIds` that is open in this clone, its action (`nextAction`, as for an open
  line, an error leaving it `null`) and the run file of the roadmap that lists it
  (`readRun(runFilePath(start, name))`); it returns `heldBy: { <id>: <roadmap> }`,
  `otherActions: { <id>: action }` and `otherRuns: { <roadmap>: run }`, and `phaseTotals` for those ids
  too. No other command passes `board`, so `run`, `next` and the locks read nothing more.
- **Rows.** In `boardRows`, an unfinished change not on the default lines whose `heldBy` names a
  roadmap gets a row from `stateRow` fed with `otherActions` and `runFactsOf(otherRuns[name], id,
  { onRoadmap: true })`, its text wrapped as `say('status-roadmap-row', { where: text, name })`, then
  the machine tag of `tagged` when machines are shown. A change whose action is the previous script
  stays outside the roadmap with today's text. Every other unfinished change keeps today's
  `outside.other` row. The count line counts the default roadmap only, as today.
- **Message key.** `status-roadmap-row`: English `{where} · roadmap {name}`, Portuguese
  `{where} · do roadmap {name}`; both tokens are in the sample table of `change-loop-next.test.mjs`
  (`where`, `name`), and the two texts differ, so `EXEMPT_EQUAL` needs no entry.
- **`status --json`** gains no field: it lists every unfinished change and reads no roadmap.

Alternative: a block per named roadmap (rejected: out of scope, the requirements' non-goal).

### D-6 Tests, the map and the documents

- A new `plugins/openspec/hooks/archive-links.test.mjs`, its temporary folders made through
  `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs`. In the commit that adds them,
  `scripts/test-map.json` gains the `files` key `plugins/openspec/hooks/archive-links.mjs` naming that
  test file and `deliver-check-archive-summary.test.mjs`, its `direct` entry naming the new test file
  only (M8), and the new test file under the keys of the files it imports that exist; and
  `DIRECT_ENTRIES` of `plugins/openspec/hooks/test-suite.test.mjs` (`:2111`), which pins `map.direct`
  whole and refuses a hook script with no decision ("fast-suite AC-8 the repository's map gives each
  hook script its direct entry", `:2142`), gains `'archive-links.mjs': ['archive-links']`. A new test
  file under `plugins/` is read by the scanners the map lists (`test-tmp.test.mjs`,
  `test-suite.test.mjs`, `guard.test.mjs`), which `--own-files` does not select for it, so the phase
  runs them by name. Every other test lands in an existing file, which a phase's own changes select
  (rule S1).
- Documents: a row for `hooks/archive-links.mjs` in the hooks table of `plugins/openspec/README.md`
  (after the `hooks/release-merge.mjs` row); `docs/openspec-flow.md` (the `--assign` paragraph's "(no file of a change folder
  changes)", the noted-change-on-the-train paragraph's "rewriting their citations outside
  `openspec/changes/`", the `archive` row of its table, the "Named roadmaps" paragraph), the
  `archive` row of `ship-change`, the grill sentence of D-4, and the record's entry on the `ADRs:`
  line of `openspec/config.yaml` (`ADR [round-29-link-and-criteria-fixes] the numbering of an
  unnumbered ADR also rewrites its citations in the folder of the change being delivered, amends
  0034`, last, inside the closing parenthesis). Of the tests that read that line (`git grep -n -A5
  "startsWith('ADRs"` over `*.test.mjs`), every one matches its entry with no end anchor but two:
  `ADRS_LINE_TAIL` (`release-note.test.mjs:895`) admits entries after its own, and
  `guard.test.mjs:2279` pins the multi-roadmaps entry at the line's end, so it changes (test table).

## Tests that pin the rules this change touches

Searched by literal output, by message key and by field name (`git grep` over `*.test.mjs` and the
fixtures for `openspec/changes/`, `ADR [`, `holdsCitations`, `CITATION_PATHSPEC`, `maskCitations`,
`Acceptance criteria`, `AC-`, `details.ids`, `proposalWith`, `outside.other`, `status-outside`,
`Outside the roadmap`, `not on the roadmap`, `MESSAGES`, `openspec archive`, `next.command`, `'archive'`).
"New" rows fail on the base before the fix unless they say "guard of today".

| Fix | Test (file: name or line) | Kind | What happens |
|---|---|---|---|
| 1 | `release-note.test.mjs`: new "assign rewrites the change's own folder, keeps its `- ADR:` lines and `release.md`, and leaves another change's folder and the archive" | new | red on the base (the own folder is unchanged) |
| 1 | `release-note.test.mjs`: new "the plan digest and the readiness hash of a numbered change equal those of its plan before the numbering", and "a sentence edited beside the numbers changes the digest" | new | red on the base (raw bytes differ) |
| 1 | `release-note.test.mjs`: new "a second assign gives back and renumbers the own folder, with a merge and with no merge (step record)" | new | red on the base |
| 1 | `release-note.test.mjs`: new "`ownCitationPathspec(id)` and `holdsCitations(path, id)` name the same files" | new | red on the base (no such export) |
| 1 | `release-note.test.mjs:451` "no file under openspec/changes/ changes, in the change's folder, another change's or the archive" | changed | its invariant becomes "no file of another change's folder or of the archive changes"; the own `design.md` now changes and is asserted |
| 1 | `release-note.test.mjs:589` "holdsCitations and CITATION_PATHSPEC name the same files" | kept | passes unchanged (one-argument scope) |
| 1 | `delivery-train-boarding.test.mjs:527` "... their citations follow and the change folders do not change" | changed | asserts each change's own `design.md` says its number and the `- ADR:` line is as written; the `git diff` of each folder names `design.md` only |
| 1 | `delivery-train-boarding.test.mjs`: new "a join rewrites the boarded change's own link so it resolves, and changes no other change's folder" | new | red on the base |
| 1 | `delivery-train-boarding.test.mjs`: new "a citation in `openspec/config.yaml` follows the number at the join (guard of today, passes on the base)" | new | green on the base |
| 1 | `delivery-train-boarding.test.mjs:572`, `:608`, `:619`, `:642` (the joins that use `unnumberedAdr`, two of them heads numbered before the train) | kept | run; `unnumberedAdr` puts `ADR [<id>]` in `design.md`, so their joins now rewrite it and they must stay green |
| 1 | `delivery-train-after.test.mjs:461` (trainCheck numbering) and `:491` (two noted changes depart) | kept | stay green only with D-2's train context: their joins now rewrite the own `design.md` |
| 1 | `delivery-train-after.test.mjs`: new "trainCheck passes an own-folder rewrite and fails a sentence edit there and a rewrite of an unboarded change's folder" | new | red on the base (the own-folder rewrite fails today) |
| 1 | `guard.test.mjs:2277` "multi-roadmaps D-14 config: the ADRs line ends with the multi-roadmaps entry" (pattern at `:2279`, anchored `\)$`) | changed | the multi-roadmaps entry is followed by `; `; the line ends with this change's entry, as `ADR [round-29-link-and-criteria-fixes]` or a number |
| 1 | `release-note.test.mjs:895` `ADRS_LINE_TAIL` and the other readers of the `ADRs:` line | kept | no end anchor, or one that admits later entries |
| 1 | `change-loop-release-note.test.mjs:54`, `flow-check.test.mjs:1083`, `release-merge.test.mjs:1077`, `:1361` (decisions.md fixtures) | kept | run; the `- ADR:` lines stay, so their reads hold |
| 2 | `archive-links.test.mjs` (new file): a link out gains `../`, the links of D-3 are left, a second run changes nothing, an unterminated fence, no folder and two folders exit 2 writing nothing, `--json` output | new | red on the base (no script) |
| 2 | `test-suite.test.mjs:2142` "fast-suite AC-8 the repository's map gives each hook script its direct entry" (`DIRECT_ENTRIES`, `:2111`) | changed | gains `'archive-links.mjs': ['archive-links']`; red until the map's `direct` entry lands with it |
| 2 | `test-tmp.test.mjs`, `test-suite.test.mjs`, `guard.test.mjs` (the map's `scanners`) | kept | run by name: they read every test file, the new one included |
| 2 | `deliver-check-archive-summary.test.mjs`: new "the archive step names archive-links as its command" and "the ship-change archive row runs `next.command` after `openspec archive`" | new | red on the base |
| 2 | `deliver-check-archive-summary.test.mjs:201` (`skillRow(md, 'archive')` matches `openspec archive <id> --yes`), `:154`, `:180`; `deliver-check-archive-phase.test.mjs:517`, `:521`; `deliver-check-archive-review-fix.test.mjs:1151` | kept | pick fields, not the whole detail: green |
| 3 | `deliver-check-items.test.mjs`: new "item 4: a test name quoted in a criterion is no id", "item 4: the bold form and a fenced or table id", "item 4: an unterminated fence", "item 8: the quoted id is not asked in the body" | new | the quoted-name, fence and table cases red on the base |
| 3 | `deliver-check-items.test.mjs:601` to `:688` (the item-4 tests) and `:1167`, `:1174` (item 8) | kept | green: their criteria are `- AC-n: x` items (`proposalWith`) |
| 3 | `test-fixtures.mjs:83` `proposalWith`, `deliver-check-archive-review-fix.test.mjs:1461` `proposalWithAcceptance` | kept | list items: unchanged |
| 4 | `roadmap-named.test.mjs`: new "status lists a named roadmap's open change in its state's block, naming the roadmap" (and pt-BR), "a change no roadmap lists stays outside" | new | the named case red on the base |
| 4 | `roadmap-loop.test.mjs`: new `boardOf` unit case with `heldBy` (owner, running, blocked rows), and "a default roadmap's row is unchanged beside a named roadmap (guard of today, passes on the base)" | new | named rows red on the base |
| 4 | `roadmap-named.test.mjs:1259` `TODAYS_BOARD` and the tests at `:1265`, `:1275`; `roadmap-loop.test.mjs:641`, `:661`, `:684`, `:1011` (literal boards and the outside block) | kept | no named roadmap holds an open change there: byte for byte green |
| 4 | `change-loop-next.test.mjs:105` ("no internal term", the same keys at `:112`, the renderings of `SAMPLE` and `EXEMPT_EQUAL`) | kept | green with the key in both languages, tokens from `SAMPLE`, texts that differ |

## Implementation plan

Dependency order: fix 1 is the only one with a data rule (the scope and the masks), then the script
of fix 2, then the reader of fix 3, then the board of fix 4; each is its own phase, independent of
the others.

- **Hooks:** `release-merge.mjs` (step 3, step 2, give-back), `deliver-check.mjs` (scope, masks,
  digest, readiness hash, `trainCheck`, `releaseEdit`, `archive` step, `criteriaIds`),
  `roadmap-loop.mjs` (`collectRoadmap`, `boardRows`), `change-loop.mjs` (one key, two languages),
  new `archive-links.mjs`.
- **Skills and documents:** `ship-change/SKILL.md`, `requirements-grill/SKILL.md`,
  `docs/openspec-flow.md`, `openspec/config.yaml`.
- **No worker, no frontend, no data migration.**

### File structure

| Action | Path |
|---|---|
| create | `plugins/openspec/hooks/archive-links.mjs`, `plugins/openspec/hooks/archive-links.test.mjs` |
| modify | `plugins/openspec/hooks/release-merge.mjs`, `deliver-check.mjs`, `roadmap-loop.mjs`, `change-loop.mjs` |
| modify | `plugins/openspec/hooks/release-note.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `delivery-train-boarding.test.mjs`, `delivery-train-after.test.mjs`, `deliver-check-archive-summary.test.mjs`, `deliver-check-items.test.mjs`, `roadmap-named.test.mjs`, `roadmap-loop.test.mjs` |
| modify | `plugins/openspec/skills/ship-change/SKILL.md`, `plugins/core/skills/requirements-grill/SKILL.md`, `plugins/openspec/README.md`, `docs/openspec-flow.md`, `openspec/config.yaml`, `scripts/test-map.json` |
| delete | none |

### Estimate

Optimistic 12 h, likely 18 h, pessimistic 28 h (the pessimistic case is a give-back path of fix 1
that needs a second real run).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Fix 1: scope, step 3 rewrite, `decisions.md` lines | 3 | Core | MEDIUM |
| Fix 1: `ownNumbers`, masked digest and readiness hash | 2 | Core | MEDIUM |
| Fix 1: give-back (step 2, D-20) and `trainCheck` context | 2 | Core | HIGH |
| Fix 1: tests (release-note, boarding, after) | 3 | Testing | MEDIUM |
| Fix 1: real run (join and assign on a scratch repository) | 1.5 | Testing | MEDIUM |
| Fix 2: `archive-links.mjs`, step command, skill row | 2 | Core | LOW |
| Fix 2: tests and the map | 1.5 | Testing | LOW |
| Fix 2: real run on a copy of multi-roadmaps' archived folder | 0.5 | Testing | LOW |
| Fix 3: `criteriaIds`, tests, grill sentence | 1.5 | Core | LOW |
| Fix 4: facts, rows, key, tests | 2.5 | Core | MEDIUM |
| Fix 4: real `status` run on a scratch project | 0.5 | Testing | LOW |
| Documents and the record's entry | 1 | Documentation | LOW |
| Closing: evidence gate, validations | 1 | Testing | LOW |

### Risks

| Risk | P × I | Mitigation |
|---|---|---|
| This change's own train and archive run the base's code, which lacks the fixes, so a link of this folder to its record or out of the folder would break there | MEDIUM × HIGH | The folder cites its record and every outside file in backticks only, no Markdown link leaves it (proposal header); task 5.2 checks it |
| The masked digest changes an approval recorded before this change | LOW × HIGH | `ownNumbers` is empty until a record of the change is numbered, so the digest is the raw one; a test pins equality before the numbering |
| A plan that already cites the number its record will get (`ADR 0040` written before the numbering) reads masked as the slug | LOW × LOW | The number is the next free one above the base when the step runs, so no plan can cite it before; the masked text is still the meaning |
| A join's rewrite fails the train's own-commit rule on a boarded change not passed to the context | LOW × HIGH | `trainCheck` passes every boarded id; `delivery-train-after.test.mjs:491` and the new train test cover it |
| A give-back path misses an own-folder file, leaving an old number after a renumber | MEDIUM × MEDIUM | Tests for both give-back paths (with and without a merge) and the real run of task 1.7 |
| `archive-links.mjs` and `check_links` drift apart | LOW × MEDIUM | D-3 reads exactly `check_links`' rules; the real run of task 2.5 runs `scripts/check.py` before and after |
| The four roadmap ticks are done at the archive, after the evidence | HIGH × LOW | They are no acceptance criterion but a step of the archive (Workflow follow-up); task 5.3 checks before the merge that the four lines exist once each, and the archive PR stages the roadmap files that hold them (`openspec/roadmaps/train.md`, `openspec/roadmaps/suite.md`, `openspec/roadmaps/panels.md` since the merge of the base) |

### Assumptions

- The train runs `release-merge.mjs` from the plugin that runs `train-loop.mjs` (`RELEASE_MERGE`,
  `train-loop.mjs:27`), not from the joined head: hence the first risk.
- A test file a phase changes is selected by that phase's `--own-files --direct` (rule S1 of
  `scripts/test-suite.mjs`); `roadmap-named.test.mjs` and `release-note.test.mjs` are in no `direct`
  list of the hooks they test but are edited by their phases.
- `openspec archive` names the moved folder `<YYYY-MM-DD>-<id>` (`guard.mjs:1787`,
  `project-loop.mjs:580`).
- No archived criterion is indented (Context, the archive scan of 2026-11-29).

### Dependencies

ADR 0034 and ADR 0035 (`release-at-merge`, archived), ADR 0039 (`multi-roadmaps`, archived on
`main`), ADR 0036 and ADR 0037 (the gates), ADR 0003 (the archive pull request admits every path
under `openspec/changes/`). No open change.

## Migration Plan

Nothing to migrate: every rule reads as before until a record of a change is numbered (D-2), a
criterion list of today's form gives the same ids, and a project with no named roadmap prints the
same board. Rollback: revert the delivery's commit; a change numbered by the fixed step keeps
`ADR <NNNN>` in its own folder, which the old code reads as plain text (its gates then see a plan
edit, and the readiness runs again).

## Open Questions

None: the exceptions of D-1 are answered and carried by the record's decision 1.
