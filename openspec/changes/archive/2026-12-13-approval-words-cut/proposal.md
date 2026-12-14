<!-- devkit-stage proposal result=passed attempt=1 commit=6f1de1bbb7271cec0818c3b03e3e3f8e11dd7883 -->
# Proposal

Change: `approval-words-cut` · Date: 2026-12-13 · Owner: the coordinator, as the owner's delegate · PRD / tech
spec: n/a ([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md), the spec deltas
[compozy-driver](specs/compozy-driver/spec.md), [change-delivery](specs/change-delivery/spec.md),
[verdict-files](specs/verdict-files/spec.md) and [test-suite](specs/test-suite/spec.md)). Script: `devkit-lite`
(no `design.md`: the how is in `tasks.md`, H-1 to H-4). The change delivers its own roadmap line and, by the owner's
decision of 2026-12-13, three more: `review-round-limit-record` and `delta-strict-canonical-length`
(`openspec/roadmaps/coordinator.md`) and `gate-proof-path-edges` (`openspec/roadmaps/suite.md`), one phase each.

## Why

Four small defects found by recent reviews and archives. `record-approval` cuts the owner's words at 200 characters
without saying so, so `approval.md` can quote a sentence the owner never wrote whole. After the second review round
failed, a committed fix makes the verdicts stale and the loop hands the next round as round 1 of 2, so the round limit
of ADR 0032 decision 3 is lost and `declare review-round` is refused. A spec delta that modifies a requirement passes
`openspec validate --strict`, while the canonical spec it produces at the archive can fail the strict length limit,
seen only on the archive pull request. The gate proof's path filter keeps a home folder followed by dots or inside a
`file://<host>/` URL, writes the root before a sentence's period as `..`, and no test pins the environment
`runGate` reads the machine folders from.

## What Changes

- **Phase 1, the approval words** (`plugins/openspec/hooks/change-loop.mjs`, `recordApproval`): words longer than 200
  characters, counted after white space is collapsed and trimmed (the way the cut counts them today), are refused
  before anything is read or written, with a message naming 200 and the length; words of 200 or fewer are written
  whole. The `ask_approval` prompt of both `devkit-change` loop files says the words hold at most 200 characters.
  `record-mockup` keeps its cut.
- **Phase 2, the review round limit across a fix** (`plugins/openspec/hooks/deliver-check.mjs`, `nextStep`): the
  `stop-review-deadlock` row also holds when the rejecting verdict went stale after a later commit: at the round limit
  (2 plus the rounds the owner authorized) the loop hands no further round until `declare review-round` records the
  owner's words, which it already accepts at that deadlock and already records in `declared.json`. Below the limit,
  and for stale approvals, nothing changes. `docs/openspec-flow.md` says so.
- **Phase 3, a modified requirement checked against the canonical spec**
  (`plugins/openspec/hooks/specs-strict.test.mjs`, `scripts/test-map.json`): a test puts each requirement an open
  change's delta modifies in place of its canonical requirement (under its new name when the delta renames it), in a
  temporary copy, and runs
  `openspec validate --specs --strict` on the copy; a new map key `openspec/changes/` selects that test file, so every
  change's own gate runs it.
- **Phase 4, the gate proof's path edges** (`change-loop.mjs`, `folderStarts`, `SENTENCE_DOT`, `sharedLine`): a
  machine folder followed by a run of dots, or right after `file://<host>`, is still a machine folder and its line is
  dropped; the root right before a sentence's period is written `.`. A `run-gate` test whose environment alone names
  the folder pins that `runGate` hands the run's environment to `machineFolders`.

Non-goals (requirements.md, Out of scope): the cut of `record-mockup` words, of request-file approval answers and of
the review input's `args.owner.words`; the resolution review's deadlock (`stop-review-deadlock` with `resolution`,
`deliver-check.mjs` after the code review's rows), which keeps its rule; the stage walk's attempt ceiling; any new ADR.

## Acceptance criteria

- AC-1: `record-approval` with 201 characters of words exits non-zero with a message that holds 200 and 201, and `approval.md` is absent or unchanged.
- AC-2: `record-approval` with 200 characters of words writes all of them into `approval.md`, and a call that follows a refused longer one is accepted.
- AC-3: the compozy `ask_approval` prompt tells the owner that the words hold at most 200 characters.
- AC-4: `declare review-round` keeps the round count across a fix committed after the second round failed: the loop hands no further round without the owner's words, and records them (line `review-round-limit-record`).
- AC-5: the change's own gate fails, with a test, when a requirement the delta modifies would exceed the strict length limit once applied to the canonical spec (line `delta-strict-canonical-length`).
- AC-6: the proof line written by `change-loop.mjs#sharedLine` drops a home folder followed by a run of dots and one in a `file://<host>/` URL and writes the repository root before a sentence's period as `.`, each with a row of the helper test (line `gate-proof-path-edges`).
- AC-7: a `run-gate` test whose env alone names the folder pins that `runGate` hands the run's env to `machineFolders` (line `gate-proof-path-edges`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `compozy-driver`: one ADDED requirement, "The plan approval's record step refuses words over 200 characters"
  (AC-1 to AC-3), and the requirement "The gate's proof lines hold no path of the machine" MODIFIED with four new
  scenarios (AC-6, AC-7).
- `change-delivery`: "The review round limit is two plus the rounds the owner authorized" MODIFIED: a rejection gone
  stale after a fix still stops at the limit (AC-4).
- `verdict-files`: "A verdict neither approved nor declined goes stale after a commit outside the review record"
  MODIFIED: its scenario "A plan fix after the round-2 stop" now stops for the owner instead of opening round 1 (AC-4).
- `test-suite`: one ADDED requirement, "A change's modified requirements pass the strict validation once applied"
  (AC-5).

## Impact

- devkit-openspec: `change-loop.mjs` (`recordApproval`, `wordsOf` through one shared collapse helper,
  `folderStarts`, `SENTENCE_DOT`, `sharedLine`) and `deliver-check.mjs` (`nextStep`). Released as a patch.
- devkit-compozy: the `ask_approval` prompt of `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml`.
  Released as a patch.
- Repository: `.compozy/loops/devkit-change/loop.yaml` and its digest in `.compozy/kit-manifest.json`; one key in
  `scripts/test-map.json`; `docs/openspec-flow.md`; tests in `change-loop-compozy-record.test.mjs`,
  `loop-templates.test.mjs`, `deliver-check-records.test.mjs`, `deliver-check-items.test.mjs`,
  `deliver-check-archive-review-fix.test.mjs`, `change-loop-declared-rounds.test.mjs` and `specs-strict.test.mjs`.
  With the new map key every change's `--own-files` run selects `specs-strict.test.mjs`, which runs the real
  `openspec` CLI once per open change that modifies a requirement.
- Behaviour a person sees: after a fix committed past a failed round 2 the change waits for the owner's word instead
  of starting a new round 1; this replaces the scenario "A plan fix after the round-2 stop" of `verdict-files` and
  the resume rule of the tests the phase-2 tasks name.

Dependencies: none open; the roadmap line's `after: overlap-mediator-adr` and the absorbed lines' `after:` items are on
`main` (`9e941496`, train 136). Decisions cited: ADR 0024 (CompozyOS runs the short loop; the kit's record steps),
ADR 0032 decision 3 (after the second round the deadlock stays until the owner authorizes one more round, recorded
from the owner's words), ADR 0034 (the release note, read at the merge), ADR 0036 (the change runs the tests its own
files map to) and ADR 0052 (the short script's plan approval, its `record-approval`). Open decisions inherited: none.

Exit criteria: the evidence gate of `tasks.md` (task 5.4), `node scripts/test-suite.mjs --own-files`, passes as its
own `pass` row in `evidence.md`; the cheap checks of task 5.2, each run alone, pass as their own rows; the real run of
task 2.6 is in `evidence.md` before the first review round.
