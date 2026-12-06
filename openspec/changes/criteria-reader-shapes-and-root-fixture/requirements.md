<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> criteria-reader-shapes-and-root-fixture (after: round-29-link-and-criteria-fixes) — found by round-29-link-and-criteria-fixes' review (2026-11-29): no test names that `deliver-check`'s criteria reader ignores a numbered item, an indented item and a table row, and the unreadable-action test of `roadmap-named.test.mjs` makes its fixture with `chmod 000`, which a root runner ignores. Add the test for the reader's shapes and make the fixture hold for root (or skip it there with a stated reason).

## Assumptions

Answered by the coordinator on 2026-12-06 ("as you recommend" to every question):
- Only tests change; `plugins/openspec/hooks/deliver-check.mjs` stays untouched (`criteriaIds` already reads only `^[-*][ \t]+(?:\*\*)?AC-n` list items).
- The reader test is one new `test(...)` in `plugins/openspec/hooks/deliver-check-items.test.mjs`, beside the round-29 D-4 tests, with the three shapes outside any fence, each asserted on its own, plus one real item.
- The unreadable-action fixture of `plugins/openspec/hooks/roadmap-named.test.mjs` (`round-29 AC-4 an alpha change whose action cannot be read ...`) replaces `chmod 000` by a directory named `.openspec.yaml` (a read fails with EISDIR for any uid); a `process.getuid() === 0` skip with a stated reason only if the real run shows the real git reacting differently.
- `scripts/test-map.json` is not edited (no file added or moved).

## Acceptance criteria

- AC-1: a test in `deliver-check-items.test.mjs` shows `criteriaIds` ignoring a numbered item (`1. AC-3: x`), an indented item (`  - AC-4: y`) and a table row (`| AC-5 | x |`) outside any fence, and still reading a real item.
- AC-2: the unreadable-action test of `roadmap-named.test.mjs` makes its action unreadable in a way that also holds for a root runner (the same assertions pass as root and as a normal user).

## Out of scope

- Any change to `deliver-check.mjs`, to the board code or to other tests.
