Verdict: approved
Commit: 1fd1adfe48e6ab1658c0b721cab3b497aed5dae3

## Spec review — kit-manifest-stale-digest

### Findings
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs (main, success line) — The success output adds a line '.compozy/: N files match kit-manifest.json and M agents match their templates' that no scenario asks for; scenario 'This repository as merged' only requires exit 0 (and a test pins the line). Harmless, but add it to the spec or drop it.

In-scope specs: openspec/changes/kit-manifest-stale-digest/specs/compozy-kit-setup/spec.md (ADDED requirement), openspec/specs/compozy-kit-setup/spec.md (baseline, including 'The kit's agents are generated from the Claude agents').

### Coverage
| Requirement | Status |
|---|---|
| The agents' check holds the installed kit to its manifest and templates | covered (all 7 scenarios have a test: stale digest, missing file, differing agent, missing agent or entry, repair repairs, no .compozy/, this repository) |

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
