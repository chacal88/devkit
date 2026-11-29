<!-- devkit-stage evidence result=passed attempt=1 commit=368c020196b35e6fa55ffa154ae43e736ac815df -->
Commit: 368c020196b35e6fa55ffa154ae43e736ac815df

# Evidence: split-roadmaps

Merged base: `origin/main` 33db695e (merged at 4fd97289; `git merge-base --is-ancestor origin/main HEAD` exits 0).
HEAD differs from 4fd97289 only in `proof/gate-3.3.txt` and one `tasks.md` line, so the gate run recorded in
`proof/gate-3.3.txt` ran on this tree's content. Document-only change: no agent output changes, so no
per-variant agent run.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 2.3 / 3.3 | `node scripts/test-suite.mjs --concurrency=2 plugins/openspec/hooks/change-loop-remote-state.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/change-loop-declared.test.mjs` | pass: not run as this one command. The same five files passed in two runs in `proof/gate-3.3.txt`: the four files of the `--own-files` run (639 tests, 0 fail) and `change-loop-declared.test.mjs` alone (`suite: 1 files, 72 tests, 72 pass, 0 fail`, exit 0). Each file `pass`; the human weighs that the five were not one command. |
| 2.4 / 3.3 | `node scripts/test-suite.mjs --own-files --concurrency=2` | pass: selected plugins/openspec/hooks/change-loop-compozy.test.mjs by openspec/roadmap.md; selected plugins/openspec/hooks/change-loop-post-merge.test.mjs by openspec/roadmap.md; selected plugins/openspec/hooks/change-loop-remote-state.test.mjs by openspec/roadmap.md; selected plugins/openspec/hooks/guard.test.mjs by openspec/roadmap.md; pass for all four files; `suite: 4 files, 639 tests, 639 pass, 0 fail, 221.7s, concurrency 2`; exit 0 (`proof/gate-3.3.txt`). Selective run, not a whole-suite pass. |
| 2.4 / 3.3 | `python3 scripts/check.py` | train: proven by the train record (`node scripts/test-suite.mjs && python3 scripts/check.py` in `devkit.delivery.train`; it also printed `all checks passed` in `proof/gate-3.3.txt`) |
| 2.4 / 3.3 | `openspec validate split-roadmaps --type change --strict` | pass: exit 0, only the `skip_specs` info line (`proof/gate-3.3.txt`) |
| 2.4 / 3.2 | the listRoadmaps check of tasks.md | pass: `roadmaps: default 74, compozy 1, coordinator 3, panels 2, suite 4, train 2`; `invalid: none`; `problems: none`; exit 0 (`proof/listroadmaps-check.txt`, run at HEAD, BASE unset = origin/main 33db695e) |
| 2.4 / 3.2 | the placement check of tasks.md | pass: 12 `moved` lines, `placement: ok`, exit 0 (`proof/placement-check.txt`, run at HEAD, BASE unset) |
| 3.3 | `node plugins/openspec/hooks/roadmap-loop.mjs status --lang en` | pass: exit 0, `Roadmaps in this project` table before the board, no `invalid` row (`proof/status.txt`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | Every open line moves to exactly one named roadmap except the two kept; `listRoadmaps` reports no invalid roadmap and no duplicate id | The base has 14 open lines; the default has 2 now (`jira-entry-live`, `split-roadmaps`); the placement check prints 12 `moved` lines, each to one file, none "still in the default" (`proof/placement-check.txt`). listRoadmaps check: `invalid: none`, `problems: none` (`proof/listroadmaps-check.txt`) | pass |
| AC-2 | Moved lines byte-identical, under a copy of the source heading, named file in default round order | The placement check compares each moved line byte for byte with the base, its heading with the base heading, and each file's heading order with base order; `placement: ok` | pass |
| AC-3 | `jira-entry-live` stays under Round 20b after Round 20; `split-roadmaps` stays in Round 29 | `grep` on `openspec/roadmap.md`: `## Round 20` line 124, `## Round 20b` line 130, `jira-entry-live` line 131 (open); `## Round 29` line 207, `split-roadmaps` line 210 (open). The placement check reports both as kept lines under their base round | pass |
| AC-4 | Ticked lines and rounds keeping one stay unchanged; a round whose every line moved is removed; already empty headings stay | The placement check flags a kept line not under its base heading, an emptied heading left in place and a missing heading; none reported. Default still holds 74 lines, 72 done (`proof/status.txt`) | pass |
| AC-5 | The "Order of the remaining work" note is gone; one sentence points to the named roadmaps | `grep -n "Order of the remaining" openspec/roadmap.md` prints nothing; line 3 reads "The open work lives in the named roadmaps under `openspec/roadmaps/`, one per front; this file keeps the done rounds as history, and the live proof of the Jira entry (Round 20b), which a test reads here." | pass |
| AC-6 | The five tests that read the live roadmap pass | `change-loop-remote-state`, `change-loop-compozy`, `change-loop-post-merge`, `guard` pass in the `--own-files` run (639 tests, 0 fail); `change-loop-declared` passes alone (72 tests, 0 fail) (`proof/gate-3.3.txt`). Five files in two runs, see the first gate row | pass |
| AC-7 | `roadmap-loop.mjs status` lists the default and each named roadmap with done and total | `proof/status.txt`: `default 72 of 74 done`, `compozy 0 of 1`, `coordinator 0 of 3`, `panels 0 of 2`, `suite 0 of 4`, `train 0 of 2`; exit 0 | pass |
