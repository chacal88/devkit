<!-- devkit-stage evidence result=passed attempt=1 commit=36265641bf1771fa193017faf1b92d40e57e3444 -->
Commit: 36265641bf1771fa193017faf1b92d40e57e3444

# Evidence: guard-other-modes-crash

## Verification

The base is `origin/main` at `0390a133`, merged into the branch at `ea2e2b87`. The test runs below were made by the
conducting session and their extracted lines are under `proof/`. The verifier read those files and the tests, and ran no
test, suite or `train-head.mjs`. The code, test and documentation files are unchanged since `9b662bbd`, the commit the
gate, the green runs and the mutations ran on: `git diff --name-only 9b662bbd HEAD` lists only files under
`openspec/changes/`. The verifier ran the static commands at `36265641`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 evidence gate | `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --own-files --concurrency=3` is the command as run, by the coordinator's instruction. Task 1.9 writes it `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs --own-files --concurrency=3`; that form was not run, and the two differ only in the temporary folder | pass: at `9b662bbd`; 79 `selected` lines in `proof/own-files.txt`; `suite: 79 files, 5581 tests, 5581 pass, 0 fail, 1949.1s, concurrency 3`; exit 0; load average 5.87 at the start and 4.97 at the end (1 minute) |
| 2.3 strict validation | `openspec validate guard-other-modes-crash --type change --strict` | pass: exit 0 at `36265641`, `Change 'guard-other-modes-crash' is valid` |
| 1.8 content check | `python3 scripts/check.py` | pass: exit 0 at `36265641`, `all checks passed` |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt` holds `result: passed`, `exit: 0`, `head: 7c15e5cf03a1fa5d7a0c55baf40ac3120b66ab43`, 79 `selected` lines and `suite: 79 files, 5581 tests, 5581 pass, 0 fail, 1779.9s, concurrency 3`. The file keeps no `numbered` field; `git ls-tree` of that head shows the record as `docs/adr/0060-guard-edit-agent-crash-fails-closed.md` (base 0390a13, branch 335aedd) |

### Runs on the changed tests

All at `9b662bbd`, from `proof/green.txt`:

- The filtered run of `guard.test.mjs`: 20 tests, 20 pass, 0 fail, exit 0.
- The filtered run of `guard-pr-merge.test.mjs`: 16 tests, 16 pass, 0 fail, exit 0.
- Both files whole: 2 files, 465 tests, 465 pass, 0 fail, exit 0.

No separate red run was taken, because tasks 1.2 and 1.4 landed in one pass (`proof/red.txt`). The red runs are the
mutations M1 to M14 (`proof/mutation-m1.txt` to `proof/mutation-m14.txt`), each exiting 1 with its named test red. They
ran in a scratch clone; `proof/mutation-restore.txt` records the sum of `git diff origin/main -- plugins/openspec/hooks/guard.mjs`
as `33649c7164e221ccab416501a477f5754483f115`, and the verifier got the same sum at `36265641`.

### Acceptance criteria

In the table, T1 to T20 are tests of `plugins/openspec/hooks/guard.test.mjs` and P1 to P16 are tests of
`plugins/openspec/hooks/guard-pr-merge.test.mjs`, numbered as in `tasks.md`. All of them are in the green runs above.

| AC | Criterion | Proof (variant by variant) | Result |
| --- | --- | --- | --- |
| AC-1 | Shell syntax after a destination is no destination; product code inside the checkout is still refused | `cp` and `sed -i`, each followed by `2>/dev/null`, `2>&1`, a pipe to `cat`, `&`, a comment and a continued line (12 commands): T1 reads only the destination, and T4 runs the hook beside an unapproved sibling change, exit 0 for each into an outside file and exit 2 with the sibling reason for each into `src/a.ts`. Edges: T2, T3, T20. Red under M7 (T3) and M9 (T20) | pass |
| AC-2 | The sibling refusal names the judged path | T5, through the hook: an edit and a shell write give `Judged: src/a.ts.`, an unreadable patch gives `Judged: the files this patch writes.` | pass |
| AC-3 | An archive branch is not held by a sibling's change; every other case is refused as before | `chore/archive-old` with `old` archived: T6, an edit and a shell write exit 0. The same branch with `old` not archived: T7, both exit 2. Another branch with `old` archived: T8, on `other` and on `wip/chore/archive-old`, both exit 2; red under M6 | pass |
| AC-4 | Every repository form is judged against that repository | `gh -R`, `gh pr -R`, `gh --repo`, `gh pr --repo=` and `GH_REPO=`: P7, each refused under the release rule, with `gh pr view` asked for `--repo acme/widgets`. Attached and `=` spellings and precedence: P6. Quoted, variable and substituted values are unreadable and ask no `gh`: P8, P14, P15. Backtick runs and an unclosed backtick: P16. Red under M10 to M14 | pass |
| AC-5 | Words that merge nothing are not judged; real merges still are | Not judged, P9, exit 0 and no `gh` call: `--help`, `-h`, `echo`, `printf`, an assignment before `echo`, a comment, a `;` inside a comment. Still judged, P10: a merge followed by a comment, after `echo hi;`, inside `$( )` of an `echo`, echoed into a pipe, after `a#b;`, with `--body -h`, after a comment ending in a backslash. P11 reads `-h` as a value. Red under M5 (P10) | pass |
| AC-6 | Short-form and trailing-slash remotes name their repository | `host:owner/name` without `git@`: P1. Another user before the host: P2. A trailing slash, https and short form: P3. Each leaves another repository alone and judges its own. A folder path with a colon and a longer path name none: P4, P5; red under M1 and M2 | pass |
| AC-7 | All views of one command share one 6 s bound; a view that does not fit is refused | P12, fake clock: timeouts 6000 then 2000 ms, and no spawn with no time left, answered `ETIMEDOUT`. P13, through the hook with a 4 s fake view: one merge passes, two in one command are refused as `gh pr view timed out after 6 s`. Red under M3 (P12) and M4 (P13) | pass |
| AC-8 | A crash of `edit` exits 2 or 1 by adoption, with one `devkit guard:` line | Adopted, `devkit` and `devkit-lite`: T9, exit 2. Adoption that cannot be told, `cwd` 5 and a `config.yaml` folder: T10, exit 2. Clearly not adopted, no project root, no `config.yaml`, `spec-driven`: T11, exit 1. A `null` payload both ways: T12. Each asserts one guard line. Bypass and normal verdicts unchanged: T13. Red under M8 | pass |
| AC-9 | The same for `agent`, a rejection included; a self-caught error passes | Adopted, both schemas, a rejection on a `null` payload: T14, exit 2. Cannot be told: T15, exit 2. Outside: T16, exit 1. Each asserts one guard line. A `change-loop.mjs` that fails to load, caught by the lock: T17, exit 0 and empty stderr. Bypass: T18. Red under M8 | pass |
| AC-10 | `ask` lets the question through when it fails | T19: a `null` payload and `cwd` 5 both exit 0 | pass |
| AC-11 | A new ADR, drafted as proposed and accepted by the owner, records the rule | `docs/adr/guard-edit-agent-crash-fails-closed.md` read `Status: proposed` at its first commit `4bc90318`; it reads `Status: accepted` with one `Accepted by:` line since `1151cd3c`, the commit that records the plan approval of 2026-12-13 (owner's words there: `C 1, A 1, B 1`). Its title and context state the rule for `edit` and `agent` and `ask` left open; it cites ADR 0011 as leaving the fail-open reads unchanged. `decisions.md` lists it once; `docs/adr/` holds one copy, unnumbered, on the branch | pass |

### Not proven here

- The verifier did not run the hook; the behaviour above rests on the recorded test runs.
- The verifier recorded no run with a real `gh` or a live Claude Code session; the tests drive `guard.mjs` with payloads and a fake `gh`.
