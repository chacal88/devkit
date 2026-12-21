<!-- devkit-stage evidence result=passed attempt=2 commit=b5967760ad96f7c572269005c70888497edfd958 -->
Commit: b5967760ad96f7c572269005c70888497edfd958

# Evidence: guard-other-modes-crash

## Verification

This is the evidence after review round 1 and its fixes (tasks 1.12 to 1.18, hardening H-9 and its two revisions). The
base is `origin/main` at `0935ed3a`, merged into the branch at `186554f0`. The test runs below were made by the
conducting session under a suite slot; their extracted lines are under `proof/`. The verifier read those files and the
tests and ran no test, suite, `test-suite.mjs` or `train-head.mjs`. The code, test and documentation files (`plugins/`,
`scripts/`, `docs/`) are unchanged since `3b129855`, the commit the filtered runs and mutations M5, M7, M9, M10 and
M15 to M31 ran on: `git diff --name-only 3b129855 HEAD -- plugins scripts docs` lists nothing. The gate and the train
head ran on `85cad456`, which holds the same code. The verifier ran the static commands at `b5967760`.

The tests are T1 to T29 of `plugins/openspec/hooks/guard.test.mjs` and P1 to P24 of
`plugins/openspec/hooks/guard-pr-merge.test.mjs`, numbered as `tasks.md` (H-7 and H-9) numbers them. Each test name
starts `guard-other-modes-crash AC-<n>`. The count of tests with that prefix at this head is 29 and 24, counted by
`grep -n "guard-other-modes-crash" ` of each file.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 and 1.16 evidence gate | `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs --own-files --concurrency=3` | pass: at `85cad456`; `proof/own-files.txt` holds 79 `selected` lines; `suite: 79 files, 5602 tests, 5602 pass, 0 fail, 1556.3s, concurrency 3`; exit 0 |
| 1.13 phase gate, the two changed files whole | `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs --concurrency=3` | pass: at `3b129855`, `proof/green-r1.txt`; `suite: 2 files, 483 tests, 483 pass, 0 fail, 115.8s, concurrency 3`; exit 0 |
| 2.3 strict validation | `openspec validate guard-other-modes-crash --type change --strict` | pass: exit 0 at `b5967760`, `Change 'guard-other-modes-crash' is valid` |
| 1.8 content check | `python3 scripts/check.py` | pass: exit 0 at `b5967760`, `all checks passed` |
| 1.17 proof folder has no home path | `grep -rn "/Users/\|/home/\|/tmp/claude" openspec/changes/guard-other-modes-crash/proof/` | pass: printed nothing at `b5967760` (grep exit 1) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt` holds `result: passed`, `exit: 0`, `head: e620484a04d9eb787c533cefc5c62fab48d99203`, 79 `selected` lines and `suite: 79 files, 5602 tests, 5602 pass, 0 fail, 1570.8s, concurrency 3` (base 0935ed3, branch 85cad45). The file keeps no `numbered` field |

The gate row's command is the literal command of tasks 1.9 and 1.16. The first delivery's note about a
`TMPDIR=/var/tmp/d` form no longer applies: every run in `proof/` named in this file ran with `TMPDIR=/var/tmp/gp`,
except M1 to M4, M6, M8 and M11 to M14, which kept their first-delivery run with `TMPDIR=/var/tmp/d`.

The two filtered runs of task 1.13 are in `proof/green-r1.txt` and are no gate rows, because they select tests by
`--test-name-pattern`: `guard.test.mjs` 29 tests, 29 pass, 0 fail, 5.1s, exit 0; `guard-pr-merge.test.mjs` 24 tests,
24 pass, 0 fail, 19.4s, exit 0. The first delivery's runs (`proof/green.txt`, at `9b662bbd`: 20 and 16 tests, 465 in the
two files whole) are superseded by these.

Other static reads at `b5967760`: `origin/main` is `0935ed3a` and is the merge base of the branch, so the base has not
moved since the merge. `merge-check.json` holds `"merge": "186554f00cd402a4cf6b5231cba543a08c37775c"`, `"result":
"green"`, `"at": "2026-12-15T13:40:22.151Z"`: that is the change-loop merge-check result at the merge commit, read from
the file; the verifier did not run `merge-check` again.

### Base run (red expected)

`proof/base-run.txt`: `plugins/openspec/hooks/guard.mjs` of `origin/main` (`0935ed3a`) in a scratch clone, with the
branch's tests at `3b129855` (`git status --short` there: `M  plugins/openspec/hooks/guard.mjs`). The clone was deleted
after the runs. Both runs exit 1, as expected.

- `guard.test.mjs`: `suite: 1 files, 29 tests, 7 pass, 22 fail`. Red: 11 tests of AC-1 (T1, T3, T4, T20 to T26, T29), T5
  (AC-2), T6, T27 and T28 (AC-3), T9 to T12 (AC-8) and T14 to T16 (AC-9). The seven that pass on the base are T2, T7, T8,
  T13, T17, T18 and T19: they pin behaviour the base already had.
- `guard-pr-merge.test.mjs`: `suite: 1 files, 24 tests, 4 pass, 20 fail`. Red: nine of AC-4 (P6, P7, P8, P14, P15, P16,
  P21, P23, P24), six of AC-5 (P9, P11, P17, P18, P19, P22), three of AC-6 (P1, P2, P3) and two of AC-7 (P12, P13).

### Mutations (red runs)

Each mutation ran in a scratch clone of the branch; the test run is `--test-name-pattern=^guard-other-modes-crash` on the
file named, and each exits 1 with the tests named red. M1 to M14 are the first delivery's and are kept; their files are
`proof/mutation-m1.txt` to `proof/mutation-m14.txt`, and M5, M7, M9 and M10 were rewritten at `3b129855` (their files
hold the new run). M15 to M31 ran at `3b129855` (`proof/mutation-m15.txt` to `proof/mutation-m31.txt`).

| Mutation | What changed in `guard.mjs` | Red tests |
| --- | --- | --- |
| M1 | `REMOTE_URL` loses its leading `^` | P4 (16 tests, 1 fail, at `9b662bbd`) |
| M2 | `REMOTE_URL` loses its trailing `$` | P1, P2, P3, P5 (16 tests, 4 fail, at `9b662bbd`) |
| M3 | `timeout <= 0` becomes `timeout < 0` | P12 (at `9b662bbd`) |
| M4 | the bound is made once per merge, not once per command | P13 (at `9b662bbd`) |
| M5 | `COMMENT_START` loses its leading-boundary group | P10 (24 tests, 1 fail) |
| M6 | the `chore/archive-` pattern loses its `^` | T8 (20 tests, 1 fail, at `9b662bbd`) |
| M7 | `joinContinued(blankQuotes(c).text)` swapped to `blankQuotes(joinContinued(c)).text` | T3 (29 tests, 1 fail) |
| M8 | the dispatch table keeps only `bash` | T5, T7, T8, T9 to T16 (20 tests, 11 fail, at `9b662bbd`) |
| M9 | `groupsAsWords(text)` dropped before the redirection read | T20 (29 tests, 1 fail) |
| M10 | `closedGroupsAsWords(before)` becomes `before` | P14, P23 (24 tests, 2 fail) |
| M11 | the `$( )` branch of the repository word pattern removed | P15 (at `9b662bbd`) |
| M12 | the closed-backtick branch of that pattern removed | P15 (at `9b662bbd`) |
| M13 | `closedGroupsAsWords(matched)` becomes `matched` | P15 (at `9b662bbd`) |
| M14 | the backtick left out of a word's character class | P16 (82.0s, at `9b662bbd`) |
| M15 | the `\` test of `plainText` loses its backslash | T21 and P17 (two runs in one file) |
| M16 | `plainText` keeps only the backslash test | T20, T22 and P18 (two runs) |
| M17 | a single-quoted string holding a `"` no longer clears `quotesSure` | T23 |
| M18 | a double-quoted string holding `$(`, `${` or a backtick no longer clears `quotesSure` | T24 |
| M19 | a continued line joins with a space | T25 |
| M20 | `joinContinued` joins on any number of `\` and the `\` test of `plainText` loses its backslash | T21, T26 |
| M21 | the archive branch is read from `DEVKIT_BRANCH` first | T27 |
| M22 | an archive branch counts without `<id>` being archived | T28 |
| M23 | the function and alias check dropped from the sure test | P19 |
| M24 | the double-quote pattern's `\\.` instead of `\\[\s\S]` | P20 |
| M25 | the leading reserved words are no longer skipped in `commandBefore` | P21 |
| M26 | the split of `commandBefore` loses `&` | P22 |
| M27 | the closing-parenthesis reader ignores depth | P23 |
| M28 | `REPO_OPT` goes back to `-R(?:=|\s+)?` | P24 |
| M29 | only the first piece after a `|` or `&` is kept | T29 |
| M30 | `UNSURE_REDIRECTION` dropped from the sure test | T29 |
| M31 | a sure command is also judged by the base's destination (`if (!sure)` removed) | 10 of 29 fail: T1, T3, T4, T21 to T26, T29. It pins the accepted narrowing of AC-1: T29 asserts `cp a b | cat src/x.ts` gives `['/r/b']` only |

`proof/mutation-restore-r1.txt` records the sum of `git diff origin/main -- plugins/openspec/hooks/guard.mjs` before M15
and after the last restore: `07f86bb5f2f3b92370fbaee4e1e858bd5b500397` both times (the mutations ran in a scratch clone).
The verifier got the same sum at `b5967760`. `proof/mutation-restore.txt` (first delivery, `9b662bbd`) records
`33649c7164e221ccab416501a477f5754483f115` for the file before the round-1 fixes; that sum is superseded.

### Review round 1

`review.md` (commit `35ba568`): consensus FAIL; five reviewers, four rejected (code-quality: one blocking; test-coverage,
spec and security: five important between them) and the ADR reviewer approved. The fixes are tasks 1.12 to 1.18 and H-9 with
its two revisions. This file holds no round-2 verdict: the round has not run when this evidence was written.

### Acceptance criteria

T1 to T29 and P1 to P24 are the tests named above. "Red under M<n>" and "red on the base" are from the files named in the
sections above. The whole run of both files in the 1.13 gate row covers every test named here, the unchanged ones included.

| AC | Criterion | Proof (variant by variant) | Result |
| --- | --- | --- | --- |
| AC-1 | Shell syntax after a destination is no destination; product code inside the checkout is still refused | `cp` and `sed -i`, each followed by `2>/dev/null`, `2>&1`, a pipe to `cat`, `&`, a comment and a continued line (12 commands): T1 reads only the destination; T4 runs the hook beside an unapproved sibling change, exit 0 for each into an outside file and exit 2 with the sibling reason for each into `src/a.ts`. Edges: T2 (an escaped `&`, a `#` inside a word), T3 (a comment or here-document line ending in `\`), T20 (a `\|`, `&` or `#` inside a substitution or expansion), T25 (a continued line joins with nothing), T26 (an escaped backslash at a line end does not continue), T29 (each command after a `\|` or `&` is read on its own; `cp a b \| cat src/x.ts` judges `/r/b` only, the declared narrowing). A command the reader is unsure of is judged by the base's destination too: T21 (a backslash escape), T22 (a substitution or expansion), T23 (a single-quoted `"`), T24 (a double-quoted substitution). Red on the base for T1, T3, T4, T20 to T26, T29; red under M7 (T3), M9 (T20), M15 (T21), M16 (T20, T22), M17 (T23), M18 (T24), M19 (T25), M20 (T21, T26), M29 and M30 (T29), M31 (ten tests) | pass |
| AC-2 | The sibling refusal names the judged path | T5, through the hook: an edit and a shell write give `Judged: src/a.ts.`, an unreadable patch gives `Judged: the files this patch writes.`. Red on the base; red under M8 | pass |
| AC-3 | An archive branch is not held by a sibling's change; every other case is refused as before | `chore/archive-old` with `old` archived: T6, an edit and a shell write exit 0 (red on the base). The same branch with `old` not archived: T7, both exit 2; and T28, `siblingApprovalViolation` refuses with `old` active and not archived (red on the base). Another branch with `old` archived: T8, on `other` and on `wip/chore/archive-old`, both exit 2; red under M6 and M8. The branch is the checkout's own git branch, not `DEVKIT_BRANCH`: T27 (red on the base), red under M21; T28 red under M22 | pass |
| AC-4 | Every repository form is judged against that repository | `gh -R`, `gh pr -R`, `gh --repo`, `gh pr --repo=` and `GH_REPO=`: P7, each refused under the release rule, with `gh pr view` asked for `--repo acme/widgets`. Attached and `=` spellings and precedence: P6. Quoted, substituted (`$( )` or backtick) and nested-substitution values are unreadable and ask no `gh`: P8, P14, P15, P23. Runs of backtick groups and an unclosed backtick return at once and stay unreadable: P16. A run of `-R=` options returns at once and `-R=` names the repository: P24. A `GH_REPO` after `then` or `{` is read, and an `echo` after `then` is no merge: P21. All nine red on the base; red under M10 (P14, P23), M11 to M13 (P15), M14 (P16), M25 (P21), M27 (P23), M28 (P24) | pass |
| AC-5 | Words that merge nothing are not judged; real merges still are | Not judged, P9, exit 0 and no `gh` call: `--help`, `-h`, `echo`, `printf`, an assignment before `echo`, a comment, a `;` inside a comment. `--help` and `-h` as a flag against a value: P11 (`-h` as a value is judged). Still judged: P10 (a merge followed by a comment, after `echo hi;`, inside `$( )` of an `echo`, echoed into a pipe, after `a#b;`, with `--body -h`, after a comment ending in a backslash); P17 (a backslash escape); P18 (a substitution or expansion); P19 (a function or alias in the command); P20 (a double-quoted `\` at a line end hides no merge after the string); P22 (a merge after an `&` that follows an `echo`, and the declared limit `echo >&2 gh pr merge 7`). Red on the base for P9, P11, P17 to P19, P22; red under M5 (P10), M15 (P17), M16 (P18), M23 (P19), M24 (P20), M26 (P22) | pass |
| AC-6 | Short-form and trailing-slash remotes name their repository | `host:owner/name` without `git@`: P1. Another user before the host: P2. A trailing slash, https and short form: P3. Each leaves another repository alone and judges its own. A folder path with a colon (P4) and a longer path (P5) name none. Red on the base for P1 to P3; red under M1 (P4) and M2 (P1, P2, P3, P5) | pass |
| AC-7 | All views of one command share one 6 s bound; a view that does not fit is refused | P12, fake clock: timeouts 6000 then 2000 ms, and no spawn with no time left, answered `ETIMEDOUT`. P13, through the hook with a 4 s fake view: one merge passes, two in one command are refused as `gh pr view timed out after 6 s`. Red on the base; red under M3 (P12) and M4 (P13). | pass |
| AC-8 | A crash of `edit` exits 2 or 1 by adoption, with one `devkit guard:` line | Adopted, `devkit` and `devkit-lite`: T9, exit 2. Adoption that cannot be told, `cwd` 5 and a `config.yaml` folder: T10, exit 2. Clearly not adopted, no project root, no `config.yaml`, `spec-driven`: T11, exit 1. A `null` payload both ways: T12. Each asserts one guard line. Bypass and normal verdicts unchanged: T13. T9 to T12 red on the base; T9 to T13 red under M8 | pass |
| AC-9 | The same for `agent`, a rejection included; a self-caught error passes | Adopted, both schemas, a rejection on a `null` payload: T14, exit 2. Cannot be told: T15, exit 2. Outside: T16, exit 1. Each asserts one guard line. A `change-loop.mjs` that fails to load, caught by the lock: T17, exit 0 and empty stderr. Bypass: T18. T14 to T16 red on the base and under M8; T17 and T18 pin behaviour the base already had (they pass on the base) | pass |
| AC-10 | `ask` lets the question through when it fails | T19: a `null` payload and `cwd` 5 both exit 0. It passes on the base and under every mutation: it pins behaviour that is unchanged, and no mutation turns it red | pass |
| AC-11 | A new ADR, drafted as proposed and accepted by the owner, records the rule | `docs/adr/0061-guard-edit-agent-crash-fails-closed.md` read `- Status: proposed` at its first commit `4bc90318` (read at this head with `git show`) and carries `- Status: accepted` with one `- Accepted by:` line since `1151cd3c`, the commit that records the plan approval of 2026-12-13. `decisions.md` names it once; `docs/adr/` holds one copy, unnumbered, on the branch; `python3 scripts/check.py` passes at this head (it checks `decisions.md` lists the ADR). | pass |

### Not proven here

- The verifier ran no test, suite, `test-suite.mjs` or `train-head.mjs`: every test result above is the conducting session's
  recorded run, read from `proof/`. The load on the machine during those runs is not in the proof files.
- Mutations M1 to M4, M6, M8 and M11 to M14 were run at `9b662bbd` (first delivery), before the round-1 fixes; they were not
  run again at `3b129855`. The tests they named have since been edited or added, so whether they stay red against the current
  `guard.mjs` is not proven by those files. Their red tests above are named from those older files, using the numbers of the
  tests with the same names at this head.
- M5, M7, M9 and M10 and M15 to M31 ran at `3b129855`, the code of this head.
- The verifier recorded no run with a real `gh` or a live Claude Code session; the tests drive `guard.mjs` with payloads and
  a fake `gh`.
- No round-2 review verdict exists when this was written.
