<!-- devkit-stage proposal result=passed attempt=1 commit=38e20e34aae2250271fb69c7136d83ab74ac2800 -->
# Proposal

Change: `real-run-forced-failure-recipe` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line in `openspec/roadmaps/compozy.md`; rounds 2 and 3 of
`openspec/changes/archive/2026-11-29-compozy-driver-gaps/proof/real-run.md`; `release.md`). Script:
`devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-6). Plan base: `38e20e34` (the open
commit); `origin/main` is at `a2dc26d0` at plan time and changes none of the files this plan names.

## Why

The real run of `compozy-driver-gaps` (2026-11-29) tried twice to force a stage agent to fail with a
file-permission block, and twice the agent, running as the same user with `Bash`, undid it (`chmod u+w`,
then `chflags nouchg`). Round 3 forced the failure another way: a broken prerequisite outside the
change's scope, a second top-level `context:` key in the scratch `openspec/config.yaml`, restored after
the case. That recipe lives only in an archived proof file, so the next plan that must force a failure
will try the permission block again.

## What Changes

- `CONTRIBUTING.md`: one new paragraph right after the paragraph "Each case of an agent's real run
  saves the prompt ...", stating the recipe (a second top-level `context:` key appended to the scratch
  project's `openspec/config.yaml`, so `openspec validate <id> --type change --strict` fails with
  `Map keys must be unique`; armed only when the run's view shows an agent stage whose work runs that
  validation; the original saved outside the repository first and restored after the case) and that a
  `chmod` or `chflags` block does not force the failure. Exact text: `tasks.md` H-3.
- `plugins/openspec/schemas/devkit/templates/tasks.md` and
  `plugins/openspec/schemas/devkit-lite/templates/tasks.md`: one HTML comment line each, after
  `# Tasks`, pointing a real-run task that forces a stage agent to fail to that recipe. Their copies
  under `openspec/schemas/` get the same bytes (`CONTRIBUTING.md`: "Each schema lives in two copies
  ... kept byte-identical by `install-schemas.sh`"; `flow-check.test.mjs` pins it). Exact text:
  `tasks.md` H-4.
- New test file `plugins/openspec/hooks/forced-failure-recipe.test.mjs` pinning the recipe's key
  phrases in the three texts, and its entries in `scripts/test-map.json` (H-5).

Non-goals: `plugins/openspec/hooks/change-loop.mjs`, the hooks, the kit's agents and loops,
`docs/compozy-kit.md`, any ADR, a real run (`requirements.md`, Out of scope).

## Acceptance criteria

- AC-1: `CONTRIBUTING.md` states the forced-failure recipe (second top-level `context:` key in the scratch config, armed on an agent stage, original saved outside the repository and restored after the case) and states that `chmod`/`chflags` blocks do not force a failure.
- AC-2: The `tasks.md` template of `devkit` and of `devkit-lite` carries one comment line pointing a real-run task to that recipe.
- AC-3: A test fails when any of those three texts loses the recipe's key phrases.
- AC-4: `python3 scripts/check.py` and `node scripts/test-suite.mjs --own-files` pass.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change adds contributor guidance and a template comment; no requirement of any capability
under `openspec/specs/` changes, so the change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- `devkit-openspec` (pack): the two `tasks.md` templates gain one comment line; a plan written from
  them after the release carries it. No checker reads it: the parsers of `tasks.md`
  (`deliver-check.mjs#parseTasks`, the plan digest, `change-loop.mjs`'s tick) read checkbox lines and
  the stage header only, and the line has neither.
- Repository: `CONTRIBUTING.md` (one paragraph), `scripts/test-map.json` (one value added, two keys
  added), one new test file, the two template copies under `openspec/schemas/`.
- Tests that read the edited files and stay green unedited (grep at the plan base, H-2):
  `plugins/openspec/hooks/flow-check.test.mjs` (every template starts with its stage header, holds no
  `Status:`/`Verdict:`/`Commit:` line and none of the words `devkit-core:`, `subagent_type`,
  `Agent tool`, `AskUserQuestion`, `Workflow tool`, `Claude`; the `openspec/schemas/` copies are
  byte-identical), `plugins/openspec/hooks/test-suite.test.mjs` (the map has no M1-M8 problem, no
  document key lists a slow test, `CONTRIBUTING.md` keeps its readers `guard` and `test-suite`, and its
  pins on `CONTRIBUTING.md` text), `plugins/openspec/hooks/guard.test.mjs` (`CONTRIBUTING.md` names
  ADR 0003). `scripts/check.py` checks language, links and that an `openspec validate` naming an id in
  a schema file passes `--type change`. No test asserts the body of a `tasks.md` template.
- Release: `devkit-openspec` patch (`release.md`); no version, changelog line, CI pin or ADR number
  is edited by hand (ADR 0034).
- Dependencies: change `compozy-driver-gaps`, archived
  (`openspec/changes/archive/2026-11-29-compozy-driver-gaps/`), whose real run is the source. Decisions
  cited: ADR 0043 (`docs/adr/0043-compozy-driver-gaps.md`, the stage retry a model up and the
  `role-failed` end the recipe forces; amended by nothing here), ADR 0034 (the release note), ADR 0036
  and ADR 0037 (the own-files gates and the map's exact-before-folder rule), ADR 0026 and ADR 0041 (the
  suite runner and its fake git). No ADR is written or amended; no open decision is touched.

## Exit criteria

- `openspec validate real-run-forced-failure-recipe --type change --strict` passes.
- Phase 1 gate: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` exit 0.
- Evidence gate: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` exit 0, each its
  own `pass` row in `evidence.md` with the run's `selected` lines and `suite:` line; no whole-suite run.
- `claude plugin validate .` passes.
