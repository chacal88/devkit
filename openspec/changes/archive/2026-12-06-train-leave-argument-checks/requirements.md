<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> train-leave-argument-checks (after: train-draft-boarding) — found by the code-quality review of train-draft-boarding (2026-12-05): `depart --leave 12 --why --update` reads `--update` as the reason and departs a new train instead of refusing the forgotten reason, and the exported `depart` accepts a number given twice that the command line refuses. Both are refused, with a test each. Tests: both refusals in `plugins/openspec/hooks/delivery-train-after.test.mjs`, beside T22.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Coordinator's answer of 2026-12-06 to every grill question: as recommended.
- `parseDepart` and `leaveProblem` in `plugins/openspec/hooks/train-loop.mjs` are the only code edited.
- A `--why` whose next argument is a known option (`--update`, `--lang`, `--leave`, `--why`) has no reason; a free reason that starts with `--` stays valid.
- Both refusals are exit 2 with the `train-refused` reply, before any gh call or lock.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `depart --leave 12 --why --update` is refused (exit 2, result `refused`, error names `--leave 12` and the option `--update`), the option is not read as the reason, and no train departs.
- AC-2: `depart()` called with the same number twice in `leave` is refused with the command line's text `--leave 12 is given twice`, with no gh call and no lock.
- AC-3: each refusal has its own test in `plugins/openspec/hooks/delivery-train-after.test.mjs`, beside T22.

## Out of scope

- Any other option check of `depart`, the `next` and `wait` commands, screens, ADRs.
