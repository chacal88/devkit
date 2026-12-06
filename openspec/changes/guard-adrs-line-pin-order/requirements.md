<!-- devkit-stage requirements result=passed attempt=1 commit=c0c1e661d1f905108cab4143afecc84860b7de72 -->
# Requirements

## Request

> - [ ] guard-adrs-line-pin-order (after: compozy-driver-gaps) — found by compozy-driver-gaps' merges of main (2026-11-29): the `guard.test.mjs` pin "multi-roadmaps D-14 config" (and the `release-note.test.mjs` AC-14 tail) require the multi-roadmaps entry to be the last of the `ADRs:` line of `openspec/config.yaml`, so every later change that adds an ADR entry fails on a merge; make the pins find their entry by name, not by position.

## Assumptions

- The coordinator answered the grill on 2026-12-06 ("as you recommend" for every question); the owner delegates routine to the coordinator.
- On `main` (0c9f6b57) the pin "multi-roadmaps D-14 config" in `plugins/openspec/hooks/guard.test.mjs` already finds the multi-roadmaps entry by name (`findIndex`), and the AC-14 tail in `plugins/openspec/hooks/release-note.test.mjs` (`ADRS_LINE_TAIL`) already lets later records follow. What still depends on position: the D-14 pin requires the round-29 entry to stand directly after the multi-roadmaps entry (`entries[at + 1]`), and `ADRS_LINE_TAIL` is anchored to the end of the line with the change's two records adjacent.
- Scope: those two pins only (plus the helper-conductor pin in `guard.test.mjs` only if it proves positional); the other `ADRs:` pins already match by number or name.
- No product code, no ADR, no screen changes; the `ADRs:` line of `openspec/config.yaml` is not edited.

## Acceptance criteria

- AC-1: the guard pin "multi-roadmaps D-14 config" finds both the multi-roadmaps entry and the round-29 entry (amends 0034) by name, each anywhere on the `ADRs:` line; an entry inserted between them, or after them, does not fail it.
- AC-2: the release-note AC-14 pin finds the change's two linked records by name, anywhere on the `ADRs:` line (not only at its end), and still fails when the first record stops naming the second as its amender or the second stops naming the first.
- AC-3: one test per pin proves the loosening: a sample `ADRs:` line with an extra entry in the middle and one at the end keeps the pin green, and the pairing breaks of AC-2 stay red.

## Out of scope

- Any other pin of the `ADRs:` line, the line itself, other documents, and any ADR.
