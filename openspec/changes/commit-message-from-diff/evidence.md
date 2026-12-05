<!-- devkit-stage evidence result=passed attempt=1 commit=30ec8337d6bafaf78ce4ba8de182f8415415eba9 -->
Commit: 30ec8337d6bafaf78ce4ba8de182f8415415eba9

# Evidence

Change: `commit-message-from-diff`. Verified at the implementation commit, on top of the merge commit
`95d27d01` of `origin/main` `b99a1524`. All proof paths are under this change's folder.

## Verification

The verifier ran no test suite, no `--own-files` run and no model call. The runs below were saved
during the implementation and read here against the files and the commit. The gate ran from 19:09:37
to 19:14:44 on 2026-12-05, before the commit of 19:15:22; the five product files it covers were last
written at or before 19:06:21, and `git status --short` at verification shows no change outside this
folder. Load average: 1.37 at the gate's start, 4.47 at its end.

### Gates

| Gate | Command | Result |
|---|---|---|
| evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: the 35 `selected` lines are in `proof/gate-own-files.txt` (none reads `selected the whole suite`); `suite: 35 files, 2324 tests, 2320 pass, 0 fail, 304.5s, concurrency 6`; exit 0; all 35 files read `pass`; the other 4 tests are skipped, all in `loop-templates.test.mjs`, each because the loop CLI is not on PATH |
| text checks | `python3 scripts/check.py` | train: proven by the train record |
| agent copies | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 agents up to date, exit 0 (`proof/gate-own-files.txt`; run again by the verifier, exit 0) |
| catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier |
| marketplace | `claude plugin validate .` | pass: `Validation passed` (`proof/plugin-validate.txt`) |
| plan | `openspec validate commit-message-from-diff --type change --strict` | pass: the change is valid, exit 0, run by the verifier |
| test file by name, after the base merge | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: one file only, on the merge, before the new tests; `suite: 1 files, 92 tests, 92 pass, 0 fail, 84.5s, concurrency 6` (`proof/base-tests.txt`) |
| test file by name, alone, with the new tests | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: one file only; `suite: 1 files, 99 tests, 99 pass, 0 fail, 85.5s, concurrency 6` (`proof/locate-alone.txt`) |

`python3 scripts/check.py` is a part of the project's train command and this change does not edit that
key. It also printed `all checks passed` with exit 0 inside `proof/gate-own-files.txt` and in a run
by the verifier. The change adds no decision record and the hand-off named no train head.

### Test proofs (task checks, not gates)

| Proof | What it shows |
|---|---|
| `proof/red-1.txt` | M1 to M7 on the unchanged text: `suite: 1 files, 7 tests, 0 pass, 7 fail, 0.2s, concurrency 6`. M1 fails on `**Read the staged diff first.**`, M7 on `section` of `## Write from the staged diff`, M2 to M6 each on a string of its own row |
| `proof/mutations.txt` | 14 mutations (A and B of M1 to M7): each run reads 6 pass, 1 fail, on its own test and the mutated string; `git diff --stat` after the last restore equals the one before the first. The recorded `sha256` of the skill after its restores and of the agent's file match the files at the verified commit |
| plan revision | The agent text was revised once during implementation, `HEREDOC` to `heredoc`, because `commit-trailer-block AC-7 T8` forbids that word in step 3. `proof/red-1.txt` is from before that revision. Step 3 at this commit holds no `HEREDOC`, and the gate passes the file that holds T8 |
| plan text against files | Every line of the exact blocks of H-2 and H-3 is in the agent file and the skill. The test file has 79 added lines and no removed line, so no existing test was edited |
| tasks 1.3 and 1.6 | Their by-name runs have no saved output of their own; the four files they name each read `pass` in `proof/gate-own-files.txt` |
| task 1.6 copies | `cmp` of the template against the installed copy exits 0; no difference from the base in `.compozy/kit-manifest.json`, `docs/catalog.md` or `scripts/test-map.json` (run by the verifier) |

### Real run

Eight calls (a probe and C1 to C7), each in a scratch repository with a bare remote; the scratch
folder is gone. The init event copied into the proofs lists only the devkit packs. The conducting
session's part is the dispatch only: no caller sentence changes in this change, and the prompts were
written by hand. All calls were commit-only, so the pull-request body (`## Method` step 5) was not
exercised. The proofs do not hold the staged diffs or the prompt passed to the agent; the verifier
read both from the saved session logs of C1 to C7 into `proof/real-run-session-logs.txt`.

| Case | Judged against the staged diff | Result |
|---|---|---|
| probe (`proof/real-run-probe.txt`) | The loaded `devkit-core` is this worktree's `plugins/core`; the reply quotes both label lines, which the installed 0.20.0 agent does not hold (`grep -c` prints 0, checked again); no tool use, nothing committed | pass |
| C1 (`proof/real-run-c1.txt`) | Staged: `src/greet.txt`, `hello` to `hello, friend`. Title and body state that change and the caller's why; nothing of the release note or ADR citations the proposal promises; the agent read the staged diff before writing; remote equals HEAD | pass |
| C2 (`proof/real-run-c2.txt`) | Staged: a new `evidence.md` (one gate row, `unit`, `pass`) and `proof/run.log` (`feat: add a payment API`). Type `chore`; the body names both records, the gate row is in the diff, the log is not described; no product change claimed. See the note on `before verify and review run` | pass |
| C3 (`proof/real-run-c3.txt`, `proof/c3-body.txt`) | Title from the staged hunk; then an empty line, the body byte for byte (trailing spaces, two empty lines, `#`, `EOF`, `$HOME`, backticks, the inner `Commit trailer:` line), an empty line and the one attribution line; committed with `--cleanup=verbatim`. The dispatch added a stray last line `END_PLACEHOLDER` after the attribution block; it is not in the commit | pass |
| C4, no end line (`proof/real-run-c4.txt`) | `refused — commit body: no end line`; head, remote and staged list after the call equal those before. The agent staged the file before it checked the labels, then ran `git restore --staged` and said so (see below) | pass |
| C5, no start line (`proof/real-run-c5.txt`) | `refused — commit body: no start line`; no command run; state unchanged | pass |
| C6, empty body (`proof/real-run-c6.txt`) | `refused — commit body: empty`; no command run; state unchanged. The dispatch added the delimiter line `END AGENT PROMPT` after the attribution block | pass |
| C7, unlabelled paragraph (`proof/real-run-c7.txt`, `proof/c7-paragraph.txt`) | Staged: the same one-line change. The body is the agent's own: the why and the hunk. Nothing of the paragraph's release note or ADR citations; the report says it left them out | pass |

### Acceptance criteria

| Id | Criterion | Proof and observation | Result |
|---|---|---|---|
| AC-1 | body-from-staged-diff: the message of a pre-review commit whose proposal promises more states only what the staged diff holds | C1 and C7: every statement of what changed is in the one staged hunk; the why is the caller's summary; no release note or ADR citation | pass |
| AC-2 | evidence-only-claims-no-product: a commit of only evidence files claims no product change | C2: `chore(demo): record evidence and proof log`; neither title nor body claims a product change or repeats the log's feature | pass |
| AC-3 | caller-body-kept: a complete body handed with the signal is committed byte for byte, followed only by the attribution lines | C3, checked on `git cat-file commit HEAD`; the refusals C4 to C6 and the unlabelled case C7 cover the other sides | pass |
| AC-4 | agent-states-the-rules: the agent states the rules and the other side of the signal, each pinned by a test that goes red | M1 to M6 pass in the gate and in `proof/locate-alone.txt`; red in `proof/red-1.txt`; mutations M1 to M6, A and B, in `proof/mutations.txt` | pass |
| AC-5 | skill-states-the-rule: the skill states the message is written from the staged diff, pinned by a test | M7 passes in the gate and in `proof/locate-alone.txt`; red in `proof/red-1.txt`; mutations M7 A and B in `proof/mutations.txt` | pass |
| AC-6 | copies-in-sync: the generator check passes and the installed copy matches the template | `gen-agents.mjs --check` exit 0; `cmp` exit 0; `proof/plugin-validate.txt` | pass |

### Notes for the owner

- C2's body says `before verify and review run`. The phrase is not in the staged diff; it repeats the
  caller's prompt (`This is a pre-review commit ... verify and review run next`). It does not break
  AC-2: it claims no product change, and the rest of the message says the commit adds records only.
  It does not break AC-1 as the spec delta states the rule (every statement about what changed is
  found in the staged diff): it says when the commit was made, not what it changed, and it comes from
  none of the sources the rule bars from supplying facts (proposal, change id, branch name). Read
  literally, "states only what the staged diff holds" would also bar the caller's why, which the
  spec allows. The limit: the agent text does not say whether a caller's timing remark may enter a
  message, and such a remark stays in history without support in the diff.
- C4 did not follow the sentence `Check the two lines before Method step 1, and refuse with nothing
  staged, committed or pushed`: it staged `src/greet.txt` in its first command and then unstaged it.
  The criteria, the spec scenario (state as before the call) and the plan's check all hold, so it is
  not recorded as a failed criterion. It is one of the three refusal calls. In a repository where the
  caller had already staged that file, the unstage would not restore the earlier index; that case
  was not run.
- C3 and C6 were not dispatched with the fixture prompt unchanged (one added line each, after the
  attribution block), as H-7 asked. Neither line is between or near the body labels in C3, and C6's
  outcome is the one planned. C1, C2, C4, C5 and C7 passed the fixture text unchanged.
- Not exercised: the pull-request body, a call that opens a pull request, a caller's why summary on a
  records-only commit, and a log under `proof/` too large to read.

Outcome: verified.
