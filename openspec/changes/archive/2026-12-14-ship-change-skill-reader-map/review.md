<!-- devkit-stage review result=passed attempt=3 commit=4ee2c7663b81a860052aedc17665b018d8da2982 -->
# Review: ship-change-skill-reader-map

# Review: ship-change-skill-reader-map, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 2 | 2 | 0 | 747adca |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 747adca |
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 747adca |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | 747adca |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/test-map-documents.test.mjs:136 — An exported helper that reads the skill through an unexported module constant (`const SKILL = join(..., 'skills', 'ship-change', 'SKILL.md'); export const shipText = () => readFileSync(SKILL)`) or that is exported by a list (`export { shipText };`) is silently not found (probed: both return []), and neither shape is among the limits in the comment at lines 133-135 or in proposal.md (AC-1, AC-4) - fix: treat a top-level unexported statement that holds a read form as a carrier whose name, referenced by an exported helper, makes it a reader, and add a fixture row for it (or, if it stays out of reach, state both shapes in the comment and in the proposal's Limit item)
- code-quality-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2913 — Declared variants have no test: the `resolve(` arm of INLINE_ROOT_JOIN (removing it gives the same result on the tree, and no T-4 case uses it), and the `function*` and `export let` arms of EXPORTED_HELPER (test-map-documents.test.mjs:117; HELPER_MODULES has neither), so deleting any of the three keeps the suite green - fix: add one `resolve(..'..','..','..', 'openspec', 'config.yaml')` case to T-4a and one `export let` and one `export function*` reader to HELPER_MODULES
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2913 — [5] Static one-line reads escape the live guard and no stated limit names them: `readFileSync(new URL('../../../openspec/config.yaml', import.meta.url))`, a template `${REPO_ROOT}/openspec/config.yaml`, a root built with `'../../..'` as one segment, and `'adr/<name>.md'` as one segment all give no read in a probe of liveDocumentReads, so a test doing this and missing from the key turns nothing red (none on the tree today); write in: the T-4a/T-4b rows of this test (cover the form, or pin it as a non-read and name it in the Limits comment and proposal.md).
- adr-reviewer — [important] openspec/changes/ship-change-skill-reader-map/proposal.md:61 (Non-goals: `delivery.live` does not change); openspec/config.yaml devkit.delivery.live — ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13 and Review trigger: suite tests that read a live document must be in the conductor's list before an openspec-only merge, yet 11 of the 18 tests under files["openspec/config.yaml"] (the four this change adds included) are not in `delivery.live`; the gap predates the diff and the plan does not acknowledge that the trigger has fired. Fix: record it in the retro as a follow-up on `delivery.live` (no code change needed in this change).
- spec-reviewer — [important] plugins/openspec/hooks/guard.test.mjs (INLINE_ROOT_JOIN, liveDocumentReads); requirements.md AC-2 and AC-4 — Partial coverage of AC-2: static reads outside H-3's forms are not seen and are not among the stated limits, e.g. the fast refused-commit.test.mjs reads ADR 0048 through `repoFile` (a reader function built on an inline three-up join, line 219; literal call at line 670), so dropping it from that key leaves T-4 green; a folder constant (`join(ADR_DIR, '0048-x.md')`), `'../../..'` as one segment and `new URL('../../../openspec/config.yaml', ...)` are missed too (all four checked with the block's own functions), while AC-4 names only run-time-built reads and release.md says the test finds every suite test that reads these documents.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: ship-change-skill-reader-map, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 19e8e49 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 19e8e49 |
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 19e8e49 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 19e8e49 |

Consensus: FAIL (round 2/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2917 — Most declared variants of the new p4 form (H-3) have no test: with let|var, async, the bare-identifier parameter or the ...name arm removed, or with the 'never a quoted part' rule removed, the tree gives no new problem and T-4a/T-4b use only one const (path) reader (probed on copied functions; dropping ...name silently loses release-note.test.mjs as a config reader) - fix: add T-4a rows for a (...p) reader and a let or var 'async p =>' reader, and a T-4b row whose join is followed by a quoted part.

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 2: the owner decides.

# Review: ship-change-skill-reader-map, round 3

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 4ee2c76 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 4ee2c76 |

Consensus: PASS (round 3/3)

Owner's words for round 3: "`Autorizo rodada 3`"

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
