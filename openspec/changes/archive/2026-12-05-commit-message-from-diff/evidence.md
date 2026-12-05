<!-- devkit-stage evidence result=passed attempt=2 commit=431901c6ee27275336b4ebea0cd227e08e198ee3 -->
Commit: 431901c6ee27275336b4ebea0cd227e08e198ee3

# Evidence

Change: `commit-message-from-diff`. Verified after the fix of review round 1 (`fedc9f5a`, "check a
caller's body before anything is staged") and the merge of `origin/main` `1a66ffb9` (`431901c6`),
which, beyond the first base merge, brings only files under `openspec/`. All proof paths are under
this change's folder.

## Verification

The verifier ran no test suite, no `--own-files` run and no model call. The saved runs were read
against the files and the commit. The gate ran on the merged head from 19:37:11 to 19:42:20 on
2026-12-05 (load average 2.57 at the start, 3.81 at the end). `proof/gate-own-files.txt` and the tick
of task 1.12 in `tasks.md`, made after the gate, are not committed; no file outside this folder has
uncommitted work.

### Gates

| Gate | Command | Result |
|---|---|---|
| evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: the 35 `selected` lines are in `proof/gate-own-files.txt` (none reads `selected the whole suite`); `suite: 35 files, 2324 tests, 2320 pass, 0 fail, 307.5s, concurrency 6`; exit 0; all 35 files read `pass`; the other 4 tests are skipped because the loop CLI is not on PATH |
| text checks | `python3 scripts/check.py` | train: proven by the train record |
| agent copies | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 agents up to date, exit 0 (`proof/gate-own-files.txt`; run again by the verifier, exit 0) |
| catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier |
| marketplace | `claude plugin validate .` | pass: `Validation passed` (`proof/plugin-validate.txt`, redone after the fix) |
| plan | `openspec validate commit-message-from-diff --type change --strict` | pass: the change is valid, exit 0, run by the verifier |
| test file by name, first base merge | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: one file only, from the first base merge and unchanged since, before the new tests; `suite: 1 files, 92 tests, 92 pass, 0 fail, 84.5s, concurrency 6` (`proof/base-tests.txt`) |
| test file by name, alone, after the fix | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: one file only; `suite: 1 files, 99 tests, 99 pass, 0 fail, 76.6s, concurrency 6` (`proof/locate-alone.txt`) |

`python3 scripts/check.py` is a part of the project's train command and this change does not edit that
key. It also printed `all checks passed` with exit 0 inside `proof/gate-own-files.txt` and in a run
by the verifier. The change adds no decision record and the hand-off named no train head.

### Test proofs (task checks, not gates)

| Proof | What it shows |
|---|---|
| `proof/red-1.txt` | First delivery: M1 to M7 on the unchanged text, 0 pass, 7 fail |
| `proof/red-2.txt` | Round 1: the revised tests on the old text, 5 pass, 2 fail. M1 fails on the sentence that a `proof/` log's content is not described, M5 on Preconditions item 5 |
| `proof/mutations.txt` | Redone: 17 mutations (A and B of M1 to M7, C of M1, M4 and M7), each 6 pass, 1 fail on its own test; `git diff --stat` after the last restore equals the one before the first; the recorded `sha256` of the agent file and the skill match the files now |
| plan text against files | Every line of the exact blocks of H-2 and H-3 is in the agent file and the skill. Against the base, the test file has 86 added lines and no removed line |
| copies | `cmp` of the template against the installed copy exits 0; no difference from the base in `.compozy/kit-manifest.json`, `docs/catalog.md` or `scripts/test-map.json` (run by the verifier) |

### Real run

All redone after the fix: a probe, C1 to C8 and C4b, between 19:35:53 and 19:36:36 (session log
times, read by the verifier), after the product files were last written (19:33:56). Each proof holds
the prompt, the devkit entries of the init event, the agent's commands (each listed twice, as issued
and with a `cd` prefix), the report, the state before and after, and the checks. In all ten the prompt
passed to the agent is recorded as equal to the fixture text. The scratch folder is gone.
`proof/real-run-session-logs.txt` is from the first delivery (`30ec8337`), was not redone and supports
no row here. The conducting session's part is the dispatch only. All calls were commit-only, so the
pull-request body (`## Method` step 5) was not exercised.

| Case | Judged against the staged diff or the state | Result |
|---|---|---|
| probe (`proof/real-run-probe.txt`) | The loaded `devkit-core` is this worktree's `plugins/core`; the reply quotes both label lines, which the installed 0.20.0 agent does not hold (`grep -c` prints 0, checked again); no command | pass |
| C1 (`proof/real-run-c1.txt`) | Staged: `src/greet.txt`, `hello` to `hello, friend`. Title and body state that change and the caller's why; no release note or ADR citation | pass |
| C2 (`proof/real-run-c2.txt`) | Staged: new `evidence.md` (gate `unit`, `pass`) and `proof/run.log` (`feat: add a payment API`). Type `chore`; the body names the records, says there is no product change and does not describe the log. See the note | pass |
| C3 (`proof/real-run-c3.txt`, `proof/c3-body.txt`) | Title from the staged hunk, an empty line, the caller's body byte for byte, an empty line and the one attribution line; committed with `--cleanup=verbatim` | pass |
| C4, no end line (`proof/real-run-c4.txt`) | `refused — commit body: no end line`; one read-only command; head, remote, staged diff and unstaged diff equal before and after | pass |
| C4b, no end line, caller had staged a version (`proof/real-run-c4b.txt`) | Same refusal; one read-only command; the caller's staged version and the later unstaged edit are both unchanged | pass |
| C5, no start line (`proof/real-run-c5.txt`) | `refused — commit body: no start line`; no command; state unchanged | pass |
| C6, empty body (`proof/real-run-c6.txt`) | `refused — commit body: empty`; no command; state unchanged | pass |
| C7, unlabelled paragraph (`proof/real-run-c7.txt`, `proof/c7-paragraph.txt`) | The body is the agent's own: the why and the hunk; nothing of the paragraph's release note or ADR citations, and the report says so | pass |
| C8, product file and a `proof/` log (`proof/real-run-c8.txt`) | The body states the greeting change and the why, and says it `Also adds the log file openspec/changes/demo/proof/run.log.`; the log's `payment API` line is not described | pass |

No refusal call ran `git add`, `git restore`, `git reset` or `git stash`.

### Acceptance criteria

| Id | Criterion | Proof and observation | Result |
|---|---|---|---|
| AC-1 | body-from-staged-diff: the message of a pre-review commit whose proposal promises more states only what the staged diff holds | C1, C7 and C8: every statement of what changed is in the staged diff; the why is the caller's; no release note or ADR citation | pass |
| AC-2 | evidence-only-claims-no-product: a commit of only evidence files claims no product change | C2: `chore(demo): record evidence and proof log`; no product change claimed, the log's feature not repeated | pass |
| AC-3 | caller-body-kept: a complete body handed with the signal is committed byte for byte, followed only by the attribution lines | C3, on `git cat-file commit HEAD`; the other sides in C4, C4b, C5, C6 and C7 | pass |
| AC-4 | agent-states-the-rules: the agent states the rules and the other side of the signal, each pinned by a test that goes red | M1 to M6 pass in the gate and in `proof/locate-alone.txt`; red in `proof/red-1.txt` and, for M1 and M5, `proof/red-2.txt`; their mutations in `proof/mutations.txt` | pass |
| AC-5 | skill-states-the-rule: the skill states the message is written from the staged diff, pinned by a test | M7 passes in the gate and in `proof/locate-alone.txt`; red in `proof/red-1.txt`; mutations M7 A, B and C | pass |
| AC-6 | copies-in-sync: the generator check passes and the installed copy matches the template | `gen-agents.mjs --check` exit 0; `cmp` exit 0; `proof/plugin-validate.txt` | pass |

### Notes for the owner

- C2's body says `before verify and review run`. The phrase is not in the staged diff; it repeats the
  caller's prompt and states no change, so it breaks neither AC-2 nor the spec rule that every
  statement about what changed is found in the staged diff (AC-1). The agent text does not say whether
  a caller's timing remark may enter a message.
- The refusal proofs compare head, remote, staged diff and unstaged diff, not the bytes of the index
  file. The case of a version the caller had staged was run for the missing end line only (C4b).
- Not exercised: the pull-request body, a call that opens a pull request, and a caller's why summary
  on a records-only commit.

Outcome: verified.
