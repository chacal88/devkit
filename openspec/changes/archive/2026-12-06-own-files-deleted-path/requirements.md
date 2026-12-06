<!-- devkit-stage requirements result=passed attempt=1 commit=5292b090dcff077f393848517ff376f8790cb3c4 -->
# Requirements

## Request

> - [ ] own-files-deleted-path (after: helper-conductor) — found by helper-conductor's evidence gate (2026-11-30, `openspec/changes/helper-conductor/proof/gate-final-fake.txt` line 5): `node scripts/test-suite.mjs --own-files` selected the whole suite because no entry of `scripts/test-map.json` covers `plugins/openspec/skills/devkit-session/SKILL.md`, a file the change deleted; so the evidence gate, the direct tier and the real-git run each ran 80 files. A deleted path that no entry covers selects the tests the map's entry at `origin/<base>` named for it, else the tests whose files name the path at the base, and the whole suite only when both find nothing, saying which rule took it; with `selectTests` rows in `plugins/openspec/hooks/test-suite.test.mjs`. Related to `test-map-named-roadmaps` (`openspec/roadmaps/suite.md`), which is a kept file.

## Assumptions

Classification: domain=process type=feature flags=[architecture] (confirmed)

Confirmed by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`).

- The new rule applies only to an own path that is absent from disk and that no entry of the current `scripts/test-map.json` covers, a key with an empty list included; the old side of a rename counts. A deleted suite test, a deleted `openspec/` path and a deleted markdown file outside `plugins/` keep today's result.
- The base map and the base test files are read at the tip of `origin/<base>`.
- Each deleted path a rule takes prints one line, besides the `selected <test> by <path>` lines: `deleted <path>: the entry <key> of scripts/test-map.json at origin/<base>` or `deleted <path>: named by tests at origin/<base>`.
- When neither rule finds anything, the line is `selected the whole suite: no entry of scripts/test-map.json covers <paths>` followed by ` (deleted, and no entry or test at origin/<base> names: <paths>)`.
- A base map entry none of whose tests still exists in the branch's suite counts as nothing found: the name search is next, then the whole suite.
- In `--direct`, a deleted path takes the base map's `direct` entry of its exact key, as an own path takes the current one today.
- "Tests whose files name the path" means the full repository path as literal text in a `*.test.mjs` of the suite folders at the base, a comment included, no basename match, no fixtures module, filtered to tests that still exist.
- A base map that cannot be read or is not JSON skips the map rule and the name search is tried; a git failure in the search gives the whole suite and says why.
- A path that no rule resolves still gives the whole suite beside paths that select tests, and the reason names only the unresolved paths.
- A new ADR records the one decision, how a deleted own path selects tests; it amends ADR 0036 decision 2.

## Evidence plan notes

- The tests that pin the `--own-files` output are searched by line lists and helper comparisons too, not only by literal text.
- One test per condition and label, negatives included.
- No whole suite: `node scripts/test-suite.mjs --own-files` plus each touched test file alone.

## Acceptance criteria

- AC-1 `deleted-takes-base-entry` — A branch that deletes a file the current map does not cover, whose entry in the map at `origin/<base>` names tests still in the suite, runs those tests and not the whole suite, and prints the base-map line for the path; in `--direct`, an exact key with a base `direct` entry runs only those.
- AC-2 `deleted-takes-name-search` — With no usable base entry (none, all its tests gone, or the base map unreadable or not JSON), the run selects the suite tests that still exist and whose text at `origin/<base>` holds the path, and prints the named-by-tests line.
- AC-3 `whole-only-when-both-empty` — When neither finds anything, or git fails in the search, the whole suite runs and the reason names the unresolved paths and says why; a resolved path beside them is not named in the reason.
- AC-4 `others-unchanged` — No behaviour changes for a path on disk, a deleted path the current map covers, a deleted suite test, a deleted `openspec/` path or a deleted markdown file outside `plugins/`, or a train branch.
- AC-5 `documented` — The test-suite capability, `CONTRIBUTING.md` and the runner's header describe the rule, and the new ADR records it.

## Questions asked

Asked of the coordinator's session on the owner's delegation; each answered as recommended.

1. [scope] Which deleted paths take the rule? → only those absent from disk with no current entry; renames count.
2. [end effect] Which base is read? → the tip of `origin/<base>`.
3. [end effect] What is printed? → one `deleted <path>: …` line per resolved path; the whole-suite reason extended.
4. [edges] A base entry whose tests are all gone? → counts as nothing found.
5. [edges] The direct tier? → the base map's `direct` for the exact key.
6. [edges] What names a path? → the full path as literal text in a suite test file at the base.
7. [edges] Unreadable or invalid base map? → name search; a git failure there gives the whole suite with the reason.

### Answered by triage

1. [edges] One deleted path resolves and another uncovered path does not: whole suite naming only the unresolved ones? → yes (source: `plugins/openspec/hooks/test-suite.test.mjs:918`)
2. [project rules] A new ADR, or only a spec requirement and the CONTRIBUTING line? → a new ADR (source: `openspec/config.yaml:60`)

## Out of scope

- The map entry `test-map-named-roadmaps` asks for (`openspec/roadmaps/suite.md`), which concerns a kept file.
- Any change to how a kept path, a train branch or the whole-suite run selects.
