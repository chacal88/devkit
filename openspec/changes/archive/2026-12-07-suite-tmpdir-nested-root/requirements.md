<!-- devkit-stage requirements result=passed attempt=1 commit=b75b8299e33d947a06aaa59d1b4e4d8e4254d842 -->
# Requirements

## Request

> `node scripts/test-suite.mjs` checks the 71-byte limit on the nested run roots of a test too, and prints one line naming the `TMPDIR` to shorten when a run would exceed it

## Classification

domain=process type=fix flags=[] (answered from the roadmap line, ADR 0026 and the retro of checker-fence-reader; the coordinator relays any owner question)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The cause is in the retro of checker-fence-reader (2026-12-06): a run under `TMPDIR=/var/tmp/devkit-suite` (21 bytes) passed the run root check (41 bytes, under 71) and gave 13 false failures, because `plugins/openspec/hooks/test-suite.test.mjs` runs the suite again under a folder of its own TMPDIR, and that nested run root plus its sockets pass 103 bytes.
- The nested need is measured, not guessed: a file's TMPDIR is `<run root>/NN`, the nested base is `tmpFolder('devkit-b-')` (16 bytes with its slash) and the nested run root adds `RUN_ROOT_NAME_BYTES` (20), so the nested run root fits only when the outer real TMPDIR is at most 12 bytes (`/var/tmp/ds` is 11). `scripts/test-suite.mjs` names that need as one constant with its parts.
- The check warns and does not change where the run root goes: the run keeps its folder, no exit code changes, and nothing is printed when the nested need fits. It prints exactly one line, naming the real `TMPDIR` and its bytes, the longest it may be, and `shorten TMPDIR`.
- The line is printed only when a selected file is one that nests a run root (`plugins/openspec/hooks/test-suite.test.mjs`, a list in the script), so a run of other files stays silent.
- Tests: new cases in `plugins/openspec/hooks/test-suite.test.mjs` (the check's function at the limit and one byte over, the line printed once for a long TMPDIR, silent for a short one and for a selection without the nesting file). CONTRIBUTING.md line on the suite states the 12-byte limit; no ADR is needed (ADR 0026 is not changed: the rule only adds a warning).
- Delivery: a pull request with auto-merge off, boarded on the train.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `nested-limit`: a function of `scripts/test-suite.mjs` says whether a real TMPDIR leaves room for a nested run root (its bytes + 3 + 16 + 20 within the limit of one file), at 12 bytes yes and at 13 no.
- AC-2 `one-line`: a run whose real TMPDIR is over that limit and that selects `test-suite.test.mjs` prints one line naming the TMPDIR, its bytes and the longest allowed; a run under it, or one that selects no nesting file, prints none; the exit code and the run root do not change.
- AC-3 `docs`: the `CONTRIBUTING.md` paragraph of the suite states the nested limit and the line.

## Out of scope

- Moving the run root to `/tmp` for the nested need, changing the 71-byte limit, or the nested folders the tests make. 
