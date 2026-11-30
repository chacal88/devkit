<!-- devkit-stage readiness result=failed attempt=30 commit=884382e8940739346e9dadcf1afcde5598159242 -->
# Readiness review: helper-conductor (round 30, delta 1f2e5148..884382e8)

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no (one narrow task fix; every other part holds)

Blockers: 1 (Mandatory, Medium). `openspec validate helper-conductor --strict`: valid.

## 2. Scope validation
Classification: correct. The round's delta is a narrowing of tasks 6.1 to 6.5 to what the real runs
proved (no product change), tasks 7.23 to 7.25 ticked with proof, and the merge of `origin/main`
`9542659a` with D-40. No scope is added.

## 3. Proposal review
`proposal.md:13-14` names the merge and D-40, as CLAUDE.md asks of a merge that supersedes a plan
decision (same commit edits proposal and tasks: `tasks.md:12`, `:771`, `:998`, `:1016`). No findings.

## 4. Design review

D-40 against the merged code (all re-derived, not taken from the plan):

| Claim | Result |
|---|---|
| `boardContext(f)`, `boardPlaces(f)` exported, `boardRows` and `boardJsonOf` read the places | Confirmed (`roadmap-loop.mjs:415`, `:440`, `:495`, `:530`). |
| A named roadmap's change judged from its own run file, `run: f.otherRuns?.[name] ?? {}`, inside `boardPlaces` | Confirmed (`roadmap-loop.mjs:485`); `otherRuns` filled at `:775-799`. |
| `@train` and `@run` lines placed in the `owner` block, no JSON group | Confirmed (`roadmap-loop.mjs:464-467` comments and `place(..., 'owner', null, ...)`). |
| Held-after change's `waitsFor` from the hold's own `after` | Confirmed in the placing (`place(l.id, 'queue', 'waiting', ..., { waitsFor: after })`) and by the test below. |
| `stateFactsOf(start, id, { roadmapIds })` reads only the run file that records the change; no `action`/`archived` argument | Confirmed (`change-loop.mjs:2163-2165`). |
| Session-mode code dropped (`sessionMode`, `waitsTurn`, `changeSessions`, `startedSessions`) | Confirmed: no occurrence in `roadmap-loop.mjs` or `change-loop.mjs`; the one remaining mention in `roadmap-board.test.mjs:724-725` is the T-23 legacy-file test the design names. |
| Each side has a test | Confirmed by name: `joined board:` (three tests, `roadmap-board.test.mjs:739`, `:750`, `:763`), `joined usage:` (`:772`), T-9 (`:189-223`), T-21 (`:887`, `:892`), T-23 (`:666`, `:724`); `conductor AC-7/AC-10 board:` and `round-29 AC-4` in `roadmap-named.test.mjs:1231-1352`; the two config tests in `guard.test.mjs:2331`, `:2340`. |

Filtered runs I did: `roadmap-board.test.mjs --test-name-pattern='joined|T-9 a conducted|T-21'`
8 pass 0 fail; `guard.test.mjs --test-name-pattern='helper-conductor config|multi-roadmaps D-14 config|train'`
10 pass 0 fail (both with `--concurrency=2`). D-40 is true against the merged code.

## 5. Specs review
No spec change this round. No findings.

## 6. Tasks review

**Is the narrowing honest?** Yes, with two Low slips. I read 6.1 to 6.5 against `proof/real-run-summary.md`
and the proof files it cites.

- All 135 `file:line` anchors of the summary resolve (file exists, line within it). Cited proof lines say what the
  row says: `run-real-6.md:16,20,36,39,40,43-44,50`; `run-real-6/hook.jsonl:69-70` (two `block nothing-ready`);
  `run-real-6/run-file-final.json:45` (`"@run"`); `p5-empty-tick.md:64` (8 blocks, 0 turns, tokens "not read");
  `run-1.md:27-35` (AC-2 proven for the script call, "typed command twice: not exercised"); `run-1.md:107-112`
  (stop: `ended`, next firing `no-task`, task deleted by the proof session, `@run` said in a typed session "not
  exercised"); `run-5.md:16-23` (the `conc=4` stand-in commands, SIGKILL slot); `run-real-4/item-k-evidence.md:12`.
- Every typed-session-only claim is stated as "not proven in a real run" in the task, with its reason, the unit-test names
  and a roadmap line: `conductor-real-run-owner-typed` (6.1), `-delegation-and-siblings` (6.3),
  `-precheck-escalation-machines` (6.4), plus `-direct-train-merge`, `-idle-train-claim`, `-write-refused`,
  `-typed-train-pr-refusals` for defects 15, 15b, 17 and the typed D-39 checks; all seven exist in
  `openspec/roadmaps/coordinator.md:14-20` under "Round 30", with `tick-firing-in-another-folder` (`:21`).
  Every unit-test name the tasks quote exists in the suites (the `conductor locks ...` names as prefixes of longer titles).
- The AC map has its "Proven by" column (`tasks.md:54-77`), and each "unit tests only" part matches a not-proven row.
- 6.5's narrowing (stand-in commands saw `conc=4`, no `suite:` line; the stage agent's gate shown by the
  agents' own record) is what `run-5.md` and `item-k-evidence.md:12` show.

Slips (Low, Fix during implementation):
- `proof/real-run-summary.md:41` reads "`a`'s plan approval ... line proven" and cites `run-1.md:99-105`, but
  that section says `item-a` ran the short script and had no plan approval; `item-b` and `item-d` did. Task 6.1's text
  ("`item-b`'s and `item-d`'s plan approval") is right; the summary row's subject is wrong. Correct the row.
- Three unit-test anchors of the summary do not land on a `test(` call, against its own rule ("line of their
  `test(` call"): `guard.test.mjs:2540` and `:2564` (inside the tests at `:2539` and `:2552`) and `:2592` (inside
  `:2585`, a change-branch test; the write-refused test is `:2604`, "conductor writers refusals"). The merge shifted
  `guard.test.mjs` by 10 lines at `:2331`. Re-anchor to `:2552`, `:2576` and `:2604`.

**6.8 (the final gate).** The command and the AC-to-evidence rule are well defined (the AC map names, for each AC, which
rows cite a real-run file and which cite unit tests). But see the finding below: the ticked 6.7 is no longer true.

## 7. Omission detection
One: the whole suite and the checks after the new merge (finding 1). The rest (validation, error paths, rollback,
observability) are unchanged this round and were approved in round 29.

## 8. Execution risks (top 5 failures)
1. Cause: 6.7 ticked on the pre-merge head / Impact: the review and the train read a stale suite as the proof after
   a merge that touched `roadmap-loop`-adjacent tests, `.compozy` agents and `marketplace.json` / Prevention: finding 1.
2. Cause: summary row `a` vs `item-b`/`item-d` / Impact: a reviewer following the cite finds a "not proven" section / Prevention: fix the row.
3. Cause: stale `guard.test.mjs` anchors / Impact: the verifier's evidence rows cite the wrong test / Prevention: re-anchor.
4. Cause: the own-files row (`proof/gate-6.8-own-files.txt`) was taken at `9d2cff33`, before the merge, and its first line says
   "selected the whole suite" / Impact: 6.8 needs a fresh row at the final head / Prevention: 6.8 as written already reruns it.
5. Cause: not-proven claims live only in a roadmap / Impact: none now (seven lines exist); keep them until the follow-up change lands.

## 9. Mandatory fixes before implementation
- [ ] Medium — `tasks.md:747-749` (6.7), `:744-746` (6.6), `:750` (6.8) — 6.7 reads "the whole suite after the last merge of the base"
  and is ticked, but the last merge of the base is now `142bb0a0` (`origin/main` `9542659a`); the only whole-suite proof
  (`proof/suite-7.24.txt`, `proof/train-head-7.24.txt`) was taken on a simulated train head built from an earlier base, and the
  checks of 6.6 likewise (`proof/checks-7.24.txt`). `tasks.md:1016` says the joined tests "run in the gates taken again on the
  merge commit", yet 6.8 names only `--own-files && check.py`. The plan's own pattern re-ran after each merge or edit (7.8, 7.9, 7.24);
  CLAUDE.md asks a stated count or time to be measured again after the last merge. Smallest correction: add a task (for
  example 7.26, before 6.8) or extend 6.8 so that 6.6's three checks and 6.7's whole suite are taken again on the head that
  carries `142bb0a0`, alone on the machine, background command with `uptime`, into `proof/checks-6.6.txt` and
  `proof/suite-6.7.txt` (or new files named in the task), with the Check "each exits 0; the `suite:` line ends `0 fail`".
  A decision that the train's own suite is that run is also acceptable if written in 6.7.

## 10. Optional improvements (within scope)
- [ ] The two Low slips in section 6 (summary row 41; three guard anchors).
- [ ] The revision's date `2026-11-30` (task and summary headers) is a day after the commit dates (2026-11-29, local time); it matches the Mac proof's UTC, so leave it unless the owner wants one date.

## 11. Explicitly out of scope
- [ ] Running the not-proven claims in a real run: they are the seven roadmap lines of "Round 30".
- [ ] Whole-suite and `--own-files` runs by this review (the caller runs them).

## 12. Mandatory review questions
1. Problem objectively defined: yes. 2. Result measurable: yes (AC map, summary rows). 3. Error behaviours defined: yes.
4. Edge cases covered: yes; uncovered real-run cases are named as not proven. 5. Dependencies clear: yes, except 6.7 vs the merge.
6. Contracts defined: yes. 7. Two developers diverging: only on whether 6.7 must rerun. 8. Implicit decisions: that one.
9. Tasks deliver the outcome: yes once 6.7's rerun is written. 10. Found late: a red test the merge introduced outside the
filtered files (the 9542659a merge changed `change-loop-compozy`, `compozy-driver`, `flow-check` and panel tests).

## 13. Final conclusion
- Can we start? The remaining work is 6.8 only; it can proceed as soon as the one task edit below lands.
- What must be fixed? Finding 1 (rerun of 6.6 and 6.7 on the head carrying the merge, written into the tasks).
- Main risk if ignored? The delivery claims "whole suite green after the last merge" with a run taken before it.
