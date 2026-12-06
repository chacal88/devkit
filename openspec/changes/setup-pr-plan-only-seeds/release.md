# Release note

packs:
- devkit-openspec: patch

## a pull request of roadmap seeds alone says how seeds land

- **devkit-openspec**: when a pull request touches several plan-only devkit-script changes, delivers
  none, and every one of them is an open line of a roadmap (`openspec/roadmap.md` or a file under
  `openspec/roadmaps/`), `devkit-reviews` still fails, and its message now goes on after today's text:
  `these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone
  is refused: add them to the pull request of a change that delivers`. The `fail:` line, exit 1 and the
  `error` of `--json` carry it. A pull request whose plan-only changes are not all open roadmap lines
  fails with today's text, unchanged. `deliver-check.mjs` imports no new file.
- Repository: `docs/openspec-flow.md` (rule 3 of "Which change is checked" and the error-table row)
  says how seeds land, in the pull request of a change that delivers, where they are notes, and that a
  new project may push its setup commit to the base branch before it applies the ruleset that requires
  `devkit-reviews`; the `reviews-check` spec gains the scenario "Several plan-only seeds"; tests in
  `deliver-check-cli.test.mjs`.
