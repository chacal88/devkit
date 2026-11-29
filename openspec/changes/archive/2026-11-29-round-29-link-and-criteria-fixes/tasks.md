<!-- devkit-stage tasks result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Tasks

Change: `round-29-link-and-criteria-fixes` · Date: 2026-11-29 · Owner: Kaue (chacal88) · Plan:
[proposal.md](proposal.md), [design.md](design.md) (D-n below), [specs/](specs/),
`ADR [round-29-link-and-criteria-fixes]`. Plan base `3638fbc9`.

Rules for every phase. Test first: the phase's test task comes before its code tasks, and its new
tests fail on the code as the phase finds it (a test named as a guard of today passes there and says
so in its name); that failing run, printed by `node scripts/test-suite.mjs <test file>...` (never a
bare `node --test`), is saved to `openspec/changes/round-29-link-and-criteria-fixes/proof/red-<phase>.txt`
and is the task's check, never a gate. Each new or changed test carries a comment naming its
invariant, the layer that owns it and its suite (CLAUDE.md), and an existing test changes only where
the design's table "Tests that pin the rules this change touches" says so. A temporary folder of a
test is made through `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs`. A new test file or script
is added to `scripts/test-map.json` in the commit that adds it. The whole suite runs only on the
delivery train, never in a task. No task bumps a version, edits a CHANGELOG line or a CI pin, or
numbers the record (release.md). The files of this folder link nothing outside it (design, Risks):
paths outside it are written in backticks.

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 1.5, 1.6, 1.9 |
| AC-2 | 2.1, 2.2, 2.3, 2.4, 2.5, 2.9 |
| AC-3 | 3.1, 3.2, 3.3, 3.9 |
| AC-4 | 4.1, 4.2, 4.3, 4.4, 4.9 |

## 1. The numbering follows into the change's own folder (fix 1, `train-renumber-links`)

- [x] 1.1 Conductor: commit the plan files (this folder and `docs/adr/round-29-link-and-criteria-fixes.md`).
  When `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise run
  `git merge --no-ff origin/main` and, when it brings a file the design names, edit `proposal.md` and
  `tasks.md` in the same commit (CLAUDE.md). Done when the command exits 0 and
  `openspec validate round-29-link-and-criteria-fixes --strict` passes.
- [x] 1.2 Write the fix-1 tests of the design's table: in `plugins/openspec/hooks/release-note.test.mjs`
  the four new tests (own folder rewritten on `assign-release` with its `- ADR:` lines and `release.md`
  kept and another change's folder and the archive untouched; the plan digest and readiness hash of a
  numbered change equal the ones before the numbering, and a sentence edited beside the numbers
  changes the digest; a second `assign-release` after the base took the number gives the own folder
  back and renumbers it, with a merge and with no merge; `ownCitationPathspec(id)` and
  `holdsCitations(path, id)` name the same files) and the changed test at `:451`; in
  `plugins/openspec/hooks/delivery-train-boarding.test.mjs` the changed test at `:527`, the new join
  test (the boarded change's link to its record resolves on the train's head, no other change's folder
  changes) and the guard of today for `openspec/config.yaml`; in
  `plugins/openspec/hooks/delivery-train-after.test.mjs` the new `trainCheck` test (own-folder rewrite
  passes, a sentence edited there fails, a rewrite in an unboarded change's folder fails). Check: the
  red run of the three files saved to `proof/red-1.txt`, every new test but the guard failing.
- [x] 1.3 In `plugins/openspec/hooks/deliver-check.mjs` (D-2): `holdsCitations(path, change)`,
  `ownCitationPathspec(id)`, `maskNumbers`, `maskCitations(text, path, adrs, change)`, `map.changes`
  in `maskRelease`, `releaseContext(root, file, reader, changes)`, `releaseEdit(root, file, id)` with
  `releaseFacts` passing the id, the boarded ids in `trainCheck`'s context, `ownNumbers(dir, { root,
  rev })`, the masked entries of `digestPlan` through `planDigest` and `planDigestAt`, and the masked
  readiness hash of `approvalState`; `CITATION_PATHSPEC`, `citationsOf` and `citedAt` unchanged.
  Check: `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/delivery-train-after.test.mjs`
  shows the digest, scope and `trainCheck` tests green.
- [x] 1.4 In `plugins/openspec/hooks/release-merge.mjs` (D-1, D-2): step 3 of `numberRelease` greps
  `ownCitationPathspec(id)` with the change's own records only, keeps every `ADR_LINES` line of
  `decisions.md`, and records each own-folder path as a `Release-citation:` trailer of the assign
  commit; `assignBlocking` takes `change` and merges `openspec/changes/<id>/` masked (still skipping
  every other path under `openspec/changes/`), `assignBlockingAt` passes its id, and `givenBack` masks
  through `maskCitations(..., id)`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/release-merge.test.mjs`
  green, the tests of `delivery-train-boarding.test.mjs:572`, `:608`, `:619`, `:642` and
  `delivery-train-after.test.mjs:461`, `:491` among them.
- [x] 1.5 Documents (D-6): in `docs/openspec-flow.md` the `--assign` paragraph (replace "(no file of a
  change folder changes)" with the own-folder rule and its two kept inputs) and the "A noted change
  on the train" paragraph ("rewriting their citations outside `openspec/changes/`" gains the boarded
  change's own folder); in `openspec/config.yaml` append to the `ADRs:` line the entry
  `ADR [round-29-link-and-criteria-fixes] the numbering of an unnumbered ADR also rewrites its citations in the folder of the change being delivered, amends 0034`
  after the `ADR 0039` entry, inside the closing parenthesis, and change the pattern of
  `plugins/openspec/hooks/guard.test.mjs:2279` as the design's table says (the multi-roadmaps entry
  followed by `; `, the line ending with this entry, placeholder or number). Check:
  `git grep -n "no file of a change folder changes" -- docs` prints nothing,
  `git grep -n -A5 "startsWith('ADRs" -- '*.test.mjs'` shows no end-anchored pattern but
  `ADRS_LINE_TAIL` and the changed guard test,
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/release-note.test.mjs`
  is green, and `python3 scripts/check.py` exits 0.
- [x] 1.6 Real run (D-1, D-2): under the scratch folder, make a bare repository `origin.git` from the
  branch's HEAD (its `main` at the plan base's `origin/main`) and a working clone of it; every push
  goes to `origin.git`, never to this repository. In the clone add a change `scratch-a` whose `decisions.md` lists
  `docs/adr/scratch-a.md`, whose `proposal.md` cites `ADR [scratch-a]` and links the record by a
  relative Markdown link, with `release.md` (`packs: []`), an approved `approval.md` and a
  `readiness.md`, and a second change folder and an archived folder that cite `ADR [scratch-a]`; then
  (a) run `release-merge.mjs --assign --base main --json`, (b) run it again after a commit on the base
  numbers another record with that number, and (c) on a scratch `train/1` cut from the base run
  `release-merge.mjs --merge <head> --json`. After each, print the diff of `openspec/`, the output of
  `python3 scripts/check.py`, and the `approval` and `plan` fields of
  `node plugins/openspec/hooks/deliver-check.mjs scratch-a --json`. Check:
  `proof/numbering-real-run.txt` holds the three runs, `check.py` exits 0 after each, the approval
  stays `ok`, `plan.changed` stays false, and only `scratch-a`'s folder and the files outside
  `openspec/changes/` changed.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` exit 0; AC-1.

## 2. The archive step rewrites the links that leave the moved folder (fix 2, `archive-rewrite-links`)

- [x] 2.1 Create `plugins/openspec/hooks/archive-links.test.mjs` with the cases of D-3 (a link out gains
  `../` and resolves; the links inside the folder, `http:`, `#`, absolute, already broken, fenced and
  backtick-span links are left; a second run changes nothing; an unterminated fence; no archived
  folder and two archived folders exit 2 writing nothing; a missing `--change` and an unknown option
  exit 3 with the usage writing nothing; `--json` output), and in
  `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` the two new tests of the design's
  table (the `archive` step's `next.command`, the `ship-change` row). In the same commit add to
  `scripts/test-map.json` the `files` key `plugins/openspec/hooks/archive-links.mjs` naming
  `plugins/openspec/hooks/archive-links.test.mjs` and
  `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`, its `direct` entry naming the new
  test file, and the new test file under the keys of the files it imports; and add
  `'archive-links.mjs': ['archive-links']` to `DIRECT_ENTRIES` of
  `plugins/openspec/hooks/test-suite.test.mjs` (D-6). Check: the red run of the two files saved to
  `proof/red-2.txt`.
- [x] 2.2 Write `plugins/openspec/hooks/archive-links.mjs` (D-3: `rewriteArchivedLinks(root, id)`, the
  CLI, exits 0, 2 and 3). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/archive-links.test.mjs plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/test-tmp.test.mjs plugins/openspec/hooks/guard.test.mjs`
  green (the map's scanners run by name, D-6).
- [x] 2.3 In `plugins/openspec/hooks/deliver-check.mjs` the `archive` step gains `command` (D-3); in
  `plugins/openspec/skills/ship-change/SKILL.md` the `archive` row runs `next.command` after
  `openspec archive <id> --yes` and stops on a non-zero exit as D-3 says. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs plugins/openspec/hooks/deliver-check-archive-phase.test.mjs`
  green, `:201`, `:154`, `:180` and `:517`, `:521` among them.
- [x] 2.4 Documents: the `archive` row of the table in `docs/openspec-flow.md` (`openspec archive
  <id> --yes`, then the link rewrite) and a row for `hooks/archive-links.mjs` after the
  `hooks/release-merge.mjs` row of the hooks table in `plugins/openspec/README.md`. Check:
  `python3 scripts/check.py` and `python3 scripts/gen-catalog.py --check` exit 0.
- [x] 2.5 Real run (D-3): in a `git clone --local` of the branch's HEAD under the scratch folder,
  restore `design.md` and `proposal.md` of `openspec/changes/archive/2026-11-29-multi-roadmaps/` from
  commit `00017422` (before the hand fix `5ccf7213`); print `python3 scripts/check.py` (it names the
  two broken links), run `node plugins/openspec/hooks/archive-links.mjs --change multi-roadmaps --json`,
  print `check.py` again, `git diff 5ccf7213 -- openspec/changes/archive/2026-11-29-multi-roadmaps/design.md openspec/changes/archive/2026-11-29-multi-roadmaps/proposal.md`,
  a second run's output, and the exit and stderr of `--change nosuch`. Check:
  `proof/archive-links-real-run.txt` shows the two links rewritten as the hand fix wrote them (an
  empty diff), `check.py` exiting 0 after the run, the second run rewriting nothing, and exit 2 for
  `nosuch`.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` exit 0; AC-2.

## 3. Criterion ids from the criteria list items (fix 3, `acceptance-ids-from-list-items`)

- [x] 3.1 In `plugins/openspec/hooks/deliver-check-items.test.mjs` write the fix-3 tests of the
  design's table (a quoted test name `jira-entry AC-10` inside a criterion asks no proof row and no
  body mention; the bold form; a fenced and a table id are no ids; an unterminated fence). Check: the
  red run saved to `proof/red-3.txt`, the quoted-name, fence and table cases failing.
- [x] 3.2 In `plugins/openspec/hooks/deliver-check.mjs` add `criteriaIds(section)` and read the ids of
  `acceptanceItem` through it (D-4). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs` green, the item-4
  tests at `:601` to `:688` and the item-8 tests at `:1167`, `:1174` among them.
- [x] 3.3 In `plugins/core/skills/requirements-grill/SKILL.md:103` replace "`deliver-check` reads
  `/\bAC-\d+/`" with the list-item rule of D-4. Check:
  `git grep -n 'bAC-' -- plugins/core plugins/openspec/skills` prints nothing and
  `python3 scripts/check.py` exits 0.
- [x] 3.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` exit 0; AC-3.

## 4. The status board names a named roadmap's open change (fix 4, `status-roadmap-of-open-change`)

- [x] 4.1 Write the fix-4 tests of the design's table: in `plugins/openspec/hooks/roadmap-named.test.mjs`
  `status` on a project with `openspec/roadmap.md` and `openspec/roadmaps/alpha.md` listing an open
  change (its row in the block of its state, ending ` · roadmap alpha`, none under "Outside the
  roadmap"; the same in pt-BR with ` · do roadmap alpha`; a change no roadmap lists stays outside with
  `not on the roadmap: <where>`); in `plugins/openspec/hooks/roadmap-loop.test.mjs` the `boardOf`
  unit case with `heldBy` (owner, running and blocked rows) and the guard of today for a default
  roadmap's row beside a named roadmap. Check: the red run of the two files saved to
  `proof/red-4.txt`, the named cases failing.
- [x] 4.2 In `plugins/openspec/hooks/roadmap-loop.mjs` read `heldBy`, `otherActions`, `otherRuns` and
  their `phaseTotals` in `collectRoadmap` for `wheres === 'board'`, and build their rows in
  `boardRows` (D-5); in `plugins/openspec/hooks/change-loop.mjs` add `status-roadmap-row` to both
  languages of `MESSAGES`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs`
  green, `TODAYS_BOARD` (`roadmap-named.test.mjs:1259`), `roadmap-loop.test.mjs:641`, `:661`,
  `:684`, `:1011` and `change-loop-next.test.mjs:105` among them.
- [x] 4.3 Documents: the "Named roadmaps" paragraph of `docs/openspec-flow.md` says that `/devkit status`
  lists a named roadmap's open change in its state's block, its row naming the roadmap. Check:
  `python3 scripts/check.py` exits 0.
- [x] 4.4 Real run (D-5): in a scratch git repository under the scratch folder with
  `openspec/config.yaml`, `openspec/roadmap.md` (an open change `d1`), `openspec/roadmaps/alpha.md`
  (an open change `a1` at its design stage) and an unfinished change `loose` on no roadmap, print
  `node plugins/openspec/hooks/roadmap-loop.mjs status --lang en --load-limit 80` and the same with
  `--lang pt-BR`, and `status --json`. Check: `proof/status-real-run.txt` shows `a1` under "Under
  way" ending `· roadmap alpha` (`· do roadmap alpha` in pt-BR), `d1`'s row with no roadmap name,
  `loose` under "Outside the roadmap", and a `status --json` with the fields of today.
- [x] 4.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` exit 0; AC-4.

## 5. Validation and the evidence gate

- [x] 5.1 Run `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
  `claude plugin validate .` and `openspec validate round-29-link-and-criteria-fixes --strict`. Check:
  each exits 0, printed to `proof/validation.txt`.
- [x] 5.2 Check that no Markdown file of this folder links outside it (design, Risks): run
  `python3 -c` over `openspec/changes/round-29-link-and-criteria-fixes/**/*.md` listing every inline
  link target that leaves the folder, read as `check_links` reads them. Check: the list, printed to
  `proof/no-outside-links.txt`, is empty.
- [x] 5.3 Conductor: for the Workflow follow-up (no acceptance criterion), print `git grep -n -E "^- \[[ x]\] (train-renumber-links|archive-rewrite-links|acceptance-ids-from-list-items|status-roadmap-of-open-change) " -- openspec/roadmap.md openspec/roadmaps`
  to `proof/roadmap-lines.txt`. Check: the four lines are listed once each; their tick is the archive's
  (Workflow follow-up), and no evidence row is written for it.
- [x] 5.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exit 0 (the
  evidence gate); AC-1, AC-2, AC-3, AC-4.

## Workflow follow-up

- After the merge, on the archive branch, after `openspec archive round-29-link-and-criteria-fixes --yes`
  and the link rewrite, tick the four lines `train-renumber-links`, `archive-rewrite-links`,
  `acceptance-ids-from-list-items` and `status-roadmap-of-open-change` where the merge of the base
  left them (split-roadmaps moved the open lines): `openspec/roadmaps/train.md` (`train-renumber-links`, `archive-rewrite-links`), `openspec/roadmaps/suite.md` (`acceptance-ids-from-list-items`) and `openspec/roadmaps/panels.md` (`status-roadmap-of-open-change`),
  changing no other line; the archive pull request stages those three files (a step of the archive,
  no acceptance criterion).
- Flag a roadmap line for the archive of a `/devkit project` slice, whose `openspec archive` call in
  `project-loop.mjs` does not run the link rewrite (proposal, Non-goals).
