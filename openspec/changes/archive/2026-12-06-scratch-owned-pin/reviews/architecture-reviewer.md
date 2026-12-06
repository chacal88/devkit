Verdict: approved
Commit: 7d82f816b296948e41b6f706953a4fbd3078cf1c

## Architecture review — scratch-owned-pin

Analyzed: owners (delivery-train-fixtures.mjs owns addChange/prove/git; change-loop.mjs owns approvalText; deliver-check.mjs owns approvalState/planDigest; no existing owner of an owned-pin approved-change fixture); boundaries (test-only module, no hook imports it, it only composes existing owners, no production code touched); contract consumers (no contract changed; the single consumer is train-head.test.mjs, mapped in scripts/test-map.json `files` key to that test); deletion tests (train-head-scratch-fixtures.mjs: passes, with a nit).

### Findings
- [nit] plugins/openspec/hooks/train-head-scratch-fixtures.mjs:17 — friction: one exported helper with one caller (train-head.test.mjs:583). Deletion test: inlining would add about 25 lines of approval writing and fixture constants to a 599-line test and would hide the S1 assertions behind setup, so complexity concentrates rather than drops. It passes, because the helper reuses the production `approvalText`/`planDigest` instead of a hand-written approval.md as in delivery-row-fixtures.mjs:45. It follows the existing `*-fixtures.mjs` precedent. If a second scratch case never arrives, folding it into delivery-train-fixtures.mjs is an option.
- [nit] scripts/test-map.json:1555 — the new `files` entry maps the module only to train-head.test.mjs, which is correct for now. Any later consumer must be added to the map.
