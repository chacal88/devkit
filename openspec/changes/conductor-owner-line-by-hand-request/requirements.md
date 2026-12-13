<!-- devkit-stage requirements result=passed attempt=1 commit=331ed714ace1eb2242e63beb651ed1a9cde3fb52 -->
# Requirements

## Request

> - [ ] conductor-owner-line-by-hand-request (after: helper-conductor) — found by conductor-real-run-write-refused's real run (2026-12-06, `openspec/changes/conductor-real-run-write-refused/proof/bare-prompt/setup-tick-result.txt`): in a project whose `openspec/config.yaml` declares no ship mode, a tick's drive ends `waiting-by-hand` with the owner line of gate `by-hand`, and the tick's own rule says to write that gate's request file, but `roadmap-loop.mjs request` refuses it (`unknown-gate: by-hand is not a gate id`; `GATE_IDS` in `standing-answers.mjs` lacks it), so the owner line keeps `request: null`. A real run of a tick that ends `waiting-by-hand`, and either the gate is accepted or the tick's rule stops naming a request for it.

Classification: domain=process type=bug flags=[]

## Assumptions

- The line is not fixed in part at `154ba186`: `GATE_IDS` in `plugins/openspec/hooks/standing-answers.mjs` still lacks `by-hand`, and `request-file.mjs` still refuses it.
- The gate is accepted, and the tick's rule keeps naming a request: ADR 0044 decision 7 says "Every `waits-for-owner` line names its request.", so dropping the request is not an option.
- The same defect holds for every gate `GATE_OF_WHY` can record that `GATE_IDS` lacks: `dispute`, `stage`, `by-hand`, `pause` and `draft`. All five are accepted. `train` is not: a boarded change is held `boarded` before any owner line.
- Accepting a gate in a request does not make it delegable: `GATE_IDS`, the only gates a delegation may name, is unchanged, and so is `owner-wait`.
- `skills/devkit/SKILL.md` and `roadmap-loop.mjs` are not edited.

## Acceptance criteria

- AC-1 `by-hand-request-written` — `request --change <id> --gate by-hand --file <draft>` exits 0, writes `requests/<n>-by-hand.md` and puts `request: <n>-by-hand` on the change's owner line.
- AC-2 `every-owner-wait-gate-accepted` — every gate an owner wait of a change's drive can record (each value of `GATE_OF_WHY` but `train`, and `grill`) is written and read back as a request; a new owner wait whose gate a request refuses fails a test.
- AC-3 `delegations-unchanged` — `GATE_IDS` holds the same ids as before, and a `request` for one of the five gates is recorded as a line for the owner, never as a delegated hold.
- AC-4 `unknown-gate-still-refused` — a gate that is in neither list is refused `unknown-gate`, naming the gates a request accepts, and writes nothing.
- AC-5 `real-tick-by-hand` — a real run of a tick that ends `waiting-by-hand` leaves the request file and an owner line that names it, `owner-waits` lists it, and `answer` for it writes the answer file.

## Out of scope

- A delegation of `review-round` is never applied to an end of gate `dispute` (the loop looks up `dispute`); found while reading, not changed here.
- Owner lines with no request for other reasons (a `blocked` change, the train's line).

## Questions asked

None: the project's files settle each one; the plan approval confirms the assumptions above.
