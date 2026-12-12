<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> guard-failure-blocks-or-opens (after: guard-bash-dispatch-rejection-message) — declared by the retro of guard-bash-dispatch-rejection-message (2026-12-10): a crash of `guardBash` now prints `devkit guard: <err>` and exits 1, which a PreToolUse hook treats as non-blocking, so the command that hit the crash runs unguarded; decide in an ADR whether the guard fails open (exit 1) or closed (exit 2) for the `bash` mode, and pin it with a test.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
