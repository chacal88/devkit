<!-- devkit-stage proposal result=passed attempt=1 commit=466782280719d598f42f1cac7b7905b5fb8e5f3a -->
# Proposal

Change: `load-and-machines-stale-texts` · Script: `devkit-lite` (no `design.md`: the how is in
`tasks.md`, H-1 to H-6) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a
(`requirements.md`, `release.md`, ADR 0054, ADR 0044). Plan base: `46678228` on `origin/main` `f87627a4`.

## Why

session-per-change-doc (archived 2026-12-13) rewrote "The load." and "Other machines." of
`docs/openspec-flow.md`, and three texts a person reads still say what those paragraphs no longer say.
The `machines` setting's description says `/devkit roadmap` may open changes on the listed machines,
which it never does. The held line that the run's session says for a ready item not yet ordered, and
the troubleshooting row that quotes it, offer to start anyway, which never reaches such an item: start
anyway reaches only a change that holds `load`. The CompozyOS tick prints the same line and has no
start anyway at all.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs`, `MESSAGES`: a new key `roadmap-held-unordered`, en and
  pt-BR, placed right after `roadmap-held`: the words of `roadmap-held` up to its hold sentence, then
  that the session starts it once it looks again and the load is below the limit, with no offer to start anyway (exact texts in `tasks.md` H-1).
  `roadmap-held` keeps its text in both languages.
- `plugins/openspec/hooks/roadmap-loop.mjs`: `#conductCmd` (the `conduct` verb's held line, its step
  7: a ready item not yet ordered) and `#compozyTickCmd` (the `compozy-tick` verb's held line) say
  `roadmap-held-unordered`. `#decideRoadmap` keeps `roadmap-held`: it is the decision of `#decide`,
  which `#nextCmd` (the `next` verb, the one that takes `--start-anyway`) and `#legacyStop` (a `run
  stop` on a run that is not conducted) print. `#tickCmd` prints no held line. No condition, order,
  hold or exit code changes.
- `plugins/openspec/.claude-plugin/plugin.json`, `userConfig.machines.description`: says what "Other
  machines." says: the list places no change, `/devkit status` asks each listed machine and the
  `checkout` verb reaches a change claimed on one, empty lists none. Its `type`, `title` and
  `default` are unchanged; no `version` field is edited.
- `docs/openspec-flow.md`, Troubleshooting, the row that quotes "<id> is ready to start, but the
  machine is loaded ...": its fix column no longer offers start anyway for that line; it says start
  anyway reaches only a change that holds `load`, never an item not yet ordered.
- Tests: `roadmap-loop-followups.test.mjs` and `roadmap-loop-sessions.test.mjs` gain one test per
  message key and one per caller (`tasks.md` H-4), and the four tests that pin the old texts are
  edited to the new ones (H-5).
- The `roadmap-conductor` delta: the requirement "The run's session orders each item once, when it is
  ready", whole, with its scenario "The machine loaded" no longer requiring the offer to start anyway.
  Its description and scenarios are those `unsent-order-redo` gives the requirement (the exception of an
  order given again after 30 minutes included), with only this THEN changed.
- Not edited: the `roadmap-coordination` scenario "Loaded with nothing open" (the `next` decision,
  where start anyway does lift the load), the devkit skill (its step 8 runs `next --start-anyway`),
  `.compozy/` and `plugins/compozy/` (no text there quotes the line: `tasks.md` 1.1), ADR 0010,
  `scripts/test-map.json` (no file is added or moved, and the selections already cover every touched
  file: `tasks.md` "Selections").

Non-goals: making start anyway reach an item not yet ordered; the `compozy-tick` threshold (it holds
only above the limit, `load > limit`, where `conduct` and `next` hold at or above it; pinned by
`roadmap-loop compozy tick: a loaded machine starts none and prints the held line; at the limit it
starts`, kept); the `roadmap-machine-silent` troubleshooting row and the `load_limit` description
(retro notes, `requirements.md` Out of scope); evidence-writer-isolated-worktree (delivered by
specs-strict-map-every-spec, AC-9).

## Acceptance criteria

- AC-1 `machines-description-says-what-the-list-does`: the `machines` description no longer says `/devkit roadmap` may open changes on the listed machines; it says the list places no change and names what reads it, and `roadmap-loop setting: the load_limit user setting` pins the new text.
- AC-2 `unordered-held-line-offers-no-start-anyway`: with the load at or above the limit, the `conduct` line for a ready item not yet ordered and the `compozy-tick` held line name the item, the load and the limit and do not offer to start anyway, in en and pt-BR.
- AC-3 `next-tick-held-line-unchanged`: the `next`/`tick` decision still prints `roadmap-held` with its offer to start anyway.
- AC-4 `troubleshooting-row-true`: the held-start row of `docs/openspec-flow.md` no longer tells the reader that start anyway starts an item not yet ordered.
- AC-5 `spec-scenario-true`: the `roadmap-conductor` scenario "The machine loaded" no longer requires the offer to start anyway, and `openspec validate --specs --strict` passes with the delta applied.

AC-2 for `compozy-tick` is proven at a load above the limit (95 with the limit 80): it prints a held
line only above the limit. AC-3's "`next`/`tick` decision" is `roadmap-loop.mjs#decide`, reached by
the `next` verb; the `tick` verb of a run that records a task prints no held line.

Exit criteria (`tasks.md` gate 1.12, each literal command its own `evidence.md` row):
`env TMPDIR=/var/tmp/lamst node scripts/test-suite.mjs --own-files --concurrency=3` (the evidence gate,
under the suite slot the coordinator grants, after the last merge of the base),
`python3 scripts/check.py`, `claude plugin validate .` and
`openspec validate load-and-machines-stale-texts --type change --strict`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: requirement "The run's session orders each item once, when it is ready": its
  description and its nine scenarios are kept under their names; only the THEN of "The machine loaded"
  changes, from "and that the owner may say to start anyway" to a line that says it starts once the session
  looks again with the load below the limit, and offers no start anyway. No other requirement is edited.

## Impact

- devkit-openspec (`plugins/openspec/`): one message key (en and pt-BR), two caller lines, one setting
  description, five new tests and four edited ones. Released as a patch (`release.md`). The manifest
  edit rides the train: the delivery applies a change's manifest fields beyond the version onto the
  base and refuses only when the base edited the same field or lines (`CONTRIBUTING.md` step 5).
- `docs/openspec-flow.md`: one troubleshooting row. Other packs and `scripts/`: none.
- Decisions cited: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) decision 4 (the run's
  session orders an item only when it is ready, the machine's load below its limit among the
  conditions) and decision 8 (sessions are started only on this machine), and ADR 0044
  (`docs/adr/0044-helper-conductor.md`) decision 10 in the part ADR 0054 decision 9 keeps ("no work
  started on another machine over SSH"); they settle the behaviour, not the wording, and are unchanged.
  ADR 0034 (`docs/adr/0034-release-at-merge.md`): the release note, no version edited. No ADR is
  written or amended.
- Dependencies: `unsent-order-redo` (merged, its archive modifies the same requirement: this change is
  archived after it, and this delta carries its text); session-per-change-doc (archived 2026-12-13), whose flow-page paragraphs this change
  follows. Open decisions inherited: none. Sibling changes that edit `change-loop.mjs` land first; this
  plan names its edits by function, message key and test name only.
