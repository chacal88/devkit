Verdict: approved
Commit: ba730ffa656f42203855ed7769a8de9ed8445ca1

## ADR review — checker-fence-reader

### Findings
- [nit] openspec/changes/checker-fence-reader/design.md D-7; openspec/roadmaps/train.md:36 — The panel keeps its own fence parser and now disagrees with the checker on an unclosed fence, against the one-place derivation of ADR 0017 and ADR 0042; acknowledged and tracked by roadmap line panel-fence-reader, so no violation, but design.md could cite both ADRs next to D-7.

ADRs reviewed: ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0045, ADR 0046, ADR 0047 (train ADRs, grep for fence or record format only).

No ADR governs the fence rule. ADR 0010's Note says only that fenced lines of tasks.md are not tasks, which the change keeps. The reversal of the `review-writer-prompt` D-8 rule is a spec rule, not an ADR, and the proposal names it and its approval path (R-1). The train record writer (`train-loop.mjs`) and reader (`deliver-check.mjs`) now share one rule, which fits ADR 0022 and ADR 0047. No open-decisions log exists. No superseder is required.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
