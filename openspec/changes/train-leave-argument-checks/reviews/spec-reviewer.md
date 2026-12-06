Verdict: approved
Commit: 2af57c94a048ece7cf33ffe839cc47bc9a9180a5

## Spec review — train-leave-argument-checks (round 2)

In-scope specs: openspec/specs/delivery-train/spec.md (Requirement "A bad request to take a pull request off is refused before anything is built", and its neighbour "A departure takes a boarded pull request off on the owner's request"); docs/adr/0045 decision 3. The change sets `skip_specs: true`; no spec delta.

Re-review scope: `git diff b55309e6..HEAD -- plugins` is one comment line in `parseDepart` (plugins/openspec/hooks/train-loop.mjs:1005); the rest is review files and gate-2 evidence. No behaviour changed since round 1.

### Coverage
| Requirement | Status |
|-------------|--------|
| A bad request ... — "A number given twice" | covered |
| A bad request ... — "A reason that would break the record" | covered |
| A bad request ... — "An unpaired flag" | covered |
| A bad request ... — "A number outside the boarded set", "A value that is not a pull request number", "Taking off an open train" | covered, unchanged |
| A departure takes a boarded pull request off on the owner's request | covered, unchanged |

### Findings
- [nit] Round 1 nit still open, out of this change's declared scope: `--leave 12 --why` at the end stays a usage error that does not name 12 (tasks.md 1.1). Possible roadmap follow-up.

The comment added names the new refusal and matches the code's behaviour and requirements.md. No scope creep, no gaps.

### Summary
- 1 finding (0 scope creep, 0 gaps; 1 nit)
