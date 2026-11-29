<!-- devkit-stage proposal result=passed attempt=1 commit=33b37354fa9fbbffc92394981ed59a5911fd861c -->
# Proposal

Change: `split-roadmaps` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a (source:
[requirements.md](requirements.md); the how is in [tasks.md](tasks.md), devkit-lite has no design
stage). Plan base: the branch at `33b37354`, opened on `origin/main` at `e0d0fc00`. The branch carries
`multi-roadmaps` only after task 1.1 merges it (its code is on `origin/multi-roadmaps`, not on `main`).

## Why

`openspec/roadmap.md` holds 68 rounds of which 11 lines are open, mixed with dozens of done rounds and
held in order by a hand-written note ("Order of the remaining work") that only the owner keeps true.
Once `multi-roadmaps` lets a repository hold named roadmaps, each run on its own (`ADR [multi-roadmaps]`,
amending ADR 0013 decision 4), the open work can live in one roadmap per front, so the owner runs a
front (`/devkit roadmap suite`) instead of reading the note to pick lines by hand.

## What Changes

- New files `openspec/roadmaps/<front>.md`, one per front that receives at least one open line, among
  `coordinator`, `train`, `suite`, `setup`, `panels`, `compozy` and `loose`. Each starts with a
  `# Roadmap: <front>` line, then copies of the source rounds' headings (`## Round <label>: <title>`,
  byte for byte) in the order of the default file, each followed by its moved lines, byte for byte
  (text and `after:` list). At the plan base the placement (after the final merge of `main`) gives five files: `coordinator`, `train`,
  `suite`, `panels` and `compozy`; `setup` and `loose` receive no line and get no file. The
  line-by-line placement and the rule for a line opened on `main` later are in tasks.md 2.1.
- `openspec/roadmap.md`: the note at the top (lines 3 to 21 at the plan base) is replaced by one
  sentence; every moved line leaves it; a round heading whose every line moved leaves it; every ticked
  line, every round that keeps a line, every heading that was already empty and every prose paragraph
  between rounds stays byte for byte.
- Two open lines stay in the default roadmap: `jira-entry-live` under `## Round 20b: live proof of the
  Jira entry` (the test "jira-entry AC-10 ..." of `change-loop-remote-state.test.mjs` reads it there),
  and `split-roadmaps` under Round 29, so this change's own archive ticks it there.
- Placement is re-applied at every merge of the base (task 3.2): a line ticked on `main` stays ticked
  in the default roadmap; a line opened on `main` moves by the rule.

Non-goals: no change to any code, test, skill, schema, ADR, `docs/coordination-design.md`,
`openspec/config.yaml` or `scripts/test-map.json` (no script or test is added or moved, so the map's
rule of `CLAUDE.md` does not apply); no rule on where later follow-up lines are written, and not the
slice check of `multi-roadmaps` R-6 (requirements Q8); no edit of the prose paragraphs of the default
file other than the note, even where they name a round that moves (they are history).

## Acceptance criteria

- AC-1: Every open line (`- [ ]`) of the default roadmap at the final base merge moves to exactly one named roadmap, except the two kept lines of AC-3; `listRoadmaps` on the repository root reports no invalid roadmap and no id on two roadmaps.
- AC-2: Each moved line is byte-identical to its line on the base, sits under a copy of its source round's heading, and its named file follows the default file's round order.
- AC-3: `jira-entry-live` stays in the default roadmap under `## Round 20b: live proof of the Jira entry`, after `## Round 20: the Jira entry` (the test of the Jira entry's live-proof follow-up in `change-loop-remote-state.test.mjs`, line 381), and `split-roadmaps` stays in the default roadmap's Round 29, so its own archive ticks it there.
- AC-4: Every ticked line and every round that keeps a ticked line stays in `openspec/roadmap.md` unchanged; a round heading whose every line moved is removed from it; headings that were already empty before the change stay.
- AC-5: The "Order of the remaining work" note at the top of `openspec/roadmap.md` is gone; in its place one sentence says the open work lives in the named roadmaps under `openspec/roadmaps/` and this file keeps the done rounds.
- AC-6: The tests that read the live roadmap pass on the branch: `change-loop-remote-state.test.mjs`, `change-loop-compozy.test.mjs`, `change-loop-post-merge.test.mjs` (the post-merge-validate test, split out of `change-loop.test.mjs` on `main`), `guard.test.mjs` and `change-loop-declared.test.mjs`, run by name in the gate.
- AC-7: `node plugins/openspec/hooks/roadmap-loop.mjs status` on the branch lists the default roadmap and each named roadmap with its done and total counts.

## Capabilities

No capability spec changes: the change only applies, to this repository's own roadmap documents, the
behaviour `multi-roadmaps` specifies (its delta of `roadmap-coordination`, "A repository holds named
roadmaps beside the default one", "A dependency may name another roadmap", "An id on two roadmaps is
blocked on both", "The status command lists every roadmap"; and of `change-delivery`, "The roadmap
tick goes to the roadmap file that lists the change"). The change's `.openspec.yaml` sets
`skip_specs: true`.

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

- **Repository documents**: `openspec/roadmap.md` (edited), `openspec/roadmaps/<front>.md` (new). No
  file under `plugins/`, `scripts/` or `docs/` changes; `scripts/test-map.json` is unchanged.
- **Tests**: none changes. Six tests read the live default roadmap or the config rule on it (tasks.md
  2.3 names each with its invariant); every line and round they read stays in the default file. The
  gates run their five files by name, because `scripts/test-map.json` maps `openspec/roadmap.md` to
  `guard.test.mjs` only and a file under `openspec/roadmaps/` selects no test (ADR 0036).
- **Packs**: none; [release.md](release.md) says `packs: []`.
- **Dependencies**: `multi-roadmaps` (its named-roadmap reader, `listRoadmaps`, bare `after:` ids
  resolved in every roadmap, the per-roadmap status rows and the tick of a named roadmap file). Until it
  is on `main`, a named roadmap file is an unread file and an archive that ticks a moved line would not
  find it; so the pull request opens only after `multi-roadmaps` is on `main` (requirements,
  Assumptions), and task 3.1 merges the base once more at that point.

## Exit criteria

`node scripts/test-suite.mjs` on the five files of AC-6 by name,
`node scripts/test-suite.mjs --own-files --concurrency=2`, `python3 scripts/check.py`,
`openspec validate split-roadmaps --type change --strict`, the placement check and the
`listRoadmaps` check of tasks.md exit 0 after the final base merge; the train runs the whole suite.

## Decisions cited

ADR 0003 (the archive pull request's file rule, which `ADR [multi-roadmaps]` extends to named
roadmap files), ADR 0013 (decision 4, one run's bookkeeping, amended by `ADR [multi-roadmaps]`),
ADR 0034 (the release note), ADR 0036 (the gate runs the tests the change's own files map to), and
`ADR [multi-roadmaps]` (`docs/adr/multi-roadmaps.md` on `origin/multi-roadmaps`, numbered at that
change's merge). Open decisions inherited: none (the repository keeps no open-decisions log;
requirements.md has no open question).
