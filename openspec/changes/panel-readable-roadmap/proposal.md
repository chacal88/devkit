<!-- devkit-stage proposal result=passed attempt=4 commit=9459c35a00d98fe3850df69bc1e85d27572e967d -->
# Proposal

- Change: `panel-readable-roadmap` · Date: 2026-12-28 · Owner: the repository owner
- PRD / tech spec: n/a ([requirements.md](requirements.md), [mockup.md](mockup.md), [decisions.md](decisions.md), [design.md](design.md))

## Why

The owner opened the pane's roadmap screen and could not tell what each roadmap is, what is left in it or
what can be pressed; the count he read was wrong (48 left on `coordinator`, whose file has 9 open lines).
The mock he approved on 2026-12-28 replaces that screen.

## What Changes

- `roadmap-loop.mjs status --board` prints, per roadmap, `left` (the unticked lines of its file), its name
  and sentence, and `openLines` with each open line's title, description and own text; a row of `outside`
  gains `lastCommit`, the day of its branch's last commit. Keys are only added.
- A roadmap file may name a line and itself in bold; `openspec/roadmaps/titles.<lang>.json` translates the
  names and holds the descriptions. This change writes them for the 13 open lines and the six roadmaps.
- `/devkit-panel status roadmap <name>` prints one roadmap by name, switching nothing.
- A roadmap line another machine claims on `origin` is shown on that machine, also with a worktree here.
  **The text of `/devkit status` moves such a line's row too**: both boards share one placing, so this is
  the one exception to "the text is out of scope", for the owner to approve with this plan. A change no
  roadmap lists, and any change of a project with no `openspec/roadmap.md`, moves on the panel only; the
  text shows it as today. No network read is added. What else the owner accepts is listed in design.md,
  "What the owner accepts with the plan".
- The roadmap panel draws one roadmap at a time: a banner, a choice per roadmap with its count, the
  sentence, the open lines by title and state, each unfolding at a press, with one mark on every press.
- The Now box, the counts line, the places line, the rounds strip, the group headings, the dots, the
  who-owes line and the machine row leave that panel with their code and labels, and so does the
  `hostname` read, which nothing draws any more.

**Non-goals.** Which line may start, the tick's meaning, what a run drives; the change panel, the stage
detail, the help panel and the band beyond a shared label; deleting old branches; titles of delivered lines.

## Acceptance criteria

- AC-1 `one-roadmap-at-a-time`: the roadmap screen draws one choice per valid roadmap, each with its
  count of open lines, and the sections of the selected roadmap only; a press on a choice selects
  that roadmap.
- AC-2 `count-equals-the-file`: for each roadmap, the count of what is left in the JSON board and on
  the panel equals the number of unticked lines of that roadmap's file, with a test for each kind
  of line: ticked and archived, ticked with no archive folder, archived and unticked, open in a
  checkout, claimed by another machine, waiting, stuck, ready, and begun under the previous script.
- AC-3 `left-lines-by-name`: the count is followed by the open lines, each with its short title, its
  state in words and a press that unfolds the line's description and id; a line with no title shows
  its id.
- AC-4 `roadmap-sentence`: the selected roadmap shows one sentence saying what it covers, in the
  person's language when the translation exists.
- AC-5 `press-marks`: every element a press acts on carries the same visible mark, and no other
  element carries it.
- AC-6 `no-rounds-strip`: the roadmap screen draws no chip per round.
- AC-7 `figures-in-their-place`: a figure summed over every roadmap is drawn once, outside any
  roadmap's section; the selected roadmap's figures count only its own rows; a group with no row is
  not drawn; a count of one reads in the singular.
- AC-8 `other-machine-row`: a change claimed by another machine reads as in progress on that
  machine, with no Open press, when this clone also holds a worktree of it.
- AC-9 `outside-lines-drawn`: the selected roadmap lists its lines ticked but not archived, archived
  but not ticked, and begun under the previous script, each kind named in plain words.
- AC-10 `labels-in-both-languages`: every label the screen adds exists in `pt-BR` and `en`.
- AC-11 `real-run-counts`: a headless `/devkit-panel status roadmap` run on this repository prints
  the six roadmaps' counts equal to the unticked lines of their files.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `devkit-panel`: the roadmap panel's requirements are replaced by those of one roadmap at a time; the
  shared ones (figures, presses, reads, time, text form, outside block) follow.
- `roadmap-coordination`: the count, the open lines and their names on the JSON board, the names in the
  roadmap file and its data file, the outside rows' day, and a roadmap line another machine claims.
- `change-state`: the roadmap panel labels a line by its title, not by the state's title.

No open change on `origin/main` holds a delta (`git ls-tree` of `openspec/changes/` lists only the
archive). The branch `item-sessions-other-machines`, in flight here, holds a delta of `roadmap-conductor` only.

## Impact

- **devkit-openspec** (`plugins/openspec/hooks/`): a new module `board-reads.mjs` with its tests; six
  functions of `roadmap-loop.mjs` (design, "The sibling branch").
- **devkit-panel** (`plugins/panel/hooks/`): the roadmap screen, the row kinds, the model and the labels.
- **Roadmap files**: `openspec/roadmap.md` and the five files of `openspec/roadmaps/`, plus two data files.
- **Documents**: `docs/openspec-flow.md`, `docs/coordination-design.md`, `plugins/panel/README.md`, and an
  `Amended by` line with a Note on ADRs 0017, 0039, 0042, 0056 and 0059.
- **Release**: [release.md](release.md), both packs, minor.

Dependencies: `coordination-panels` and `board-roadmap-lines-outside-block`, both archived. No other.

## Exit criteria

`claude plugin test plugins/panel`, `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`
and `openspec validate panel-readable-roadmap --strict` exit 0, and the two real runs of AC-11 (this
repository and the scratch project) are in `evidence.md`.

## Decisions

Cited: ADR [panel-readable-roadmap] (accepted; the owner accepts its narrowed decision 6 with this plan), ADRs 0003, 0010, 0017, 0020,
0039, 0042, 0046, 0049, 0056, 0059. Open decisions inherited: none.
