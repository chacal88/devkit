<!-- devkit-stage requirements result=passed attempt=1 commit=becf59a16606cab0923ccfcc6c94fb55460a562d -->
# Requirements

## Request

> declared by the retro of train-head-h25-root-skip (2026-12-08): H11 of `train-head.test.mjs` and the locked-folder step test rely on `chmod 500` blocking deletion, which does not hold for root; each guards itself the way H25 does, with an early return as root and a `t.diagnostic` line (ADR 0026 refuses `skip`). Test: each runs its body as a normal user and prints the diagnostic and returns as root, checked on a scratch copy with the uid test forced.

## Assumptions

- The only test in `plugins/openspec/hooks/train-head.test.mjs` besides H25 that relies on a folder of mode 0500 blocking deletion is `train-head-gate H11 an error after the command ran leaves the command's output in --output` (its command runs `chmod 500 locked`); The roadmap line's "H11 of `train-head.test.mjs` and the locked-folder step test" names this one test twice (H11 is the locked-folder step test): one test, not two. `plugins/openspec/hooks/refused-commit.test.mjs` already guards its 0500 case with `process.getuid() === 0` and `t.diagnostic`.
- H25 guards itself inline (`if (process.getuid() === 0) return t.diagnostic(...)` as the first line of the body, with a comment naming the premise); it has no helper. The H11 test takes the same inline shape, with its own diagnostic line naming H11.
- No `skip` option is used (ADR 0026, `docs/conventions.md`).
- No product file changes; only `plugins/openspec/hooks/train-head.test.mjs`.

## Acceptance criteria

- AC-1: as a normal user, the H11 test `an error after the command ran leaves the command's output in --output` runs its whole body and passes as before.
- AC-2: as root (uid test forced to 0 on a scratch copy of the test file), the same test prints a `t.diagnostic` line naming H11 and returns before creating a project, and the file's other tests are unaffected.
- AC-3: `python3 scripts/check.py` is clean (no `skip` option under `plugins/`).

## Out of scope

- Any change to `train-head.mjs` or to other test files.
- A shared helper for the root guard (H25 has none; two inline lines do not justify one).
