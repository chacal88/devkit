<!-- devkit-stage proposal result=passed attempt=1 commit=0a0e155581db762729f5ab7960604b34e588499b -->
# Proposal

Change: `multi-roadmaps` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a (sources:
[requirements.md](requirements.md), [decisions.md](decisions.md), the record
[`docs/adr/multi-roadmaps.md`](../../../docs/adr/multi-roadmaps.md), cited `ADR [multi-roadmaps]`).
Plan base: the branch at `0a0e1555` (it opened the change on `origin/main` at `6f03a57c`, train 21) and
has merged nothing since.

## Why

`openspec/roadmap.md` has grown into dozens of rounds of unrelated work, and one roadmap run per
repository (ADR 0013 decision 4) means one stream at a time. The owner asked (item `multi-roadmaps`,
Round 29) for several named roadmaps in one repository, each run on its own (whole, one round, or up to
`<n>` changes at once, and stopped on its own), with `/devkit status` listing them all. The items
`roadmap-run-opens-sessions` and `split-roadmaps` wait on it.

## What Changes

- **Named roadmaps.** A repository may hold `openspec/roadmaps/<name>.md`, in the format of
  `openspec/roadmap.md`, which stays the default roadmap, named `default`. A name matches
  `^[a-z0-9][a-z0-9-]*$`; `stop`, `round`, `default` and all-digit names are reserved, and such a file is
  listed invalid and never run.
- **The command.** `/devkit roadmap [<name>] [round <k>] [<n>|stop]`. No name, or `default`, is the
  default roadmap; `<n>` keeps its meaning; `<k>` is a round label (`## Round <k>: ...`, without case): a letter or a digit followed by
  letters, digits, `_`, `.` or `-`; a round title whose text before the `:` is not such a label has no label.
  An unknown name or label writes nothing and replies with the names or labels that exist. In a
  repository with no named roadmap every reply of today stays as it is.
- **A round run** starts only that round's items; a dependency outside the round is waited for, never
  started.
- **One run per roadmap.** A named roadmap's run keeps `roadmap-run-<name>.json` under
  `roadmap-run-<name>.lock` in `<git-common-dir>/devkit/`, beside the default's unchanged
  `roadmap-run.json`; the fields stay as ADR 0013 decision 4 and ADR 0021 decision 6 list them. Two
  roadmaps run at once in two sessions; `stop` stops only its roadmap's run.
- **One shared pool.** Each `<n>` caps its own run; the load hold and the places of each listed machine
  count every run.
- **The locks follow the session's roadmap.** The run line names the roadmap (and the round) of a named or
  round run, so the stop, hand-off and subagent locks judge only that run.
- **Ids across roadmaps.** `after:` takes a bare id or `<roadmap>/<id>`; an unknown roadmap or an id it
  lacks blocks the line with the reason; an id on two roadmaps is blocked on both, naming the other.
- **The readers that tick or count an item done read every roadmap:** `tick-roadmap` ticks the file that
  holds the line, the archive file rule (ADR 0003) and the train's own-commit rule admit
  `openspec/roadmaps/<name>.md` as they admit `openspec/roadmap.md`, and `conduct-check` reads ticks from
  every roadmap.
- **`/devkit status`** prints one line per roadmap (name, done and total) before the board, when a named
  roadmap exists.
- **The record** `ADR [multi-roadmaps]` (proposed, owner-approved with this plan) amends ADR 0003, ADR
  0010 decision 2 and ADR 0013 decisions 3 and 4; its entry joins the `ADRs:` line of
  `openspec/config.yaml`.

No **BREAKING** change: a repository without `openspec/roadmaps/` behaves as before (AC-14).

### Non-goals

- How sessions are opened (tickets, `devkit-session`, starts on a typed turn): item
  `roadmap-run-opens-sessions`.
- Moving the default roadmap's items into named ones: item `split-roadmaps`.
- The session-start `[devkit] Roadmap:` line, the draft and the CompozyOS `devkit-roadmap` loop
  (`compozy-start` keeps reading the default roadmap and today's word); one session running two
  roadmaps; a project slice choosing a named roadmap.
- A board per named roadmap: the blocks of `/devkit status` stay the default roadmap's; a named
  roadmap's open changes keep showing in its "outside the roadmap" block.
- The train's and `release-merge.mjs`'s resolution by rule of a tick conflict (delivery-train D-6) stays on
  `openspec/roadmap.md`: two archives ticking neighbouring lines of one named roadmap leave the train as
  any other conflict does. Flagged for a follow-up item, not widened here.

## Acceptance criteria

- AC-1 `named-roadmap-runs-alone`: with `openspec/roadmap.md` and `openspec/roadmaps/alpha.md` each holding a ready item, `/devkit roadmap alpha` starts only the item of `alpha`, and `/devkit roadmap` with no name starts only the item of the default roadmap.
- AC-2 `round-run`: `/devkit roadmap alpha round 2` starts only items of `## Round 2: ...` of `alpha`; an item of another round is never started, and an item of round 2 whose `after:` points outside the round waits until that dependency is archived. `round <k>` also works on the default roadmap.
- AC-3 `round-and-places`: `/devkit roadmap alpha round 2 3` runs up to 3 changes of that round at once; `/devkit roadmap alpha 2` runs up to 2 changes of the whole roadmap at once.
- AC-4 `stop-one-roadmap`: with runs of `alpha` and of the default roadmap under way, `/devkit roadmap alpha stop` stops the `alpha` run and leaves the default run's file unchanged.
- AC-5 `run-file-per-roadmap`: a run of `alpha` writes `<git-common-dir>/devkit/roadmap-run-alpha.json` under the lock `roadmap-run-alpha.lock`; a run of the default roadmap still writes `roadmap-run.json` under `roadmap-run.lock`; neither file is committed.
- AC-6 `shared-pool`: with the load above `load_limit`, starts of both runs are held; with a `machines` setting giving a machine 2 places and each run asking 2, at most 2 changes of the two runs together occupy that machine.
- AC-7 `status-lists-every-roadmap`: `/devkit status` prints one line per roadmap, `default` first, then the named roadmaps by name, each with its name and its done and total item counts; an invalid roadmap file name is listed as invalid.
- AC-8 `cross-roadmap-after`: an item with `after: default/x` waits until change `x` is archived and then may start; `after: beta/x` with no `beta` roadmap, or with `x` not in `beta`, shows the line blocked with the reason and never starts it.
- AC-9 `duplicate-id-blocked`: an id on lines of two roadmaps is shown blocked on both, each naming the other roadmap, and no run starts it.
- AC-10 `unknown-name-or-round`: `/devkit roadmap nosuch` writes no run file and replies with the existing roadmap names; `/devkit roadmap alpha round 9` with no round 9 replies with the round labels of `alpha`.
- AC-11 `hooks-follow-the-roadmap`: the stop hook of a session running `alpha` holds it on `alpha`'s open changes only, and a session running the default roadmap is not held by `alpha`'s run.
- AC-12 `tick-in-named-roadmap`: after the archive of a change listed in `openspec/roadmaps/alpha.md`, the `tick-roadmap` step ticks its line in that file, and the archive pull request's allowlist accepts that edit.
- AC-13 `project-slice-default`: a `/devkit project` slice still appends its rounds to `openspec/roadmap.md` only.
- AC-14 `default-unchanged`: a repository with only `openspec/roadmap.md` behaves as before the change: same run file, same replies to `/devkit roadmap`, `/devkit roadmap <n>` and `/devkit roadmap stop`, and the existing roadmap tests pass.

## Capabilities

### New Capabilities

None: named roadmaps extend the existing roadmap capability.

### Modified Capabilities

- `roadmap-coordination`: named roadmaps, the command's name and round, the round label's one form, the
  round run, one run file per roadmap, the loop's commands on the run they name, the shared pool, cross-roadmap `after:`, duplicate ids, the status lines, the slice on the
  default roadmap (all ADDED).
- `coordination-locks`: the run line names the roadmap and the round (MODIFIED "A roadmap run is known
  from the session's own record"); the locks judge only the session's roadmap (ADDED).
- `change-delivery`: `tick-roadmap` ticks the roadmap file that holds the line, and the archive file rule
  admits named roadmap files (ADDED).
- `reviews-check`: the train's own commits may change a named roadmap file (MODIFIED "The train's own
  commits change only releases, the roadmap and its record").

## Impact

- **devkit-openspec hooks** (`plugins/openspec/hooks/`): `guard.mjs` (the one reader of every roadmap, the
  run line), `run-file.mjs` (a file and lock per roadmap), `roadmap-loop.mjs` (command, round, run,
  locks, status), `change-loop.mjs` (run-file readers, message table), `deliver-check.mjs` (tick, archive
  rule, train rule), `conduct-check.mjs` (ticks of every roadmap), `status-line.mjs` (coordinator of any
  run).
- **devkit-openspec skills**: `skills/devkit/SKILL.md` (description, hint, Roadmap, Status),
  `skills/ship-change/SKILL.md` (`tick-roadmap`, `open-archive-pr`), `skills/devkit/templates/config.yaml`.
- **Repository**: `openspec/config.yaml`, `docs/openspec-flow.md`, `plugins/openspec/README.md`,
  `docs/catalog.md` (regenerated), `scripts/test-map.json`, one new test file.
- **Other packs**: none.
- **Dependencies**: ADR 0013, 0020, 0021 (delivered); the sibling `test-map-hub-links`, which also edits
  `scripts/test-map.json`, is already merged on `main` (train 21), so no order is needed (design, Dependencies).

## Exit criteria

`node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`,
`python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`claude plugin validate .` and `openspec validate multi-roadmaps --strict` exit 0; the train's whole
suite runs at the merge.

## Decisions cited

ADR 0003, ADR 0010 (decision 2), ADR 0013 (decisions 3, 4), ADR 0014, ADR 0020 (decisions 2, 3, 5),
ADR 0021 (decisions 2, 4, 6), ADR 0022, ADR 0034, ADR 0036, and `ADR [multi-roadmaps]` (this change's,
listed in [decisions.md](decisions.md)). Open decisions inherited: none (the repository keeps no
open-decisions log; requirements.md has no open escalation).

## Release rule

The change carries [release.md](release.md). No task bumps a version, edits a CHANGELOG line or a CI pin,
or numbers the record: the delivery does that once, at the merge (ADR 0034).
