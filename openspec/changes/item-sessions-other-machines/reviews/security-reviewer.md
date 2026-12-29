Verdict: approved
Commit: fa41bd966c6cd47059bfd0630ca71a75df82c588

## Security audit — item-sessions-other-machines (round 3)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1997 — conduct reached the host kept in items.<id>.remote without re-checking the machines setting, so a machine the owner removed was still asked over SSH and sent item-order until the run was typed again. · fixed in 1e79d227cc1cceac10359b817133281d6b57bbb4

Triaged scope: high - machine-probe.mjs (error codes of the item verbs, the folder check), roadmap-loop.mjs (orderRemote, the unconfirmed order, the confirmation, stopRemote and the stopping turn, item-anyway and the two lists of start anyway), run-file.mjs (the unconfirmed key, orderInFlight, orderReady); medium - change-loop.mjs (message keys), the devkit SKILL.md; low - the test file, docs, the lost-reply ADR, the roadmap line, the change folder and proof files.

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config.

- Injection: the round adds no SSH verb and no new argument; the calls still go through askMachine with the host and folder of the machines setting. The folder check runs statSync and accessSync on the folder the owner set, with no shell.
- Authz: conduct writes an order only for an item whose listed machine answered item-facts, records the mark first and writes nothing once the run is stopping or ended; an unconfirmed order stays among the ids a stop is sent for, and the end is not recorded while one may still be on its way. Start anyway still runs only on the owner's request and lifts the load hold only; the lost-reply ADR states what a lost answer leaves.
- Exposure: an error of the other machine's loop is now printed with its own words (paths and run file messages) in the owner's own session, cut before the usage text; the words come from a machine the owner listed, and no credential is read on these paths.
- Crypto: no change.
- Secret: a pattern search of the lines added by the branch's own commits in the range for private keys, tokens, password assignments, e-mail and private addresses found none; the one home path is a placeholder.
- Config: the machines setting still bounds every machine reached; an unlisted or silent machine gets no write.

Discarded false positives:
- exposure - the other machine's error words reaching the session's lines: needs a listed machine the owner controls, and a refusal's words already passed through before this round.
- authz - an answer with a code read as nothing written could drop an order that was written: the loop's item verbs replace the run file by a rename as their last step, so no coded error follows a write.
- authz - an order landing after the 60 s window of a stop: a race with no demonstrable trigger, the loop there being cut at 15 s and the call at 20 s.

How the files were read: the code diffs, machine-probe.mjs, docs/openspec-flow.md, the lost-reply ADR, the roadmap line, approval, decisions, declared, merge-check, proposal, release, review.md and the design diff were read; the test diff only in part; tasks.md, the spec delta, readiness.md, evidence.md, the other review files and the proof logs were covered by the pattern search of their added lines only.

No test suite was run.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: none; fixed: F1; refuted: none
