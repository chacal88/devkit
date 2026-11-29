<!-- devkit-stage proposal result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Proposal

Change: `round-29-link-and-criteria-fixes` · Date: 2026-11-29 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), [decisions.md](decisions.md), the record
`docs/adr/round-29-link-and-criteria-fixes.md`, cited `ADR [round-29-link-and-criteria-fixes]`).
Plan base: the branch at `3638fbc9`, which opened the change on `origin/main` at `33db695e` and has
merged nothing since. The files of this folder cite their record and every file outside the folder
in backticks, never by a Markdown link, so the delivery and the archive of this change, which run
the code of the base, break no link of it (design, Risks).

## Why

Four defects that multi-roadmaps and fast-suite met on their way out are roadmap lines (Round 29
of `openspec/roadmap.md` at the plan base; since the merge of the base that brought split-roadmaps,
lines of `openspec/roadmaps/train.md`, `openspec/roadmaps/suite.md` and `openspec/roadmaps/panels.md`): `train-renumber-links` (the train numbered an ADR and the change's
own links to it broke, so `scripts/check.py` failed three times on the train's head),
`archive-rewrite-links` (`openspec archive` moved the folder one level deeper and its relative links
broke the archive pull request), `acceptance-ids-from-list-items` (`deliver-check` item 4 took a
test name quoted inside a criterion as a criterion) and `status-roadmap-of-open-change` (`/devkit
status` lists a named roadmap's open change as "outside the roadmap"). Each one was fixed by hand
once; each will recur on the next change that meets it.

## What Changes

- **The numbering reaches the change's own folder** (AC-1). The step that numbers a change's
  unnumbered ADR (the train's join, `release-merge.mjs --merge`, and `assign-release`) also rewrites
  that record's citations in `openspec/changes/<id>/`, in the two forms it rewrites today, except in
  the two files the step reads as its input on every run: `release.md` and the `- ADR:` lines of
  `decisions.md`. No other change's folder and nothing under `openspec/changes/archive/` changes.
  The rewritten citations are release edits: the plan digest and the readiness hash of the approval
  read the folder with the change's own numbers masked back to their slugs, and the train's
  own-commit rule accepts them, so the readiness, the approval, the evidence and the reviews stay
  current. `openspec/config.yaml` keeps following the number, now pinned by a test. Record:
  `ADR [round-29-link-and-criteria-fixes]`, amending ADR 0034 decision 3.
- **The archive step rewrites the links that leave the moved folder** (AC-2). A new script,
  `plugins/openspec/hooks/archive-links.mjs`, runs right after `openspec archive <id> --yes`: in each
  Markdown file of `openspec/changes/archive/<date>-<id>/` it adds one `../` to every inline link
  that resolved from the folder's old place to a file outside it and does not resolve from the new
  place. The `archive` step of `deliver-check` names it as `next.command`, and the `archive` row of
  `ship-change` runs it.
- **Criterion ids come from the criteria list items only** (AC-3). `acceptanceItem` reads an id only
  where a list item of the "Acceptance criteria" section starts with it (`- AC-1:`,
  `` - AC-1 `slug` ``, `- **AC-1**:`), outside fenced blocks; the pull-request body item and the
  two-pull-request reading take that list. The requirements-grill skill stops naming the bare match.
- **`/devkit status` names the roadmap of a named roadmap's open change** (AC-4). Such a change is
  listed in the block its state gives, its line ending with the roadmap's name; a default roadmap's
  line is unchanged byte for byte, and a change no roadmap lists stays outside the roadmap.
  `status --json` gains no field.

No **BREAKING** change.

### Non-goals

- Rewriting citations in another change's folder or under `openspec/changes/archive/` at a join, or
  a foreign landed slug inside the change's own folder (design, D-1).
- Links into a change folder from other files, reference-style links, and `openspec archive` of
  the OpenSpec CLI itself.
- The archive of a `/devkit project` slice (`project-loop.mjs` runs `openspec archive` itself):
  flagged for a roadmap line, not widened here.
- The queue of a named roadmap on the board; the other open lines of the roadmap.

## Acceptance criteria

- AC-1 `renumber-follows-in-change-folder` — When the delivery train joins a boarded change whose `decisions.md` lists an ADR with a placeholder name (no number), the join commit that gives the record its number also rewrites every link and citation of that record in the change's own folder `openspec/changes/<id>/` (but the `- ADR:` lines of `decisions.md` and the file `release.md`, which the delivery reads again and the approval hashes) and in `openspec/config.yaml`; `python3 scripts/check.py` reports no broken link for that record on the train's head, no file of another change's folder or of `openspec/changes/archive/` changes, and the change's plan approval, evidence and reviews stay current. A test with a placeholder ADR numbered at the join fails before the fix.
- AC-2 `archive-rewrites-relative-links` — After the archive step of the loop moves `openspec/changes/<id>/` to `openspec/changes/archive/<date>-<id>/`, every relative Markdown link of the moved files whose target is outside the folder has one more `../` and resolves; a link inside the folder is unchanged; a second run changes nothing; `python3 scripts/check.py` reports no broken link under the archived folder on the archive branch. A test fails before the fix.
- AC-3 `criteria-ids-from-list-items` — `deliver-check` takes the acceptance-criterion ids of a change only from the list items of its "Acceptance criteria" section: a criterion whose text quotes a test name that holds another id asks for no proof row and no pull-request body mention of that quoted id, and each list item's own id is still asked for. A test with a quoted test name fails before the fix.
- AC-4 `status-names-the-roadmap` — With `openspec/roadmap.md` and a named roadmap `openspec/roadmaps/<name>.md`, `/devkit status` lists an unfinished change that the named roadmap holds outside the block "Outside the roadmap", on a line that names that roadmap; the line of a change of the default roadmap is unchanged, and a change no roadmap holds stays under "Outside the roadmap". A test for the default roadmap and one for a named roadmap exist, and the named one fails before the fix.

## Capabilities

### New Capabilities

None: each fix extends an existing capability.

### Modified Capabilities

- `change-delivery`: the numbering rewrites the change's own folder (MODIFIED "An unnumbered ADR is
  numbered at the delivery", "A citation lives in every text file but tests and fixtures"); the
  archive step rewrites the links that leave the moved folder (ADDED); criterion ids come from the
  criteria list items (ADDED).
- `delivery-train`: a join rewrites the citations of the boarded change's own folder (MODIFIED "A
  join numbers the release a boarded change's note states").
- `reviews-check`: the train's own-commit rule accepts that rewrite in the boarded change's own
  folder only (MODIFIED "The train's own commits change only releases, the roadmap and its record").
- `change-stages`: the numbering of a change's own records is no plan edit (ADDED).
- `roadmap-coordination`: the status board names the roadmap of a named roadmap's open change
  (ADDED).

## Impact

- **devkit-openspec hooks** (`plugins/openspec/hooks/`): `release-merge.mjs` (the rewrite of the own
  folder, its give-back), `deliver-check.mjs` (the citation scope of the own folder, the masked plan
  digest and readiness hash, the train's own-commit rule, the `archive` step's command, the criteria
  ids), `roadmap-loop.mjs` (the board), `change-loop.mjs` (one message key in both languages), the
  new `archive-links.mjs`.
- **devkit-openspec skill and README**: `skills/ship-change/SKILL.md` (the `archive` row), `README.md`
  (a row of the hooks table).
- **devkit-core skill**: `skills/requirements-grill/SKILL.md` (the sentence on how ids are read).
- **Repository**: `docs/openspec-flow.md`, `openspec/config.yaml` (the record's entry on the `ADRs:`
  line), `scripts/test-map.json` (and `DIRECT_ENTRIES` of `plugins/openspec/hooks/test-suite.test.mjs`), the
  record, one new test file.
- **Dependencies**: ADR 0034 and ADR 0035 (delivered), ADR 0039 (delivered with multi-roadmaps,
  archived on `main`); no open change is a prerequisite.

## Exit criteria

Each phase gate (`node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`), the
evidence gate (`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`),
`python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`claude plugin validate .` and `openspec validate round-29-link-and-criteria-fixes --strict` exit 0;
the train's whole suite runs at the merge.

## Decisions cited

ADR 0003, ADR 0022, ADR 0025, ADR 0034 (decisions 3 and 5), ADR 0035, ADR 0036, ADR 0037 (decision
5), ADR 0038, ADR 0039, and `ADR [round-29-link-and-criteria-fixes]` (this change's, listed in
[decisions.md](decisions.md)). Open decisions inherited: none (the repository keeps no
open-decisions log; requirements.md has no open escalation).

## Release rule

The change carries [release.md](release.md). No task bumps a version, edits a CHANGELOG line or a
CI pin, or numbers the record: the delivery does that once, at the merge (ADR 0034).
