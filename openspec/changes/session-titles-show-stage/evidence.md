<!-- devkit-stage evidence result=passed attempt=2 commit=1cadd7fbad61c07fb49cd5e70f9b482c04aaee96 -->
Commit: 1cadd7fbad61c07fb49cd5e70f9b482c04aaee96
# Evidence

Change: `session-titles-show-stage`, script `devkit-lite`. Paths under `proof/` are in this change's folder. The only
tests the pr-verifier ran are those of the `train head` step (ADR 0046). The other test results below are the recorded
runs under `proof/`, each with the commit it ran on. The verified commit `1cadd7fb` differs from `9e6a663c` only in
this file, and from `02ecd1b4`, the commit of the evidence gate, only in files under `openspec/`.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 phase 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: at `b7d1aa4f`, run with `env TMPDIR=/var/tmp/...` and `--concurrency=3`; 38 `selected` lines in `proof/gate-phase-1.txt`; `suite: 38 files, 2673 tests, 2673 pass, 0 fail, 800.1s, concurrency 3`, exit 0. One run served both phase gates |
| 2.8 phase 2 | `node scripts/test-suite.mjs --own-files --direct` | pass: the same run as 1.7, saved again as `proof/gate-phase-2.txt` (identical to `proof/gate-phase-1.txt`), with its `selected` lines; `suite: 38 files, 2673 tests, 2673 pass, 0 fail, 800.1s, concurrency 3`, exit 0; `TMPDIR` shortened and `--concurrency=3` |
| 3.10 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: at `02ecd1b4`, after the merge of `origin/main`, with `TMPDIR` shortened and `--concurrency=3`; 88 `selected` lines in `proof/gate-own-files.txt`; `suite: 88 files, 5762 tests, 5762 pass, 0 fail, 1445.0s, concurrency 3`, exit 0 |
| 1.8, 2.9, 3.11 | `python3 scripts/check.py` | pass: run by the pr-verifier at `9e6a663c`, `all checks passed`, exit 0 |
| 3.12 | `claude plugin validate .` | pass: run by the pr-verifier at `9e6a663c`, binary called by its path, `Validation passed`, exit 0 |
| train head | `node scripts/test-suite.mjs --own-files` | pass: run by the pr-verifier with `TMPDIR` shortened, result `passed`, exit 0; simulated head `78ff5da8`, numbered `docs/adr/session-titles-show-stage.md` to `docs/adr/0059-session-titles-show-stage.md`, no conflict; 88 `selected` lines in `proof/train-head.txt`; `suite: 88 files, 5762 tests, 5762 pass, 0 fail, 538.9s, concurrency 10` (base 719ab3d5, branch 1cadd7fb) |

### Acceptance criteria

The test ids `T<n>` are the `session-titles T<n>` tests. All of them are in files the evidence gate selected, and
that run had 0 failures. `proof/post-merge-files.txt` holds the eight edited test files run one by one at
`02ecd1b4`, all green. The new tests failed before their code, in `proof/red-phase-1.txt`, `red-phase-2.txt` and
`red-phase-3.txt`.

| AC | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | `title-form`: a change session's title is `<mark> <machine> · <stage> · <change id>`, with the stage word in the call's language | Form: T1, T10. Each of the seven stage words in en and pt-BR, and a stage of no group: T2. The call's language through `next`: T11. The start title of an item's session: T16. The pr-verifier also called `sessionTitleOf` at `9e6a663c` and got `🏃 box-a · plan · feat` | pass |
| AC-2 | `marks-follow-state`: each state gives its mark, and a boarded title carries `#<pull request number>` | 🏃 working, checks, merge, silent GitHub: T3. 💤 place, load, dependency, ready, blocked with no place: T3, held T23. 🙋 question, approval, budget, pause, red gate, owner merge, draft, hold: T3, T10. 🚂 boarded and on a train with `#<n>`: T3, T5, T13. 🏁 retro, tag, archive branch, archived: T3, T6, T10. Order of the marks T4; no `#` off the train marks T5 | pass |
| AC-3 | `task-key`: a change opened from a Jira task carries the key, once | Prefixed id with the key once: T7, T14. Underscore key, an id that is the prefix alone, an id not starting with the prefix: T7 | pass |
| AC-4 | `long-title`: at most 59 code points, only the end of the change id cut | A long id, exactly 59 and 60 code points, with a key and with `#<n>`, a long machine name with no trailing separator: T8. A title with an 80-character id and `#12` measured 59 code points at `9e6a663c` | pass |
| AC-5 | `machine-label`: the run's `machines` name for a change placed elsewhere, the local label otherwise | Claimed here: T12, T10 (no claim: this machine). Placed on another machine: T12 and the edited `change-loop-remote-worker.test.mjs` case. Unreadable claim: T12 | pass |
| AC-6 | `session-renames-itself`: the skill tells an item session and a lone change session to set its title when it changes, once per new title, silently when the tool is absent or refuses; no other session does it for itself | Lone session, once per title: T25, and the real run `proof/r1-self-rename.txt` (one `set_session_title` with `self`, the app's title equal to the printed one, no second call for the same title). Item session: T25 and T18 (known by its live claim and order, both id forms, given once). Tool absent: T25 and the real run `proof/r3-tool-absent.txt` (0 calls, the last message names no title). Refused or erring: the skill's words, checked by T25; a refusal was not provoked in the app. No other session: T25, T18 (a claim with no order; a session without the claim). The run's session not renamed by its own renames: T22. Proven only by the next roadmap round: a real item session renaming itself through `helper-next` | pass |
| AC-7 | `tick-renames-idle`: a tick gives the run's session a rename for each known item session whose title changed since the last one given | T19: no order and no hold, archived, skipped, held for GitHub, boarded, left red by a train, live check red; recorded before printed, given once (also T24). T20: no rename for every other item and for task runs. A recorded delegated gate and the end turn: T22, T21. The boarded title: T13. Real run `proof/r2-conduct-rename.txt`: one `rename` to a `local_` id carried out, the run file's `titles.x` set before the call, a second `conduct` with no `rename`; the id used was the conducting session's own, not an idle sibling's. Proven only by the next roadmap round: idle item sessions renamed in a live run while their change is boarded, merged by a train or archived | pass |
| AC-8 | `state-title-unchanged`: `state.title`, the board, the state command and the panel keep their form | `state.title` unchanged in `next`: T10, T23, and the edited cases of `change-loop-compozy.test.mjs`, `change-loop-remote-state-budget.test.mjs` and `change-loop-remote-worker.test.mjs`. The board, state command, status line and panels: their existing tests, not edited for this change's form, selected by the evidence gate and green | pass |

### The merge of `main`

The merge `02ecd1b4` made `renamesDue` and `helperNext` read an item's session through `sessionOfItem` of `main`,
which gives none for a lost session. Both sides of that joined condition have a test:

- `helperNext`: T18 gives the title to the item's own live session, and its case `a lost session` gives none.
- `renamesDue`: T19 and T24 give a due rename for a recorded session that is not lost; T20's item `lost` is not renamed.

### Real runs and the commit they ran on

R1, R2 and R3 ran at `f589abe1`, before the merge of `main`. `roadmap-loop.mjs`, `run-file.mjs` and
`change-loop.mjs` changed after that commit through the merge; `SKILL.md` of the `devkit` skill did not. The
merged code is covered by the evidence gate and the eight single-file runs, not by a second real run.

### Other checks

- `openspec validate session-titles-show-stage --type change --strict`: valid, exit 0 (run at `9e6a663c`).
- `python3 scripts/gen-catalog.py --check` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check`: exit 0.
- `git merge-base --is-ancestor origin/main HEAD`: exit 0, with `origin/main` at `719ab3d5`, the remote's `main` at
  the time of this check.
- Public-repo check (task 3.13): no home path in the change folder, no name of this machine under `proof/`, and
  0 matches of either in the diff of `plugins` and `docs`. The change's `.openspec.yaml` holds this machine's name
  in `x-devkit-machine`, a field the change loop writes and that files already on `main` hold too; it is outside
  what task 3.13 checks.
- Task 2.4's first grep expects 0 matches and gets 2, both in the summary of the order and wake messages, not in a
  session title (`proof/note-task-2.4.txt`).
- The plan's documents checks, counted at `9e6a663c`: `set_session_title` appears 4 times in the `devkit` skill,
  five records under `docs/adr/` hold this change's Note, and the diff of `docs/adr/` removes no line.

### Workflow follow-up

- The next roadmap round records an item's session renaming itself through `helper-next` (AC-6), and the run's
  session renaming an item session that sat idle while its change was boarded, merged by a train and archived
  (AC-7).
