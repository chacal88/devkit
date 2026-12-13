Verdict: rejected
Commit: 747adca9971c0ca58ba246282357b9174a4bf138

## Quality review — ship-change-skill-reader-map (round 1)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:136 — An exported helper that reads the skill through an unexported module constant (`const SKILL = join(..., 'skills', 'ship-change', 'SKILL.md'); export const shipText = () => readFileSync(SKILL)`) or that is exported by a list (`export { shipText };`) is silently not found (probed: both return []), and neither shape is among the limits in the comment at lines 133-135 or in proposal.md (AC-1, AC-4) - fix: treat a top-level unexported statement that holds a read form as a carrier whose name, referenced by an exported helper, makes it a reader, and add a fixture row for it (or, if it stays out of reach, state both shapes in the comment and in the proposal's Limit item)
- [important] plugins/openspec/hooks/guard.test.mjs:2913 — Declared variants have no test: the `resolve(` arm of INLINE_ROOT_JOIN (removing it gives the same result on the tree, and no T-4 case uses it), and the `function*` and `export let` arms of EXPORTED_HELPER (test-map-documents.test.mjs:117; HELPER_MODULES has neither), so deleting any of the three keeps the suite green - fix: add one `resolve(..'..','..','..', 'openspec', 'config.yaml')` case to T-4a and one `export let` and one `export function*` reader to HELPER_MODULES
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:116 — A statement runs up to the next declaration line, so a doc comment above the next declaration that names the skill path or calls `shipSkill()` is attributed to the previous export (probed: `export const put` becomes a helper), and every test calling `put(` then turns red with a misleading message - fix: drop whole-line `//` comments from each statement before matching
- [nit] plugins/openspec/hooks/guard.test.mjs:2911 — Static, non-run-time reads are not seen and not listed in the limits: inline `new URL('../../../openspec/config.yaml', import.meta.url)`, `resolve(REPO_ROOT, ...)`, a `${REPO_ROOT}/openspec/...` template and `join(HERE, '../../..', ...)` (probed: all return {}; no such reader found on the tree by grep) - fix: name these forms in the Limits line
- [nit] plugins/openspec/hooks/guard.test.mjs:2922 — liveDocumentReads repeats the closure, roots and readers walk of liveReaders, and LIVE_DOCUMENT is a second definition of a live read next to readsLiveDocument, so the two guards can drift - fix: note both in the retro cleanup the plan already names
- [praise] plugins/openspec/hooks/guard.test.mjs:2937 — One pattern per prefix, with the reason in a comment, so a test with no prefix reads nothing instead of matching every bare document string through an empty alternation
- [praise] openspec/changes/ship-change-skill-reader-map/proof/mutations-phase1.txt:67 — The mutations run against the real tree as well as synthetic strings (MA-6, MM-2 to MM-4), and the red run on the base map names exactly the four missing readers

### Summary
- 5 findings (0 blocking, 2 important, 3 nit) + 2 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
