<!-- devkit-stage tasks result=passed attempt=1 commit=851f77d3c083c2ebdade1c3aac026b38353fc21d -->
# Tasks

Change: `adr-stale-number-lines` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md)). Plan base: the branch at
`851f77d3` on `origin/main` `4cdd24e1`.

One phase: the edits are one header item in each of five records, and nothing must be green before
them. Every check compares the working tree with `git diff origin/main` or reads commits already on
`origin/main`, so it passes on the uncommitted tree. No task bumps a version, edits a CHANGELOG line
or a CI pin, or numbers an ADR: the change carries [release.md](release.md) with `packs: []`
(ADR 0034).

Pinned text: a search of the repository, archived changes aside, for `Number: none` finds no test
file, no script and no map entry; it finds the five records, the roadmap line of this change in
`openspec/roadmaps/train.md` and this change's own files. `scripts/test-map.json` has no key
for any of the five records. No test changes, and none is added (requirements.md).

Proof files: the outputs of 1.2 and 1.3 are saved under
`openspec/changes/adr-stale-number-lines/proof/` and the pr-verifier cites them in `evidence.md`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `number-lines-state` | 1.1, 1.2, 1.3 |
| AC-2 | `one-item-0044` | 1.1, 1.3 |
| AC-3 | `no-other-line` | 1.1, 1.3 |
| AC-4 | `check-passes` | 1.4 |

## 1. The Number items of ADRs 0036, 0037, 0038, 0044 and 0045 (phase 1)

- [x] 1.1 Edit the five records under `docs/adr/`, changing no other line of any file there; each
  continuation line is indented by two spaces, as the records' other header items are:
  - `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`: replace the `- Number:` item
    (lines 8 to 10 at the plan base, from `- Number: none; this record follows the release-note rule`
    to `on the base and rewrites its citations outside` followed by `openspec/changes/` in backticks)
    with exactly:

    ```text
    - Number: 0036, given by the release step of change selective-tests-by-map-2 after its delivery's
      merge of the base, in pull request #158 (commit 9c290e5a on main, 2026-11-27)
    ```

  - `docs/adr/0037-fast-suite.md` and `docs/adr/0038-fast-suite-own-files-by-content.md`: replace
    the `- Number:` item (lines 7 to 9 at the plan base, the same three lines as 0036's) with
    exactly these two lines, `<n>` being `0037` and `0038` respectively:

    ```text
    - Number: <n>, given by the delivery train at the join of change fast-suite,
      in commit 435e69ed (train 28, 2026-11-29)
    ```

  - `docs/adr/0045-train-draft-boarding.md`: replace the `- Number:` item (lines 7 to 9 at the plan
    base, from `- Number: none; this record follows the release-note rule (ADR 0034` to
    `its citations`) with exactly:

    ```text
    - Number: 0045, given by the delivery train at the join of change train-draft-boarding,
      in commit 95813ca9 (2026-12-05)
    ```

  - `docs/adr/0044-helper-conductor.md`: in the first `- Number:` item (line 5, one line), insert
    `, in merge commit 0f954e38 of change helper-conductor` right after
    `the coordinator's exception of 2026-11-29` (before its existing comma), so the line begins
    `- Number: 0044, given by hand as the coordinator's exception of 2026-11-29, in merge commit 0f954e38 of change helper-conductor, the same as ADR 0041's`
    and the rest of it is unchanged; it stays one line. Delete the second `- Number:` item (lines 25
    to 27 at the plan base, from `- Number: none; this record follows the release-note rule (ADR 0034
    (0034-release-at-merge.md),` to `its citations outside` followed by `openspec/changes/` in
    backticks).

  Check: `git diff --numstat origin/main -- docs/adr/` prints exactly five lines (tab-separated):
  `2 3` for 0036, 0037, 0038 and 0045 and `1 4` for 0044; `grep -c '^- Number:'
  docs/adr/0044-helper-conductor.md` prints `1`; `grep -l 'Number: none' docs/adr/*.md` finds none of
  the five files (AC-1, AC-2, AC-3).
- [x] 1.2 Check the cited commits and pull request and save the commands with their output to
  `openspec/changes/adr-stale-number-lines/proof/number-commits.txt`, each command line before its
  output:
  - `git merge-base --is-ancestor <c> origin/main && echo "<c> ancestor"` for each of `9c290e5a`,
    `435e69ed`, `0f954e38` and `95813ca9`: four `ancestor` lines;
  - `git show -s --format='%H | %P | %ad | %s' --date=short 9c290e5a 435e69ed 0f954e38 95813ca9`:
    the dates cited (2026-11-27, 2026-11-29, 2026-11-29, 2026-12-05), and the two parents of each of
    the three merge commits;
  - `git diff -M --name-status 9c290e5a^1 9c290e5a -- docs/adr/`: an `R` line from
    `docs/adr/a-change-runs-only-the-tests-its-files-map-to.md` to
    `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`;
  - `git diff -M --name-status 435e69ed^2 435e69ed -- docs/adr/`: `R` lines from
    `docs/adr/fast-suite.md` to `docs/adr/0037-fast-suite.md` and from
    `docs/adr/fast-suite-own-files-by-content.md` to `docs/adr/0038-fast-suite-own-files-by-content.md`
    (the second parent is the joined head of fast-suite; against the first, the train's head, both
    records read as added);
  - `git diff -M --name-status 0f954e38^1 0f954e38 -- docs/adr/`: an `R` line from
    `docs/adr/0041-helper-conductor.md` to `docs/adr/0044-helper-conductor.md` (the first parent is
    helper-conductor's own branch, where the record carried 0041);
  - `git diff -M --name-status 95813ca9^2 95813ca9 -- docs/adr/`: an `R` line from
    `docs/adr/train-draft-boarding.md` to `docs/adr/0045-train-draft-boarding.md` (the second parent
    is the joined head of train-draft-boarding);
  - `git log --oneline --ancestry-path 435e69ed..origin/main --grep='record train' | tail -1`:
    `chore(train): record train 28`;
  - `gh pr view 158 --json number,title,state,mergedAt`: `state` `MERGED`, and `title` equal to the
    subject of `9c290e5a` without its ` (#158)` suffix.

  Check: every expectation above holds in the saved file; a command whose output differs stops the
  change and is reported to the conducting session (AC-1).
- [x] 1.3 Save `git diff -U0 origin/main -- docs/adr/` and `git status --short -- docs/adr/` to
  `openspec/changes/adr-stale-number-lines/proof/adr-diff.txt`. Check: six hunks, one per record and
  two for 0044 (`@@ -5 +5 @@` and `@@ -25,3 +24,0 @@`), the others `@@ -8,3 +8,2 @@` (0036) and
  `@@ -7,3 +7,2 @@` (0037, 0038, 0045); every removed and added line is a line of a `Number:` item;
  `git status --short` lists only the five records under `docs/adr/` (AC-1, AC-2, AC-3).
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate adr-stale-number-lines --type change --strict`
  exits 0 on each part (AC-1 to AC-4). The `--own-files` part runs only while
  `/var/tmp/devkit-suite/whole-suite.lock` does not exist, with `env TMPDIR=/private/var/tmp/devkit-suite`
  before the command, as a background command of the tool and never with a shell `&`. It prints
  `selected no test file: <n> own files, none maps to a test` (the records take rule S6, the change's
  own files rule S5, ADR 0036) and runs nothing. The pr-verifier records in `evidence.md` the
  `--own-files` part as its own `pass` row, `pass: selected no test file (<n> own files)`, with the
  run's `suite:` line if it prints one; the `python3 scripts/check.py` row; and, for AC-1 to AC-3,
  the proof files of 1.2 and 1.3.

## Workflow follow-up

- The review bench runs the adr-reviewer on the five edited records: it judges that the edits
  correct facts (each number and how it was given) and change no decision.
- The train runs the whole suite at the merge (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs`
  and `python3 scripts/check.py`).
- Before `enable-auto-merge`, the delivery reads `release.md` (`packs: []`): no version, no
  `CHANGELOG.md` entry and no ADR number to write.
- The archive ticks the `adr-stale-number-lines` line of `openspec/roadmaps/train.md`.
- The retro proposes one roadmap line for the rule that leaves the item stale: the train's join
  renumbers a record without rewriting its `Number:` item (requirements.md, Out of scope).
