Verdict: approved
Commit: d3a50cfd4307b329389faa0d15d0b7f48b9529fa

## Security audit — train-head-gate (round 1)

### Findings

Triaged scope:
- High: `plugins/openspec/hooks/train-head.mjs` (shell execution, worktree add and removal, signals, file output), `guard.mjs` (new config key), `deliver-check.mjs` (delivery gate), `train-loop.mjs` (join and removal moved to the shared helper), `openspec/config.yaml`.
- Medium: `change-loop.mjs`, `conduct-check.mjs` (new hand-off and its role), the `pr-verifier.md` copies and the `ship-change` row.
- Low: docs, ADRs, tests, `scripts/test-map.json`, change folder and proof files (swept for credential patterns: no hit).

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config. No token, route, tenant or crypto surface is in the diff. Removed lines checked: the inline join and `removeWorktree` of `train-loop.mjs` are reproduced by `joinHead` and `dropHead` with the same arguments and env and no shell, and no guard check is removed.

Discarded false positives:
- injection (`sh -c` of `devkit.delivery.train_head`, `train-head.mjs` `runDeclared`): the value comes only from the checkout's own `openspec/config.yaml`, the same trust as the train command and the project's tests, which already run code of the branch; no outside input reaches it.
- injection (git arguments built from the base name and the shas read from `evidence.md`): git is spawned without a shell, the shas must match `[0-9a-f]{7,40}`, and the base comes from `GITHUB_BASE_REF` or the repository's own refs.
- injection (conflicting paths copied into the `fix-train-head` brief): the paths come from the join's JSON, recorded by the verifier, the only writer of `evidence.md`; no outside actor reaches them beyond what the repository's trusted base already holds.
- filesystem (`sweepHeads` recursive removal): limited to registered worktrees whose parent is named `devkit-train-head-*` and holds an `owner.pid` naming a dead process; H10 keeps the live-owner, no-owner, unreadable-owner and foreign cases.
- filesystem (temporary folder and `--output` path): the scratch folder comes from `mkdtempSync`; `--output` is chosen by the caller, and planting a link there needs control of the branch, which already controls the executed command.
- exposure (whole command output written under `proof/`, which is committed): it needs a project command that prints a credential, with no such trigger in this diff; the committed outputs of this change hold selected, status and suite lines only.
- exposure (absolute local paths in `proof/` files): not a credential or permission-bearing data, and archived changes already hold the same kind of path.
- config (without `train_head`, or with an unreadable config, no row is asked): an opt-in quality gate that leaves behaviour as before; with the train on, a refused value throws `ShipConfigError` and the step exits 3.

Outside this remit, not a finding here: `checkOne` passes no `trainHead` (design D-14), so the `devkit-reviews` check judges as without the key; it is a delivery-quality rule, with no security boundary behind it.

No test was run: no security claim depended on a run, and the caller's gate results cover the reviewed product code. Result of the filter: zero exploitable true positives.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
