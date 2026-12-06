<!-- devkit-stage evidence result=passed attempt=1 commit=afbf15dc89c3ccb19050b22c0638cf3e520dff57 -->
Commit: afbf15dc89c3ccb19050b22c0638cf3e520dff57

# Evidence

Change: `suite-session-env` · Date: 2026-12-06. Outcome: **verified**. The verified head is afbf15dc, the
branch after the merge of `origin/main` (train 66). The only uncommitted files are under `openspec/` (this
file); no product file is uncommitted.

## Verification

Paths under `proof/` are relative to this change's folder. The suite runs below were made by the conducting
session with `CLAUDE_CODE_SESSION_ID` set in the shell; this verification ran no test file (a train holds the
suite lock rules) and only read the delta and ran the cheap checkers.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate (task 1.5) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` | pass: selective gate, not a whole-suite pass. Run after the base merge, with `--concurrency=3`, `CLAUDE_CODE_SESSION_ID` set in the shell; output `proof/own-files.txt`, no `FAIL` or `LEFT` file. It holds 11 `selected` lines, all under `plugins/openspec/hooks/`: `deliver-check-archive-review-fix.test.mjs` (by `scripts/test-suite.mjs`), `delivery-train-after.test.mjs`, `delivery-train-archives.test.mjs`, `delivery-train-boarding.test.mjs`, `delivery-train-depart.test.mjs`, `delivery-train-next.test.mjs`, `git-fake.test.mjs` (each by `scripts/test-suite.mjs`), `git-seam.test.mjs` (by `test-suite.test.mjs`), `guard.test.mjs` (by `CONTRIBUTING.md`, `test-suite.test.mjs`), `test-suite.test.mjs` (by `CONTRIBUTING.md`, `test-suite.test.mjs`, `scripts/test-suite.mjs`), `test-tmp.test.mjs` (by `test-suite.test.mjs`, `scripts/test-suite.mjs`); `suite: 11 files, 938 tests, 938 pass, 0 fail, 421.7s, concurrency 3` |
| check | `python3 scripts/check.py` | train: proven by the train record (the train command on `origin/main` is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`, and this change does not edit that key). Also run here at afbf15dc: exit 0, `all checks passed` |
| whole suite | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` | train: proven by the train record (no whole-suite run, as `requirements.md` declares) |

Other checkers run here at afbf15dc, each its own command with its exit code: `openspec validate
suite-session-env --type change --strict` exit 0 (`Change 'suite-session-env' is valid`, info that
`skip_specs` accepts zero deltas); `python3 scripts/gen-catalog.py --check` exit 0, no output.

### Acceptance criteria

Red then green on the guard (made by the conducting session, not re-run here): `test-suite.test.mjs` alone
before the fix failed `suite-speed env` with `CLAUDE_CODE_SESSION_ID` in `seen.seen` (117 pass, 1 fail); at
commit 53f5d9e2, with the fix, it passed 118/118. The delta read here with `git diff origin/main` touches
exactly `scripts/test-suite.mjs`, `plugins/openspec/hooks/test-suite.test.mjs` and `CONTRIBUTING.md`.

| AC | Criterion | What was run and seen | Result |
| --- | --- | --- | --- |
| AC-1 | With `CLAUDE_CODE_SESSION_ID` set in the runner's environment, a test file does not see it | Diff read: `scripts/test-suite.mjs` adds `'CLAUDE_CODE_SESSION_ID'` to `USER_SETTING_VARIABLES` (deleted by the existing loop of `runFile`, not blanked). In `suite-speed env` the name is added to the `cleared` list (set to `'1'` in the runner's env) and the probe's `seen` filter now reports the key whenever it is present, empty or not, so a blank fails too; the assert `seen.seen` equals `['DEVKIT_SUITE_GIT']` is unchanged. The test failed before the fix and passed after (117/1, then 118/118), and `test-suite.test.mjs` passes again in `proof/own-files.txt` after the base merge (the run was started from a shell with a real session id) | pass |
| AC-2 | The rest of the ambient environment (`PROBE_KEPT`, `DEVKIT_SUITE_GIT`) still reaches the file; no other runner behaviour changes | Diff read: the product edit is one list entry and its comment; the loop, the prefix rule and every other line are unchanged. The same test keeps its `seen.kept` equal to `'kept'` and `DEVKIT_SUITE_GIT` as the one seen name, and passes in the 118/118 run and in `proof/own-files.txt` (938 pass, 0 fail across the 11 selected files, including `git-seam`, `git-fake`, `test-tmp` and the delivery-train files that run the runner) | pass |
| AC-3 | `CONTRIBUTING.md` names `CLAUDE_CODE_SESSION_ID` among the variables the runner removes | `git diff origin/main -- CONTRIBUTING.md` shows the removed-variables list now reads `... DEVKIT_TEST_CONCURRENCY`, `CLAUDE_CODE_SESSION_ID` and every `CLAUDE_PLUGIN_OPTION_*`, and the sentence says a test that needs a session sets it itself. `grep -o CLAUDE_CODE_SESSION_ID CONTRIBUTING.md` finds 2 occurrences (1 on `origin/main`); the paragraph is one line, so `grep -c` counts 1 line, not the two lines task 1.4 wrote. `python3 scripts/check.py` exit 0 | pass |

### Notes

- Task 1.4's check says `grep -c` counts at least two lines; the paragraph is a single line, so the count
  is 1 line with 2 occurrences. The content is right; the wording of that check is the only mismatch.
- Task 4.1 (no new `devkit-*` folder under `/var/tmp/devkit-suite/`) was not re-checked here; it is the
  conductor's cleanup of its own runs.
- Per `CONTRIBUTING.md`, a change to `scripts/test-suite.mjs` also asks for a whole-suite run with no
  `TMPDIR` override and one from a session with its settings set; `requirements.md` puts a whole-suite run
  out of scope, so no proof: that is left to the train's whole-suite record.
