# Release note

packs:
- devkit-openspec: patch

## The tasks templates point a forced-failure real run to a recipe that works

- **devkit-openspec**: the `tasks.md` templates of `devkit` and `devkit-lite` carry one comment line
  for a real-run task that must make a stage agent fail: break a prerequisite outside the change (a
  second top-level `context:` key in the scratch project's `openspec/config.yaml`, saved first and
  restored after the case), because a `chmod` or `chflags` block is undone by an agent running as the
  same user.
- Repository: `CONTRIBUTING.md` states the recipe beside the real-run rules, and
  `plugins/openspec/hooks/forced-failure-recipe.test.mjs` pins it in the three texts.
