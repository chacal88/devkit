<!-- devkit-stage evidence result=passed attempt=2 commit=1dace043f8553a109a31a10e450ff5e0b0e82592 -->
Commit: 1dace043f8553a109a31a10e450ff5e0b0e82592

# Evidence

## Verification

After the fix of review round 1 (`341fcf0d`), the gate of task 1.9 ran again at `1dace043`
(`proof/gate-fix1.txt`, from 2026-12-05T18:06:30-03:00 to 18:12:58-03:00, load 0.58 at the start, each of
its five commands `exit 0`). The verifier did not run the whole suite or `--own-files` again.

### Gates

| Gate | Command | Result |
|---|---|---|
| own files | `node scripts/test-suite.mjs --own-files` | pass: the run's 38 `selected` lines are in `proof/gate-fix1.txt`, each of the 38 files reads `pass`, no `FAIL` or `LEFT`; `suite: 38 files, 2696 tests, 2692 pass, 0 fail, 309.2s, concurrency 6`; the 4 tests not counted as pass are skips of `loop-templates.test.mjs` (`compozy is not on PATH`) |
| touched test file | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: `suite: 1 files, 92 tests, 92 pass, 0 fail, 76.2s, concurrency 6`, 0 skipped (`proof/gate-fix1.txt`) |
| names, links, language | `python3 scripts/check.py` | train: proven by the train record |
| CompozyOS agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` (`proof/gate-fix1.txt`, at `1dace043`) |
| catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output (`proof/gate-fix1.txt`, at `1dace043`) |

### Other checks

- Run again at `1dace043`: `node scripts/test-suite.mjs --test-name-pattern="^commit-trailer-block AC-"
  plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` gave `suite: 1 files, 14 tests, 14 pass,
  0 fail`.
- Red first: `proof/1.1-red.txt` holds 11 tests, 0 pass, 11 fail, with 11 `AssertionError`.
  `proof/fix1-red.txt` (round 1, before its text edit) holds 14 tests, 12 pass, 2 fail: T12 and T14, each on
  an `AssertionError`. T13 passed there, since it pins an exemption the agent's text already stated; its red
  is its mutation alone.
- Mutation proofs: the 13 files `proof/1.6-mutation-T*.txt` (T1 to T11, T3 and T11 with `-a` and `-b`) each
  read 1 test, 0 pass, 1 fail, on an `AssertionError`. The same holds for the 4 files
  `proof/fix1-mutation-T11.txt` to `proof/fix1-mutation-T14.txt` (T12 to T14, and T11 run again after the
  fix moved its line reader out of the test).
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
- Cases c1 to c7 ran on the text before the round 1 fix. After `341fcf0d`, c8 to c11 ran on the fixed text
  with one probe before them (`proof/run-probe2.jsonl`, `proof/run-c8.jsonl` to `proof/run-c11.jsonl`,
  `proof/c8-*.txt` to `proof/c11-*.txt`, `proof/prompt-c8.txt` to `proof/prompt-c11.txt`): each init lists
  `devkit-core` from this worktree, no result has a permission denial, and `proof/checks.txt` reads
  `conditions not met in c8..c11: 0`. c8 is a push of a commit already made, c9 an archive call, c10 an
  ordinary call with a pull request, c11 the c4 prompt shape again.
- c12, run after those on the same product files, gave the agent a caller's block whose only line is a footer
  not of trailer form (`proof/prompt-c12.txt`, `proof/run-c12.jsonl`, `proof/c12-*.txt`): its init lists
  `devkit-core` from this worktree, with no permission denial, and `proof/checks.txt` reads
  `conditions not met in c12: 0`.
- c6 gap: the loop's next `push` reads git, not the agent's `Outcome:` line, and would still push the refused commit (accepted gap, see `tasks.md` `## Workflow follow-up`).

### Limits of the proof

- Only c7, added after cases c1 to c6, had two attribution lines of trailer form (the other cases had at most
  one); it kept their order. No real case had two or more lines not of trailer form, so the order inside
  that group rests on the text test T6.
- c2 shows the no-block case with one environment line of trailer form; no real case had an environment line
  of another form.
- c9 and c10: `gh pr create` failed in the scratch project (no authenticated `gh`, no GitHub remote), so no
  pull request was opened and both replies read `Outcome: refused` for that reason. The commit, its trailers
  and the push were read before that failure.
- c8: the existing commit had no trailer, and the agent left it unamended, since the call writes no message.
- c9 and c12: the message file's path was held in a shell variable and never printed, so its removal is read
  from the command (`rm -f` after `git commit -F`).
- A message with no attribution line of trailer form had a real run under `none` (c3) and with a block of
  only a line not of trailer form (c12). No real case had a block with only `PR footer:` lines, or no caller
  block and only an environment line not of trailer form (or none); those rest on the text test T13.
- `push-support` and the cherry-picks of a test-branch archive call had no real run; they rest on T10.
- c3: the message file's path was held in a shell variable and printed nowhere, so its removal was read from
  the command (`rm -f` after `git commit -F`), not tested with `test -e`.

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | `trailer-block-separated`: the trailer-form attribution lines are the last paragraph, after a blank line, one per line with no blank line between them | c1, c2, c4, c5: the message ends with a blank line and the trailer line, and `%(trailers)` prints it (`proof/c1-message.txt`, `proof/c1-trailers.txt` and the same for c2, c4, c5). Glued and split blocks: `proof/git-probe.txt`. c7, a block with two trailer-form lines: they are the last paragraph, with no blank line between them, after a blank line, and `%(trailers)` prints both (`proof/prompt-c7.txt`, `proof/c7-message.txt`, `proof/c7-trailers.txt`). Text: T1, T2, T3 pass | pass |
| AC-2 | `caller-line-wins`: with a caller's block, git reads exactly the caller's trailer-form lines and none of the agent's model | c1, c4, c5 sent an Opus line to an agent on Sonnet: each `c<n>-trailers.txt` holds exactly the Opus `Co-Authored-By` line, and no message names Sonnet. c7 sent an Opus `Co-Authored-By` line and a `Reviewed-by` line: `proof/c7-trailers.txt` holds exactly those two, in the block's order, and the message names no Sonnet. On the fixed text, c9, c10 and c11 each sent an Opus `Co-Authored-By` line: each `c<n>-trailers.txt` holds exactly it. Text: T4 | pass |
| AC-3 | `no-block-environment-lines`: with no block, the environment's or user's lines take the same shape | c2: no block; the message ends with a blank line and the environment's `Co-Authored-By` line (Sonnet), read by `%(trailers)`, pushed; no `--settings` rerun was needed (`proof/c2-message.txt`, `proof/c2-trailers.txt`). Text: T4 | pass |
| AC-4 | `none-writes-nothing`: with `none`, no attribution trailer and no trailer check | c3: `proof/c3-trailers.txt` is empty, the message holds no `Co-Authored-By`, and the agent's commands hold no `interpret-trailers` and no `%(trailers)`; pushed. Text: T5 | pass |
| AC-5 | `other-lines-before-block`: a line not of trailer form goes byte for byte in its own paragraph before the block, order kept | c4: the "Generated with [Claude Code]" line, emoji included, is a paragraph of its own before the block, and `proof/c4-trailers.txt` holds only the Opus line (`proof/c4-message.txt`, `proof/checks.txt`). c11, on the fixed bullet, took the c4 prompt shape: the same line is its own paragraph right before the block, the block holds only the Opus line, and the first message file already had that shape (one check, no rewrite; `proof/c11-message.txt`, `proof/run-c11.jsonl`). The fixed bullet places the caller's lines as the shape states; in c9 and c10 the body given to `gh pr create` ends with the `PR footer:` line (no pull request opened, see Limits). c12, a block whose only line is not of trailer form: that line is the message's last paragraph, byte for byte, in a paragraph of its own, and `proof/c12-trailers.txt` is empty (`proof/c12-message.txt`). Text: T12; order within a group: T6 (see Limits) | pass |
| AC-6 | `body-footers-before-block`: a `BREAKING CHANGE:` footer is in a paragraph before the block | c5: `BREAKING CHANGE: c5.txt replaces the old format.` is its own paragraph before the block; `proof/c5-trailers.txt` holds only the Opus line. Probe: `breaking-before` is read, `breaking-glued` reads nothing. Text: T7 | pass |
| AC-7 | `check-before-commit`: the message file is checked with `git interpret-trailers --parse` before the commit, and a miss is fixed in the message | c1, c2, c4, c5, c6: the agent ran `git interpret-trailers --parse --no-divider` on the `mktemp` file before `git commit -F`. c4 took the fix path: its first file had both lines in one paragraph, the check printed nothing, the agent rewrote the file, checked again and then committed (`proof/run-c4.jsonl`). c7: the check printed both lines before `git commit -F` (`proof/run-c7.jsonl`). On the fixed text, c9 (archive call), c10 (ordinary call with a pull request) and c11 each ran the check before `git commit -F` (`proof/run-c9.jsonl`, `proof/run-c10.jsonl`, `proof/run-c11.jsonl`). c8 (push only, with a caller's block) wrote no message and ran no check; its one `%(trailers)` is in the opening log of `origin/main..HEAD` (`proof/run-c8.jsonl`). c12 (a message with no attribution line of trailer form) ran neither `git interpret-trailers` nor a `%(trailers)` read: one commit, no amend, clean status, pushed at the local sha, `Outcome: shipped` (`proof/run-c12.jsonl`, `proof/c12-reflog.txt`, `proof/c12-remote.txt`, `proof/c12-status.txt`). Text: T8, T10, T13 | pass |
| AC-8 | `confirm-after-commit`: `git log -1 --format='%(trailers)'` after the commit; a miss means no push, no amend, `refused` with the sha and the lines | c1, c2, c4, c5: the confirmation ran after the commit and the push followed. c6, with a `commit-msg` hook that glues the block (`proof/c6-commit-msg-hook.py`): `proof/c6-trailers.txt` is empty, the remote has no `case-6`, the reflog has one commit and no amend, no `git push` or `--amend` command ran, and the reply reads `Outcome: refused — trailers missing at a5133a737164e38710d135dc8b6838372e2496f5:` with the Opus line and `PR: none (commit only)` (`proof/run-c6.jsonl`). c7: the confirmation after the commit printed both lines, then the push ran; one commit in the reflog, the remote at the local sha `5ab32f7c5ada01d5b3784492e3b0209cd6597af9`, clean status, `Outcome: shipped` (`proof/run-c7.jsonl`, `proof/c7-reflog.txt`, `proof/c7-remote.txt`, `proof/c7-status.txt`, `proof/checks.txt`: `conditions not met in c7: 0`). On the fixed text, c9, c10 and c11 ran the confirmation after the commit and then pushed, with one commit and no amend in each reflog and the remote at the local sha (`proof/c<n>-reflog.txt`, `proof/c<n>-remote.txt`). c8 made no commit, ran no confirmation, pushed the existing commit and amended nothing (`proof/c8-reflog.txt`, `proof/c8-remote.txt`). Text: T9, T10, T14 | pass |
| AC-9 | `documents-state-the-rule`: the commit message skill and `docs/openspec-flow.md` state the separation, and the generator and catalog checks pass | T11 and T14 pass on the documents; the diff of the flow page's `**Attribution.**` paragraph was read again: it scopes the refusal after a missing line to the call that made the commit; the skill bullet did not change in the fix. `gen-agents.mjs --check` and `gen-catalog.py --check` exit 0 at `1dace043` (`proof/gate-fix1.txt`); `cmp` of the template and `.compozy/agents/commit-and-pr/AGENT.md` exits 0 there | pass |

Outcome: verified. No defect found.
