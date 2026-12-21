Verdict: approved
Commit: 2b4f6bb6dde37e310fa86207be062186d8373ebb

## ADR review — deliver-check-train-head-sha (round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs judgedTrainHead; proposal.md 'Decisions cited' — Set-aside of a passing row while evidence is current contradicts ADR 0046 decision 5 last sentence; no new ADR claimed · fixed in 1511a503
- [nit] plugins/openspec/hooks/train-loop.mjs:631 boardedSet; proposal.md — Boarding from archive-<id> widens ADR 0003's single archive branch; proposal should say boarding is widened and creation is not · fixed in c1bf0907
- [nit] openspec/changes/deliver-check-train-head-sha/proposal.md:7,101,126; decisions.md:6,9; tasks.md:34,464 — Plan files still call docs/adr/deliver-check-train-head-sha.md 'proposed' while the ADR is accepted by the owner (1511a503); align at the next plan edit or note it in the retro

ADRs reviewed: ADR [deliver-check-train-head-sha] (`docs/adr/deliver-check-train-head-sha.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), ADR 0022, ADR 0038, ADR 0034 (numbering of an unnumbered record).

### Details
- F1: the new record amends decision 5 explicitly (Amends line), carries the owner's typed acceptance (`aceito o ADR`, recorded in 1511a503), keeps decision 5's failing-row exception and the rejected alternative about the base moving alone. Citation form `ADR [deliver-check-train-head-sha]` and the unnumbered file name are the accepted pre-delivery form. proposal.md now cites it and no longer claims 'No new ADR'. No REQUIRES SUPERSEDER.
- F2: proposal.md now says the archive step still creates `chore/archive-<id>` from any branch but the checkout's own archive head; only boarding and reading are widened. ADR 0003's creation lock is kept.
- F3: the plan files read 'proposed' for a record now accepted. No ADR is violated; the claim is stale but harmless. Editing a plan file stales the approval, so it can wait.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F3; fixed: F1, F2; refuted: none
