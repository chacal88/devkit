Verdict: rejected
Commit: 6b905d359dd1690965d09e201c2c82d0fb605f08

## ADR review — item-sessions-other-machines

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs:1808-1838 (itemOrderCmd) — Violates ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) decision 6 and ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13, both kept by the new record: on a machine whose run file holds an earlier ended run, `item-order` writes the item and order but keeps `ended`, so `isConducted` and `conductedOf` read false there (reproduced in a scratch repo), the ordered item session is not a conducted run under way (the agent hook skips `conductedAgent`) and its `test-run --change` takes no slot; fix: in the same write clear `ended` together with `session` (clearing `ended` alone makes `ran` true and refuses every later order) and extend T-21's ended-file case to assert `isConducted`.
- [important] openspec/changes/item-sessions-other-machines/design.md:654 (E-1); docs/adr/item-sessions-other-machines.md:142-151 (decision 9) — Drifts from ADR 0054 decision 7 and ADR 0044 decisions 7 and 12 (one place for the owner, delegated gates and the train swept by the run's session): a remote item's owner lines and `boarded` hold never reach it, yet the record says ADR 0054 decisions 1 to 7 stay; the owner accepted this in the plan approval (question 3), but no decision record carries it; fix: have adr-author record that exception in a new record (accepted records are not edited), pointing at the `remote-item-gates-relay` line.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1821-1836 (itemOrderCmd) — On a remote machine with no earlier run, the file `item-order` writes is never ended (no `conduct` runs there), so `conductedOf` stays true after every item is archived, against the run-end reading of ADR 0054 decision 6; design.md "Migration and rollback" only says a typed run or deleting the file clears it; fix: name this in the follow-up line or end the file once its items are archived.
- [nit] docs/openspec-flow.md:331 ("Other machines") — The sentence attaches the reasons `machine-silent`, `pack-missing` and `pack-version` to "an item of an unlisted machine, or whose claim names none", while ADR [item-sessions-other-machines] decisions 1 and 5 give those three to items of a listed machine; fix: split it into the two cases.

ADRs reviewed: ADR [item-sessions-other-machines] (`docs/adr/item-sessions-other-machines.md`), ADR [item-sessions-other-machines-remote-proof] (`docs/adr/item-sessions-other-machines-remote-proof.md`), ADR 0020 (`docs/adr/0020-a-change-can-run-on-another-machine.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0059 (`docs/adr/0059-session-titles-show-stage.md`).

### Conforming
- The remote start goes through the host's SSH target on the typed turn only; the probe writes only the order, before the message; no decision travels by probe or message.
- A remote item is held by its own machine's load and places; unlisted and unnamed machines get no session and no SSH call.
- The missing real run is the accepted exception of ADR [item-sessions-other-machines-remote-proof]: `evidence.md` carries its one line and the follow-up roadmap line exists. Its decision 2 still asks the pull request body to name H-1 to H-5.
- Release at merge (ADR 0034): a release note, no version or ADR number written by the change.

### How F1 was checked
No test suite was run. `item-order` was run by hand against a throwaway repository in the scratchpad whose run file held an ended run; the written file kept `ended`, and `isConducted` and `conductedOf` returned false.

### Summary
- 4 findings (1 blocking, 1 important, 2 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
