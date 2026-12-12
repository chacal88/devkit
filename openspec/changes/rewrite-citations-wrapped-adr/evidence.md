<!-- devkit-stage evidence result=passed attempt=2 commit=8eb3046b3c41903221ee9a362e6a89b1f31a873a -->
Commit: 8eb3046b3c41903221ee9a362e6a89b1f31a873a

# Evidence: rewrite-citations-wrapped-adr

## Verification

The test runs were taken at earlier commits of this branch and saved under `proof/`; each row names the commit its
file records. `git diff 63effbe9 fb70999c` outside `openspec/` is empty, so the green runs, the mutations and the
gate ran on the code of `fb70999c`. `check.py` and `openspec validate` were run at `fb70999c`. That paragraph and
the rows numbered 1.x, with the first acceptance table, are round 0's record.

Review round 1 (the rows numbered 2.x and the second acceptance table): the green run was taken at `503fac14` (the
merge of `origin/main` at `719ab3d5`), the mutations at `7b2a4ece`, the own-files gate, `check.py` and
`openspec validate` at `6c7069d8`. `git diff --name-only 503fac14 8eb3046b` lists only paths under the change's
folder, so all of them ran on the code of the commit named at the top. This file was written after them.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.14 own files | `node scripts/test-suite.mjs --own-files` | pass: run with `TMPDIR=/var/tmp/rcwa` and `--concurrency=3` at af06bbe5; `suite: 72 files, 4871 tests, 4871 pass, 0 fail, 1329.8s, concurrency 3`, exit 0; the 72 `selected` lines are in `proof/gate-own-files.txt`; load 2.88 4.51 3.43 at the start, 2.08 3.01 3.80 at the end, with another session's gate beside it |
| 1.15 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |
| 1.16 validate | `npx --no-install openspec validate rewrite-citations-wrapped-adr --type change --strict` | pass: `Change 'rewrite-citations-wrapped-adr' is valid`, exit 0 |
| 2.11 own files | `node scripts/test-suite.mjs --own-files` | pass: run with `TMPDIR=/var/tmp/r` and `--concurrency=3` at 6c7069d8; `suite: 73 files, 4732 tests, 4732 pass, 0 fail, 1582.4s, concurrency 3`, exit 0; the 73 `selected` lines are in `proof/gate-own-files-review-1.txt`; load 3.59 2.90 2.40 at the start with 1 other gate running, 4.12 5.95 6.28 read after the run. That file's header explains the 4732 tests against round 0's 4871: `main` at `719ab3d5` brought `roadmap-named-split`, which moves tests of `roadmap-named.test.mjs` into new files that the map selects only where their scripts changed. `TMPDIR` differs from the `/var/tmp/rcwa` that H-4 of `tasks.md` states |
| 2.12 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, at 6c7069d8 (`proof/checks-review-1.txt`) |
| 2.13 validate | `npx --no-install openspec validate rewrite-citations-wrapped-adr --type change --strict` | pass: `Change 'rewrite-citations-wrapped-adr' is valid`, exit 0, at 6c7069d8 (`proof/checks-review-1.txt`). It covers the revised AC-4: "a wrapped citation of another change's ADR whose two lines the branch adds is numbered too when the base numbered that ADR, and refused as the one-line form is when it has not landed; a wrapped citation of which the branch adds only one line is not read as the change's (a declared limit: the scan reads the lines the branch adds)" |

### Runs

THE TWO is `plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs`
(`tasks.md`, H-4).

| Run | Command | Result |
| --- | --- | --- |
| 1.5 red run | `node scripts/test-suite.mjs` THE TWO | pass: red on the base as the plan expects. At e7767ce9 with the tests of 1.2 to 1.4 uncommitted and the base's code, `TMPDIR=/var/tmp/rcwa`, `--concurrency=3`: `suite: 2 files, 241 tests, 228 pass, 13 fail, 99.8s, concurrency 3`, exit 1. The 13 failing names are listed below (`proof/red-new-tests.txt`) |
| 1.8 green run | `node scripts/test-suite.mjs` THE TWO | pass: at 63effbe9, `TMPDIR=/var/tmp/rcwa`, `--concurrency=3`: `suite: 2 files, 241 tests, 241 pass, 0 fail, 92.7s, concurrency 3`, exit 0 (`proof/green-two-files.txt`) |
| 1.9 green run, real git | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` THE TWO | pass: at 63effbe9, `TMPDIR=/var/tmp/rcwa`, `--concurrency=3`: `suite: 2 files, 241 tests, 241 pass, 0 fail, 94.7s, concurrency 3`, exit 0 (`proof/green-two-files-real.txt`) |
| 1.10 mutations | `node scripts/test-suite.mjs --test-name-pattern=<expected red tests>` on their file | pass: at 4cbd7b08, M1 to M7 each turned red the tests H-5 names and every test its pattern selected failed; each mutated file restored with an equal sha256 (`proof/mutation.txt`, detail below) |
| 1.11 changed files and glued citations | `git diff --name-status origin/main` and the `git grep` of task 1.1 | pass: at 4cbd7b08, the four planned files are `M`, every other path is added under the change's folder, and the grep printed nothing (exit 1) (`proof/diff-check.txt`). Appended after the merge of task 1.13, at fb70999c: the same four files are `M` outside `openspec/changes/`, and the grep printed nothing (exit 1) |
| 1.12 citation tokens on added lines | the `git diff -U0` and `grep` pipeline of task 1.12 | pass: at 4cbd7b08, nothing printed (exit 1) (`proof/own-grep.txt`). Appended after the merge of task 1.13, at fb70999c: nothing printed (exit 1) |
| 2.4 red run, round 1 | `node scripts/test-suite.mjs` THE THREE | pass: red as the plan expects. At 5c5a0093 with the tests of 2.1 to 2.3 uncommitted and the code of section 1, `TMPDIR=/var/tmp/rcwa`, `--concurrency=3`: `suite: 3 files, 258 tests, 256 pass, 2 fail, 83.7s, concurrency 3`, exit 1. The failing tests are T18 (`rewrite-citations-wrapped-adr review-1 AC-4 note: a title ending in the word ADR and a body starting with a bracketed slug are no citation`) and U1 (`unnumbered-adr-citation-tests rewrite-citations-wrapped-adr review-1 (AC-2) a test naming a document whose only citation is wrapped and holding only the slug form is listed`); load 2.37 1.61 1.52 (`proof/red-review-1.txt`) |
| 2.6 checks of the scanner edit | the two `grep -c` commands of task 2.6 on `unnumbered-adr-citations.test.mjs`, and a fixed-string third | pass: counted at 8eb3046b. The first check prints 1, as the task states. The second, ``grep -c "includes(.ADR \["``, prints 9, not the 0 the task states: its pattern also matches test code that writes the slug form (8 fixture strings and the test's own assertion on the rewritten text, at line 151). The intent holds: ``grep -cF 'includes(`ADR [${slug}]`)'``, the scanner's former filter, prints 0 |
| 2.7 changed files and citation tokens after the merge | tasks 1.11 and 1.12 again | pass: at 503fac14, outside `openspec/changes/` five files are `M` (the four of round 0 and `unnumbered-adr-citations.test.mjs`), the glued-citation grep printed nothing (exit 1) (`proof/diff-check.txt`) and the added-lines search printed nothing (exit 1) (`proof/own-grep.txt`) |
| 2.8 green run, round 1 | `node scripts/test-suite.mjs` THE THREE | pass: at 503fac14, `TMPDIR=/var/tmp/rcwa`, `--concurrency=3`: `suite: 3 files, 258 tests, 258 pass, 0 fail, 81.5s, concurrency 3`, exit 0; load 3.28 2.46 1.87 (`proof/green-review-1.txt`). This run used the fake git; no `DEVKIT_SUITE_GIT=real` run is recorded for round 1 |
| 2.9 mutations, round 1 | `node scripts/test-suite.mjs --test-name-pattern=<expected tests>` on their file | pass: at 7b2a4ece, M8 to M13 each turned red exactly the expected test (detail below); each mutated file restored with an equal sha256. Each run selected only the expected tests (`proof/mutation-review-1.txt`) |

Failing names of the red run:

- `release-note AC-5 mask: no hook builds the ADR number pattern except adrNumberRe` (P)
- `rewrite-citations-wrapped-adr AC-1 rewrite (boundary): ADR glued to a letter or a digit is left as written, after anything else it is numbered` (T14)
- `rewrite-citations-wrapped-adr AC-1 rewrite: a citation that wraps after ADR is numbered with its break, indentation and prefix kept` (T1)
- `rewrite-citations-wrapped-adr AC-2 step: a file whose only citation is wrapped is numbered, in docs and in the change's own folder, where the - ADR: line stays` (T5)
- `rewrite-citations-wrapped-adr AC-3 give-back: givenBackBySpan gives a wrapped number back with its break kept` (T4)
- `rewrite-citations-wrapped-adr AC-3 join check: the join's rewrite of a wrapped citation passes the line rule` (T12)
- `rewrite-citations-wrapped-adr AC-3 mask: a wrapped number masks back to the wrapped slug form, and another number or a blank line does not` (T3)
- `rewrite-citations-wrapped-adr AC-3 renumber: a second assign after the base took the number gives the wrapped citations back and renumbers them, with a merge` (T7)
- `rewrite-citations-wrapped-adr AC-3 renumber: a second assign after the base took the number gives the wrapped citations back and renumbers them, with no merge` (T7)
- `rewrite-citations-wrapped-adr AC-3 state: the step's wrapped number is a release edit and the release reads assigned` (T6)
- `rewrite-citations-wrapped-adr AC-4 citation: a wrapped citation of an ADR that has not landed is refused, in a file the branch adds and on two lines it adds` (T9)
- `rewrite-citations-wrapped-adr AC-4 citation: a wrapped citation of another change's ADR the base numbered is numbered too` (T8)
- `rewrite-citations-wrapped-adr AC-5 state: a numbered head that still holds a wrapped citation of the ADR is hand naming the record` (T11)

T2 is not among them: it passed on the base, as the test table of `tasks.md` states ("green on the base for these
lines"; mutation M1 turns it red). The list in the text of task 1.5 names T2 among the failing tests, so that list and
the run differ by T2.

Mutations (at 4cbd7b08; H-5 of `tasks.md` states each edit):

| Mutation | Red tests observed |
| --- | --- |
| M1, the wrapped part of the separator accepts any white space | T2, T3, T10 (3 of 3 selected) |
| M2, the left boundary removed | T14, P, `release-note AC-5 mask: adrNumberRe matches ADR <number> as a whole token, global, and escapes the number` (3 of 3) |
| M3, the empty line at a hunk header removed | T10 (1 of 1) |
| M4, the put-back of the `- ADR:` lines removed | T5, `release-note AC-5 rewrite: the own folder keeps the - ADR: lines of decisions.md and release.md as written, and rewrites the other lines` (2 of 2) |
| M5, the line rule ignores the line before | T12 (1 of 1) |
| M6, the "still cited" check back to the one-line text | T11 (1 of 1) |
| M7, the two pattern lists back to the one-line text | T5, T8 (2 of 2) |

### Acceptance criteria

"Green" below means: passed in the 1.8 and 1.9 runs, which report 241 of 241 passing.

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `rewrite-wrapped-forms`: `rewriteCitations` turns a citation that wraps after `ADR` into `ADR` and the number, with the break, indentation and prefix unchanged, for each form: plain newline, newline with indentation, `\r\n`, and each of the prefixes `//`, `#`, `*`, `>`; a blank line between `ADR` and `[<slug>]` leaves the text unchanged. `ADR` glued to a letter or a digit on its left is left as written, on one line or wrapped, while `ADR` after any other character is numbered. | Plain newline, indentation, `\r\n`, `//`, `#`, `*`, `>`: T1 asserts each form and the one-line control; red on the base, green. Blank line (empty, spaces only, `\r\n`): T2, green, red under M1. Glued to a letter or a digit, one line and wrapped: T14, green, red on the base and under M2. After another character (start of text, `(`, `-`, and `(` wrapped): T14. | pass |
| AC-2 | `numbering-opens-wrapped-only`: the delivery step numbers a file whose only citation of the slug is wrapped, both outside `openspec/changes/` and in the change's own folder, where a `- ADR:` line stays as written. | Outside `openspec/changes/` (`docs/z.md`), in the own folder (`design.md`), and the `- ADR:` line kept beside a wrapped citation (`decisions.md`): T5 runs the step and asserts each; red on the base, green, red under M7 (and under M4 for the kept line). | pass |
| AC-3 | `wrapped-number-reads-back`: after the numbering, a wrapped numbered citation stales no evidence, passes the train's join check and is given back as `ADR [<slug>]` with its break kept. | Stales no evidence: T6 (release-edit predicate true, release reads `assigned`, a changed word false). Stales no plan approval: T7 asserts the plan digest in both cases. Join check, outside and inside a boarded folder and beside a landed record: T12, red under M5; T13 refuses another number and a changed word. Given back with its break kept: the mask (T3), span by span (T4), a later run with a merge and with no merge (T7, two cases). T3, T4, T6, T7, T12 red on the base; all green. | pass |
| AC-4 | `wrapped-foreign-citation`: a wrapped citation of another change's ADR that the base numbered is numbered too, and a wrapped citation of an ADR that has not landed is refused as the one-line form is. | Numbered by the base: T8, red on the base and under M7, green. Not landed, in a file the branch adds and on two lines added to a file the base holds: T9 runs both, exit 2 with the refusal, head unchanged, clean tree; red on the base, green. No citation across two hunks or a blank line: T10, green, red under M1 and M3. | pass |
| AC-5 | `wrapped-still-cited`: a numbered head that still holds a wrapped `ADR [<slug>]` reads as `still cited`. | T11: the state is `hand`, naming the record; red on the base, green, red under M6. | pass |

Round 1 mutations (at 7b2a4ece; H-8 of `tasks.md` states each edit):

| Mutation | Result observed |
| --- | --- |
| M8, the shared-number match drops the separator | T15 red (1 of 1 selected) |
| M9, the "still cited" check without its text test | T16 red (1 of 1) |
| M10, the landed filter ignores the line before | T17 red (1 of 1) |
| M11, a second builder of the token in `release-merge.mjs` | P red (1 of 1) |
| M12, the note's title and body joined by one line break | T18 red, T19 stays green (2 selected) |
| M13, the scanner's document filter back to the one-line text | U1 red (1 of 1) |

### Acceptance criteria, review round 1

"Green" below means: passed in the 2.8 run, which reports 258 of 258 passing. AC-4 is the revised text.

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `rewrite-wrapped-forms`, text unchanged from the table above | The tests of the row above (T1, T2, T14) are in the files of the 2.8 run, green with the round 1 code. P, extended to count the shared prefix across the hooks, is green and red under M11. | pass |
| AC-2 | `numbering-opens-wrapped-only`, text unchanged | T5 green. Added in round 1: U1, the unnumbered-citation scanner lists a test that pins only the slug form of a document whose only citation is wrapped; red before task 2.6, green, red under M13. | pass |
| AC-3 | `wrapped-number-reads-back`, text unchanged | The tests of the row above are green. Added in round 1: T15, a wrapped citation of the second of two records sharing a number stales no evidence (green, red under M8); T17, the join check passes a wrapped landed citation left standing beside a numbered one (green, red under M10). T15 and T17 guard round 0's code and were green before section 2's code. | pass |
| AC-4 | `wrapped-foreign-citation`, revised: a wrapped citation of another change's ADR whose two lines the branch adds is numbered too when the base numbered that ADR, and refused as the one-line form is when it has not landed; a wrapped citation of which the branch adds only one line is not read as the change's (a declared limit: the scan reads the lines the branch adds) | Two lines added, ADR numbered by the base: T8, green. Two lines added, ADR not landed: T9, green. One line added: T20, green; the branch adds the line holding the slug to a base file whose line before ends with the word, and another change's ADR is neither refused while not landed nor numbered once landed, while the change's own ADR in the same edit is numbered. T20 does not run the other half (only the line ending with the word added). Also from round 1: a note title ending in the word `ADR` and a body starting with a bracketed slug are no citation (T18, red before task 2.5, green, red under M12), and a wrapped citation inside the body is still refused (T19, green). | pass |
| AC-5 | `wrapped-still-cited`, text unchanged | T11 green. Added in round 1: T16, a bracketed slug with no `ADR` before it is no citation still standing (green, red under M9). | pass |

Declared limit of AC-4 (`proposal.md`, the spec delta, `release.md`; pinned by T20): a wrapped citation of another
change's ADR of which only one of its two lines is added by the branch is not read, so it is neither refused while
its ADR has not landed nor numbered once it has. A wrapped citation of the change's own ADR is numbered either way,
because the rewrite reads whole files.
