<!-- devkit-stage requirements result=passed attempt=1 commit=129ed55dc1a170c1ddae03980884ca8e33054a81 -->
# Requirements

## Request

> slow-files-split-2 (after: fast-suite) — the direct tier of a change on `change-loop.mjs` (`node scripts/test-suite.mjs --own-files --direct`) took 394.9 s beside another gate, against the 120 s that fast-suite's AC-3 asked, because a run cannot end before its largest selected file (fast-suite's `proof/gate-pair.txt`, task 3.9): `change-loop-compozy` 383 s, `change-loop-declared` 342 s, `change-loop-remote-state` 324 s and `change-loop-remote` 295 s. Split those four files of `plugins/openspec/hooks/` at their section headings into `<name>-<part>.test.mjs` parts of at most 120 s each, with shared helpers in `<name>-fixtures.mjs`, the same test names and the same test count, and update `scripts/test-map.json` (`files`, `slow` and `direct`) and the tests that pin the split stems, so that the direct tier of a change on `change-loop.mjs` gets near 150 to 180 s, measured the same way as fast-suite's `proof/gate-pair.txt`.

## Classification

domain=process type=feature flags=[] (confirmed: tests only, no behaviour changes)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Only the four files are split: `plugins/openspec/hooks/change-loop-compozy.test.mjs`, `change-loop-declared.test.mjs`, `change-loop-remote-state.test.mjs` and `change-loop-remote.test.mjs`; `change-loop-guard-modes.test.mjs` is not split here.
- The part of `change-loop-compozy.test.mjs` that holds the pin test `change-loop docs: the design records the answers` keeps the file name `change-loop-compozy.test.mjs`, so `openspec/specs/reviews-check/spec.md`, ADRs 0027 and 0030 and `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` need no edit; the other parts get new names `change-loop-compozy-<part>.test.mjs`. If the roadmap line or a test makes that impossible: move the pin, add a `MODIFIED` delta of `reviews-check` that changes only the file name, leave accepted ADRs as they are, add no ADR, first check that no accepted ADR links the old path, and check that `devkit-lite` still fits.
- Parts of the other three files are named `<name>-<part>.test.mjs`; shared helpers live in `<name>-fixtures.mjs` modules (`plugins/openspec/hooks/change-loop-fixtures.mjs` and `change-loop-remote-fixtures.mjs` exist).
- A section that alone takes more than 120 s is cut between two tests under a new subheading; no test is renamed and no test body changes.
- The sentences of `CONTRIBUTING.md` that name the split files or state counts are updated where they stop being true; comments elsewhere that state a fact about the current tree are updated too.
- `openspec/config.yaml` `devkit.delivery.live` names the parts that read the live documents.
- The release note lists `packs: []`.
- No new ADR; ADR 0037 stays as written.
- Because the change adds `*-fixtures.mjs` modules, the whole suite runs twice before the first review round (`CONTRIBUTING.md:56`): once with no `TMPDIR` override and once with the session's own `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set, each alone, under the whole-suite lock, with a low load.
- `CLAUDE.md` is not edited; if the direct tier's stated minutes there move, it is reported as an owner pending item.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `parts-under-two-minutes` — every part of the four files, run alone on an idle machine on the fake git (`node scripts/test-suite.mjs <part>`), takes at most 120 s, and the evidence states the measured seconds of every part.
- AC-2 `same-tests-per-file` — for each of the four original files, the sorted test names of its parts equal the sorted test names of the file at the base and the counts are equal; the evidence holds one proof row per original file.
- AC-3 `map-names-the-parts` — `scripts/test-map.json` (`files`, `slow`, `direct`), the tests that pin the split stems and `openspec/config.yaml` `devkit.delivery.live` name the parts, and `node scripts/test-suite.mjs --own-files` passes.
- AC-4 `direct-pair-measured` — the direct pair is measured as `openspec/changes/archive/2026-11-29-fast-suite/proof/gate-pair.txt` did (two `--own-files --direct` runs of probe worktrees, 2 s apart, under the whole-suite lock, fake git, load recorded before and after), and the evidence records the seconds and the largest selected file; a figure above 180 s does not block and becomes a roadmap follow-up line.
- AC-5 `no-behaviour-change` — no behaviour changes: no product script changes and no test is renamed, removed or has its body changed; only tests are moved, shared helpers extracted and the names that point at them updated.

## Out of scope

- Splitting `change-loop-guard-modes.test.mjs` or any file other than the four.
- Changing the runner, the git seam or the direct tier's selection rules.
- Making the direct pair meet a number (it is recorded, not a gate).

## Answered by triage

1. [scope] Are only the four files split? → Only the four named files; `change-loop-guard-modes` is not among them (source: `openspec/roadmaps/suite.md:7`)
2. [edges] How are the same names and count proven, and are real-git runs required? → The sorted test names before and after are equal; a change's own gates run on the fake git (source: `CONTRIBUTING.md:48`)
3. [project rules] Is `devkit.delivery.live` updated? → Yes: a test requires every file of `delivery.live` to exist and be in the map's `slow` list (source: `plugins/openspec/hooks/guard.test.mjs:2218`)
4. [scope] Are comments naming the old files updated? → Yes, those that state a fact about the current tree (source: `openspec/config.yaml:58`)
5. [project rules] Is a whole-suite run needed? → The gates are selective, and a change to a fixtures module also runs the whole suite twice before its first review round (source: `CONTRIBUTING.md:56`)

## Questions asked

Asked to the coordinator session, which answers for the owner on the owner's standing delegation.

1. [end effect] How is "at most 120 s" measured? → Each part alone, idle machine, fake git; under load only the general limit applies; the plan states each part's number.
2. [end effect] Does "near 150 to 180 s" block? → No: the pair is measured as `gate-pair.txt` did, recorded with the largest selected file; above 180 s becomes a roadmap follow-up. Only the four files are split.
3. [project rules] What about the spec, the ADRs and the test that name `change-loop-compozy.test.mjs`? → Keep the original name for the part that holds the pinned test; fall back to moving the pin with a name-only delta only if impossible.
4. [project rules] Release note? → `packs: []`.
5. [edges] A section over 120 s? → Cut between two tests with a subheading, no test renamed, no test body changed. The proof asserts equal test counts per original file, as its own row.
