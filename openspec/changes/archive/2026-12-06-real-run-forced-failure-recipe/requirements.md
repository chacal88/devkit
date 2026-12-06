<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> real-run-forced-failure-recipe (after: compozy-driver-gaps) — found by compozy-driver-gaps' real run (2026-11-29): a same-user seat with Bash undoes `chmod u+w` and `chflags nouchg`, so a forced failure by file permission cannot work; the recipe is a prerequisite broken outside the change's scope (a second top-level `context:` key in the scratch config, restored after the case); write it into the kit's real-run guide and the plan template.

## Assumptions

- The kit has no file named "real-run guide" or "plan template". The real-run rules live in the paragraphs of `CONTRIBUTING.md` that start "When a change's behaviour crosses seams" and "Each case of an agent's real run"; the plan template is the `tasks.md` template of the two schemas (`plugins/openspec/schemas/devkit/templates/tasks.md`, `plugins/openspec/schemas/devkit-lite/templates/tasks.md`, identical today). The recipe is written in `CONTRIBUTING.md` beside those paragraphs and as one comment line in each `tasks.md` template. `docs/compozy-kit.md` is not edited. (answered by the coordinator, 2026-12-06, "as you recommend")
- The recipe: to force an agent stage to fail in a real run, append a second top-level `context:` key to the scratch project's `openspec/config.yaml`, so `openspec validate --strict` fails with `Map keys must be unique`; arm it only when the run's view shows an agent stage; save the original outside the repository first and restore it after the case. A file-permission block (`chmod`, `chflags uchg`) is named as not working, because a seat running as the same user with `Bash` undoes it (source: `openspec/changes/archive/2026-11-29-compozy-driver-gaps/proof/real-run.md`, rounds 2 and 3). (answered by the coordinator, 2026-12-06)
- Proof: one short test per edited file pins the recipe's key phrases (the second `context:` key, restore, and that `chmod` and `chflags` do not work); a new test file is added to `scripts/test-map.json` in the same commit. No real run: the change alters no agent output. (answered by the coordinator, 2026-12-06)

## Acceptance criteria

- AC-1: `CONTRIBUTING.md` states the forced-failure recipe (second top-level `context:` key in the scratch config, armed on an agent stage, original saved outside the repository and restored after the case) and states that `chmod`/`chflags` blocks do not force a failure.
- AC-2: The `tasks.md` template of `devkit` and of `devkit-lite` carries one comment line pointing a real-run task to that recipe.
- AC-3: A test fails when any of those three texts loses the recipe's key phrases.
- AC-4: `python3 scripts/check.py` and `node scripts/test-suite.mjs --own-files` pass.

## Out of scope

- `plugins/openspec/hooks/change-loop.mjs`, hooks, the kit's agents and loops, `docs/compozy-kit.md`.
- Any ADR (the finding is already recorded under ADR 0043's change).
- A real run.
