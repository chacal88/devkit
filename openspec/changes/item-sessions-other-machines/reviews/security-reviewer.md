Verdict: approved
Commit: d9019d3212f6147ca0426fcb190c0899a3b7b3cd

## Security audit — item-sessions-other-machines (round 2)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1997 — conduct reaches the host kept in items.<id>.remote without re-checking the machines setting, so a machine the owner removes (or an unset setting) is still asked over SSH and sent item-order until the run is typed again, against ADR [item-sessions-other-machines] decision 1 'The run never reaches a machine that is not in the setting'; only a machine the owner had listed can be reached, and design D-4 chose no --machines on conduct, so no attacker path (T-31 covers only items with no remote record). · fixed in 1e79d227cc1cceac10359b817133281d6b57bbb4

Triaged scope: high - machine-probe.mjs (two new write verbs, item-stop and item-anyway), roadmap-loop.mjs (the new verbs, stopRemote, the remote half of start anyway, conduct --machines, resend), run-file.mjs (afterEnd, resend, wake rule); medium - change-loop.mjs (message keys), devkit SKILL.md; low - tests, fixtures, docs, ADR, change folder and proof files. The merge 523137cc was checked only for its conflict resolution (docs/openspec-flow.md and openspec/roadmaps/coordinator.md); main's own changes were not reviewed.

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config.

- Injection: the two new SSH calls go through askMachine and shellWord like the others; the host and folder now come from the machines setting entry (host shape MACHINE_NAME, first character alphanumeric); the probe passes argv as an array to the installed pack; item-stop and item-anyway validate the roadmap name, every id and the places on the receiving side.
- Authz: every write on a listed machine (item-order, item-stop, item-anyway) goes only to a machine of the setting, and each refuses a run typed there and not ended; item-stop and item-anyway are sent only on the owner's typed stop or start anyway, or again from a stopping run; neither writes an answer or a gate decision; start anyway lifts the load hold only, and a stop wins over it.
- Exposure and secrets: a pattern search of the files changed by the round for home paths, tokens, keys, e-mail and private addresses found only placeholder home paths (/home/me, /home/eu) in docs, messages and fixtures.
- Crypto: no change to the marker and no new secret comparison.
- Config: an unset machines setting on conduct asks no machine (the items read as left and get no order and no wake-up), and a malformed one writes nothing: fail closed.

Discarded false positives:
- injection - ssh command or option injection through the ids, lists or places of item-stop and item-anyway: every word quoted, ids validated by itemIdOf on the receiving side, host shape checked.
- injection - the single-quoted machines setting on the new conduct --machines flag: the value is the person's own plugin setting, and the run, next and status calls already pass it the same way.
- injection - a listed machine's answer (live, anyway, error text) steering this machine: the lists only filter the ids this run already sent and the error is printed text; it needs a compromised machine the owner listed.
- authz - item-stop or item-anyway run by hand in a clone: it needs the same local write access that already reaches the run file.
- authz - item-order over an ended file dropping the ordered id's claim: it needs the SSH access that already writes that clone, and the ended run's records say nothing about who holds the claim (design D-13).

No test suite was run.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: none; fixed: F1; refuted: none
