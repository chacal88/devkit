<!-- devkit-stage evidence result=passed attempt=1 commit=51b7aa22199fe0bb5b168f21a864726e6fd1a22f -->
Commit: 51b7aa22199fe0bb5b168f21a864726e6fd1a22f

# Evidence

## Verification

The gate of task 1.9 ran at `119b5ba0` (`proof/gate-1.9.txt`, from 2026-12-05T17:36:06-03:00 to
17:42:32-03:00, load 1.04 at the start and 2.22 at the end, chain `exit 0`). `git diff --stat
119b5ba0..51b7aa22` names only that file and `tasks.md` (the 1.9 tick). The verifier did not run the whole
suite or `--own-files` again.

### Gates

| Gate | Command | Result |
|---|---|---|
| own files | `node scripts/test-suite.mjs --own-files` | pass: the run's 38 `selected` lines are in `proof/gate-1.9.txt`, each of the 38 files reads `pass`, no `FAIL` or `LEFT`; `suite: 38 files, 2693 tests, 2689 pass, 0 fail, 308.5s, concurrency 6`; the 4 tests not counted as pass are skips of `loop-templates.test.mjs` (`compozy is not on PATH`) |
| touched test file | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: `suite: 1 files, 89 tests, 89 pass, 0 fail, 74.7s, concurrency 6`, 0 skipped (`proof/gate-1.9.txt`) |
| names, links, language | `python3 scripts/check.py` | train: proven by the train record |
| CompozyOS agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` (`proof/gate-1.9.txt`; run again at `51b7aa22`, same line, exit 0) |
| catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output (last command of the chain in `proof/gate-1.9.txt`; run again at `51b7aa22`, exit 0) |

### Other checks

- Run again at `51b7aa22`: `node scripts/test-suite.mjs --test-name-pattern="^commit-trailer-block AC-"
  plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` gave `suite: 1 files, 11 tests, 11 pass,
  0 fail`.
- Red first: `proof/1.1-red.txt` holds 11 tests, 0 pass, 11 fail, with 11 `AssertionError`.
- Mutation proofs: the 13 files `proof/1.6-mutation-T*.txt` (T1 to T11, T3 and T11 with `-a` and `-b`) each
  read 1 test, 0 pass, 1 fail, on an `AssertionError`.
- Real git (`proof/git-probe.txt`, git 2.53.0): a separated block is read; a glued block reads nothing; with
  a blank line inside the block only the line after it is read; with a `---` line in the body the block is
  read only with `--no-divider`, as `git log -1 --format='%(trailers)'` reads it; `none` reads nothing. The
  verifier also gave `git interpret-trailers --parse --no-divider` a block of two contiguous trailer lines:
  both were printed.
- The defect the change answers: `git log -1 --format='[%(trailers)]' 28d81045` prints `[]`.
- Real run of the edited agent on Sonnet (`proof/run-probe.jsonl`, `proof/run-c1.jsonl` to
  `proof/run-c6.jsonl`, `proof/c<n>-*.txt`, `proof/checks.txt`): each stream's init lists `devkit-core` from
  this worktree's `plugins/core`, each result is a success with no permission denial, and `proof/checks.txt`
  reads `conditions not met: 0`. The verifier read the messages, trailers, remotes, reflogs and the agent's
  commands in the streams. The stream files are filtered, and the command line differs from H-8's as
  `proof/checks.txt` states.
- c6 gap: the loop's next `push` reads git, not the agent's `Outcome:` line, and would still push the refused commit (accepted gap, see `tasks.md` `## Workflow follow-up`).

### Limits of the proof

- Only c7, added after cases c1 to c6, had two attribution lines of trailer form (the other cases had at most
  one); it kept their order. No real case had two or more lines not of trailer form, so the order inside
  that group rests on the text test T6.
- c2 shows the no-block case with one environment line of trailer form; no real case had an environment line
  of another form.
- No real case was an archive call or a call that writes no message; that part of the rule rests on T10.
- c3: the message file's path was held in a shell variable and printed nowhere, so its removal was read from
  the command (`rm -f` after `git commit -F`), not tested with `test -e`.

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | `trailer-block-separated`: the trailer-form attribution lines are the last paragraph, after a blank line, one per line with no blank line between them | c1, c2, c4, c5: the message ends with a blank line and the trailer line, and `%(trailers)` prints it (`proof/c1-message.txt`, `proof/c1-trailers.txt` and the same for c2, c4, c5). Glued and split blocks: `proof/git-probe.txt`. c7, a block with two trailer-form lines: they are the last paragraph, with no blank line between them, after a blank line, and `%(trailers)` prints both (`proof/prompt-c7.txt`, `proof/c7-message.txt`, `proof/c7-trailers.txt`). Text: T1, T2, T3 pass | pass |
| AC-2 | `caller-line-wins`: with a caller's block, git reads exactly the caller's trailer-form lines and none of the agent's model | c1, c4, c5 sent an Opus line to an agent on Sonnet: each `c<n>-trailers.txt` holds exactly the Opus `Co-Authored-By` line, and no message names Sonnet. c7 sent an Opus `Co-Authored-By` line and a `Reviewed-by` line: `proof/c7-trailers.txt` holds exactly those two, in the block's order, and the message names no Sonnet. Text: T4 | pass |
| AC-3 | `no-block-environment-lines`: with no block, the environment's or user's lines take the same shape | c2: no block; the message ends with a blank line and the environment's `Co-Authored-By` line (Sonnet), read by `%(trailers)`, pushed; no `--settings` rerun was needed (`proof/c2-message.txt`, `proof/c2-trailers.txt`). Text: T4 | pass |
| AC-4 | `none-writes-nothing`: with `none`, no attribution trailer and no trailer check | c3: `proof/c3-trailers.txt` is empty, the message holds no `Co-Authored-By`, and the agent's commands hold no `interpret-trailers` and no `%(trailers)`; pushed. Text: T5 | pass |
| AC-5 | `other-lines-before-block`: a line not of trailer form goes byte for byte in its own paragraph before the block, order kept | c4: the "Generated with [Claude Code]" line, emoji included, is a paragraph of its own before the block, and `proof/c4-trailers.txt` holds only the Opus line (`proof/c4-message.txt`, `proof/checks.txt`). Order within a group: T6 (see Limits) | pass |
| AC-6 | `body-footers-before-block`: a `BREAKING CHANGE:` footer is in a paragraph before the block | c5: `BREAKING CHANGE: c5.txt replaces the old format.` is its own paragraph before the block; `proof/c5-trailers.txt` holds only the Opus line. Probe: `breaking-before` is read, `breaking-glued` reads nothing. Text: T7 | pass |
| AC-7 | `check-before-commit`: the message file is checked with `git interpret-trailers --parse` before the commit, and a miss is fixed in the message | c1, c2, c4, c5, c6: the agent ran `git interpret-trailers --parse --no-divider` on the `mktemp` file before `git commit -F`. c4 took the fix path: its first file had both lines in one paragraph, the check printed nothing, the agent rewrote the file, checked again and then committed (`proof/run-c4.jsonl`). c7: the check printed both lines before `git commit -F` (`proof/run-c7.jsonl`). Text: T8, T10 | pass |
| AC-8 | `confirm-after-commit`: `git log -1 --format='%(trailers)'` after the commit; a miss means no push, no amend, `refused` with the sha and the lines | c1, c2, c4, c5: the confirmation ran after the commit and the push followed. c6, with a `commit-msg` hook that glues the block (`proof/c6-commit-msg-hook.py`): `proof/c6-trailers.txt` is empty, the remote has no `case-6`, the reflog has one commit and no amend, no `git push` or `--amend` command ran, and the reply reads `Outcome: refused — trailers missing at a5133a737164e38710d135dc8b6838372e2496f5:` with the Opus line and `PR: none (commit only)` (`proof/run-c6.jsonl`). c7: the confirmation after the commit printed both lines, then the push ran; one commit in the reflog, the remote at the local sha `5ab32f7c5ada01d5b3784492e3b0209cd6597af9`, clean status, `Outcome: shipped` (`proof/run-c7.jsonl`, `proof/c7-reflog.txt`, `proof/c7-remote.txt`, `proof/c7-status.txt`, `proof/checks.txt`: `conditions not met in c7: 0`). Text: T9, T10 | pass |
| AC-9 | `documents-state-the-rule`: the commit message skill and `docs/openspec-flow.md` state the separation, and the generator and catalog checks pass | T11 passes on both documents; the diff of the skill bullet and of the flow page's `**Attribution.**` paragraph was read; `gen-agents.mjs --check` and `gen-catalog.py --check` exit 0 at `51b7aa22`; `cmp` of the template and `.compozy/agents/commit-and-pr/AGENT.md` exits 0 | pass |

Outcome: verified. No defect found.
