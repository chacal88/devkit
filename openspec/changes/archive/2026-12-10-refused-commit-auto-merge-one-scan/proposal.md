<!-- devkit-stage proposal result=passed attempt=1 commit=a70b223f64c73b6250afa51241d5257d8c7c6f9e -->
# Proposal

Change: `refused-commit-auto-merge-one-scan` · Date: 2026-12-10 · Owner: the owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [design.md](design.md), [tasks.md](tasks.md),
[release.md](release.md); ADR 0048, ADR 0055, ADR 0041, ADR 0034). Script: `devkit-lite`. Plan base: the
branch at `a70b223f` (`origin/main` at `fa134c42`). Roadmap line: `refused-commit-auto-merge-one-scan` of
`openspec/roadmaps/train.md` (Round 101, follow-ups of refused-commit-auto-merge-pr-mode).

## Why

After the merge, a `two-prs` change narrows its refused-commit read to `HEAD` by calling
`refusedCommits` a second time in `collectState` (`plugins/openspec/hooks/deliver-check.mjs`), so the run
reads the markers, the remote-tracking refs and the unpushed range twice. The retro of
refused-commit-auto-merge-pr-mode asked that one scan feed both reads.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`: one new exported function, `heldOnHead(root, held, head)`,
  placed right after `refusedCommits`. It keeps, in their order, the commits of a list `refusedCommits`
  gave that `head` reaches (`git merge-base --is-ancestor <sha> <head>` per commit). It gives `[]` when
  there is no head, drops a commit only when git answers "not an ancestor" (exit 1), and throws on any
  other git failure. In `collectState` the narrowing line calls
  `heldOnHead(root, refusedEarly, facts.head)` instead of `refusedCommits(root, ['HEAD'])`, with one
  comment line above it. `refusedCommits` itself, the early read, `readAutoMerge`, `deliveryOf`,
  `prFacts`, `nextStep` and every other function are not edited.
- `plugins/openspec/hooks/refused-commit.test.mjs`: a new block at the end of the file, with a counting
  helper and four tests, O-1 to O-4. No existing test is edited. No test file is added, so
  `scripts/test-map.json` is not edited.
- `openspec/roadmaps/train.md`: the line `refused-commit-auto-merge-one-scan` is ticked.

Non-goals: any change to what a held refused commit does, to the markers, to `refusedCommits`' contract
or its git reads, to `change-loop.mjs`, to the message tables, or to the JSON report; a cache of the scan
across runs.

## Acceptance criteria

- AC-1 `one-scan-per-run` — a `two-prs` run after the merge, with a refused commit held on `HEAD`, scans once: the count of the scan's git reads (`for-each-ref refs/remotes`) in the run is one, and the test is red when the second scan is back.
- AC-2 `same-narrowing` — the narrowed result is the one the second scan gave: a refused commit held on the support branch alone holds nothing after the merge, one held on `HEAD` still holds (the existing P-5 and its positive twin).
- AC-3 `no-narrowing-scans-once` — a run with no `two-prs` narrowing (pr or merge mode, or `two-prs` before the merge) still scans once.
- AC-4 `no-behaviour-change` — no behaviour changes: every existing test of `refusedCommits` (T1 of push-after-refused-commit and refused-marker-unwritable) and of the refused-commit state passes as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the run reads git once where it read it twice, and gives the same answer, so no requirement of
`openspec/specs/change-delivery/spec.md` changes ("A commit the commit agent refused holds the delivery
checker", line 1297, stays true word for word). The change's `.openspec.yaml` sets `skip_specs: true`.

## Impact

- `plugins/openspec` (devkit-openspec): `hooks/deliver-check.mjs` (one new export, one line of
  `collectState`). Patch release (`release.md`).
- `plugins/core`, `plugins/compozy`, `plugins/panel`, `.compozy/`: no file.
- Tests: `plugins/openspec/hooks/refused-commit.test.mjs` (O-1 to O-4), which the `files` and `direct`
  entries of `plugins/openspec/hooks/deliver-check.mjs` in `scripts/test-map.json` already select.
- Docs: none; `openspec/roadmaps/train.md` (one tick).

## Dependencies

- `push-after-refused-commit` (archived): `refusedCommits` and its tests T1 to T15.
- `refused-marker-unwritable` (archived): the fallback marker folder `refusedCommits` reads.
- `refused-commit-auto-merge-pr-mode` (archived 2026-12-09): `refusedEarly`, the narrowing line this
  change replaces, and P-4 and P-5.

## Exit criteria

- The one selective gate (the evidence gate): `node scripts/test-suite.mjs --own-files` green, after the
  loop's merge of the base if one is due.
- `python3 scripts/check.py`, `openspec validate refused-commit-auto-merge-one-scan --type change --strict`,
  `claude plugin validate .` and `python3 scripts/gen-catalog.py --check` exit 0.

## Decisions cited

- ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), decisions 2 and 3: the hold judges a commit
  reachable from the head the loop judges and from no remote; a stale marker holds nothing. The
  narrowing keeps exactly that set.
- ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), decision 3: both marker folders are read as
  one set of facts; the one scan still reads both.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`), decision 1: `heldOnHead` reaches git through the module's
  `git()` and so through the seam; the tests run on real git (`realGit(t)`) so that a shim on `PATH` sees
  every call.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 2: the release note; no task writes a version.

No ADR is written or edited: the change records no decision, it removes a repeated read.

## Open decisions inherited

None.
