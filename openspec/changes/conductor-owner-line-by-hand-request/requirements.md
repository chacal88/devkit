<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] conductor-owner-line-by-hand-request (after: helper-conductor) — found by conductor-real-run-write-refused's real run (2026-12-06, `openspec/changes/conductor-real-run-write-refused/proof/bare-prompt/setup-tick-result.txt`): in a project whose `openspec/config.yaml` declares no ship mode, a tick's drive ends `waiting-by-hand` with the owner line of gate `by-hand`, and the tick's own rule says to write that gate's request file, but `roadmap-loop.mjs request` refuses it (`unknown-gate: by-hand is not a gate id`; `GATE_IDS` in `standing-answers.mjs` lacks it), so the owner line keeps `request: null`. A real run of a tick that ends `waiting-by-hand`, and either the gate is accepted or the tick's rule stops naming a request for it.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
