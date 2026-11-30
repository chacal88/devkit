<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Add a mul(a, b) function that multiplies two numbers, with a test. I have not decided what mul should do when an argument is not a number, and I have not decided whether it should live in src/add.mjs or in a new, broader file such as src/math.mjs, nor whether the README should list the new function.

## Grill

Classification: domain=product type=feature flags=[] (confirmed)

<!-- `architecture` was assumed while the home of the function was open; the owner settled it (a new `src/math.mjs`, with `src/add.mjs` untouched), so no existing structure, responsibility or boundary changes and the flag is dropped. -->

### Answered by triage

1. [project rules] ADR 0001 says every arithmetic function never coerces its arguments and throws a TypeError when an argument is not a number — and the existing add() does not enforce this yet. Should mul(a, b) follow ADR 0001 and throw a TypeError for a non-number argument, or do you want a recorded exception to the ADR (for example, returning NaN or coercing)? → mul(a, b) should follow ADR 0001 and throw a TypeError for a non-number argument. ADR 0001 (status: accepted) states "Every arithmetic function of this project takes and returns plain JavaScript numbers... A function never coerces a string: a non-number argument throws a TypeError", with no scoped exception, and no recorded exception to this ADR exists anywhere in the project (no other ADR, no archived change under openspec/changes/archive/, which holds only .gitkeep). That add() itself does not yet enforce the ADR is a known gap, not a recorded exception. (source: `docs/adr/0001-numbers-are-plain-js-numbers.md:7-9`)

### Questions asked (owner)

1. [scope] Which file holds mul(a, b): src/add.mjs alongside add(), or a new, broader src/math.mjs — and if a new file, does add() move into it too (with src/add.mjs removed or kept as a re-export), or does add() stay where it is? → `mul` goes in a new `src/math.mjs`; `add()` stays in `src/add.mjs`, untouched; `mul` is not listed in `README.md`. This answer also closed the two remaining open questions (the README, and whether add() changes).

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- `mul` lives in a new file `src/math.mjs` as a named export: `export function mul(a, b)`.
- `src/add.mjs` is not modified: `add()` stays there, it is not moved into `src/math.mjs` and `src/math.mjs` does not re-export it. `add()` keeps not validating its arguments (the known ADR 0001 gap stays open).
- `README.md` is not modified: it lists neither `mul` nor `add`.
- The test for `mul` lives in `src/math.test.mjs`, next to the existing `src/add.test.mjs`, written with `node:test` and `node:assert` like `src/add.test.mjs`, and runs under `npm test` (`node --test`, per `package.json#scripts.test`).
- `mul` rejects a non-number argument with `typeof` (`typeof a !== 'number'`), so `NaN` and `Infinity` are numbers for ADR 0001: `mul(NaN, 2)` returns `NaN` and does not throw.
- The `TypeError` message is not contractual: the tests assert the error type (`assert.throws(..., TypeError)`), not its text.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `mul-throws-typeerror` — Calling mul with an argument that is not a number (for example `mul('2', 3)` or `mul(2, null)`) throws a TypeError; mul never coerces its arguments (ADR 0001).
- AC-2 `mul-multiplies-two-numbers` — `import { mul } from './math.mjs'` resolves to `src/math.mjs`, and `mul(3, 4)` returns `12` (negatives and zero included: `mul(-2, 3)` is `-6`, `mul(0, 5)` is `0`).
- AC-3 `add-and-readme-untouched` — The change's pull request diff touches neither `src/add.mjs` nor `README.md`, and `npm test` passes with both the existing `add` test and the new `mul` test.

## Out of scope

- Making the existing `add()` enforce ADR 0001 (its missing argument check stays as it is).
- Moving `add()` into `src/math.mjs`, deleting `src/add.mjs`, or turning it into a re-export.
- Listing `mul` (or `add`) in `README.md` or any other documentation.
- Any other arithmetic function in `src/math.mjs` beyond `mul`.
