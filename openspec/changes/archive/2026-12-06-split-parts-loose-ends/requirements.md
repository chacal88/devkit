<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> split-parts-loose-ends (after: slow-files-split-2) — review nits of slow-files-split-2 (2026-12-05), none blocking: the test map's key for change-loop-remote-fixtures.mjs selects the worker and state-locate parts, which do not import it, and the headers of the jira and state-budget parts word the share as their original's; no test pins the new fixtures modules' map keys or that devkit.delivery.live names every part that reads a live document; one comment of status-line.test.mjs is one overlong line.

## Assumptions

Confirmed by the coordinator's answer of 2026-12-06 ("as you recommend" to every question of the grill):

- Scope is the four nits of the roadmap line and nothing else; `plugins/openspec/hooks/change-loop.mjs` is not edited.
- The map key `plugins/openspec/hooks/change-loop-remote-fixtures.mjs` in `scripts/test-map.json` lists only the parts that import it: `change-loop-remote-jira.test.mjs` and `change-loop-remote-state-budget.test.mjs`.
- The `//` headers of `change-loop-remote-jira.test.mjs` and `change-loop-remote-state-budget.test.mjs` word what the parts share as the split's fixtures modules (`change-loop-remote-fixtures.mjs`, `change-loop-remote-state-fixtures.mjs`), not as the original's `change-loop-fixtures.mjs` and `change-loop-remote-fixtures.mjs`.
- Two new tests in `plugins/openspec/hooks/guard.test.mjs` (suite `guard`, beside the AC-22 live-check test), one per guard: (a) for each `*-fixtures.mjs` module of the slow-files-split-2 families, its map key lists exactly the test files that import it; (b) every part of those families that reads a live document (`readRepo('openspec', 'roadmap.md' | 'config.yaml')` or `readRepo('docs', 'adr', ...)`) is named by `devkit.delivery.live` of `openspec/config.yaml`.
- The one overlong comment of `plugins/openspec/hooks/status-line.test.mjs` (line 5) is wrapped in two lines, with the same words.

## Acceptance criteria

- AC-1: the map key of `change-loop-remote-fixtures.mjs` selects exactly the test files that import it.
- AC-2: the headers of the jira and state-budget parts name the files they really share.
- AC-3: a test fails when a fixtures module's map key lists a test file that does not import it, or misses one that does.
- AC-4: a test fails when a part that reads a live document is missing from `devkit.delivery.live`.
- AC-5: no line of the comment in `status-line.test.mjs` passes 140 columns where the nit named it, and the test count of every touched file is unchanged except the two new tests.

## Out of scope

- Any edit of `change-loop.mjs`, of other test files, of the project's CLAUDE.md or of an ADR.
- Splitting or timing any file again.
