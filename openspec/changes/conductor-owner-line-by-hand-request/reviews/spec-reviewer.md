Verdict: rejected
Commit: 4e165144c9375baef3ec2031ff436a33975f457b

## Spec review — conductor-owner-line-by-hand-request

### Findings
- [important] openspec/changes/conductor-owner-line-by-hand-request/evidence.md:32 — Requirement "Every owner wait's gate can be asked as a request", scenario "A delivery by hand": the AC-5 case 1 row reads pass although the tick's first `request` exited 3 (missing-heading), and tasks.md:211 says a `request` that exits 3 is reported to the owner and the case has no pass row; the second call did exit 0, so the behaviour is shown, but the plan's rule was resolved without a recorded owner report.
- [nit] plugins/openspec/skills/devkit/SKILL.md:333 — Follow-up outside this change (file not edited here): the tick rule lists the draft's `##` headings but not the required `# Request: <one line>` title line, which is why the real run's first `request` exited 3 (proof/request-call.txt).

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/changes/conductor-owner-line-by-hand-request/specs/roadmap-conductor/spec.md

### Coverage
| Requirement | Status |
|-------------|--------|
| Every owner wait's gate can be asked as a request (ADDED): A delivery by hand | covered (T-5; real run cases 1 to 3; see F1 on the evidence row) |
| Every owner wait's gate can be asked as a request: Every gate of an owner wait | covered (T-1, T-4) |
| Every owner wait's gate can be asked as a request: A gate no delegation names | covered (T-6) |
| Every owner wait's gate can be asked as a request: A gate a request does not accept | covered (T-3, T-7) |
| A decision travels as a request file, never as a message | covered (unchanged behaviour, now holds for the five added gates) |
| The owner's gates wait in one place | covered (unchanged) |
| A delegated gate is recorded with the quoted standing answer | covered (unchanged; `GATE_IDS` not edited) |

### Checks made
- Scope: the only product change is `REQUEST_GATE_IDS` and its two checks in `request-file.mjs`; it derives from the ADDED requirement. No scope creep found.
- `REQUEST_GATE_IDS` holds every value of `GATE_OF_WHY` but `train`, the gates of the `DECLARED` owner waits (`decision`, `pause`) and `grill`. A `waiting-train` end is held `boarded` with no owner line (`roadmap-loop.mjs:2032`), so excluding `train` matches the requirement.
- `owner-wait` still checks `GATE_IDS`; the ADDED requirement is about `request` only, and the plan states it.
- ADR 0044 decision 7 ("Every `waits-for-owner` line names its request.") is followed; no open decision is assumed.
- `openspec validate conductor-owner-line-by-hand-request --type change --strict` and `python3 scripts/check.py` both pass. The evidence row for check.py reads `train: proven by the train record`, which follows the pr-verifier's rule for a part of the train command.
- No test file or suite was run in this review; test results are read from `proof/`.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
