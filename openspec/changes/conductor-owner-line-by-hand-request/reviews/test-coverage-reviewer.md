Verdict: approved
Commit: 4e165144c9375baef3ec2031ff436a33975f457b

## Coverage analysis — conductor-owner-line-by-hand-request (154ba186..4e165144)

### Findings
- [praise] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:824 — The command seam is verified, not only the list: the new conductor rows assert the owner line, the hold, the released claim and delegated false for all five new gates with each one listed under Delegations, and no request file or line for train.

In-scope surfaces: plugins/openspec/hooks (request-file.mjs and its three test files), plus the change folder's evidence.

Blocking gaps (8-10 without a plan): 0. No important gap or nit.

Seams checked, by reading the tests (mutation runs by this reviewer: 0; no test run):
- `writeRequest` gate check -> caught by T-1 (request-file.test.mjs, writes each of the fifteen gates) and the conductor AC-1 and AC-3 rows.
- `parseRequest` gate check -> caught by T-1's read-back and the GATE_OF_WHY pin in roadmap-loop.test.mjs; on the command path, the conductor AC-1 row asserts the questions that `requestCmd` takes from the parsed file.
- `unknown-gate` message and nothing written -> caught by the request-file AC-4 row (train, coffee) and the conductor AC-4 row (literal list, no requests folder, no line, claim kept).
- `listRequests` with a hyphenated gate (`1-by-hand.md`) -> caught by T-1's list of gates.
- Delegations stay at the ten ids -> caught by the GATE_IDS pin and the conductor AC-3 row; its `## Delegations` lines match the `DELEGATION` pattern of standing-answers.mjs, so it would go red if the five became delegable.
- A new owner wait with a gate a request refuses -> caught by the pin over `GATE_OF_WHY`, together with the existing `every owner wait has a gate` row that keeps the table complete.
- Cross-process flow (tick -> request -> owner-waits -> answer) -> real evidence in proof/ (request-call.txt, run-file-after-tick.json, owner-waits.json, answer.txt), not a unit test.

### Well covered
- Each new gate written and read back, and the refusal of `train` and of an unknown gate on write and on read (request-file.test.mjs).
- The saved mutation run (`'draft'` removed from `REQUEST_GATE_IDS`) shows four of the seven new tests going red (proof/mutation.txt); the saved own-files gate reads 886 of 886 passing (proof/own-files.txt).

Outside this change, for information only: `owner-wait` still checks `GATE_IDS` (roadmap-loop.mjs:2338) and so refuses `by-hand`, `pause` and `draft`; the plan declares it unchanged.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none
