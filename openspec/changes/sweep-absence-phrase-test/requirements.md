<!-- devkit-stage requirements result=passed attempt=1 commit=f73419bd77346f9aa4d0a53cb7719b2496118b37 -->
# Requirements

## Request

> sweep-absence-phrase-test (after: coordination-cleanup) — learning of coordination-cleanup (2026-12-06): add a test that scans `docs/openspec-flow.md` and the comments of `deliver-check.mjs`, `release-merge.mjs` and `delivery-row.mjs` for the phrases "the conductor's" and "conductor reads" naming a removed reader and fails on a hit, with a negative case for the roadmap conductor of ADR 0044.

## Assumptions

- Grill: answered from the files, under the coordinator's instruction for this round; the owner was asked nothing.
- The scanned text is the whole of `docs/openspec-flow.md` and, in `plugins/openspec/hooks/deliver-check.mjs`, `release-merge.mjs` and `delivery-row.mjs`, the comments only; string literals are not read.
- The two phrases are matched in any letter case, with either apostrophe, and across a line wrap.
- The roadmap conductor of ADR 0044 is the live reader the negative case keeps: `the conductor's tick` and `roadmap conductor reads` are not hits. Today `docs/openspec-flow.md` holds `by the conductor's tick (ADR 0044)`.
- One hit exists at the base: the comment above `planApprovalReason` in `deliver-check.mjs` names "the loop's, the checker's and the conductor's reason", and its only callers are `deliver-check.mjs` and `change-loop.mjs`. This change drops the removed reader from that comment.
- The changed comment is in a pack file, so the change carries a release note with a `devkit-openspec` patch.

## Acceptance criteria

- AC-1: A test fails, naming the file and the text around the hit, when `docs/openspec-flow.md` or a comment of one of the three scripts holds "the conductor's" or "conductor reads" naming a removed reader, a phrase wrapped over two lines included.
- AC-2: The same test passes on the text that names the roadmap conductor of ADR 0044.
- AC-3: The test passes on the repository's files, the stale comment of `deliver-check.mjs` corrected.
- AC-4: `scripts/test-map.json` selects the new test when any of the four scanned files changes.

## Out of scope

- Any change of behaviour of the three scripts.
- Other phrases about the removed conductor, other documents and other files.
