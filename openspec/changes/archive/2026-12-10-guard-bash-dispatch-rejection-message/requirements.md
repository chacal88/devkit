<!-- devkit-stage requirements result=passed attempt=1 commit=f0718fafa8a741f530ebb411f680d61492a8e609 -->
# Requirements

## Request

> declared by the retro of train-pr-guard-loose-ends (2026-12-08): a rejection from the awaited `guardBash` dispatch of `guard.mjs` leaves Node's default unhandled-rejection exit (1) with a stack trace; a catch prints `devkit guard: <err>` and exits 1.

## Assumptions

- The dispatch is the `else if (mode === 'bash')` line at the end of `plugins/openspec/hooks/guard.mjs`; no other mode changes.
- The catch covers both a rejection of the awaited call and a synchronous throw inside `guardBash` (the reproducing payload, a numeric `cwd`, throws synchronously from `findRoot`).
- The catch writes `devkit guard: <message>` plus a newline to stderr, no stack, and exits 1.
- A payload refused the normal way keeps its own message and exit code (`block` is untouched).

## Acceptance criteria

- AC-1: `guard.mjs bash` given a stdin payload that makes `guardBash` throw (`{"cwd":5,"tool_input":{"command":"ls"}}`) exits 1 and its stderr starts with `devkit guard: ` followed by the error message.
- AC-2: that stderr holds no stack trace (no `    at ` line).
- AC-3: a payload the guard refuses the normal way keeps its own message and exit code.

## Out of scope

- The other modes (`edit`, `session`, `ask`, `ci`, locks) and the message wording of any existing refusal.
