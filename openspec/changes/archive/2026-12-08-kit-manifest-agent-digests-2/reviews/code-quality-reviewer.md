Verdict: approved
Commit: 3b4583f6394b1cf92b0ef691626264e6bde2ec19

## Quality review — kit-manifest-agent-digests-2 (round 1)

### Findings
- [praise] plugins/compozy/kit/scripts/gen-agents.mjs:236-283 — refreshInstalledAgents is a single owner with a three-way decision (absent, equals recorded digest or template, edited), leaves edited files untouched, and rewrites the manifest only on change; the --check path is untouched.
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs:17 — The header comment line now runs past the file's wrap width (the Exit 2 sentence was appended to a longer line); re-wrap.
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs:280 — On change the manifest is re-serialized as pretty JSON with sorted keys, which drops a compact input's layout; it matches the installer's format (install-kit.mjs:185), so acceptable, and the no-change case keeps bytes (test case d).


### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F2, F3; fixed: none; refuted: none
