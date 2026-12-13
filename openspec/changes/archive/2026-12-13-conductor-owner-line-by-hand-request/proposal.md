<!-- devkit-stage proposal result=passed attempt=1 commit=331ed714ace1eb2242e63beb651ed1a9cde3fb52 -->
# Proposal

Change: `conductor-owner-line-by-hand-request` · Script: `devkit-lite` (no `design.md`: the how is in
`tasks.md`, H-1 to H-4 and R-1 to R-5) · Date: 2026-12-13 · Owner: the project owner · PRD / tech
spec: n/a (`requirements.md`, `release.md`, ADR 0044). Plan base: `331ed714` on `main` `154ba186`.

## Why

In a project whose `openspec/config.yaml` declares no ship mode, a conducted tick's drive ends
`waiting-by-hand` and leaves an owner line of gate `by-hand`; the tick's rule then has it write that
gate's request, but `roadmap-loop.mjs request` refuses the gate (`unknown-gate: by-hand is not a gate
id`), because `writeRequest` and `parseRequest` in `plugins/openspec/hooks/request-file.mjs` accept only
`GATE_IDS` of `plugins/openspec/hooks/standing-answers.mjs`, the gates a delegation may name. The owner
line keeps `request: null`, against ADR 0044 decision 7, which sides with a request file for every owner
wait: "Every `waits-for-owner` line names its request." The same refusal holds for every gate an owner
wait records that `GATE_IDS` lacks: `dispute`, `stage`, `by-hand`, `pause` and `draft`
(conductor-real-run-write-refused found it, `proof/bare-prompt/setup-tick-result.txt` of its archive).

## What Changes

- `plugins/openspec/hooks/request-file.mjs`: a new exported list `REQUEST_GATE_IDS`, the gates a request
  may name: the ten ids of `GATE_IDS` followed by `dispute`, `stage`, `by-hand`, `pause` and `draft`.
  `parseRequest` and `writeRequest` check a gate against it instead of `GATE_IDS`, and the `unknown-gate`
  refusal of `writeRequest` names its gates: `<gate> is not a gate id (<REQUEST_GATE_IDS joined by ", ">)`.
- `train` is not added: a boarded change is held `boarded` before any owner line, so no request is
  written for it, and a `train` request stays refused `unknown-gate`.
- Not edited: `GATE_IDS` and `readStandingAnswers` in `standing-answers.mjs` (a delegation still names
  only those ten gates, so a request for one of the five is never a delegated hold); `owner-wait` and
  every other verb of `plugins/openspec/hooks/roadmap-loop.mjs` (its `request` verb reaches the new list
  through `writeRequest` and `parseRequest`); `GATE_OF_WHY` in `plugins/openspec/hooks/change-loop.mjs`;
  `plugins/openspec/skills/devkit/SKILL.md`, whose tick rule already writes "that gate's request".
- Tests, in existing files only: rows of `request-file.test.mjs`; one pin in `roadmap-loop.test.mjs`
  beside `roadmap-loop replies: every owner wait has a gate` (every value of `GATE_OF_WHY` but `train`,
  and `grill`, is a request gate); command rows of `request` in `roadmap-loop-conductor.test.mjs`.
- A real headless tick in a scratch project with no ship mode, ending `waiting-by-hand` (AC-5).
- The spec delta of `roadmap-conductor`: one ADDED requirement, "Every owner wait's gate can be asked
  as a request".

Non-goals: a delegation of `review-round` applied to an end of gate `dispute` (the loop looks up
`dispute`; found while reading, not changed); owner lines with no request for another reason (a
`blocked` change, the train's line); a request gate for `train`; any change to `owner-wait`.

## Acceptance criteria

- AC-1 `by-hand-request-written` — `request --change <id> --gate by-hand --file <draft>` exits 0, writes `requests/<n>-by-hand.md` and puts `request: <n>-by-hand` on the change's owner line.
- AC-2 `every-owner-wait-gate-accepted` — every gate an owner wait of a change's drive can record (each value of `GATE_OF_WHY` but `train`, and `grill`) is written and read back as a request; a new owner wait whose gate a request refuses fails a test.
- AC-3 `delegations-unchanged` — `GATE_IDS` holds the same ids as before, and a `request` for one of the five gates is recorded as a line for the owner, never as a delegated hold.
- AC-4 `unknown-gate-still-refused` — a gate that is in neither list is refused `unknown-gate`, naming the gates a request accepts, and writes nothing.
- AC-5 `real-tick-by-hand` — a real run of a tick that ends `waiting-by-hand` leaves the request file and an owner line that names it, `owner-waits` lists it, and `answer` for it writes the answer file.

Exit criteria (`tasks.md` gates, each command its own `evidence.md` row):
`env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs --own-files --direct --concurrency=3` (phase 1),
`env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs --own-files --concurrency=3` (the evidence gate),
`python3 scripts/check.py` and `openspec validate conductor-owner-line-by-hand-request --type change --strict`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: ADDED requirement "Every owner wait's gate can be asked as a request" — every gate
  an owner wait records (`train` aside) is accepted by `request` and recorded on the owner line, which
  names its request; the five gates no delegation names are never a delegated hold; a gate in neither
  list is refused naming the gates a request accepts. The requirement "A decision travels as a request
  file, never as a message" and its three scenarios stay as they are, and true.

## Impact

- devkit-openspec (`plugins/openspec/`): one list and two checks in `request-file.mjs`; tests in three
  existing test files. Released as a patch (`release.md`).
- Other packs, `scripts/`, `docs/`: none. No test file is added or moved, so `scripts/test-map.json` is
  not edited: each edited test file selects itself under `--own-files` (with or without `--direct`), and
  `request-file.mjs` keeps its `files` and `direct` entries. `docs/openspec-flow.md` ("Where you answer")
  already says each owner line names a request file; it becomes true for these gates and is not edited.
- Tests that pin what changes: `grep -rn "unknown-gate\|is not a gate id\|GATE_IDS" --include='*.test.mjs'
  plugins scripts` finds one line, in `request-file.test.mjs`'s `request AC-14 write: an unknown gate, a
  missing draft and a draft with no title are refused, with exit 3` (gate `coffee`, the code only); `request
  AC-14 parse: a text with no header or a gate that is not one reads as not ok` reads gate `coffee` as not
  ok. Both stay true and are not edited. No test pins the ten ids of `GATE_IDS` or the refusal's list.
- Decisions cited: ADR 0044 decision 7 ("Every `waits-for-owner` line names its request."), kept and made
  true for the five gates; ADR 0034 (the release note); ADR 0036 and ADR 0037 decision 5 (the gates). No
  ADR is written or amended.
- Dependencies: helper-conductor (archived; it built `request`, `request-file.mjs` and the owner lines).
  Sibling: mediator-from-item-session plans edits of `SKILL.md`, `roadmap-loop-sessions.test.mjs` and the
  `roadmap-conductor` requirements on the overlap mediator; it shares no file with this change. Open
  decisions inherited: none.
