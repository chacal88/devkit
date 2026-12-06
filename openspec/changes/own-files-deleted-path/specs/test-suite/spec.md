<!-- devkit-stage specs result=passed attempt=2 commit=5292b090dcff077f393848517ff376f8790cb3c4 -->
# Spec Delta

## ADDED Requirements

### Requirement: Which deleted own paths read the base
Under `--own-files`, the deleted-path rule SHALL apply only to an own path that is absent from disk and
that no entry of the current `scripts/test-map.json` covers, an entry with an empty list counting as
none; the old side of a rename counts. A deleted suite test, a deleted path under `openspec/` and a
deleted Markdown file outside `plugins/` SHALL keep their result, and so SHALL a path on disk, a
deleted path the current map covers and a train branch.

#### Scenario: A deleted file no current entry covers
- **WHEN** the branch deletes `plugins/x/gone.mjs`, the current map has no entry covering it, and the run is `node scripts/test-suite.mjs --own-files`
- **THEN** the selection for that path reads the map and the test files at the tip of `origin/<base>`

#### Scenario: The same path on disk
- **WHEN** `plugins/x/gone.mjs` is an own path that exists on disk and no entry covers it
- **THEN** the run selects the whole suite naming it, as before, and reads nothing at `origin/<base>`

#### Scenario: A deleted file under a folder key of the current map
- **WHEN** the deleted path is under a folder key of the current map whose list names tests
- **THEN** it selects that key's tests, as before, and prints no `deleted` line

#### Scenario: A deleted file under a current key with an empty list
- **WHEN** the deleted path is under a folder key of the current map whose list is empty
- **THEN** the deleted-path rule applies to it

#### Scenario: The old side of a rename
- **WHEN** the branch renames `plugins/x/old.mjs` to `plugins/x/new.mjs` and no current entry covers `plugins/x/old.mjs`
- **THEN** `plugins/x/old.mjs` takes the deleted-path rule and `plugins/x/new.mjs` takes the rule it takes today

#### Scenario: Deleted paths that keep their result
- **WHEN** the branch deletes a suite test file, a file under `openspec/` or a Markdown file outside `plugins/`
- **THEN** each selects what it selects today and no `deleted` line is printed

#### Scenario: A train branch
- **WHEN** the branch is `train/<n>` and it deletes a file no current entry covers
- **THEN** the run selects the whole suite because it is a train branch, as before

### Requirement: A deleted own path takes the base map's entry first
Such a path SHALL select the tests that the map at the tip of `origin/<base>` names for it, by its exact
key, else its longest folder key, keeping only tests that are still suite test files on the branch.
In `--direct`, when its exact key has a `direct` entry in the base map, it SHALL select only that
entry's tests, kept the same way. It SHALL print
`deleted <path>: the entry <key> of scripts/test-map.json at origin/<base>`.

#### Scenario: The base map's exact key
- **WHEN** the base map has `"plugins/x/gone.mjs": ["plugins/openspec/hooks/a.test.mjs"]` and `"scripts/test-map.json": ["plugins/openspec/hooks/a.test.mjs"]`, and the branch deletes `plugins/x/gone.mjs` and drops its key, so `scripts/test-map.json` is an own path too
- **THEN** the run prints `deleted plugins/x/gone.mjs: the entry plugins/x/gone.mjs of scripts/test-map.json at origin/main` and `selected plugins/openspec/hooks/a.test.mjs by plugins/x/gone.mjs, scripts/test-map.json`, and starts only that file

#### Scenario: A folder key of the base map
- **WHEN** the base map has no exact key for the deleted path but has the folder keys `plugins/x/` and `plugins/`
- **THEN** it selects the tests of `plugins/x/` and its line names the entry `plugins/x/`

#### Scenario: Some tests of the base entry are gone
- **WHEN** the base entry names two test files and the branch deleted one of them
- **THEN** only the remaining one is selected by the path

#### Scenario: The direct tier with a base direct entry
- **WHEN** the run is `--own-files --direct` and the base map's exact key of the deleted path has a `direct` entry
- **THEN** only the remaining tests of that `direct` entry are selected by the path, after the `tier: direct` line

#### Scenario: The direct tier with a base direct entry whose tests are all gone
- **WHEN** the run is `--own-files --direct`, the base map's exact key of the deleted path has a `direct` entry, every test of that `direct` entry is gone from the branch's suite, and a suite test at the base names the path
- **THEN** the path takes the name search, not the base `files` list, and prints `deleted <path>: named by tests at origin/<base>`

#### Scenario: The direct tier without a base direct entry
- **WHEN** the run is `--own-files --direct` and the base entry of the deleted path is a folder key, or an exact key with no `direct` entry
- **THEN** the path selects the remaining tests of that entry, as in the full tier

### Requirement: A deleted own path with no usable base entry takes the tests that name it
When the base map has no entry for the path, every test of the entry is gone from the branch's suite,
or the base map cannot be read or is not JSON, the path SHALL select the suite test files still on the
branch whose `*.test.mjs` text at the tip of `origin/<base>` holds its full repository path, a comment
included. It SHALL print `deleted <path>: named by tests at origin/<base>`.

#### Scenario: No base entry, a test names the path in a comment
- **WHEN** no base entry covers the deleted path and a suite test file at the base holds the path in a comment line
- **THEN** that test is selected by the path and the run prints `deleted <path>: named by tests at origin/main`

#### Scenario: Every test of the base entry is gone
- **WHEN** the base entry of the deleted path names only test files the branch deleted, and another suite test names the path
- **THEN** the path selects the test that names it and prints the named-by-tests line

#### Scenario: The base map cannot be read or is not JSON
- **WHEN** `scripts/test-map.json` is absent at the base, or is not JSON there
- **THEN** the base-map rule is skipped and the name search selects the tests that name the path

#### Scenario: Names that do not count
- **WHEN** a suite test at the base holds only the deleted file's basename, a fixtures module at the base holds the full path, or a test that holds the full path is no longer on the branch
- **THEN** none of them is selected by the path

### Requirement: The whole suite runs only when no rule resolves a deleted path
When neither rule finds a test for a deleted path, or git fails during the search, the run SHALL select
the whole suite. Its reason SHALL name every path no rule resolved, then add
` (deleted, and no entry or test at origin/<base> names: <paths>)`, or, after a git failure,
` (deleted, and git failed searching origin/<base> for <paths>: <why>)`. A path that resolved SHALL NOT
be named in the reason and SHALL still print its `deleted` line.

#### Scenario: Nothing names the deleted path
- **WHEN** no base entry covers the deleted path `plugins/x/gone.mjs` and no suite test at the base holds it
- **THEN** the run prints `selected the whole suite: no entry of scripts/test-map.json covers plugins/x/gone.mjs (deleted, and no entry or test at origin/main names: plugins/x/gone.mjs)` and starts every suite file

#### Scenario: Git fails in the name search
- **WHEN** git writes an error line while searching the test files at `origin/<base>` for the deleted path, whatever its exit status (an unreadable object gives `error:` lines with status 0 or 1), or exits with a status over 1
- **THEN** the whole suite runs and the reason ends ` (deleted, and git failed searching origin/main for plugins/x/gone.mjs: <git's first error line>)`, even when the search also found a test

#### Scenario: Deleted paths after a failed search
- **WHEN** the name search failed for one deleted path, a later deleted path has no usable base entry, and a third later deleted path has a base entry whose tests remain
- **THEN** the second path is not searched and is named in the failure form beside the first, and the third resolves through its base entry and prints its `deleted` line

#### Scenario: A resolved path beside an unresolved one
- **WHEN** one deleted path resolves through the base map and another deleted path resolves through no rule
- **THEN** the whole suite runs, the reason names only the unresolved path, and the resolved path's `deleted` line is printed before the whole-suite line

#### Scenario: A kept uncovered path beside a resolved deleted one
- **WHEN** a deleted path resolves and an own path on disk is covered by no entry
- **THEN** the reason is `no entry of scripts/test-map.json covers <the path on disk>` with no parenthesis, as before
