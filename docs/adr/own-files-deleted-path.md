# ADR [own-files-deleted-path]: A deleted own path that no map entry covers selects the tests the base named for it

- Status: accepted
- Accepted by: the owner, on 2026-12-06, in the approval of the plan of change own-files-deleted-path (openspec/changes/own-files-deleted-path/approval.md)
- Date: 2026-12-05
- Change: own-files-deleted-path
- Relies on: ADR 0025 (0025-a-base-merge-stales-only-on-the-changes-own-files.md), decision 1, the
  change's own files, a deleted path included; ADR 0036 (0036-a-change-runs-only-the-tests-its-files-map-to.md),
  decisions 5 and 6, the whole suite at the train as the backstop; ADR 0037 (0037-fast-suite.md),
  decision 5, the direct tier; ADR 0041 (0041-git-seam-tests.md), the one git seam
- Amends: ADR 0036 (0036-a-change-runs-only-the-tests-its-files-map-to.md), decision 2, the bullet
  "for a code file no map entry covers, the whole suite": for an own path absent from disk that no
  entry of the current map covers, the selection first reads what `origin/<base>` names for it, and
  runs the whole suite only when that finds nothing. The other bullets of decision 2, and ADR 0037
  decision 5 for every path on disk, are unchanged

## Context

ADR 0036 decision 2 runs the whole suite for a code file no map entry covers. `scripts/test-map.json`
can hold no key for a deleted file: its check refuses an entry naming a path that does not exist
(rule M1 of `CONTRIBUTING.md`). So a change that deletes a file under `plugins/` drops that file's key
in the same commit and then selects the whole suite on every selective run, though the base's map
said which tests covered the file.

The evidence gate of `helper-conductor` (2026-11-30,
`openspec/changes/archive/2026-11-30-helper-conductor/proof/gate-final-fake.txt` line 5) showed the cost:
`node scripts/test-suite.mjs --own-files` selected the whole suite because no entry covers
`plugins/openspec/skills/devkit-session/SKILL.md`, a file the change deleted, so the evidence gate,
the direct tier and the real-git run each ran 80 files.

The requirements of `own-files-deleted-path` (confirmed by the coordinator's session on the owner's
delegation, `Você tem que responder. Eu não vou responder.`) settle which paths take the new rule,
which base is read, what the run prints and every edge below.

## Decision

1. **Which paths.** The rule applies only to an own path that is absent from disk and that no entry
   of the current `scripts/test-map.json` covers, a key with an empty list included; the old side of
   a rename counts. A deleted suite test (S2), a deleted path under `openspec/` (S5) and a deleted
   Markdown file outside `plugins/` (S6) keep their rule; a path on disk, a deleted path the current
   map covers and a train branch keep today's selection.
2. **The base map first.** Such a path selects the tests that the entry for it in the map at the tip
   of `origin/<base>` names (the exact key before the longest folder key, as S4 reads the current
   map), filtered to the suite tests that still exist on the branch. In `--direct`, a path whose exact
   key has a `direct` entry in the base map selects only those tests, filtered the same way, as an own
   path takes the current map's `direct` entry today.
3. **Then the name search.** When the base map has no entry for the path, its entry's tests are all
   gone from the branch's suite, or the base map cannot be read or is not JSON, the path selects the
   suite tests that still exist on the branch and whose `*.test.mjs` file in a suite folder at the tip
   of `origin/<base>` holds the path's full repository path as literal text, a comment included; no
   basename match, no fixtures module.
4. **The whole suite last.** When both find nothing, or git fails during the search, the run selects
   the whole suite, and the reason names only the paths no rule resolved and says why; a path that
   did resolve is not named in it, though the whole suite runs beside it.
5. **What the run prints.** Each path a rule takes prints one line besides its
   `selected <test> by <path>` lines: `deleted <path>: the entry <key> of scripts/test-map.json at origin/<base>`
   or `deleted <path>: named by tests at origin/<base>`. When nothing resolves the path, the whole-suite
   line is `selected the whole suite: no entry of scripts/test-map.json covers <paths>` followed by
   ` (deleted, and no entry or test at origin/<base> names: <paths>)`.
6. The command, its flags, the map's format and its checks M1 to M8 are unchanged; the whole suite at
   the train and on `main` stays the backstop (ADR 0036 decisions 5 and 6).

## Consequences

- Positive: a change that deletes a covered file runs the tests that covered it instead of the whole
  suite at its evidence gate, its direct tier and its real-git run; the map stays free of keys for
  paths that no longer exist, so check M1 is unchanged.
- Positive: each deleted path says which rule took it, so the `selected` lines the evidence copies
  show why a test ran.
- Negative: the selection reads `origin/<base>` content (one map file and the suite's test files at
  the base), so a stale local `origin/<base>` selects from a stale map (Accepted: the own files of
  ADR 0025 decision 1 already read the same ref, and the train's whole suite catches a miss).
- Negative: the name search can miss a test that reaches the deleted file without spelling its full
  path, through a basename, a joined path or a fixtures module (Accepted, question 6 of the
  requirements; Mitigated: the base map's entry is read first, and the train runs everything).
- Neutral: the new git reads go through the one seam of ADR 0041, so the fake git must answer their
  forms, each with its case in the differential test; the forms are the plan's. A test never reads the
  repository's own history (`openspec/config.yaml`, Test history): the base content comes from a
  fixture repository.

### Review trigger

A train goes red on a test that covered a file one of its changes deleted and that the change did not
select; the map gains keys for absent paths; the name search starts matching by basename or through
fixtures modules.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep the whole suite for a deleted uncovered path (ADR 0036 decision 2 as it is) | No new rule | Every deletion of a mapped file costs the whole suite at each selective run, the cost the request names | low |
| Let the map keep a key for a deleted path | No base read | Check M1 refuses a path that does not exist; the key would have to be dropped later by hand | medium |
| Select nothing for a deleted path | Fastest | Tests that still reference the deleted file, or that it covered, go unrun until the train | low |
| Name search only, no base map | One rule | Ignores the hand-kept link ADR 0036 decision 1 already wrote; a test that covers the file without naming its path is missed | low |
| Match by basename too | Finds more tests | False matches on common names (`SKILL.md`), refused in question 6 of the requirements | low |
| Read the merge base instead of the tip of `origin/<base>` | Matches the base the branch started from | A key added to the base after the branch started is missed; question 2 of the requirements chose the tip | low |
