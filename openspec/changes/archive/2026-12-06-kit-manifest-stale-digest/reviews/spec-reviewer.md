Verdict: approved
Commit: df0652286cfaf89f815d1573d04c656ba9f4da5e

## Spec review — kit-manifest-stale-digest

### Findings
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs:259 — The success line '.compozy/: N files match kit-manifest.json and M agents match their templates' is asked by no scenario; add it to the spec or drop it.

In-scope specs: openspec/changes/kit-manifest-stale-digest/specs/compozy-kit-setup/spec.md (ADDED requirement), openspec/specs/compozy-kit-setup/spec.md (baseline).

### Coverage
| Requirement | Status |
|---|---|
| The agents' check holds the installed kit to its manifest and templates | covered (7 scenarios; the check exits 0 on this repository after the merge, 28 files and 21 agents match) |

The round's own commits: .compozy/kit-manifest.json is regenerated to the merged templates (pack 0.8.2, four digests), which is the 'This repository as merged' scenario; copyOfKit() in the test starts its copies consistent, which adds no behaviour beyond the spec. No scope creep, no gap.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
