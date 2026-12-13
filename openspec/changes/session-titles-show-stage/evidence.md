<!-- devkit-stage evidence result=passed attempt=4 commit=7d1898d27fd182330ad3e6fb7b609e48925afd1e -->
Commit: 7d1898d27fd182330ad3e6fb7b609e48925afd1e
# Evidence

Change: `session-titles-show-stage`, script `devkit-lite`, after the fixes of review round 1 (phase 4 of `tasks.md`).
Paths under `proof/` are in this change's folder. The only tests the pr-verifier ran are those of the `train head`
step (ADR 0046). The other test results below are recorded runs under `proof/`, each with the commit it ran on. The
verified commit `7d1898d2` differs from `634561d4`, the commit of the current evidence gate, only in
`proof/gate-own-files-phase-4.txt`, and `634561d4` differs from the merge `02546d0e` only in `merge-check.json`.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 phase 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: at `b7d1aa4f`, with `env TMPDIR=/var/tmp/...` and `--concurrency=3`; 38 `selected` lines in `proof/gate-phase-1.txt`; `suite: 38 files, 2673 tests, 2673 pass, 0 fail, 800.1s, concurrency 3`, exit 0. One run served both of the first two phase gates |
| 2.8 phase 2 | `node scripts/test-suite.mjs --own-files --direct` | pass: the same run as 1.7, saved again as `proof/gate-phase-2.txt`, with its `selected` lines; `suite: 38 files, 2673 tests, 2673 pass, 0 fail, 800.1s, concurrency 3`, exit 0 |
| 4.9 phase 4 | `node scripts/test-suite.mjs --own-files --direct` | pass: at `dc045e30`, after the merge of `origin/main` at `fa8008fd` (train 128), with `TMPDIR` shortened and `--concurrency=3`; 49 `selected` lines in `proof/gate-phase-4.txt`; `suite: 49 files, 3714 tests, 3714 pass, 0 fail, 892.6s, concurrency 3`, exit 0. It supersedes the run of `726c3ee8`. It was not run again after the merge of train 129 (`02546d0e`); the 49 files it selected are all among the 88 the `--own-files` run passed at `634561d4` |
| 3.10, 4.13 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: at `634561d4`, after the merge of `origin/main` at `d628bd47` (train 129), with `TMPDIR` shortened and `--concurrency=3`; 88 `selected` lines in `proof/gate-own-files-phase-4.txt`; `suite: 88 files, 5897 tests, 5897 pass, 0 fail, 1585.8s, concurrency 3`, exit 0. It replaces the earlier runs of this gate (`c5677629`, and 3.10 at `02ecd1b4`, `proof/gate-own-files.txt`) |
| 1.8, 2.9, 3.11, 4.10, 4.14 | `python3 scripts/check.py` | pass: run by the pr-verifier at `7d1898d2`, `all checks passed`, exit 0 |
| 3.12, 4.15 | `claude plugin validate .` | pass: run by the pr-verifier at `7d1898d2`, binary called by its path, `Validation passed`, exit 0 |
| train head | `node scripts/test-suite.mjs --own-files` | pass: run by the pr-verifier with `TMPDIR` shortened, result `passed`, exit 0; simulated head `1aa1c6ca`, numbered `docs/adr/0059-session-titles-show-stage.md` to `docs/adr/0059-session-titles-show-stage.md`, no conflict; 88 `selected` lines in `proof/train-head.txt`; `suite: 88 files, 5897 tests, 5897 pass, 0 fail, 586.1s, concurrency 10` (base d628bd47, branch 7d1898d2) |

### Red runs and mutations of phase 4

- Task 4.2, the red run before any product edit of the phase (`proof/red-phase-4.txt`): 507 tests in 4 files, 7
  fail, exit 1. The failing tests are exactly T25 and T33 to T38; T27 to T32 pass, since they pin code already there.
- Task 4.8, the mutations (`proof/mutations-phase-4.txt`): 11 mutations (M-27 to M-32, M-34b, M-35b, M-36b, M-37b,
  M-37c), each run exits 1 with its row's test among the failures; the file ends with `git status --porcelain` of the
  three product files printing nothing.
- The conducting session reports that a first run of the 4.9 gate, before `726c3ee8` (the earlier 4.9 run, now superseded), had 2 failures: the two
  `change-loop reply` tests of `change-loop-next.test.mjs` asked git from the process folder under the fake git. They
  now run from an empty folder. The diff of that file changes only `cwd`, no expected value (`design.md` E-15). No
  file under `proof/` holds that first run.

### Acceptance criteria

The test ids `T<n>` are the `session-titles T<n>` tests, T1 to T38, all present in the test files. The evidence gate
of `634561d4` had 0 failures. The tests of phases 1 to 3 failed before their code (`proof/red-phase-1.txt`,
`red-phase-2.txt`, `red-phase-3.txt`).

| AC | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | `title-form`: a change session's title is `<mark> <machine> · <stage> · <change id>`, with the stage word in the call's language | Form: T1, T10. Each of the seven stage words in en and pt-BR, and a stage of no group: T2. The call's language through `next`: T11; on a declared end, `plan` and `plano`: T34. The start title of an item's session: T16. The pr-verifier called `sessionTitleOf` at `7d1898d2` and got `🏃 box-a · plan · feat` | pass |
| AC-2 | `marks-follow-state`: each state gives its mark, and a boarded title carries `#<pull request number>` | 🏃 working, checks, merge, silent GitHub: T3. 💤 place, load, dependency, ready, blocked with no place: T3, held T23; a `helper-next` hold T28; a delegated approval T35; a drive the run stops T37, T38. 🙋 question, approval, budget, pause, red gate, owner merge, draft, hold: T3, T10; a `helper-next` end at the plan approval T27; each end a session declares through `reply` T34, T36; `owner-wait`, `request` and `reply blocked` of an item's drive T35. 🚂 with `#<n>`: T3, T5, T13, and through `next` on a train or waiting for one, with the change's own number, T30. 🏁: T3, T6, T10, and on the archive branch through `next` T31. Order of the marks T4; no `#` off the train marks T5. Mutations M-27, M-28, M-30, M-31, M-34b, M-37b, M-37c turn their tests red | pass |
| AC-3 | `task-key`: a change opened from a Jira task carries the key, once | Prefixed id with the key once: T7, T14. Underscore key, an id that is the prefix alone, an id not starting with the prefix: T7. An archived item's rename keeps the key, and an item with no task gets none: T33 (red in the 4.2 run) | pass |
| AC-4 | `long-title`: at most 59 code points, only the end of the change id cut | A long id, exactly 59 and 60 code points, with a key and with `#<n>`, a long machine name with no trailing separator: T8. A title with an 80-character id and `#12` measured 59 code points at `7d1898d2` | pass |
| AC-5 | `machine-label`: the run's `machines` name for a change placed elsewhere, the local label otherwise | Claimed here: T12, T10 (no claim: this machine). Placed on another machine: T12 and the edited `change-loop-remote-worker.test.mjs` case. Unreadable claim: T12 | pass |
| AC-6 | `session-renames-itself`: the skill tells an item session and a lone change session to set its title when it changes, once per new title, silently when the tool is absent or refuses; no other session does it for itself | The skill's two rules, word for word, at round 1's text: T25 (red in the 4.2 run). Lone session, once per title: T25; real run `proof/r1-self-rename.txt` (at `f589abe1`). A declared end of a lone session: T34; real run `proof/r4-reply-title.txt` (at `b55a34bd`: the reply's last line `devkit-title: 🙋 <this-machine> · plan · feat`, one `set_session_title` with `self`, the host's success answer, then the title set back). Item session, every printed title, the run file giving each once: T18, T25, T27, T28, T35, T36, T37, T38, and T32 for a restarted session. Tool absent: T25; real run `proof/r3-tool-absent.txt`. Refused or erring: the skill's words, checked by T25; a refusal was not provoked in the app. No other session: T25 (the run's, tick's, train's and CompozyOS sessions), T18, T35 (an item with no order), T36, T37. The run's session not renamed by its own renames: T22. A real item session renaming itself is left to the next roadmap round (Workflow follow-up) | pass |
| AC-7 | `tick-renames-idle`: a tick gives the run's session a rename for each known item session whose title changed since the last one given | T19: no order and no hold, archived, skipped, held for GitHub, boarded, left red by a train, live check red; recorded before printed, given once (also T24). T20: no rename for other items and task runs. T29: an ordered item with no hold and no live claim is not renamed. T32: the same title is recorded again for another session. T33: the archived item's key. A delegated gate and the end turn: T22, T21. The boarded title: T13. Real run `proof/r2-conduct-rename.txt` (at `f589abe1`): one `rename` to a `local_` id carried out and a second `conduct` with no `rename`; the id was the conducting session's own, not an idle sibling's. Idle item sessions renamed in a live run are left to the next roadmap round (Workflow follow-up) | pass |
| AC-8 | `state-title-unchanged`: `state.title`, the board, the state command and the panel keep their form | `state.title` unchanged in `next`: T10, T23, and the edited cases of `change-loop-compozy.test.mjs`, `change-loop-remote-state-budget.test.mjs` and `change-loop-remote-worker.test.mjs`. The board, state command, status line and panels: their existing tests, selected by the evidence gate and green | pass |

### Real runs and what changed since

- R1, R2 and R3 ran at `f589abe1`. Since then `SKILL.md`, `change-loop.mjs`, `roadmap-loop.mjs` and `run-file.mjs`
  changed, through the fixes of round 1 (`fe25ac19`) and the merges of `main`. None of the three was run again.
- R1 (a lone session's title after `next`): the rule of S-1 was reworded to name who sets the title and to add the
  `devkit-title:` line. Covered by T25 (its words) and by the gate; the live run of the new rule is R4, on the
  `reply` path, not on the `next` path.
- R2 (the tick's rename): `conduct` now passes the task key and the run file's writer moved to `run-file.mjs`.
  Covered by T19 to T22, T24, T29, T32 and T33.
- R3 (tool absent): S-1 keeps the sentence that says nothing and does not call again. Covered by T25; not run again.
- R4 ran at `b55a34bd`. The later merge (`c5677629`) changed 4 lines of `change-loop.mjs` and nothing of
  `SKILL.md`, and the merge `02546d0e` added 1 line to `change-loop.mjs`; covered by T34 and T36 in the evidence gate.
- S-2's round 1 rule (an item's session sets every printed title with no comparison) has no real run. Its live proof
  is in the Workflow follow-up.

### The merges of `main`

- `02ecd1b4` made `renamesDue` and `helperNext` read an item's session through `sessionOfItem` of `main`, which
  gives none for a lost session. Both sides have a test: T18 (the live session, and its case `a lost session`), T19
  and T24 (a due rename), T20 (the item `lost` is not renamed).
- `c5677629` (train 128, `fa8008fd`) had three textual conflicts, in `docs/openspec-flow.md`, the imports of
  `roadmap-loop.mjs` and `roadmap-loop-sessions.test.mjs`; both sides were kept, and no condition of this change
  joined one of `main`'s.
- `02546d0e` (train 129, `d628bd47`) had one textual conflict, the `run-file.mjs` import line of `roadmap-loop.mjs`;
  both lists were kept, and the combined diff of that file shows no other line of the merge's own. The conducting
  session reports the three files that import line feeds run alone at `02546d0e`:
  `suite: 3 files, 236 tests, 236 pass, 0 fail, 139.1s` (no file under `proof/` holds that run), and the openspec
  merge check green (`merge-check.json`, merge `02546d0e`). The evidence gate ran after it, at `634561d4`.

### Other checks, at `7d1898d2`

- `git merge-base --is-ancestor origin/main HEAD` (task 4.12): exit 0, with `origin/main` at `d628bd47`. The
  pr-verifier did not fetch; the `train head` row names the base the step read.
- `openspec validate session-titles-show-stage --type change --strict`: valid, exit 0.
- `python3 scripts/gen-catalog.py --check` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check`: exit 0.
- Public-repo check (tasks 3.13, 4.16): no home path in the change folder, no name of this machine under `proof/`,
  and 0 matches of either in the added lines of the diff of `plugins` and `docs`. The change's `.openspec.yaml` holds
  this machine's name in `x-devkit-machine`, a field the change loop writes; it is outside what the tasks check.
- `set_session_title` appears 4 times in the `devkit` skill. Five records under `docs/adr/` hold this change's Note,
  and the diff of `docs/adr/` removes no line.
- Task 2.4's greps, as corrected in `2fd4162b`: the first prints 2 (the `summary` of the order and wake messages, no
  session title), the second 0. `proof/note-task-2.4.txt` stays as history.

### Workflow follow-up

- The next roadmap round, after this change ships: an item's session renames itself through `helper-next` (AC-6,
  item variant), and the run's session renames an item's session that sat idle while its change was boarded, merged
  by a train and archived (AC-7, live variant); the coordinator records both in that round's notes. The same round
  shows an item's session setting the title an `owner-wait` or a `request` of its drive prints (D-13, item variant),
  and the run's session leaving its own title as it is after step 6's `change-loop.mjs next` (S-1, the run's
  session).
- A shorter label for this machine would need a setting; not in this change (`requirements.md` answer 9).
