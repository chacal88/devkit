<!-- devkit-stage tasks result=passed attempt=1 commit=9b2bc113c6d7ec8ff46ec70d5566dddf46a4ccc2 -->
# Tasks

Change: `adr-stale-number-lines-2` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md)). Plan base: the branch at
`9b2bc113` on `origin/main` `39107512`.

One phase: the edits are one header item in each of five records, and nothing must be green before
them. Every check compares the working tree with `git diff origin/main` or reads commits already on
`origin/main`, so it passes on the uncommitted tree. No task bumps a version, edits a CHANGELOG line
or a CI pin, or numbers an ADR: the change carries [release.md](release.md) with `packs: []`
(ADR 0034).

Pinned text: no test reads the five records (a search of the `.mjs`, `.py` and `.json` files for
their file names finds none); the `Number: none` strings in
`plugins/openspec/hooks/release-merge.test.mjs` and
`plugins/openspec/hooks/delivery-train-after-citations.test.mjs` are fixture constants, not read from
`docs/adr/`. `scripts/test-map.json` has no key for any of the five records. No test changes, and
none is added (requirements.md).

Proof files: the outputs of 1.2 and 1.3 are saved under
`openspec/changes/adr-stale-number-lines-2/proof/` and the pr-verifier cites them in `evidence.md`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `number-lines-state` | 1.1, 1.2, 1.3 |
| AC-2 | `no-other-line` | 1.1, 1.3 |
| AC-3 | `check-passes` | 1.4 |

Variants of AC-1, one per record; each is proven by its own lines of the two proof files:

| Variant | Edit (1.1) | Commit check (1.2) | Diff check (1.3) |
|---|---|---|---|
| 0049, release step | the 0049 text below | `5692fc7e` ancestor; `R` line against `^1` | `@@ -7,2 +7,2 @@` in 0049 |
| 0051, train join | the train text, 0051 | `b0bcf61e` ancestor; `R` line against `^2` | `@@ -7,3 +7,2 @@` in 0051 |
| 0053, train join | the train text, 0053 | `98e887b9` ancestor; `R` line against `^2` | `@@ -7,3 +7,2 @@` in 0053 |
| 0054, train join | the train text, 0054 | `0b8ad7e3` ancestor; `R` line against `^2` | `@@ -7,5 +7,2 @@` in 0054 |
| 0055, train join | the train text, 0055 | `61d38866` ancestor; `R` line against `^2` | `@@ -7,3 +7,2 @@` in 0055 |

## 1. The Number items of ADRs 0049, 0051, 0053, 0054 and 0055 (phase 1)

- [x] 1.1 Edit the five records under `docs/adr/`, changing no other line of any file there. In each,
  replace the whole `- Number:` item, from the line starting `- Number: none; this record follows the
  release-note rule` to the last line before the next line starting `- `, with exactly two lines; the
  second is indented by two spaces, as the records' other header items are:
  - `docs/adr/0049-coordination-cleanup.md`: the item is lines 7 and 8 at the plan base (ending
    `rewrites its citations`, before `- Relies on:`); replace it with:

    ```text
    - Number: 0049, given by the release step of change coordination-cleanup, in commit 5692fc7e
      (chore(release): assign the release of coordination-cleanup, 2026-12-06)
    ```

  - `docs/adr/0051-tick-firing-in-another-folder.md` (lines 7 to 9, ending `record once, at the merge,
    and rewrites its citations`, before `- Relies on:`), `docs/adr/0053-change-state-stage-results.md`
    (lines 7 to 9, the same text, before `- Relies on:`), `docs/adr/0054-roadmap-run-preopens-sessions.md`
    (lines 7 to 11, ending `merge, not by hand.`, before `- Owner's words:`) and
    `docs/adr/0055-refused-marker-unwritable.md` (lines 7 to 9, ending `its citations outside` and
    `openspec/changes/` in backticks with a full stop, before `- Relies on:`): replace the item with
    these two lines, `<n>`, `<id>`, `<c>` and `<date>` being respectively `0051`,
    `tick-firing-in-another-folder`, `b0bcf61e`, `2026-12-06`; `0053`, `change-state-stage-results`,
    `98e887b9`, `2026-12-06`; `0054`, `roadmap-run-preopens-sessions`, `0b8ad7e3`, `2026-12-06`;
    `0055`, `refused-marker-unwritable`, `61d38866`, `2026-12-07`:

    ```text
    - Number: <n>, given by the delivery train at the join of change <id>,
      in commit <c> (<date>)
    ```

  Check: `git diff --numstat origin/main -- docs/adr/` prints exactly five lines (tab-separated):
  `2 2` for 0049, `2 3` for 0051, 0053 and 0055, `2 5` for 0054; `grep -l 'Number: none'
  docs/adr/0*.md` prints nothing; `grep -n '^- Number:' docs/adr/00{49,51,53,54,55}-*.md` prints one
  line per file, each at line 7, each starting with that file's number (AC-1, AC-2).
- [x] 1.2 Check the cited commits and save the commands with their output to
  `openspec/changes/adr-stale-number-lines-2/proof/number-commits.txt`, each command line before its
  output (one command per line; no fetch):
  - `git merge-base --is-ancestor <c> origin/main && echo "<c> ancestor"` for each of `5692fc7e`,
    `b0bcf61e`, `98e887b9`, `0b8ad7e3` and `61d38866`: five `ancestor` lines;
  - `git show -s --format='%h | %p | %ad | %s' --date=short 5692fc7e b0bcf61e 98e887b9 0b8ad7e3 61d38866`:
    the dates cited (2026-12-06 four times, then 2026-12-07); `5692fc7e` with one parent and the
    subject `chore(release): assign the release of coordination-cleanup`; the four others with two
    parents and a subject starting `chore(train): join`;
  - `git diff -M --name-status 5692fc7e^1 5692fc7e -- docs/adr/`: an `R` line from
    `docs/adr/coordination-cleanup.md` to `docs/adr/0049-coordination-cleanup.md`;
  - for each train join `<c>` and its record `<slug>` (`b0bcf61e` tick-firing-in-another-folder,
    `98e887b9` change-state-stage-results, `0b8ad7e3` roadmap-run-preopens-sessions, `61d38866`
    refused-marker-unwritable), `git diff -M --name-status <c>^2 <c> -- docs/adr/`: an `R` line from
    `docs/adr/<slug>.md` to the record's numbered name (the second parent is the joined head; against
    the first, the train's head, the record reads as added).

  Check: every expectation above holds in the saved file; a command whose output differs stops the
  change and is reported to the conducting session (AC-1, its five variants).
- [x] 1.3 Save `git diff -U0 origin/main -- docs/adr/` and `git status --short -- docs/adr/` to
  `openspec/changes/adr-stale-number-lines-2/proof/adr-diff.txt`. Check: five hunks, one per record:
  `@@ -7,2 +7,2 @@` (0049), `@@ -7,3 +7,2 @@` (0051, 0053, 0055), `@@ -7,5 +7,2 @@` (0054); every
  removed and added line is a line of a `Number:` item; `git status --short -- docs/adr/` lists only
  the five records (AC-1, AC-2).
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate adr-stale-number-lines-2 --strict`
  exits 0 on each part (AC-1 to AC-3). The conducting session runs the `--own-files` part, not the
  implementer: under the machine's suite slot, only while `/var/tmp/devkit-suite/whole-suite.lock`
  does not exist, with `env TMPDIR=/var/tmp/devkit-suite` before the command, as a background command
  of the tool and never with a shell `&`. It prints
  `selected no test file: <n> own files, none maps to a test` (the records take rule S6, the change's
  own files rule S5, ADR 0036) and runs nothing. The pr-verifier records in `evidence.md` one row per
  part, each with its literal command: `node scripts/test-suite.mjs --own-files` as
  `pass: selected no test file (<n> own files)`, with the run's `suite:` line if it prints one;
  `python3 scripts/check.py`; `openspec validate adr-stale-number-lines-2 --strict`; and, for AC-1
  and AC-2, the proof files of 1.2 and 1.3.

## Workflow follow-up

- The review bench runs the adr-reviewer on the five edited records: it judges that the edits correct
  facts (each number and how it was given) and change no decision, including the removed last
  sentence of 0054's item.
- The train runs the whole suite at the merge (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs`
  and `python3 scripts/check.py`).
- Before `enable-auto-merge`, the delivery reads `release.md` (`packs: []`): no version, no
  `CHANGELOG.md` entry and no ADR number to write.
- The rule that leaves the item stale is the in-flight change `train-join-number-item`; no retro line
  is owed for it.
