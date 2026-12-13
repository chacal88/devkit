<!-- devkit-stage requirements result=passed attempt=1 commit=c49e52b2806cea2e741c6787093f51981ab86f3e -->
# Requirements

## Request

> specs-strict-map-every-spec: scripts/test-map.json maps 15 of the 29 canonical specs to plugins/openspec/hooks/specs-strict.test.mjs, so a long requirement added to one of the other 14, or to a new spec, is caught only by a whole-suite run; map every spec under openspec/specs/ to that test and pin that none is left out.

Classification: domain=process type=feature flags=[] (confirmed by the roadmap line and the files)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- On `origin/main` at `9e941496`: `openspec/specs/` holds 29 folders with a `spec.md`, and `scripts/test-map.json` has 15 exact keys `openspec/specs/<capability>/spec.md` under `files`, each listing only `plugins/openspec/hooks/specs-strict.test.mjs`.
- The 15 exact keys are replaced by one folder key `files["openspec/specs/"]` listing only `plugins/openspec/hooks/specs-strict.test.mjs`, so a new spec needs no map edit.
- AMBIGUOUS: where the pin test lives: (a) a case in `plugins/openspec/hooks/specs-strict.test.mjs`, with that file added to `files["scripts/test-map.json"]` | (b) a case in one of the tests an edit of `scripts/test-map.json` already selects, with that file added to the spec key; the planner resolves.
- Scope widened after the grill by the owner's decision, relayed by the coordinator of the round: the change keeps its id and also delivers six open roadmap lines. The coordinator's message says: `scope change by the owner's decision, your change becomes the package of open lines on scripts/test-map.json and the planner's text` and `add them to requirements.md as further acceptance criteria (leave ## Request as it is), then one plan, one gate set, one review for all. If one of them turns out not small, drop it from the package and tell me which.` The lines: `ship-change-skill-reader-map`, `nested-run-root-macos-tmpdir`, `plan-tmpdir-folder-created`, `plan-rules-not-code` (openspec/roadmaps/suite.md); `plan-names-not-line-numbers`, `evidence-writer-isolated-worktree` (openspec/roadmaps/coordinator.md). Each line's full text there is part of its criterion. This assumption replaces the out-of-scope items below where they disagree.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `every-spec-selects-strict` — for every `openspec/specs/<capability>/spec.md` of the repository, and for the spec of a capability that does not exist yet, the selection of `--own-files` over the repository's map holds `plugins/openspec/hooks/specs-strict.test.mjs`.
- AC-2 `pin-names-the-left-out-spec` — a test of the suite fails and names the spec when a canonical spec no longer selects `specs-strict.test.mjs` (the folder key removed, or an exact key of that spec that lists other tests only), and an edit of `scripts/test-map.json` selects that test.
- AC-3 `no-other-selection-change` — the 15 specs mapped today select what they selected before, and no behaviour of `scripts/test-suite.mjs` changes.
- AC-4 `ship-change-skill-readers-selected` — `files["plugins/openspec/skills/ship-change/SKILL.md"]` of `scripts/test-map.json` lists `plugins/openspec/hooks/guard.test.mjs`, and a test of the suite fails when a suite test reads that skill (by its path, its two quoted parts, a call on its name, or a call of the exported helper `shipSkill(`) and the key leaves it out (line `ship-change-skill-reader-map`).
- AC-5 `no-macos-short-folder-claim` — the sentence of `CONTRIBUTING.md` on the nested run root and the short folder `plugins/core/agents/change-planner.md` names are true on macOS and Linux: a named folder has a real path within the 11 bytes on both, or the text says no such folder exists under `/var/tmp` on macOS (line `nested-run-root-macos-tmpdir`).
- AC-6 `planner-creates-the-tmpdir` — the `TMPDIR` sentence of `plugins/core/agents/change-planner.md` and its kit copies says the plan creates the folder before the command, pinned by the existing test (line `plan-tmpdir-folder-created`).
- AC-7 `planner-asks-rules-not-code` — the planner's text and its kit copy ask for a predicate as a rule with its test rows, odd inputs included, not as a code block, and a test asserts the text says so (line `plan-rules-not-code`).
- AC-8 `plan-names-edits-not-lines` — the tasks rules of `openspec/config.yaml` say a plan names an edit by `file#function`, message key or test name, never by line number (line `plan-names-not-line-numbers`).
- AC-9 `evidence-writer-shell-route` — the evidence writer's brief carries the shell route to the one path `evidence.md` for a session isolated in another worktree, with a test (line `evidence-writer-isolated-worktree`).

## Out of scope

- The text of any canonical spec, `scripts/test-suite.mjs`, and every other key of `scripts/test-map.json` but the ones the pin needs.
- A spec delta and an ADR.

### Answered by triage

1. [scope] May the mapping be one folder key `openspec/specs/`, or must each spec have an exact key? → A folder key is allowed; no rule asks an exact key per spec, and a folder key covers a new spec with no map edit (source: `scripts/test-suite.mjs:117-124`)
2. [edges] Does a test or document pin one of the 15 exact spec keys or their count? → No live one does; the folder key meets the document-key and empty-list pins (source: `plugins/openspec/hooks/test-suite.test.mjs:1515-1526`)
3. [project rules] Is a spec delta or an ADR needed? → Neither: the test-suite capability has no requirement on which paths the map covers, so `skip_specs: true` (source: `plugins/openspec/schemas/devkit-lite/schema.yaml:84-90`)
