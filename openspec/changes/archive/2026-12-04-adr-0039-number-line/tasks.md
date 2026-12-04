<!-- devkit-stage tasks result=passed attempt=1 commit=64963dc0d5934e3e5a9d6a7b3da5f635123baa5d -->
# Tasks

Change: `adr-0039-number-line` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md)). Plan base: the branch at
`64963dc0` on `origin/main` `ab50de69`.

One phase: the edit is one header item of one record, and nothing must be green before it. Every
check compares the working tree with `git diff origin/main`, so it passes on the uncommitted tree.
No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR: the change carries
[release.md](release.md) with `packs: []` (ADR 0034).

Pinned text: a search of the repository for `Number: none` and for the old item's sentence
`next free number on the base and rewrites` finds no test file, no script and no map entry; it finds
the ADR records 0034, 0036, 0037, 0038, 0039 and 0044, the roadmap line of this change in
`openspec/roadmaps/train.md`, this change's `requirements.md` and three archived change files. No
test changes, and none is added (requirements.md).

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `number-line-states` | 1.1, 1.2 |
| AC-2 | `no-other-line` | 1.1, 1.2 |
| AC-3 | `check-passes` | 1.2 |

## 1. The number item of ADR 0039 (phase 1)

- [x] 1.1 In `docs/adr/0039-multi-roadmaps.md`, replace the `- Number:` item (its three lines, 7 to
  9 at the plan base, from `- Number: none; this record follows the release-note rule` to
  `its citations outside` followed by `openspec/changes/` in backticks) with exactly these three
  lines, the second and third indented by two spaces as the record's other header items are, and
  change no other line of any file under `docs/adr/`:

  ```text
  - Number: 0039, given by hand before the delivery train, in commit 1fcd12d9 of change multi-roadmaps
    (2026-11-29), because the train renumbers a record at the join and the links of the change's files
    did not follow
  ```

  Check: `git diff --numstat origin/main -- docs/adr/` prints the one line
  `3 3 docs/adr/0039-multi-roadmaps.md` (tab-separated), and `git diff -U0 origin/main -- docs/adr/`
  shows one hunk, `@@ -7,3 +7,3 @@`, whose three added lines are the lines above; `git status --short`
  lists no other file under `docs/adr/` (AC-1, AC-2).
- [x] 1.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate adr-0039-number-line --type change --strict`
  exits 0 on each part (AC-1 to AC-3). The `--own-files` part prints `selected no test file: <n> own
  files, none maps to a test` (the record takes rule S6, the change's own files rule S5, ADR 0036)
  and runs nothing. The pr-verifier records in `evidence.md` the `--own-files` part as its own `pass`
  row, `pass: selected no test file (<n> own files)`, with the run's `suite:` line if it prints one;
  the `python3 scripts/check.py` row; and, for AC-1 and AC-2, the outputs of the two `git diff`
  commands of 1.1.

## Workflow follow-up

- The review bench runs the adr-reviewer on the edited record: it judges that the edit corrects a
  fact (the number and how it was given) and changes no decision.
- The train runs the whole suite at the merge (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs`
  and `python3 scripts/check.py`).
- Before `enable-auto-merge`, the delivery reads `release.md` (`packs: []`): no version, no
  `CHANGELOG.md` entry and no ADR number to write.
- The archive ticks the `adr-0039-number-line` line of `openspec/roadmaps/train.md`.
- The retro proposes one roadmap line for the same stale `Number: none` item in ADRs 0036, 0037,
  0038 and 0044, after checking that each was numbered and still says none (requirements.md, Out of
  scope).
