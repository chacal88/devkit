<!-- devkit-stage evidence result=passed attempt=1 commit=ba07d5316f724a867892eb07a3ae8450913b0f70 -->
Commit: ba07d5316f724a867892eb07a3ae8450913b0f70

# Evidence: train-citation-either-rewrite

## Verification

Verified on 2026-12-06 on branch `train-citation-either-rewrite` at the commit above (clean tree before this
verification). No whole-suite run was made in this verification. The files this verification added are
`evidence.md` and, under `openspec/changes/train-citation-either-rewrite/proof/`, `verify-either-rewrite.txt`,
`verify-check.txt`, `verify-catalog.txt`, `verify-agents.txt`, `verify-plugin.txt`, `verify-openspec.txt` and
`gate-2-interrupted.txt`. The earlier proof files (`red-1.txt`, `green-1.txt`, `fix-1.diff`, `mutations.txt`,
`gate-1.txt`, `gate-2.txt`) were read, not rewritten. Nothing was fetched: `origin/main` is the local ref, 61 commits
ahead of this branch (`git rev-list --count HEAD..origin/main`), so every diff against the base below is taken from the
merge base (`git diff origin/main...HEAD`), which lists exactly two product files.

### Gates

| Gate | Command | Result |
|------|---------|--------|
| 1.6 phase gate, own tests (direct) | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0 (`gate-1.txt`, taken at load about 10, after a first run that failed `git-seam` C-1, see the claims below); the 21 `selected` lines are in `proof/gate-1.txt` (among them `selected plugins/openspec/hooks/delivery-train-after.test.mjs by plugins/openspec/hooks/delivery-train-after.test.mjs` and `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/delivery-train-after.test.mjs`); `suite: 21 files, 1604 tests, 1604 pass, 0 fail, 635.1s, concurrency 6` |
| 1.6 repository check, in the gate-1 run | `python3 scripts/check.py` | train: proven by the train record (`delivery.train` of `origin/main` is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`; this part is the train's; the change does not edit that key). The part was nevertheless run: `all checks passed` at the end of `proof/gate-1.txt`, and again in this verification, exit 0, `all checks passed` (`proof/verify-check.txt`) |
| 2.3 evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: exit 0 (`own-files exit=0`), started 09:54:38 at load 7.82 and ended 10:20:33 (25.9 minutes) with `--concurrency=4`; the 62 `selected` lines and the 62 per-file `pass` lines are in `proof/gate-2.txt`, no file reads `FAIL` or `LEFT`; `suite: 62 files, 4172 tests, 4172 pass, 0 fail, 1551.0s, concurrency 4` |
| 2.3 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run in this verification, prints nothing (`proof/verify-catalog.txt`) |
| 2.3 CompozyOS agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0, run in this verification; `21 CompozyOS agents are up to date` (`proof/verify-agents.txt`) |
| 2.3 marketplace | `claude plugin validate .` | pass: exit 0, run in this verification; ends `Validation passed` after warnings on the `devkit-panel` plugin (`proof/verify-plugin.txt`) |
| 2.3 change plan | `openspec validate train-citation-either-rewrite --type change --strict` | pass: exit 0, run in this verification; `Change 'train-citation-either-rewrite' is valid` (`proof/verify-openspec.txt`) |
| 2.3 repository check | `python3 scripts/check.py` | train: proven by the train record (same part as the 1.6 row; also run, exit 0, `proof/verify-check.txt`) |

Claims recorded as they were reported to this verification, not re-proven by it:

- The first phase-1 gate run failed one test, `git-seam` C-1, because the new T13 helper `adrListings` spawned git
  outside the seam. The conducting session edited that helper in
  `plugins/openspec/hooks/delivery-train-after.test.mjs` itself (a test-file helper only, no product file; the guard let
  it through); the `tdd-implementer` then reviewed it and removed the unused `execFileSync` import. That commit is
  `285d5a4b`. The recorded phase gate (`gate-1.txt`) is the run after it.
- Four earlier `--own-files` runs did not finish; each interrupted file passes alone. Their heads, per-file `FAIL` lines
  and tails are in `proof/gate-2-interrupted.txt` (full output was in `/var/tmp/gate-2-first.txt` to `gate-2-fourth.txt`):
  run 1 at default concurrency, load about 14, first failing file `delivery-train-next.test.mjs`; run 2 with
  `--concurrency=3`, load about 14, `change-state-stages`, `stage-models-retry` and `refused-commit` interrupted; run 3
  with `--concurrency=3`, load 6.5, killed by the plan's 25-minute limit at 07:53 after starting 07:28,
  `change-loop-remote-worker`, `project-loop-next` and `change-loop-compozy-record` interrupted; run 4 with
  `--concurrency=4`, started 08:00 at load about 21, died with exit 144, load up to 32. Reported single-file reruns:
  `delivery-train-next` 38/38; `refused-commit`, `change-state-stages` and `stage-models-retry` 62/62 together.
- The recorded run used `--concurrency=4` and a 50-minute limit instead of the 25 minutes task 2.3 names, on the
  conductor's coordination-session approval; `tasks.md` was not edited for it. It took 25.9 minutes, which is also over
  the 25 minutes of the plan. Task 2.3's chain was not run as one `&&` chain: the own-files part is `gate-2.txt`, the
  other parts are the rows above, run in this verification.

### Acceptance criteria

The tests named are the section `delivery-train citations either-rewrite` (T1 to T13, T10a and T10b, and J1: 15 tests)
of `plugins/openspec/hooks/delivery-train-after.test.mjs`. Run now:
`node scripts/test-suite.mjs --test-name-pattern="^delivery-train citations either-rewrite" plugins/openspec/hooks/delivery-train-after.test.mjs`
exit 0, `suite: 1 files, 15 tests, 15 pass, 0 fail, 4.1s, concurrency 6`, 15 `✔` lines (`proof/verify-either-rewrite.txt`).
`proof/red-1.txt` is the same command on the code as found; `proof/green-1.txt` is the whole file after the fix.

| AC | Criterion | Proof | Result |
|----|-----------|-------|--------|
| AC-1 | A changed line that carries only the rewrite of the commit's records passes, also when it quotes the path of an earlier record | Tests T1 and J1 fail on the code as found (`proof/red-1.txt`) and pass after the fix (15/15 now, `proof/verify-either-rewrite.txt`); guards T3, T5, T6, T7, T8, T10b, T12 pass in both runs. Mutations in `proof/mutations.txt`: M1 (every earlier record applied) fails J1, T10a, T11, T2, T9; M2 (no earlier record) fails J1, T10a, T11, T12, T13, T2, T4, T9; M5 (step 1 removed) fails T11, T13, T7. The product diff is only inside `citationLinesNumbered` and `joinCitationEdit` (`git diff origin/main...HEAD -- plugins/openspec/hooks/deliver-check.mjs` equals `proof/fix-1.diff`, `diff` prints nothing); `git diff --stat origin/main...HEAD -- plugins/openspec/hooks/train-loop.mjs scripts/test-map.json` prints nothing | pass |
| AC-2 | A line that also rewrites records numbered before the commit passes, including a mixed line; any other edit is refused, also in the renamed record | Tests T2, T4, T10a, T11 and T9 fail on the code as found and pass now; T10b and the refusal guards (T5, T6, T7, T8) pass in both. Mutations: M2 and M1 as above; M3 (choice decided from the whole text after, once per file) fails T4 and T12; M4 (`landed` read at the top of the function) fails T11 and T13; the failing sets are recorded line by line in `proof/mutations.txt`, each run failing at least the tests the design names | pass |
| AC-3 | The earlier records are built only when the commit numbered a record, the path is outside the change folders and a changed line is not explained by the commit's records alone; verdicts unchanged; a unit test proves when they are built | Tests T11 (`landed` is a function read at most once and only where a line needs it) and T13 (the ADR listings are not taken for a file the commit's record explains, and are for one that needs them; counted through the git seam after `285d5a4b`) fail on the code as found and pass now. Mutations: M4 fails T11 and T13; M6 (`joinCitationEdit` hands the built array, `landed()` in place of `landed`) fails T13 alone; M5 fails T11 and T13. After M1 to M6 the restore was checked equal to `proof/fix-1.diff` | pass |
| AC-4 | The spec delta agrees with the two spec-review notes: the main requirement lists the rewrite of a record numbered before the commit, and "that change's folder" reads "a boarded change's folder"; no behaviour narrowed | In `openspec/changes/train-citation-either-rewrite/specs/reviews-check/spec.md`: `grep -c "that change's folder"` prints `0`; line 11 reads "`openspec/changes/` or in a boarded change's folder, and outside `openspec/changes/` also by the number of a record numbered before the commit"; scenarios of the added rule are at lines 26 to 82, the last one "The same lines in the boarded change's folder". `git diff --stat origin/main...HEAD -- docs/adr` prints nothing (the plain `git diff --stat origin/main -- docs/adr` lists `0036` and `0050`, files `origin/main` gained after the merge base, so it is not the change's diff). `openspec validate ... --strict` passes (`proof/verify-openspec.txt`). The check that every scenario of the two requirements in `openspec/specs/reviews-check/spec.md` is still in the delta was not repeated here | pass |

## Defects

None found. Open points for the reader, not defects of the code: the 25.9-minute run against the plan's 25-minute limit
and the `tasks.md` text that was not edited for the 50-minute limit and `--concurrency=4` (claims above); `origin/main`
is 61 commits ahead of this branch, so the base merge of task 2.1 predates it; a merge of the base before delivery will
need the gate again.
