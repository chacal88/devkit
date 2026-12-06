<!-- devkit-stage requirements result=passed attempt=1 commit=44066ba300d1629f3daf5a92c6e913db09b8fc8a -->
# Requirements

## Request

> test-map-skill-files (after: round-29-link-and-criteria-fixes) — found by round-29-link-and-criteria-fixes' gates (2026-11-29): `scripts/test-map.json` has no entry for `plugins/core/skills/requirements-grill/SKILL.md` (and for other skill files), so a one-sentence edit made every gate from phase 3 on select the whole suite (17 to 22 minutes in place of about 5). Give every `SKILL.md` under `plugins/` an entry (the tests that read its text, or an empty list), with a test that refuses a skill file with no entry.

Classification: domain=process type=bug flags=[] (confirmed by the roadmap line).

## Assumptions

- Today `requirements-grill/SKILL.md` already has a `files` key; 26 other tracked `SKILL.md` files under `plugins/` have none (answered by `scripts/test-map.json` and `git ls-files 'plugins/*SKILL.md'`).
- An empty list in `files` does not work as the request words it: rule S4 of `scripts/test-suite.mjs` sends an own path whose key lists no test to `uncover`, which selects the whole suite. A skill that no test reads therefore maps to the new test file, which reads every skill file's entry, so a one-sentence edit selects that one test.
- The new test is `plugins/openspec/hooks/test-map-skills.test.mjs`; it reads the repository's `SKILL.md` paths by walking `plugins/` and `scripts/test-map.json`; it edits no engine rule of `scripts/test-suite.mjs`.
- `scripts/test-map.json` is edited in the same commit as the new test file (CLAUDE.md working rule).
- No ADR is created or edited; no `CLAUDE.md` edit.

## Acceptance criteria

- AC-1 `every-skill-mapped`: every tracked `SKILL.md` under `plugins/` is an exact key of `files` in `scripts/test-map.json`, each listing at least one existing suite test.
- AC-2 `unmapped-skill-refused`: a test builds a fixture tree with a `SKILL.md` that has no key and the check names that path; a mapped one passes.
- AC-3 `one-test-selected`: `node scripts/test-suite.mjs --own-files` on a branch that edits only a `SKILL.md` with no reader selects the new test and no whole suite.

## Out of scope

- Changing selection rules S1 to S8 or the meaning of an empty `files` list.
- Mapping other file kinds under `plugins/` (agents, templates) beyond `SKILL.md`.

## Questions asked

1. [scope] Does the draft match the roadmap line? → Yes; confirmed by the coordinator's standing delegation (`openspec/roadmaps/suite.md:12`).
