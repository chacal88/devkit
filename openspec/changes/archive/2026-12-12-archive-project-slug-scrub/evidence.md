<!-- devkit-stage evidence result=passed attempt=2 commit=c14e7738f9fcd3efd9290bd4d0d26bb1b1bc7f4a -->
Commit: c14e7738f9fcd3efd9290bd4d0d26bb1b1bc7f4a

# Evidence: archive-project-slug-scrub

A login is written `<login>`, the retro handle `<handle>`. Commits: C1 `7dfe0c46` (the scrub, 149 files,
495 lines), C2 `fa9ca04d` (the script and its proof), C3 `dd1d23c6` (code, tests, document), C4 `54e3c510`
(review round 1 fix: test B-10 also asserts a digit before the dash; `scripts/check.py` and the archive are
unchanged). Proof files are under `proof/`.

## Verification

### Gates

The verifier ran no test suite (shared machine): the suite rows come from the saved runs of the conductor.
`python3 scripts/check.py` is also a part of the train's command; it is recorded as run here, as
tasks 3.4 asks.

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 2.4 | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs` | pass: `suite: 1 files, 52 tests, 52 pass, 0 fail`, exit 0, with `env TMPDIR=/var/tmp/d`; `proof/red.txt` (run of the review fix, recorded at `4b244238` before C4 was committed; the earlier 52/52 run at `fa9ca04d` is there too) |
| 2.5 M1 (`HOME_SLUG` condition removed) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs` | pass: red as the plan expects; exit 1, 39 pass, exactly D-1, D-2, S-1 and B-1 to B-10 (13) not passing; `env TMPDIR=/var/tmp/d`, `scripts/check.py` restored (`cmp` exit 0); `proof/red.txt` |
| 2.5 M2 (boundary group removed) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs` | pass: red as the plan expects; exit 1, 50 pass, exactly N-1 and N-2 not passing; same prefix and restore; `proof/red.txt` |
| 2.5 M3 (slug-inside-a-slug alternative removed) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs` | pass: red as the plan expects; exit 1, 51 pass, exactly B-10 not passing; same prefix and restore; `proof/red.txt` |
| 2.5 M4 (digit range removed from the slug-inside-a-slug branch) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs` | pass: red as the plan expects; exit 1, 51 pass, exactly B-10 not passing; same prefix and restore; run at `4b244238` with the fix of C4; `proof/red.txt` |
| 2.6 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 3.3 | `node scripts/test-suite.mjs --own-files` | pass: `suite: 21 files, 1523 tests, 1523 pass, 0 fail, 440.6s, concurrency 3`, exit 0, second run, at `54e3c510`, with `env TMPDIR=/var/tmp/d` and `--concurrency=3`; its 21 `selected` lines and the `suite:` line are in `proof/gate-evidence.txt`. Since `54e3c510` only two proof files and one review file changed |
| 3.4 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, at `54e3c510` (`proof/gate-check.txt`), and again by the verifier at this commit |

### Acceptance criteria

| Criterion | What it asks | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `dashed-slug-refused`: a dashed home folder name under `openspec/changes/`, the archive included, fails the check with path and line; its test fails when the extension is removed | Verifier ran `scripts/check.py --root` on scratch roots at `7bb4c32f` (`scripts/check.py` unchanged since), each variant in an archived and in an active change: `-Users-` form, `-home-` form, lower case, upper case, line start, space, tab, double quote, single quote, backtick, equals sign, colon, opening parenthesis, slug inside a slug. All 28 runs exit 1 with `<path>:2: absolute home path (write $HOME)` (`proof/verifier.txt`). Tests D-1, D-2, S-1, B-1 to B-10 pass (gates 2.4, 3.3); B-10 covers a letter and a digit before the dash. Red when removed: M1; red when only the digit range is removed: M4 (`proof/red.txt`) | pass |
| AC-2 | `words-with-home-pass`: `archive-home-path-scrub`, `--home-dir` and `$HOME-repos` pass | Verifier's scratch runs at `7bb4c32f`, each of the three in an archived and in an active change: 6 runs exit 0, `all checks passed` (`proof/verifier.txt`). Tests N-1, N-2, N-3 pass; M2 turns N-1 and N-2 red | pass |
| AC-3 | `archive-has-no-dashed-slug`: no file under `openspec/changes/` holds a dashed home folder name | Archive and active changes: `python3 scripts/check.py` at this commit, which now reads every file there for the dashed form, prints `all checks passed`. Archive (no file changed since): the verifier's verify at `7bb4c32f` reports `left-slug=0` (`proof/verifier.txt`) | pass |
| AC-4 | `archive-has-no-account-login`: no file under `openspec/changes/` holds the owner's login as a system account name | Verify run by the verifier at `7bb4c32f`, names derived in memory from C1's removed lines (still holds: no archive file changed since): `left-ls=0` (`ls -l` owner and group columns), `left-lower=0` (retro handle, quoted search pattern), `handle-lines=2` and `pattern-lines=1` applied. `left-capital=5`: lines naming the owner's first name as a person, kept by requirements.md. Active changes, re-run by the verifier at this commit: whole-word case-sensitive search for the names taken from C1's removed dashed folder names and for the handle prints 0 lines; no tracked path under `openspec/changes/` holds one (`proof/verifier.txt` for the verify) | pass |
| AC-5 | `no-other-text-changed`: rewritten lines differ only by the stated replacements, no archive file gains or loses a line; a proof that quotes no login | Verify of `7dfe0c46^` against the tree of `7bb4c32f` (no archive file changed since): exit 0, `files=149 lines=495`, `paths-differ=0 line-count-differ=0 mismatches=0` (`proof/scrub.txt`, `proof/verifier.txt`). `git diff --shortstat 7dfe0c46^ HEAD -- openspec/changes/archive`, re-run at this commit: 149 files, 495 insertions, 495 deletions, all modifications. C1 holds only archive files; the archive at `7dfe0c46^` equals the plan base `51df832d`. The proof files hold placeholders and counts; `proof/scrub.txt` records 0 name matches under `proof/` | pass |

## Outcome

verified: the five criteria are proven and every gate row passes.
