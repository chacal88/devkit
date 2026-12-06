<!-- devkit-stage proposal result=passed attempt=1 commit=4717b94a2c85b04f4ef47e7b107d49dd2814caed -->
# Proposal

Change: `guard-adrs-line-pin-order` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line in `openspec/roadmaps/compozy.md`; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-5). Plan base: `4717b94a`
(the merge of `origin/main` `a2dc26d0` into this branch).

## Why

Two test pins of the `ADRs:` line of `openspec/config.yaml` still depend on where entries stand: the
guard pin "multi-roadmaps D-14 config" requires the round-29 entry directly after the multi-roadmaps
entry (`entries[at + 1]`), and the release-note AC-14 pin (`ADRS_LINE_TAIL`) requires the two
`release-at-merge` records to stand next to each other. Each later change that adds or moves an ADR
entry between them turns a test red on a merge without any rule changing, as `compozy-driver-gaps`'
merges of `main` found (2026-11-29).

## What Changes

- `plugins/openspec/hooks/guard.test.mjs`: the D-14 config pin moves into a helper of the test file,
  `assertD14Line(line)`, that finds the multi-roadmaps entry and the round-29 entry each by its
  number-or-slug and its leading words, anywhere on the line, and keeps their `amends` checks. The
  live test calls it on `openspec/config.yaml`. A new test runs it on sample lines: an extra entry
  between the two and one at the end, the two in reverse order and the unnumbered forms stay green;
  a line missing either entry, or whose round-29 entry no longer amends 0034, stays red.
- `plugins/openspec/hooks/release-note.test.mjs`: `ADRS_LINE_TAIL` (a regex anchored to the line's
  closing `)` with the pair adjacent) is replaced by a predicate, `adrsPairLinked(line)`, that finds
  the change's first record and its second record each by its number-or-slug and its leading words,
  anywhere on the line, and holds only when the first names the second as its amender and the second
  names the first. The existing sample test and the live config assertion call it. A new test runs it
  on sample lines with an extra record between the pair and one at the end (green), and with each
  pairing break of AC-2 (red).
- No product code, no ADR, no edit of the `ADRs:` line or of any other document; `scripts/test-map.json`
  is not edited (no test file is added or moved).

Non-goals: every other pin of the `ADRs:` line (the helper-conductor pin of `guard.test.mjs`, which
requires 0039 to 0044 in number order and already lets entries follow; the train-draft-boarding pin;
the `0030 ...` entry assertion of the AC-14 documents test), the line itself, the docs, any ADR.

## Acceptance criteria

- AC-1: the guard pin "multi-roadmaps D-14 config" finds both the multi-roadmaps entry and the round-29 entry (amends 0034) by name, each anywhere on the `ADRs:` line; an entry inserted between them, or after them, does not fail it.
- AC-2: the release-note AC-14 pin finds the change's two linked records by name, anywhere on the `ADRs:` line (not only at its end), and still fails when the first record stops naming the second as its amender or the second stops naming the first.
- AC-3: one test per pin proves the loosening: a sample `ADRs:` line with an extra entry in the middle and one at the end keeps the pin green, and the pairing breaks of AC-2 stay red.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change edits two test files and no behaviour of the packs; the change's `.openspec.yaml`
sets `skip_specs: true`.

## Impact

- `plugins/openspec/hooks/guard.test.mjs` (suite `guard`, also one of the map's `scanners`): one test
  reworded, one helper, one new test.
- `plugins/openspec/hooks/release-note.test.mjs` (suite `release-note`, in the map's `slow` list): one
  constant replaced by a predicate, two tests edited (the sample test and one assertion of the AC-14
  documents test), one new test.
- Packs: none released (`release.md`, `packs: []`).
- Dependencies: none open; `compozy-driver-gaps` (the roadmap line's `after:`) has merged, and the
  D-14 rewording of `roadmap-named-nits` is on the base.
- Decisions cited: ADR 0034 (the unnumbered `ADR [<slug>]` form both pins accept), ADR 0036 and
  ADR 0037 (the `--own-files` selection and its direct tier, the gates of `tasks.md`). Open decisions
  inherited: none.
- Exit criteria: `node scripts/test-suite.mjs --own-files --direct` (phase 1),
  `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` (phase 2), each touched test
  file alone, `openspec validate guard-adrs-line-pin-order --type change --strict`.
