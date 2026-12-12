<!-- devkit-stage evidence result=passed attempt=1 commit=fb70999cefeefa70eb8423f59b575a870c159582 -->
Commit: fb70999cefeefa70eb8423f59b575a870c159582

# Evidence: rewrite-citations-wrapped-adr

## Verification

The test runs were taken at earlier commits of this branch and saved under `proof/`; each row names the commit its
file records. `git diff 63effbe9 fb70999c` outside `openspec/` is empty, so the green runs, the mutations and the
gate ran on the code of this commit. `check.py` and `openspec validate` were run at this commit.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.14 own files | `node scripts/test-suite.mjs --own-files` | pass: run with `TMPDIR=/var/tmp/rcwa` and `--concurrency=3` at af06bbe5; `suite: 72 files, 4871 tests, 4871 pass, 0 fail, 1329.8s, concurrency 3`, exit 0; the 72 `selected` lines are in `proof/gate-own-files.txt`; load 2.88 4.51 3.43 at the start, 2.08 3.01 3.80 at the end, with another session's gate beside it |
| 1.15 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |
| 1.16 validate | `npx --no-install openspec validate rewrite-citations-wrapped-adr --type change --strict` | pass: `Change 'rewrite-citations-wrapped-adr' is valid`, exit 0 |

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
