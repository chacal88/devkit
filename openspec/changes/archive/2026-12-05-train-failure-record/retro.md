<!-- devkit-stage retro result=passed attempt=1 commit=e5a6405ca27caa8a733c27c8368e9ef9f992ffb4 -->
# Retro: train-failure-record

PR #238 reached `main` through train 46 (PR #239, merge `468dccf0`, 2026-12-05), release `v0.61.0`.

1. Went wrong: review round 1 rejected the change with two blocking findings and several important ones. The
   plan read the suite's report as well-formed input: nothing stated what a very long test path, two paths
   that flatten to one TAP name, a copy that fails, 1,500 failing files or an indented fence line in the
   output tail would do, and no test fed one of them. The first revision of the fix plan was refused by
   readiness (the ADR contradicted the new limits, and the phase's task order could not be followed). The
   fix cycle was first estimated at 2-3 h on the reading that the whole-suite runs would repeat; it took
   about 67 min with none.
2. Better next time: when a change turns another program's file into names, paths or parsed text, list the
   hostile values in the plan, each with its rule and its test; estimate a fix cycle from the gates the
   rules require for the files it touches.
3. Remember: a report is untrusted input; a writer sizes its fences by the reader's own rules.

The follow-up of the plan that asks to read the first red train carrying a report is not met yet: train 46
passed, so no train record holds a report.

## Minutes of the fix cycle (2026-12-05, avel, from the review round 1 record to the pull request)

| Step | Clock | Minutes |
| --- | --- | --- |
| Plan revision and readiness (two attempts) | 09:15-09:30 | 15 |
| Implementation (phase 6, with two added guard tests) | 09:31-09:45 | 14 |
| Real runs of the fix (beside the train head) | 09:46-09:51 | 5 |
| Simulated train head (`--own-files`, concurrency 6) | 09:46-09:58 | 12 |
| Gate `--own-files` and `check.py` | 09:58-10:11 | 12.5 |
| Evidence | 10:11-10:13 | 2.5 |
| Review round 2 | 10:14-10:19 | 5 |
| Push and pull request | 10:19-10:20 | 1 |
| Whole cycle | 09:13-10:20 | about 67 |

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The report variable makes every test file print a listener warning, and two train test files pass the about 180 s of `CONTRIBUTING.md` under load | tooling | followup | project |
| 2 | The record's name lists are bounded per owner, not the record as a whole | bug-class | followup | project |
| 3 | No red train has carried a report yet | process-friction | followup | project |
| 4 | Another program's file was planned as well-formed input | bug-class | rule | project |
| 5 | A fix cycle costs what its required gates cost | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
Two follow-up lines out of review round 1, in a new round at the end of the file.
- before: the file ends with Round 38.
- after: `## Round 39: follow-ups of train-failure-record`
- after: `- [ ] report-listener-warning (after: train-failure-record) — found by train-failure-record's reviews (2026-12-05): with `DEVKIT_TRAIN_REPORT_DIR` set, every test file's output carries Node's `MaxListenersExceededWarning` lines, which can enter a failing test's 20-line fallback error; run each file with the added reporters without the warning, hiding no other warning; its test: an AC-9 case of `test-suite.test.mjs` that runs with the report folder set and finds no such line`
- after: `- [ ] delivery-train-test-split (after: train-failure-record) — found by train-failure-record's gate (2026-12-05): `delivery-train-after.test.mjs` and `delivery-train-depart.test.mjs` take 272 s and 190 s inside a concurrency-6 run (150 s and 110 s alone), past the about 180 s of `CONTRIBUTING.md`; split each at a section heading, keeping every test name, with `scripts/test-map.json` edited in the same commit; its test: the same test names pass, and no file passes 180 s in a recorded concurrency-6 run`
- Answer: approved
Answered by the coordinator for the owner, quoting its delegation `Você tem que responder. Eu não vou responder.`: `P1: aprovada.`
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
A line for the open nit of review round 2 on the size of the record.
- before: Round 39 holds no line on the record's whole size.
- after: `- [ ] train-record-body-bound (after: train-failure-record) — found by the code-quality review of train-failure-record (2026-12-05): the 4,000-character name lists are bounded per owner, so a record with three leavers of some 1,500 failing files each reaches 67,582 characters, past the 65,536 of a pull request body; give the record one budget for the lists, or cut the body handed to `gh`; its test: a three-leaver record stays under 65,536 characters`
- Answer: approved
Answered by the coordinator for the owner, quoting its delegation `Você tem que responder. Eu não vou responder.`: `P2: aprovada.`
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
A line that keeps the plan's follow-up alive past the archive.
- before: the follow-up on the first red train lives only in this change's `tasks.md`.
- after: `- [ ] train-failure-record-first-red (after: train-failure-record) — declared by train-failure-record's plan (2026-12-05): after the first red train that carries a report, read its record and `openspec/trains/<n>/` and record whether the failing test and its error were found without rebuilding the train's head; its test: the record of that train names the test and its error`
- Answer: approved
Answered by the coordinator for the owner, quoting its delegation `Você tem que responder. Eu não vou responder.`: `P3: aprovada.`
- Applied: yes

### `CONTRIBUTING.md` (project-rule)
A plan states the hostile values of a file another program writes.
- before: no paragraph on such input.
- after: When a change reads a file another program writes (a report, a record, a log) and turns it into names, paths or text another reader parses, the plan lists the hostile values (too long, two that normalize alike, missing or unreadable, thousands of entries, a line the parser reads as structure), each with its rule and its test before the first review round; text written inside a fence is sized by the reader's own rules and proved by writing and parsing it back.
- Answer: approved
Answered by the coordinator for the owner, quoting its delegation `Você tem que responder. Eu não vou responder.`: `P4: aprovada (one short rule in CONTRIBUTING.md, in English).`
- Applied: yes

### user memory (memory-only)
A review-fix cycle on the Avell with a selective gate and a train head took about 67 min; estimate it from the gates the rules require, not from the whole-suite runs of the first delivery.
- Answer: approved
Answered by the coordinator for the owner, quoting its delegation `Você tem que responder. Eu não vou responder.`: `P5: aprovada.`
- Applied: yes
