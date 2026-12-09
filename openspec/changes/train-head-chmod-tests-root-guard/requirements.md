<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of train-head-h25-root-skip (2026-12-08): H11 of `train-head.test.mjs` and the locked-folder step test rely on `chmod 500` blocking deletion, which does not hold for root; each guards itself the way H25 does, with an early return as root and a `t.diagnostic` line (ADR 0026 refuses `skip`). Test: each runs its body as a normal user and prints the diagnostic and returns as root, checked on a scratch copy with the uid test forced.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
