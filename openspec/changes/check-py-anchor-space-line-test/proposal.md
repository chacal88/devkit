<!-- devkit-stage proposal result=passed attempt=2 commit=8b10f9bbe2e78b933d325ea6e561c489665b847c -->
# Proposal

Change: `check-py-anchor-space-line-test` · Date: 2026-12-13 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), the coordinator's widening of 2026-12-13 recorded there;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
section "How"). Plan base: the branch at `8b10f9bb`, opened on `main` at `9e941496` (train 136); no
fetch was made for this plan.

## Why

Seven small open lines of the roadmaps share one area, the repository's own checks and the tests that
pin them, and the owner chose to deliver them as one package under this change's id (requirements.md,
first assumption): the anchor line `check-py-anchor-space-line-test` and `dashed-home-boundary-gaps`,
`dashed-home-login-outside-changes`, `removed-reader-prose-nits`, `conducted-parity-malformed-first`,
`root-constant-same-line`, `fixtures-key-floor-nits` and `guard-crash-exit-nits`. Each closes a gap
a review or a retro found: a rule that no test tells from a weaker one, a check that misses a form, or
a text that is no longer true. `live-reader-guard-outside-families` was dropped as not small.

## What Changes

- Anchor line (AC-1 to AC-3): the anchor test of `plugins/openspec/hooks/guard.test.mjs` gains a fourth
  edit, the cut text plus a line break and a line of spaces, so dropping the `.strip()` of the blank-only
  condition of `scripts/check.py#check_panel_parity` goes red. That condition does not change.
- `dashed-home-boundary-gaps` (AC-4): `HOME_SLUG` of `scripts/check.py` also matches a dashed home
  folder name after a literal backslash-n and after `[`, `{`, `,`, `|` and `*`, and its comment says so;
  `plugins/openspec/hooks/check-home-path.test.mjs` gains one case per new boundary, a case for a name
  that starts with a digit, and a negative case for the `<name>` form after each new boundary. No file
  under `openspec/changes/` is newly refused (checked against the tree at the plan base).
- `dashed-home-login-outside-changes` (AC-5): the machines example of the requirement "The person's
  machines setting" of `openspec/specs/roadmap-coordination/spec.md` and the fixtures of the two
  `remote AC-7 machines:` tests of `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` write
  a neutral folder, the user `me`'s `repos/devkit` under `/home/` (written in this plan in two parts,
  since `scripts/check.py` reads the plan files), in place of a home path that holds a real login. The spec is
  edited in place, with `skip_specs: true` kept: only an example path changes, no requirement
  (requirements.md).
- `removed-reader-prose-nits` (AC-6): in `plugins/openspec/hooks/removed-reader-prose.test.mjs` the
  excuse of "the conductor's tick" ends at a word boundary; new cases cover an escaped quote before a
  `//` inside a string, and a block that holds both "roadmap conductor reads" and a bare "conductor
  reads"; the header's limits name a `//` with no whitespace before it and a template line that starts
  with `/*`. The `test-map-hub-links` test of `plugins/openspec/hooks/test-suite.test.mjs` names
  `removed-reader-prose` among the readers of `docs/openspec-flow.md`.
- `conducted-parity-malformed-first` (AC-7): the `roadmap-loop-sessions-nits T3` test of
  `guard.test.mjs` gains the case "a malformed item before a whole one".
- `root-constant-same-line` (AC-8): `ROOT_CONSTANT` of `guard.test.mjs` finds a root declared as a
  second declarator and one declared after another declaration on the same line; at the plan base the
  new pattern finds the same roots as the old one in each of the 161 `.mjs` files under the suite
  folders.
- `fixtures-key-floor-nits` (AC-9): a test pins `guard.test.mjs` in the `scripts/test-suite.mjs` entry
  of `scripts/test-map.json`; the fixtures-key floor of `guard.test.mjs` reads the `-fixtures.mjs`
  modules of every suite folder, through a copy of the runner's folder list, `SUITE_TEST_FOLDERS`.
  Of the two options (export the runner's `SUITE_FOLDERS`, or keep a copy), the plan takes the copy, so
  the runner is not an own file and the gates stay small; a parity test reads the
  `const SUITE_FOLDERS = [...]` literal from the source of `scripts/test-suite.mjs` and asserts it
  equals the copy. The runner keeps no change: `scripts/test-suite.mjs` is edited only for that test's
  red run, and put back by an edit.
- `guard-crash-exit-nits` (AC-10): a comment of `guard.test.mjs` cites ADR 0058 by number; the
  Troubleshooting row of `docs/openspec-flow.md` says a guard defect may refuse every shell command or
  only some, and its ADR link becomes a working Markdown link; the three crash tests that pin the
  internal message `cmd.split is not a function` assert one `devkit guard:` line through `oneGuardLine`.
- Every new pin gets a red run by mutation: the edit is applied and put back with the Edit tool, never
  with a git restore; the runs are saved under `proof/` as extracted lines only.
- `scripts/test-map.json` is not edited: no test or script is added or moved (its two edits for AC-6
  and AC-9 are mutations that are put back). `release.md` states `packs: []`.

Non-goals: `live-reader-guard-outside-families`; the archived `approval.md` of
`guard-failure-blocks-or-opens`; the `locateChange` rule; any bare author or owner name that is not a
home path; any edit of `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/run-file.mjs` or
`scripts/test-suite.mjs` beyond the mutations that are put back.

## Acceptance criteria

- AC-1: the anchor test runs four edits, the fourth being the cut text plus a line break and a line of spaces, and passes on the current blank-only condition of `scripts/check.py`.
- AC-2: with that condition temporarily changed by an edit from `not any(line.strip() for line in after)` to `not any(line for line in after)`, the anchor test goes red; the line is then put back by an edit, and the red run is kept under `proof/`.
- AC-3: in the anchor test, only its comment and its loop's list change.
- AC-4: `scripts/check.py` refuses a dashed home folder name in a change's files after a literal backslash-n and after `[`, `{`, `,`, `|` and `*`, and a name that starts with a digit; each has a test that goes red, under `proof/`, when its part of the pattern is removed; `python3 scripts/check.py` still passes on the tree.
- AC-5: the machines example of the `roadmap-coordination` spec and the fixtures of `roadmap-loop-upfront-check.test.mjs` hold no home path with a real login, and the tests that read them stay green.
- AC-6: in `removed-reader-prose.test.mjs`, the excuse of "the conductor's tick" ends at a word boundary; a case covers the backslash skip of `trailingComment` and a mixed block for "conductor reads"; the header's limits name a trailing comment with no space before it and a template line that starts a block comment; dropping the test from the `docs/openspec-flow.md` entry of `scripts/test-map.json` fails a test. Each new pin has a red run by mutation under `proof/`.
- AC-7: the parity test of `conductedOf` and `isConducted` has a case with the malformed item first, red by a mutation of each predicate that reads only the first item.
- AC-8: the root finder of `guard.test.mjs` finds the root declared as a second declarator and after another declaration on the same line, each form with a case that is red by mutation.
- AC-9: dropping the `guard.test.mjs` entry under `scripts/test-suite.mjs` in `scripts/test-map.json` fails a test, and the fixtures-key floor reads the `-fixtures.mjs` modules of every suite folder, each pinned with a red run by mutation.
- AC-10: the comment of `guard.test.mjs` cites its record in a form the delivery rewrites or by number; the Troubleshooting row of `docs/openspec-flow.md` says a guard defect may refuse only some commands; the crash tests assert one `devkit guard:` line instead of the internal message of the crash, red when the prefix is removed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`): the one spec edit changes an example path inside a scenario of
`roadmap-coordination`, no requirement text.

## Impact

Per surface, one line each:

- `scripts/check.py`: `HOME_SLUG` and its comment (a repository check; it refuses more forms under
  `openspec/changes/`, no file of the tree newly refused).
- `plugins/openspec/hooks/guard.test.mjs`: the anchor test, T3, `ROOT_CONSTANT` and its new tests, the
  fixtures-key helpers and their new tests, the ADR comment and the three crash tests.
- `plugins/openspec/hooks/check-home-path.test.mjs`: new boundary cases and the header's run line.
- `plugins/openspec/hooks/removed-reader-prose.test.mjs`: the excuse, the header and new cases.
- `plugins/openspec/hooks/test-suite.test.mjs`: one reader name in the `test-map-hub-links` test.
- `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`: three fixture strings.
- `openspec/specs/roadmap-coordination/spec.md`: four example paths in three scenarios.
- `docs/openspec-flow.md`: one Troubleshooting row.
- Packs: none (`release.md`, `packs: []`): no file of a pack's product changes.
- Dependencies: the archived changes that brought each line's subject
  (`check-py-anchor-blank-tail-test`, `archive-project-slug-scrub`, `sweep-absence-phrase-test`,
  `roadmap-loop-sessions-nits`, `split-parts-guard-reach`, `fixtures-test-map-importers`,
  `guard-failure-blocks-or-opens`); each is merged on the plan base.

## Decisions cited

- ADR 0049 (`docs/adr/0049-coordination-cleanup.md`): the panel parity check of `scripts/check.py`,
  and the removed old conductor that `removed-reader-prose.test.mjs` keeps out of the prose.
- ADR 0044 (`docs/adr/0044-helper-conductor.md`): the roadmap conductor,
  the live reader whose "conductor's tick" the excuse keeps.
- ADR 0058 (`docs/adr/0058-guard-bash-crash-fails-closed.md`): a crash of the guard's `bash` mode blocks
  the command in an adopted project; the record the comment and the Troubleshooting row cite.
- ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`): the suite runs by file,
  one process each.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`): the evidence gate runs
  the selective mode, each selective part with its own `evidence.md` row.
- ADR 0037 (`docs/adr/0037-fast-suite.md`), decision 5: a phase gate runs the `--direct` tier.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`;
  an edit of `proposal.md`, `tasks.md` or `release.md` after it, but for ticks, makes the approval stale.

No new ADR. Open decisions inherited: none.

## Exit criteria

The phase 1 gate (`env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --direct --concurrency=3`,
`python3 scripts/check.py` and `openspec validate --specs --strict`) and the phase 2 evidence gate
(`env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --concurrency=3`,
`python3 scripts/check.py` and `openspec validate --specs --strict`) exit 0, `specs-strict.test.mjs`
in both selections, each part its own row; the red runs of tasks 1.10 and 1.11 are under
`proof/`; `git diff origin/main` names no file of `plugins/openspec/hooks/guard.mjs`,
`plugins/openspec/hooks/run-file.mjs`, `scripts/test-suite.mjs` or `scripts/test-map.json`;
`openspec validate check-py-anchor-space-line-test --type change --strict` passes. No whole suite and no
real-git run: the train runs the whole suite on real git at the merge.
