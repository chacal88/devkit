Verdict: approved
Commit: 6b905d359dd1690965d09e201c2c82d0fb605f08

## Security audit — item-sessions-other-machines (round 1)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1997 — conduct reaches the host kept in items.<id>.remote without re-checking the machines setting, so a machine the owner removes (or an unset setting) is still asked over SSH and sent item-order until the run is typed again, against ADR [item-sessions-other-machines] decision 1 'The run never reaches a machine that is not in the setting'; only a machine the owner had listed can be reached, and design D-4 chose no --machines on conduct, so no attacker path (T-31 covers only items with no remote record).

Triaged scope: high - machine-probe.mjs (new remote read and write verbs), roadmap-loop.mjs (SSH calls, remote start input and prompt, item-order, item-turn --remote), run-file.mjs (remote record, order and wake rules); medium - change-loop.mjs (message keys), devkit SKILL.md; low - tests, fixtures, test map, docs, ADRs, change folder and proof files.

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config.

- Injection: every word sent over SSH goes through shellWord; the host must match MACHINE_NAME (first character alphanumeric, so no ssh option injection); the probe passes argv as an array to the installed pack; item-facts and item-order validate roadmap, id, marker and places on the receiving side; a claim's machine name from origin is limited by CLAIM_MACHINE.
- Authz: item-turn claims only with the recorded marker and an order, with or without --remote; item-order refuses while a run typed on that clone has not ended.
- Exposure and secrets: a search of the change folder and the two ADRs for home paths, tokens and keys found only the task text that names the search.
- Crypto: the marker is still randomBytes(8); no comparison of a secret is added.
- Config: with the machines setting unset the typed run asks no machine and there is no new weak default (see F1 for conduct over an older record).

Discarded false positives:
- injection - ssh command or option injection through folder, session or ids: all words quoted, host shape checked.
- injection - the remote pack's hooks folder interpolated into the prompt and messages: they go only to a session on the machine that reported it, which already runs code there.
- injection - error or installed text from a remote machine printed in the run session's lines: needs a compromised machine the owner listed, the same trust as the existing status read of those machines.
- authz - --remote on item-turn turning a replaced session into a live one: it only reads as waiting and writes nothing.
- authz - item-order callable by hand in a clone: it needs the same local write access that already reaches the run file.

No test suite was run.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
