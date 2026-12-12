<!-- devkit-stage requirements result=passed attempt=1 commit=14f042aa59ecc9949a028a82fbbfeadd1a3f68dc -->
# Requirements

## Request

> plan-short-tmpdir (after: guard-adrs-line-pin-order) — found by guard-adrs-line-pin-order (2026-12-06): its tasks.md named `TMPDIR=/var/tmp/devkit-<change>` for every gate run, and that prefix is longer than the run root `test-suite.test.mjs` allows (100 bytes against 71), so 12 tests of that file failed in the first phase gate; make the planner's text (`plugins/core/agents/change-planner.md`) and its kit copy name a short `TMPDIR` such as `/var/tmp/d`, with a test that the agent text holds no `/var/tmp/devkit-` prefix.

Classification: domain=product type=bug flags=[]

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The planner's text is `plugins/core/agents/change-planner.md`; its kit copies are `plugins/compozy/kit/templates/agents/change-planner/AGENT.md` (generated) and the installed `.compozy/agents/change-planner/AGENT.md` with its digest in `.compozy/kit-manifest.json`; `plugins/compozy/kit/scripts/gen-agents.mjs` writes both.
- The new text rules only the `TMPDIR` the planner itself writes into a task's command: a short folder such as `/var/tmp/d`, never one built from the change id. It asks for no `TMPDIR` where a project's command needs none.
- The test goes into an existing test file that `scripts/test-map.json` already selects for the planner text, so the map does not change.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `planner-text-short-tmpdir`: the three copies of the planner's text say that a `TMPDIR` written into a task's command is a short folder such as `/var/tmp/d`, not one built from the change id, and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` passes.
- AC-2 `test-refuses-long-prefix`: a test fails when any of the three copies holds `/var/tmp/devkit-` or does not name `/var/tmp/d`.
- AC-3 `real-planner-run`: a planner run with the new text, on a scratch project whose instructions ask for a `TMPDIR` of its own for test runs, writes a `tasks.md` that names a short `TMPDIR` and no `/var/tmp/devkit-` prefix.

## Out of scope

- The run-root limits of `scripts/test-suite.mjs` and their tests.
- `CONTRIBUTING.md`, other agents and skills.
- A real run of the CompozyOS copy of the planner: its text is generated from the same source and checked by `gen-agents.mjs --check`.

### Answered by triage

1. [scope] Which files are the planner's text and its kit copy? → the core source, the kit template generated from it and the installed `.compozy` copy with its manifest digest (source: `plugins/compozy/kit/scripts/gen-agents.mjs:11`)
2. [scope] Do other agent texts, skills or documents change? → no, the line names the planner's text, its kit copy and a test (source: `openspec/roadmaps/suite.md:25`)
3. [project rules] Which versions and release files does the change need? → `release.md` of the change naming the packs and bumps; no version, CHANGELOG line or CI pin by hand (source: `CONTRIBUTING.md:84`)
4. [edges] Which tests pin the planner text? → `deliver-check-records.test.mjs` (sentences and their adjacency in the `tasks.md` bullet), `release-note.test.mjs`, `validate-type.test.mjs` and `change-loop-compozy.test.mjs`; none forbids an added paragraph (source: `plugins/openspec/hooks/deliver-check-records.test.mjs:842`)
