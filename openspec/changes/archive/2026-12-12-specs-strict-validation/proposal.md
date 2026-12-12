<!-- devkit-stage proposal result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Proposal

Change: `specs-strict-validation` · Date: 2026-12-10 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([requirements.md](requirements.md), [design.md](design.md), [tasks.md](tasks.md), [release.md](release.md);
declared by the retro of `auto-merge-requirement-openspec-only`, 2026-12-08). Plan base: `88c6e65b` on
`main`; the branch is at `49157ee5` (the open commit). Script: `devkit-lite`.

## Why

`openspec validate --specs --strict` (the pinned CLI 2.0.0, `npx --no-install openspec`) exits 1 on `main`
at `88c6e65b`: 15 of the 29 canonical specs fail on 44 warnings, every one "Requirement text is very long
(>500 characters)", so no change can use the strict run as a gate. The roadmap line's count (36 warnings
in 12 specs at `fa3f560d`) is stale; the 44 below were measured at `88c6e65b`, with no error and no other
warning. Splitting each long requirement into requirements that each state one behaviour clears them,
and a test keeps the strict run green.

## What Changes

- The 44 long requirements of the table below are split, in their canonical specs
  `openspec/specs/<capability>/spec.md`, into 135 requirements that each state one behaviour, each body at
  most 463 characters (two above 450, none above 500), each with `SHALL`; every one of the 2,322 existing
  scenarios of the 15 specs stays word for word, and each of the 413 scenarios of the 44 split
  requirements sits under exactly one new requirement. The split of each requirement is in `design.md` ("The splits") and, as the record the
  archive applies, in this change's deltas `specs/<capability>/spec.md` (`REMOVED` under the old header,
  `ADDED` under each new one).
- Two new requirements own no existing scenario, so each gets one scenario that restates its own clause
  of the old text and nothing more (design D-4): `change-coordination` "The conflicts the release step's
  masked merge resolves" and `coordination-locks` "A conducted roadmap run's stop is judged by its
  sessions' rules".
- Citations of a split header are moved to the new header that holds the cited rule (design D-5): inside
  the split texts; in one requirement that is not split, `coordination-locks` "The run's session holding
  the train's claim stops as a tick's does" (a `MODIFIED` whose only change is the quoted header, its body
  staying at 500 characters); and in two comment lines of tests. ADRs 0046 and 0047 are not edited: the
  new headers that hold the rules they cite start with the old header's words.
- A new test, `plugins/openspec/hooks/specs-strict.test.mjs`, runs `openspec validate --specs --strict` at
  the repository root and fails, with the CLI's output, unless it exits 0. `scripts/test-map.json` maps
  each of the 15 spec files to it, so an edit of one of them runs it under `--own-files`.
- The pin `coordinator-loop-fixes AC-14 T87` in `plugins/openspec/hooks/change-loop-declared-ends.test.mjs`
  reads the union sentence from the new requirement that holds it, "Whether a change is archived on the
  default branch is read from every source", the same assertion on the same sentence.

Non-goals (requirements.md, Out of scope): no change to what a requirement says; no change to the CLI, its
limit or its version; no edit of the 14 specs that pass, but for the one citation above; no mapping of
those 14 specs to the new test.

## Acceptance criteria

- AC-1: `openspec validate --specs --strict` exits 0 on the branch, with no warning; its output lines are in `proof/`.
- AC-2: Every one of the 44 requirements the plan lists is gone from the canonical specs after the change is applied, replaced by requirements of 500 characters or fewer; every scenario of each old requirement appears, unchanged, under exactly one new requirement.
- AC-3: The new test fails on `main` (exit 1, the 44 warnings) and passes on the branch.
- AC-4: The specs' own tests (the files that read a canonical spec) stay green, the pin edited where a header is split.

## The 44 warnings at `88c6e65b`

`npx --no-install openspec validate --specs --strict` at `88c6e65b`: exit 1, `Totals: 14 passed, 15 failed
(29 items)`, 44 lines `⚠ [WARNING] requirements[<index>]: Requirement text is very long (>500 characters)`.
The index is the CLI's, 0-based in the spec's order; the characters are the requirement's text before its
first `#### Scenario:`.

| # | Spec file | Index | Requirement | Chars |
|---|---|---|---|---|
| 1 | `openspec/specs/change-coordination/spec.md` | 0 | The devkit command reads its verb | 594 |
| 2 | `openspec/specs/change-coordination/spec.md` | 9 | From the implementation on, the step inside the stage goes to its role | 1343 |
| 3 | `openspec/specs/change-coordination/spec.md` | 12 | The loop does not repeat a stage that made no progress | 805 |
| 4 | `openspec/specs/change-coordination/spec.md` | 14 | The session waits on GitHub with no time limit | 535 |
| 5 | `openspec/specs/change-coordination/spec.md` | 16 | A change archived on the default branch is not unfinished | 608 |
| 6 | `openspec/specs/change-coordination/spec.md` | 26 | The loop stops at the budget between hand-offs | 552 |
| 7 | `openspec/specs/change-coordination/spec.md` | 47 | Every grill asks the triage agent first | 559 |
| 8 | `openspec/specs/change-coordination/spec.md` | 64 | The loop fetches the base branch before it judges a delivery step | 809 |
| 9 | `openspec/specs/change-coordination/spec.md` | 84 | The auto-merge step of a held refused commit runs before the build part | 996 |
| 10 | `openspec/specs/change-delivery/spec.md` | 0 | A change's own pull request | 617 |
| 11 | `openspec/specs/change-delivery/spec.md` | 5 | A merge commit is judged by what it brings into the branch | 664 |
| 12 | `openspec/specs/change-delivery/spec.md` | 12 | A merge of the base is judged by the change's own files | 562 |
| 13 | `openspec/specs/change-delivery/spec.md` | 14 | A plain commit on the branch keeps its rule | 940 |
| 14 | `openspec/specs/change-delivery/spec.md` | 47 | The commit agent writes the message from the staged diff | 678 |
| 15 | `openspec/specs/change-delivery/spec.md` | 50 | A caller's body with a missing label or no line is refused | 578 |
| 16 | `openspec/specs/change-delivery/spec.md` | 51 | A commit the commit agent refused holds the delivery checker | 1967 |
| 17 | `openspec/specs/change-stages/spec.md` | 9 | A plan stage is stale after a plan file changes, until the work starts | 893 |
| 18 | `openspec/specs/change-stages/spec.md` | 10 | Attempt ceilings and no progress stop the run | 790 |
| 19 | `openspec/specs/change-stages/spec.md` | 13 | After a merge the walk resumes at the retro | 638 |
| 20 | `openspec/specs/change-stages/spec.md` | 30 | The product-code gate follows the change's flow | 629 |
| 21 | `openspec/specs/change-state/spec.md` | 3 | The roadmap run file's facts weigh on the state | 501 |
| 22 | `openspec/specs/commit-attribution/spec.md` | 5 | A refusal after the commit leaves a marker the loop reads | 622 |
| 23 | `openspec/specs/compozy-driver/spec.md` | 22 | A grill answer closes the requirements stage only when asked | 701 |
| 24 | `openspec/specs/coordination-locks/spec.md` | 0 | A run is known from the session's own record | 731 |
| 25 | `openspec/specs/coordination-locks/spec.md` | 6 | A roadmap run is known from the session's own record | 1227 |
| 26 | `openspec/specs/coordination-locks/spec.md` | 7 | The roadmap coordinator does not end its turn while work is ready | 588 |
| 27 | `openspec/specs/coordination-locks/spec.md` | 8 | In a roadmap run a hand-off names its change | 715 |
| 28 | `openspec/specs/coordination-locks/spec.md` | 19 | A conducted run's sessions stop as its ticks need | 681 |
| 29 | `openspec/specs/delivery-train/spec.md` | 0 | The train is switched on by one setting | 553 |
| 30 | `openspec/specs/delivery-train/spec.md` | 16 | The train's pull request merges with a merge commit | 1368 |
| 31 | `openspec/specs/delivery-train/spec.md` | 32 | A failing row is set aside once the branch merged its base | 638 |
| 32 | `openspec/specs/delivery-train/spec.md` | 37 | The lists of names the record holds are bounded | 905 |
| 33 | `openspec/specs/delivery-train/spec.md` | 52 | A join that numbers an ADR states the number in the record's header | 909 |
| 34 | `openspec/specs/devkit-panel/spec.md` | 18 | The roadmap panel ends with who owes the next action | 535 |
| 35 | `openspec/specs/project-definition/spec.md` | 0 | The project command opens a slice | 580 |
| 36 | `openspec/specs/project-setup/spec.md` | 4 | The changes under way are listed before the schemas are replaced | 534 |
| 37 | `openspec/specs/project-setup/spec.md` | 10 | The setup asks for the project's test commands | 555 |
| 38 | `openspec/specs/reviews-check/spec.md` | 17 | The train's own commits change only releases, the roadmap and its record | 578 |
| 39 | `openspec/specs/roadmap-conductor/spec.md` | 31 | The tick's session that holds the train's claim opens the train's pull request | 609 |
| 40 | `openspec/specs/roadmap-coordination/spec.md` | 5 | Stopping a run lets each stage end | 501 |
| 41 | `openspec/specs/roadmap-coordination/spec.md` | 28 | The roadmap's decisions are judged from a freshly fetched base | 684 |
| 42 | `openspec/specs/roadmap-coordination/spec.md` | 49 | The JSON board lists the unfinished changes no roadmap lists | 723 |
| 43 | `openspec/specs/verdict-files/spec.md` | 1 | A commit of test files leaves the reviews it does not concern current | 545 |
| 44 | `openspec/specs/verdict-files/spec.md` | 2 | A rejected verdict goes stale after any commit outside the change's review record | 551 |

## Capabilities

### New Capabilities

None.

### Modified Capabilities

Each of these specs has its delta under `specs/<capability>/spec.md`; no behaviour of any of them changes.

- `change-coordination`: requirements 0, 9, 12, 14, 16, 26, 47, 64 and 84 split.
- `change-delivery`: requirements 0, 5, 12, 14, 47, 50 and 51 split.
- `change-stages`: requirements 9, 10, 13 and 30 split.
- `change-state`: requirement 3 split.
- `commit-attribution`: requirement 5 split.
- `compozy-driver`: requirement 22 split.
- `coordination-locks`: requirements 0, 6, 7, 8 and 19 split; requirement 25 cites the new header of 7.
- `delivery-train`: requirements 0, 16, 32, 37 and 52 split.
- `devkit-panel`: requirement 18 split.
- `project-definition`: requirement 0 split.
- `project-setup`: requirements 4 and 10 split.
- `reviews-check`: requirement 17 split.
- `roadmap-conductor`: requirement 31 split.
- `roadmap-coordination`: requirements 5, 28 and 49 split.
- `verdict-files`: requirements 1 and 2 split.

## Impact

- Canonical specs: the 15 files above, split by the change itself (design D-2: the deltas record the
  split, and the archive finds the canonical specs already in sync).
- Tests: one new file (`specs-strict.test.mjs`, fast, not in `slow`); `change-loop-declared-ends.test.mjs`
  (the T87 header literal and one comment line) and `change-loop-next.test.mjs` (one comment line).
  `scripts/test-map.json` gains 15 keys. No script, hook, agent, skill, schema or document changes.
- Release: no pack's shipped behaviour changes, so `release.md` reads `packs: []`.
- Exit criteria: the strict run exits 0; `openspec validate specs-strict-validation --type change --strict`
  passes; `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` pass, each its own
  `evidence.md` row.
- Decisions cited: ADR 0026 (the suite runs by file, each file in its own `TMPDIR`), ADR 0036 (a change
  runs the tests its own files map to; a mapped file under `openspec/` selects its tests, as
  `openspec/config.yaml` and `openspec/roadmap.md` do today), ADR 0034 (the release note), ADR 0046 and
  ADR 0047 (cite two of the split headers; not edited, D-5). No open decision is inherited and no ADR is
  written.
