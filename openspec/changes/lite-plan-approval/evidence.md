<!-- devkit-stage evidence result=passed attempt=2 commit=bcd04166c39ff0b3a91ad93f95d8aba838ce9433 -->
Commit: bcd04166c39ff0b3a91ad93f95d8aba838ce9433

# Evidence

Change: `lite-plan-approval` · Date: 2026-12-06. Outcome: **verified**. The verified head is bcd04166 (attempt 2).
Attempt 1 verified 83dfc410 (the merge of `origin/main` 5cd90fd8 is eee58206, below it). The delta since attempt 1 is
the review round 1 files (`reviews/*.md`, `review.md`, commit 1f779004), the evidence commit 217d6cf4, and ONE text
line of `docs/adr/lite-plan-approval.md`, the "Accepted by" line (commit bcd04166, review finding adr-reviewer F1);
no product, hook or test file changed (`git diff --name-only 83dfc410 HEAD` outside `openspec/changes/` names only
`docs/adr/lite-plan-approval.md`). The base has not moved (`origin/main` is still 5cd90fd8, 0 commits behind). The
gate rows below that name `bcd04166` are the attempt-2 runs; the rows of attempt 1 that this delta cannot change
(phase gates, merge gate, real run) are kept as they were. The only uncommitted files are under `openspec/` (this
file, `proof/gate-3.5-after-adr-fix.txt` and the rewritten `proof/train-head.txt`).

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
| merge-check | `change-loop.mjs merge-check` | pass: reported green (0 reds) by the conductor after merge eee58206; not rerun by this verification |
| evidence gate (task 3.5) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files` | pass: `proof/gate-3.5.txt` (short TMPDIR, `--concurrency=2`, `nproc 8`, load 29.12 29.69 26.95 at start), 72 `selected` lines, `suite: 72 files, 4757 tests, 4757 pass, 0 fail, 3828.2s, concurrency 2`, on merge eee58206 |
| evidence gate (task 3.5) | `python3 scripts/check.py` | pass: `proof/gate-3.5.txt`, `all checks passed` |
| evidence gate (task 3.5) | `python3 scripts/gen-catalog.py --check` | pass: `proof/gate-3.5.txt`, no output, chain exit 0 |
| evidence gate, after the ADR line fix (task 3.5) | `env TMPDIR=/var/tmp/devkit-lite-plan-approval node scripts/test-suite.mjs --own-files` | pass: `proof/gate-3.5-after-adr-fix.txt` (run as `env TMPDIR=/var/tmp/lpa node scripts/test-suite.mjs --own-files --concurrency=3`, `nproc 8`, load 13.66 14.32 13.38 at start), 72 `selected` lines (the selection follows the change's whole diff against the base, not only the ADR line), `suite: 72 files, 4757 tests, 4757 pass, 0 fail, 2098.0s, concurrency 3`, exit 0, on bcd04166 |
| evidence gate, after the ADR line fix (task 3.5) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, on bcd04166 |
| evidence gate, after the ADR line fix (task 3.5) | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0, on bcd04166 |
| evidence gate (task 3.5) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `proof/gate-3.5.txt`, `21 CompozyOS agents are up to date` |
| evidence gate (task 3.5) | `claude plugin validate .` | pass: `proof/gate-3.5.txt`, `Validation passed`, `exit 0` |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt` (rewritten by this run); JSON `result passed`, exit 0, head 70e55592, numbered `docs/adr/lite-plan-approval.md` -> `docs/adr/0051-lite-plan-approval.md`, 0 conflicts, 72 `selected` lines, `suite: 72 files, 4757 tests, 4757 pass, 0 fail, 1305.2s, concurrency 6` (base 5cd90fd8, branch bcd04166); `TMPDIR=/var/tmp/lpa`, load 4.60 7.54 11.06 at start (`/proc/loadavg`); one other session's `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --concurrency=3` was running at the start (seen by `pgrep`), so the time is not a solo timing |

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
| AC-8 | `lite-approval-documented` | Diff of the branch against `origin/main` holds `docs/adr/lite-plan-approval.md` (proposed; the train head numbers it 0051), `docs/adr/0016-stage-roles-write-their-own-files.md`, `docs/openspec-flow.md` (lines 91, 93, 127 state the version 3 rule and confine "asks no plan approval" to versions 1 and 2), the `devkit-lite` schema, `flows/3.json` and `templates/approval.md`; a grep of `plugins`, `docs` and `openspec/specs` for "no plan approval" finds only the version 1 and 2 statements; `check.py` and `gen-catalog.py --check` pass (gate 2.6, 3.5) | pass |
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
