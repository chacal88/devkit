<!-- devkit-stage evidence result=passed attempt=5 commit=369243686242874ded960fb66adbb855e3ca0693 -->
Commit: 369243686242874ded960fb66adbb855e3ca0693

# Evidence

Change: `lite-plan-approval` · Date: 2026-12-06. Outcome: **verified**. The verified head is 36924368 (attempt 5).
Attempt 4 verified f3ffccf5. The delta since attempt 4 is two merges of `origin/main`: train 69 as merge commit 12e4ee0d and
train 70 as merge commit 4b8e6193, and the merge-check record commit 36924368 (`merge-check.json` only, no code). The merges
changed no product behaviour of this change, so the nine real-run cases below, the phase-gate rows and the earlier merge-gate
rows still hold. Conflicts: `guard.test.mjs` earlier (merge 3, row above); in these two merges `deliver-check-items.test.mjs`
imports (resolved as the union of both sides) and `plugins/openspec/skills/ship-change/SKILL.md` one table row (main's row plus
this change's sentence). Gate rows naming `4b8e6193` or the head 36924368 are the attempt-5 runs; earlier rows stay as the record
of their attempts. The only uncommitted files are under `openspec/` (this file, `proof/gate-merge-4.txt`,
`proof/gate-merge-4-others.txt`, `proof/train-head-run.txt`, `proof/train-head-json.txt` and the rewritten `proof/train-head.txt`).

## Verification

Paths under `proof/` are relative to this change's folder. Every gate ran with `TMPDIR=/var/tmp/lpa` (the
plan's `/var/tmp/devkit-lite-plan-approval` makes the runner's run root 93 bytes, over its 71-byte limit; see the
phase 1 note).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 (task 1.12) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-1.12-final.txt` (run as `env TMPDIR=/var/tmp/lpa node scripts/test-suite.mjs --own-files --direct --concurrency=3`, load 11.78 at start), 60 `selected` lines, `suite: 60 files, 3614 tests, 3614 pass, 0 fail, 1390.1s, concurrency 3`, exit 0. Note: the first run (`proof/gate-1.12.txt`, the plan's long TMPDIR) had `suite: 60 files, 3614 tests, 3601 pass, 13 fail`: the 13 failures are in `test-suite.test.mjs` and `delivery-train-depart.test.mjs` only, because the runner refuses a 93-byte run root; the two files rerun alone under `/var/tmp/lpa` pass (`proof/gate-1.12-rerun-short-tmpdir.txt`: `suite: 2 files, 167 tests, 167 pass, 0 fail`), and the full rerun is the row above. The plan's long TMPDIR in `tasks.md` is the cause. |
| phase 1 (task 1.12) | `python3 scripts/check.py` | pass: tail of `proof/gate-1.12-final.txt`, `all checks passed`, exit 0 |
| phase 2 (task 2.6) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-2.6.txt` (short TMPDIR, `--concurrency=3`, load 7.92 at start), 63 `selected` lines, `suite: 63 files, 4209 tests, 4209 pass, 0 fail, 1591.4s, concurrency 3`, exit 0 |
| phase 2 (task 2.6) | `python3 scripts/check.py` | pass: `proof/gate-2.6.txt`, `all checks passed` |
| phase 2 (task 2.6) | `python3 scripts/gen-catalog.py --check` | pass: `proof/gate-2.6.txt`, no output, file exit 0 |
| merge gate (after the first base merge) | `env TMPDIR=/var/tmp/lpa node scripts/test-suite.mjs --concurrency=3 <the 7 files named in proof/gate-merge.txt line 1>` | pass: `proof/gate-merge.txt` (load 14.03 at start), `suite: 7 files, 770 tests, 770 pass, 0 fail, 420.8s, concurrency 3`; the same file records `check.py: all checks passed` and `gen-catalog.py --check: no output (up to date)`. A named-files run, not a selective gate part. |
| evidence gate (task 3.5) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files` | pass: `proof/gate-3.5.txt` (short TMPDIR, `--concurrency=2`, `nproc 8`, load 29.12 29.69 26.95 at start), 72 `selected` lines, `suite: 72 files, 4757 tests, 4757 pass, 0 fail, 3828.2s, concurrency 2`, on merge eee58206 |
| evidence gate (task 3.5) | `python3 scripts/check.py` | pass: `proof/gate-3.5.txt`, `all checks passed` |
| evidence gate (task 3.5) | `python3 scripts/gen-catalog.py --check` | pass: `proof/gate-3.5.txt`, no output, chain exit 0 |
| evidence gate (task 3.5) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `proof/gate-3.5.txt`, `21 CompozyOS agents are up to date` |
| evidence gate (task 3.5) | `claude plugin validate .` | pass: `proof/gate-3.5.txt`, `Validation passed`, `exit 0` |
| merge gate 2 (after the second base merge, 45dfbb4f) | `env TMPDIR=/var/tmp/lpa node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/guard.test.mjs` | pass: `proof/gate-merge-2.txt`, `suite: 2 files, 410 tests, 410 pass, 0 fail, 54.4s, concurrency 3`; the same file records `check.py: all checks passed` and `gen-catalog.py --check` exit 0. A run of the 2 conflicted files by name, not a selective gate part. |
| merge-check | `change-loop.mjs merge-check` | pass: reported green (0 reds) by the conductor after merge 45dfbb4f; not rerun by this verification |
| evidence gate after merge 2 (task 3.5) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files` | pass: `proof/gate-3.5-after-merge-2.txt` (run as `env TMPDIR=/var/tmp/lpa node scripts/test-suite.mjs --own-files --concurrency=3`, `nproc 8`, load 1.22 4.50 7.68 at start, no other `scripts/test-suite.mjs` process by `pgrep`), 72 `selected` lines, `suite: 72 files, 4764 tests, 4764 pass, 0 fail, 1187.1s, concurrency 3`, exit 0, on 45dfbb4f |
| evidence gate after merge 2 (task 3.5) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, on 45dfbb4f |
| evidence gate after merge 2 (task 3.5) | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0, on 45dfbb4f |
| evidence gate after merge 2 (task 3.5) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, on 45dfbb4f |
| evidence gate after merge 2 (task 3.5) | `claude plugin validate .` | pass: `Validation passed`, exit 0, on 45dfbb4f (PATH with fnm v26.13.1 first) |
| merge gate 3 (after the third base merge, f3ffccf5), guard alone | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` | pass: run by the conflict resolver, not rerun by this verification (its figures as the conductor gave them): `suite: 1 files, 241 tests, 241 pass, 0 fail, 81.7s, concurrency 3`, load about 7.6. A run of one file by name, not a selective gate part; guard.test.mjs is also one of the 74 files of the next row, which passed. |
| evidence gate after merge 3 (task 3.5) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files` | pass: `proof/gate-merge-3.txt` (first line: the command and the load; run as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3`, load 3.82 at start by `/proc/loadavg`, no `whole-suite.lock`), 74 `selected` lines (every one in that file, from `selected plugins/compozy/kit/scripts/gen-agents.test.mjs` on), all 74 files `pass`, none `FAIL` or `LEFT`, `suite: 74 files, 4913 tests, 4913 pass, 0 fail, 1256.7s, concurrency 3`, exit 0, on f3ffccf5 (HEAD 203f3b85 adds `merge-check.json` only) |
| evidence gate after merge 3 (task 3.5) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-merge-3-others.txt`), on f3ffccf5 |
| evidence gate after merge 3 (task 3.5) | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0 (`proof/gate-merge-3-others.txt`), on f3ffccf5 |
| evidence gate after merge 3 (task 3.5) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 (`proof/gate-merge-3-others.txt`), on f3ffccf5 |
| evidence gate after merge 3 (task 3.5) | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/gate-merge-3-others.txt`), on f3ffccf5 (PATH with fnm v26.13.1 first) |
| merge-check after merge 3 | `node plugins/openspec/hooks/change-loop.mjs merge-check lite-plan-approval --lang pt-BR` | pass: the committed record `merge-check.json` (commit 203f3b85) reads `merge f3ffccf5a0e53e106ecc47739c7f0f3c1ce2f4fe`, `result green`. A rerun by this verification printed `result cannot-run`, `reds 0`, `error: the merge-check record was not committed: git commit failed` (it tries to commit the record, and this run commits nothing); it left the tree unchanged, so the green record stands as the conductor's run, not as a rerun of this verification (`proof/gate-merge-3-others.txt`). |
| train head (attempt 4, superseded by the attempt-5 row below) | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt` (rewritten by this run, `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/lite-plan-approval/proof/train-head.txt`); JSON `result passed`, exit 0, head 80d6079b, numbered `docs/adr/0052-lite-plan-approval.md` -> `docs/adr/0052-lite-plan-approval.md` (main added `0051-tick-firing-in-another-folder`), 0 conflicts, 74 `selected` lines, `suite: 74 files, 4913 tests, 4913 pass, 0 fail, 864.1s, concurrency 6` (base bae38cbf, branch 203f3b85); `TMPDIR=/var/tmp/ds`, load 7.36 4.82 4.06 at start (the 1-minute figure read just after launch), no whole-suite lock |
| merge gate 4 (after the two base merges, 4b8e6193 and 12e4ee0d), `deliver-check-items.test.mjs` alone | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-items.test.mjs` | pass: run by the conducting session on the train-69 merge head 12e4ee0d, not rerun by this verification (its figures as the conductor gave them): `suite: 1 files, 194 tests, 194 pass, 0 fail, 18.2s, concurrency 3`, load about 3.5. A run of one file by name, not a selective gate part; the file is also one of the files of the next row, which passed (`pass 24.8s` in `proof/gate-merge-4.txt`). |
| evidence gate after merge 4 (task 3.5) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files` | pass: `proof/gate-merge-4.txt` (first line: command and head 36924368; run as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3`, load 5.55 at start, no whole-suite lock), 75 `selected` lines, 75 `pass` file lines and no `FAIL` or `LEFT` file, `suite: 75 files, 5006 tests, 5006 pass, 0 fail, 1899.9s, concurrency 3`, exit 0 |
| evidence gate after merge 4 (task 3.5) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-merge-4-others.txt`, load 6.18) |
| evidence gate after merge 4 (task 3.5) | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0 (`proof/gate-merge-4-others.txt`) |
| evidence gate after merge 4 (task 3.5) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 (`proof/gate-merge-4-others.txt`) |
| evidence gate after merge 4 (task 3.5) | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/gate-merge-4-others.txt`) |
| merge-check after merge 4 | `node plugins/openspec/hooks/change-loop.mjs merge-check lite-plan-approval` | pass: the committed record at 36924368 (`merge-check.json`) reads `result green` for `merge 4b8e6193957aa63680c4261bb89ce67177749af0` (`at 2026-12-06T19:21:57Z`); read from the commit, not rerun by this verification |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt` (rewritten by this run, `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/lite-plan-approval/proof/train-head.txt`; its JSON in `proof/train-head-json.txt`, launch load in `proof/train-head-run.txt`); JSON `result passed`, exit 0, head 4d018012, numbered `docs/adr/0052-lite-plan-approval.md` -> `docs/adr/0052-lite-plan-approval.md` (main's last ADR is `0051-tick-firing-in-another-folder`; train 70 added none), 0 conflicts, 75 `selected` lines, `suite: 75 files, 5006 tests, 5006 pass, 0 fail, 1430.0s, concurrency 6` (base 7111b8b2, branch 36924368); `TMPDIR=/var/tmp/ds`, load 7.85 7.72 7.94 at start, no whole-suite lock |

### Acceptance criteria

The real run is the scratch project's nine cases in `proof/real-run/` (`SUMMARY.md` holds the table; the
cases are rows below). The test suites of the gates above cover each criterion (gate 3.5 covers AC-1 to AC-9).

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `lite-stops-for-approval` | Real run cases 1 and 2: `open lite-a --script devkit-lite` records `x-devkit-flow: 3`; `next` gives `kind end`, `end.state waiting-for-owner`, `why waiting-approval`, stage `approval`, no agent, exit 1 (`proof/real-run/case-1-open.txt`, `case-2-next.txt`); gates 1.12, 2.6, 3.5 | pass |
| AC-2 | `lite-code-closed-before-approval` | Real run cases 3 and 4: before the approval every code write (main session, `tdd-implementer`, `e2e-tester`, Bash redirect) exits 2 naming `no recorded plan approval`; `tasks.md` allowed; after it all exit 0 (`case-3-guard-before-approval.txt`, `case-4c-guard-after-approval.txt`, `case-4e-guard-after-record-approval-lite-b.txt`); host `claude -p` run refused both the main-session Write and the `tdd-implementer` Write (`case-3-host-run.txt`, `.raw.jsonl`) | pass |
| AC-3 | `lite-approval-recorded` | Real run case 4: `record-approval --change lite-b` and the session form write `approval.md` with `- Status`, `- Plan:`, no `- Readiness:`, no `readiness.md`; `next` then hands `tdd-implementer` (`case-4b-session-record-and-next.txt`, `case-4d-record-approval-lite-b.txt`) | pass |
| AC-4 | `lite-approval-goes-stale` | Real run case 5: edit of `proposal.md`, creation and edit of `release.md` before the first tick and an edit after it, and a task-line addition make `next` ask again (`waiting-approval-again`); a tick and `evidence.md` keep `implement` (`case-5a-stale-before-start.txt`, `case-5b-stale-after-start.txt`) | pass |
| AC-5 | `older-lite-flows-unchanged` | Real run case 6: flow 2 pinned and unpinned changes get `next` -> `implement`, no approval asked, guard exit 0 for main session, `tdd-implementer` and a redirect (`case-6-flow2-and-unpinned.txt`) | pass |
| AC-6 | `lite-approval-in-run-and-compozy` | Real run cases 8 and 9: CompozyOS `next --view compozy` gives `kind approval`, notes go to `change-planner`, `record-approval` writes the file, the next view hands `tdd-implementer`, a second record is refused exit 3 (`case-8a` to `8d`); roadmap `helper-next` ends `waiting-approval`, `request` returns `delegated: true`, `record-delegated` words cite `openspec/standing-answers.md`, then the implementer is handed (`case-9a`, `case-9b`) | pass |
| AC-7 | `lite-ship-change-needs-approval` | Real run case 7: `deliver-check.mjs lite-c --json` gives `step stop-plan-approval`, `reason no recorded owner approval` before, `step implement` after `record-approval` (`case-7-deliver-check.txt`); the `ship-change` skill text is in the diff and its test file is selected in gates 2.6 and 3.5 | pass |
| AC-8 | `lite-approval-documented` | Diff of the branch against `origin/main` holds `docs/adr/0052-lite-plan-approval.md` (proposed; the train head numbers it 0052), `docs/adr/0016-stage-roles-write-their-own-files.md`, `docs/openspec-flow.md` (lines 91, 93, 127 state the version 3 rule and confine "asks no plan approval" to versions 1 and 2), the `devkit-lite` schema, `flows/3.json` and `templates/approval.md`; a grep of `plugins`, `docs` and `openspec/specs` for "no plan approval" finds only the version 1 and 2 statements; `check.py` and `gen-catalog.py --check` pass (gate 2.6, 3.5) | pass |
| AC-9 | `lite-approval-real-run` | The nine cases below, in `proof/real-run/`; no defect | pass |

### Real run (D-11), nine cases

Scratch project `/var/tmp/devkit-lite-plan-approval/real-run/project`; outputs copied to `proof/real-run/`
(`SUMMARY.md`, the `case-*.txt` files, `helpers/`, and the 112 KB `case-3-host-run.raw.jsonl`, kept).

| Case | AC | Call kind | Output file | Result |
| --- | --- | --- | --- | --- |
| 1 | AC-1 | `change-loop.mjs open` | `proof/real-run/case-1-open.txt` | pass |
| 2 | AC-1 | `change-loop.mjs next` | `proof/real-run/case-2-next.txt` (and `case-2b-next-json-flag.txt`) | pass |
| 3 | AC-2 | guard payloads (edit, bash) and a host `claude -p` run | `proof/real-run/case-3-guard-before-approval.txt`, `case-3-host-run.txt` | pass |
| 4 | AC-2, AC-3 | guard writes of `approval.md`, session record, `record-approval`, guard after | `proof/real-run/case-4a` to `case-4e*.txt` | pass |
| 5 | AC-4 | `next` after edits, tick, evidence | `proof/real-run/case-5a-stale-before-start.txt`, `case-5b-stale-after-start.txt` | pass |
| 6 | AC-5 | `next` and guard on flow 2 and unpinned | `proof/real-run/case-6-flow2-and-unpinned.txt` | pass |
| 7 | AC-7 | `deliver-check.mjs --json` | `proof/real-run/case-7-deliver-check.txt` | pass |
| 8 | AC-6 | CompozyOS `next --view compozy`, `confirm`, `record-answer`, `record-approval` | `proof/real-run/case-8a` to `case-8d*.txt` | pass |
| 9 | AC-6 | `roadmap-loop.mjs helper-next`, `request`, `record-delegated` | `proof/real-run/case-9a-roadmap-delegated.txt`, `case-9b-roadmap-after-approval.txt` | pass |

Notes and deviations:

- `next` has no `--json` flag (it prints JSON by default and refuses `--json` with `unknown option --json`, `case-2b`); D-11's text says `--json`. Recorded as a deviation; the design is not edited.
- Case 9: the first `helper-next` after the approval was held by the machine load (`the processor is at 367% (limit 80%)`) and was repeated with `--load-limit 1000`, which handed the implementer (both calls in `case-9b`).
- The case 3 host run used `--setting-sources project`, so the user's installed devkit plugins did not load; only the two inline plugins of this worktree appear in the init line.
- Case 8 did not run `compozy-start`; the record steps worked without a prior run record.
- A setup slip of the real-run agent ran `git push -q origin main` from the change worktree; GitHub refused it as non-fast-forward (`main -> main (non-fast-forward)`). Nothing was pushed and `git status` was clean (`case-0-setup-remote.txt`).
- The gate runs used `TMPDIR=/var/tmp/lpa` instead of the plan's `/var/tmp/devkit-lite-plan-approval`, which the runner refuses (93-byte run root). The plan's TMPDIR in `tasks.md` 1.12, 2.6 and 3.5 is the defect of the plan, not of the code.

Outcome: verified. No defect in the delivered code; one plan defect (the long TMPDIR in the gate commands) is noted above.
