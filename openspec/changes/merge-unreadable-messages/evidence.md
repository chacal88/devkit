<!-- devkit-stage evidence result=passed attempt=1 commit=4002bec3eebad5a0eeed1a456d9e79666d8ff0e8 -->
Commit: 4002bec3eebad5a0eeed1a456d9e79666d8ff0e8

# Evidence: merge-unreadable-messages

## Verification

Head verified: `4002bec3`, which holds `origin/main` `f40d5f4c` (merge `7900d3bc`). No file outside `openspec/` differs
between `7900d3bc` and that head. The gate run below was made at `8eb0b123`; from there to the verified head only files
of this change's folder moved (`approval.md`, `merge-check.json`, `proof/gate-own-files.txt`, `tasks.md`).

The verifier ran no test file (the machine's test slot was released). Test results come from the conducting session's
runs; the file, diff and render checks named below were run by the verifier at the verified head.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.5 | `node scripts/test-suite.mjs --own-files` | pass: `suite: 84 files, 5604 tests, 5604 pass, 0 fail, 1478.3s, concurrency 3`, exit 0, at `8eb0b123`. Run as `env TMPDIR=/var/tmp/m node scripts/test-suite.mjs --own-files --concurrency=3`. The 84 `selected` lines, the load line, the `suite:` line and the exit line are in `proof/gate-own-files.txt` |
| 1.6 | `python3 scripts/check.py` | train: proven by the train record |

On gate 1.6: `python3 scripts/check.py` is a part of the train's command (`devkit.delivery.train` on `origin/main`, a key
this change does not edit), so its row is the train's, although task 1.6 asks for a `pass` row. The verifier also ran it at
the verified head: it printed `all checks passed` and exited 0.

The run of gate 1.5 also printed a `nested run root` warning about the length of its `TMPDIR`; the run ended with 0 failures.

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | Neither message table holds `line.unreadable`, and `blocked-why.unreadable` reads as before in both languages | Variants `en` and `pt-BR` of each half. The test `merge-unreadable AC-1 ...` of `roadmap-board.test.mjs` asserts the key is absent from both tables and pins both `blocked-why.unreadable` texts literally; it is in the green gate run (`proof/gate-own-files.txt`). The verifier imported `change-loop.mjs`: the key is absent in `en` and in `pt-BR`; the reason reads `the change cannot be read ({error})` and `não foi possível ler a change ({error})`. `git diff -U0 origin/main` of that file shows only the two removed `line.unreadable` lines, so both `blocked-why.unreadable` lines are unchanged | pass |
| AC-2 | `status --board` in `en` and `pt-BR` gives an unreadable open line, in `stuck`, the `roadmap-blocked` reason for that id and error, and the text `status` lists the same sentence in the blocked block | Board `en` and `pt-BR`: `unreadable-line AC-1 status --board survives a LoopUsageError of an own line, in en and pt-BR` compares the `stuck` group with that reason in each language. Text `status` `en` and `pt-BR`: `unreadable-line AC-3 status lists a line with a LoopUsageError in the blocked block, in en and pt-BR` checks the line in `Blocked` and `Travadas`. Both error paths of a FlowUsageError are covered in `en` by the matching FlowUsageError tests. All are in `roadmap-board.test.mjs`, in the green gate run. The verifier rendered the sentence: `x stopped: the change cannot be read (boom). The changes after it wait.` and `x parou: não foi possível ler a change (boom). As que dependem dela esperam.` | pass |
| AC-3 | A tick that leaves such a line unclaimed prints in `lines` the same sentence the board gives for it | `roadmap-loop-conductor.test.mjs`: the four `a tick leaves a line that fails with ... and claims the next one` tests (LoopUsageError and FlowUsageError, each in `en` and `pt-BR`), the only-ready-line test and the taken-over-branch test compare `lines` with the `roadmap-blocked` rendering; `status --board and the tick give the same reason for the same unreadable line` compares the two outputs with each other (`pt-BR`). All are in the green gate run | pass |
| AC-4 | Which lines are blocked, claimed or started, every other message and every exit code stay as before | Lines: `unreadable-line AC-6` and `AC-5` tests of `roadmap-board.test.mjs`, the `AC-5 next` tests of `roadmap-loop.test.mjs`, and the hold, conducted-run and claim assertions of `roadmap-loop-conductor.test.mjs`, in the green gate run. Messages: the diff of `change-loop.mjs` is 0 added and 2 removed (the two keys), and that of `roadmap-loop.mjs` is 2 lines rewritten, in `boardPlaces` and `tickCmd`. Exit codes: the `AC-4` tests of `status --board`, `status` and `next` and the `AC-3` tick test, in the same run. Scope: no file outside this change's folder differs from `origin/main` but the four of the plan; `scripts/test-map.json` and `openspec/specs` do not differ | pass |

### Other checks

- `openspec validate merge-unreadable-messages --type change --strict`: valid, exit 0 (run by the verifier).
- The checks of tasks 1.1 to 1.3 that read files were run again at the verified head and matched: numstat of the two
  production files, the counts of `blocked-why.unreadable` (2) and of the new renders (2), one remaining
  `line.unreadable` hit (the assertion of the new test), no hit for the old words, and no home path in the change folder.
  The numstat of the test files is 15/5 and 2/2.
- Touched files alone on the merged head, as reported by the conducting session, with no output file saved:
  `roadmap-board.test.mjs` 149 pass 0 fail, `roadmap-loop-conductor.test.mjs` 176 pass 0 fail. `proof/test-roadmap-board.txt`
  (142 pass) and `proof/test-roadmap-loop-conductor.txt` (176 pass) are the earlier runs, from before the merge.
- Merge check of the loop: `green` (`merge-check.json`, merge `7900d3bc`), 0 reds as reported by the conducting session.
- Departure from the plan: the implementer ran the two touched test files although task 1.2 says no test is run there.
