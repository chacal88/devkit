Verdict: rejected
Commit: 2b54a1f4488f1fe0a62913cb1a7773ce70421488

## ADR review — load-and-machines-stale-texts

### Findings
- [important] plugins/openspec/hooks/change-loop.mjs#MESSAGES 'roadmap-held-unordered' (en and pt-BR); openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md, scenario "The machine loaded" — The new line and scenario say the held start begins by itself once the load eases, but ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`, decision 7 and Consequences) runs nothing on a timer and gives an order only on a later turn of the run's session, and `owner-watch` ends only on a new owner line or with no conducted run, so with no item session reporting nothing starts until the owner types; fix by saying it starts on the run session's next turn once the load is below the limit, as "The load." of `docs/openspec-flow.md` does (the wording is in the approved plan, so this is a plan revision, not a silent edit).

ADRs reviewed: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`, in the parts ADR 0054 keeps), ADR 0034 (`docs/adr/0034-release-at-merge.md`); ADR 0024 (`docs/adr/0024-compozy-runs-the-short-loop.md`, status proposed) consulted only for the CompozyOS tick.

### Conformance

- Load hold and order (ADR 0054 decision 4): no condition, order, hold or exit code changes; the diff of `plugins/openspec/hooks/roadmap-loop.mjs` swaps the message key in two lines. F1 is about what the new wording promises, not about behaviour.
- Other machines (ADR 0054 decision 8, ADR 0044 decision 10 in the part kept): the new `machines` description, saying the list places no change, agrees with the code read (`decideRoadmap` makes no listed machine a candidate) and with "Other machines." of `docs/openspec-flow.md`.
- CompozyOS (ADR 0044 decision 11): only the text of the `compozy-tick` held line changes; that decision scopes the conductor change and is not read here as forbidding later message edits.
- Release (ADR 0034 decisions 2 and 3): `release.md` names `devkit-openspec: patch` with a title and body, no version or changelog line is edited, the approval records the note's hash, and no ADR is added or numbered.
- Start anyway: `roadmap-held` keeps its offer for the `next` decision, and the troubleshooting row agrees with "The load.".
- Open decisions: the project keeps no open-decisions log; none inherited.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: F1; fixed: none; refuted: none
