<!-- devkit-stage evidence result=passed attempt=1 commit=dd5a05261db650b682b9d27231bda9c773846798 -->
Commit: dd5a05261db650b682b9d27231bda9c773846798
# Evidence

The proof is text. The conductor ran the red cases, the real run and both gates under the machine
slot (`env TMPDIR=/var/tmp/devkit-suite`, no other suite running); each file under `proof/` names the
commit it ran at in its first line. The verifier read those files and ran `python3 scripts/check.py`
again on the finished change: it printed `all checks passed`, exit 0.

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.3 | `node scripts/test-suite.mjs --own-files --direct` | pass: run as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct`; `suite: 7 files, 536 tests, 536 pass, 0 fail, 81.2s, concurrency 10`, exit 0; the 7 `selected` lines are in `proof/gate-direct.txt` (`check-home-path`, `forced-failure-recipe`, `git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`). It selected 7 files, not the 6 the plan's H-7 expected: the extra one is `plugins/openspec/hooks/forced-failure-recipe.test.mjs`, selected by `CONTRIBUTING.md` (the change edits that file; all its tests passed). |
| 3.3 | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files`; `suite: 20 files, 1477 tests, 1477 pass, 0 fail, 416.1s, concurrency 10`, exit 0; the 20 `selected` lines are in `proof/gate-evidence.txt`. It selected 20 files, not the 19 the plan's H-7 expected: the extra one is again `plugins/openspec/hooks/forced-failure-recipe.test.mjs`, selected by `CONTRIBUTING.md`; all its tests passed. |
| 3.4 | `python3 scripts/check.py` | pass: prints `all checks passed`, exit 0 (`proof/gate-check.txt`); run again by the verifier on this change's finished folder, same output, exit 0 |

The red cases of tasks 1.2 and 3.1 (M0 is the new tests against the base's `scripts/check.py`; M1 to
M3 are scratch edits of `scripts/check.py`, each undone before the next), from `proof/red-base.txt` and
`proof/red.txt`:

| Case | Edit | Result |
|---|---|---|
| M0 | the base's `check.py`, tests first (`proof/red-base.txt`) | pass: red as the plan expects: exit 1, `suite: 1 files, 28 tests, 20 pass, 8 fail`; the 8 failing tests are S-1, S-2, S-3 and N-2 to N-6 (N-1 passes on the base, as the plan says) |
| M1 | the case change removed (`proof/red.txt`) | pass: red as the plan expects: exit 1, `suite: 1 files, 28 tests, 25 pass, 3 fail`; the 3 failing tests are S-1, S-2, S-3 |
| M2 | the anchor group removed (`proof/red.txt`) | pass: red as the plan expects: exit 1, `suite: 1 files, 28 tests, 22 pass, 6 fail`; the 6 failing tests are N-1 to N-6 |
| M3 | the anchor group reduced to `(?:^)` (`proof/red.txt`) | pass: red as the plan expects: exit 1, `suite: 1 files, 28 tests, 12 pass, 16 fail`; the 16 failing tests are the four old `AC-1 V1` to `V4` tests, S-1 to S-3 and A-2 to A-10 |

The real run of task 3.2 (`proof/real-run.txt`): `python3 scripts/check.py --root <scratch tree>`
holding `r1.md` to `r8.md` under `openspec/changes/demo/` (R1 a lower-case users folder, R2 an
upper-case home folder, R3 a lower-case drive, R4 a home folder after `host:`, R5 a `file://` URL, R6 to
R8 the three mid-path lines) exited 1 and printed exactly the five lines
`openspec/changes/demo/r<n>.md:1: absolute home path (write $HOME)` for n = 1 to 5, none for R6 to R8.
R9, `python3 scripts/check.py` on the worktree, printed `all checks passed`, exit 0.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | A file under an active change that holds `/users/<name>/x`, `/HOME/<name>/x` or `c:\users\<name>\x` fails the check with the usual line, one case per spelling. | Lower-case users folder: S-1 and real run R1 (exit 1, the `:1:` line). Upper-case home folder: S-2 and R2. Lower-case drive: S-3 and R3. S-1 to S-3 passed in gate 3.3 (`suite: 20 files, 1477 tests, 1477 pass, 0 fail`, `proof/gate-evidence.txt`) and in gate 2.3; they fail on the base in M0 and with the case change removed in M1 (`proof/red-base.txt`, `proof/red.txt`). | pass |
| AC-2 | A file holding the home folder after each anchor (line start, space, quote, backtick, `=`, colon, `file://`, and a `C:` drive after a space) fails the check, one case per anchor. | Line start: A-1. Space: A-2. Tab: A-3. Double quote: A-4. Single quote: A-5. Backtick: A-6. `=`: A-7. Colon: A-8 and real run R4. `file://`: A-9 and R5. `C:` drive after a space: A-10. All passed in the gates; A-2 to A-10 fail when the anchor group is reduced to `(?:^)` in M3 (`proof/red.txt`), which pins the anchor set. | pass |
| AC-3 | A file whose only match is in the middle of a longer path passes, one case per example. | `/opt/users/<name>/x`: N-1 and real run R6. `a/home/<name>/x`: N-2 and R7. `/var/Users/<name>`: N-3 and R8. Extra negatives: a file URL with a mid-path home folder N-4, a word character before the slash N-5, a word character before the drive N-6. All passed in the gates (exit 0, `all checks passed` asserted); N-2 to N-6 fail on the base in M0 and N-1 to N-6 fail with the anchor removed in M2. | pass |
| AC-4 | The tests of AC-1 and AC-3 are red when the matching change (case flag, anchor) is removed, proven once per half. | Case half: M1, S-1 to S-3 fail (3 of 28). Anchor half: M2, N-1 to N-6 fail (6 of 28). Also M0 on the base (8 of 28) and M3 (16 of 28). All in `proof/red-base.txt` and `proof/red.txt`. | pass |
| AC-5 | `python3 scripts/check.py` on this repository ends with `all checks passed`. | Gate 3.4 and real run R9: `all checks passed`, exit 0 (`proof/gate-check.txt`, `proof/real-run.txt`); the verifier's own run printed the same, exit 0. | pass |
