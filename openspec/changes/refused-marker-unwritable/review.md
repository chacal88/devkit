# Review: refused-marker-unwritable, round 1

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 9bec039 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 9bec039 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 9bec039 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 9bec039 |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] docs/adr/0055-refused-marker-unwritable.md:Amends (ADR 0017); docs/adr/0017-a-change-state-is-derived-in-one-place.md:4-8 — The record declares it amends ADR 0017 decision 1, but 0017 gets no 'Amended by' line, which ADR 0048 added for its own amendment of 0017.

## Refuted by verification
None.

## Notes
- Path: agents (turn not typed by the owner). Verifiers did not refute the one important finding (3 of 3). The nits stay in the report: bare-repo rev-parse (test-coverage F1), the ship-change and flow doc targets (spec F1), the fallback folder not gitignored (code-quality F3).

## Next
Fix the open findings, then run review-change again (round 2).
# Review: refused-marker-unwritable, round 2

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | cacfa00 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Scoped round 2: adr-reviewer only (the last round of 2); its finding F1 was fixed in cacfa00a on the owner's word of 2026-12-07 (Sim, edita a 0017). The three nits of round 1 are follow-up lines in tasks.md.

## Next
Ready to ship.
# Review: refused-marker-unwritable, round 1

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| spec-reviewer | approved | 0 | 0 | 0 | 0 | f433512 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | f433512 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | f433512 |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Stale-only re-check after round 2 (round 1 of a new cycle, no round budget used): spec, code-quality and test-coverage reviewers re-read the range 9bec0395..f4335128, which holds one Amended by line in ADR 0017 and openspec/ records. Their nits stay follow-up lines of tasks.md.

## Next
Ready to ship.
