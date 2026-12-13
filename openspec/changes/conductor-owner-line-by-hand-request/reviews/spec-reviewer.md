Verdict: approved
Commit: edb84c5d94479c604fe198b4a72b569ee766c095

## Spec review — conductor-owner-line-by-hand-request

### Findings
- [important] openspec/changes/conductor-owner-line-by-hand-request/evidence.md:32 — Requirement "Every owner wait's gate can be asked as a request", scenario "A delivery by hand": the AC-5 case 1 row reads pass although the tick's first `request` exited 3 (missing-heading), and tasks.md:211 says a `request` that exits 3 is reported to the owner and the case has no pass row; the second call did exit 0, so the behaviour is shown, but the plan's rule was resolved without a recorded owner report. · fixed in e410210a5f2951e49f66185acf7e03b44df76c45
- [nit] plugins/openspec/skills/devkit/SKILL.md:333 — Follow-up outside this change (file not edited here): the tick rule lists the draft's `##` headings but not the required `# Request: <one line>` title line, which is why the real run's first `request` exited 3 (proof/request-call.txt).
- [nit] openspec/changes/conductor-owner-line-by-hand-request/evidence.md:50 — The note says run 2 has no setup or run note of its own, but `proof/tick-2-run.md` ("The second real run (AC-5)", added by the same commit edb84c5d) is its run note.

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/changes/conductor-owner-line-by-hand-request/specs/roadmap-conductor/spec.md

### Coverage
| Requirement | Status |
|-------------|--------|
| Every owner wait's gate can be asked as a request (ADDED): A delivery by hand | covered (T-5; real run cases 1 to 3, run twice) |
| Every owner wait's gate can be asked as a request: Every gate of an owner wait | covered (T-1, T-4) |
| Every owner wait's gate can be asked as a request: A gate no delegation names | covered (T-6) |
| Every owner wait's gate can be asked as a request: A gate a request does not accept | covered (T-3, T-7) |
| A decision travels as a request file, never as a message | covered (unchanged behaviour, now holds for the five added gates) |
| The owner's gates wait in one place | covered (unchanged) |
| A delegated gate is recorded with the quoted standing answer | covered (unchanged; `GATE_IDS` not edited) |

### Re-review checks
- Scope of this round: the previous findings and the range `4e165144..edb84c5d`, which touches only files of the change folder. No product code changed, and no scope creep or gap was found.
- F1: e410210a revises the pass rule of task 2.2 so that a `request` refused and written again in the same drive passes with both calls recorded, 51e01527 records the approval of the revised plan (plan sha256:06e5909b3ae8, delegated by the coordinator), and the evidence rows of edb84c5d state both calls. `flow-check.mjs` reads the plan approval as passed on attempt 2. The revised rule does not weaken the scenario "A delivery by hand", whose `<draft>` is the one the command accepts.
- The second real run (`obh-item2`) repeats cases 1 to 3 and its proof files agree with its evidence rows. It also repeats the refusal of F2 on the first call.
- `openspec validate conductor-owner-line-by-hand-request --type change --strict` and `python3 scripts/check.py` pass at edb84c5d; the grep of `proof/` for home paths prints nothing.
- No test file or suite was run; test results are read from `proof/`.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F2, F3; fixed: F1; refuted: none
