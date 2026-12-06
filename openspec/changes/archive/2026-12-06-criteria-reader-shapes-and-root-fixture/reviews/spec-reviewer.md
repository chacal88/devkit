Verdict: approved
Commit: cdf2a445e08e86a84c0078a8b1a6e33fa2395a6f

## Spec review — criteria-reader-shapes-and-root-fixture

In-scope specs: openspec/specs/change-delivery/spec.md (requirement "The acceptance criteria are read from the section's list items"), openspec/specs/roadmap-coordination/spec.md (requirement "Changes outside the roadmap are left alone"; scenarios on an unreadable action), openspec/specs/test-suite/spec.md (no touched behavior). The change has no spec delta (skip_specs); the baseline is read-only here.

### Coverage
| Requirement | Status |
|-------------|--------|
| requirements.md AC-1: test shows `criteriaIds` ignoring a numbered item, an indented item and a table row outside any fence, and reading a real item | covered (new test in `deliver-check-items.test.mjs`, one assertion per shape plus the real item and the four lines together) |
| requirements.md AC-2: unreadable-action fixture holds for a root runner | covered (`chmod 000` replaced by a directory named `.openspec.yaml`; the four assertions unchanged; root run recorded in `proof/root-run.txt`) |
| change-delivery: The acceptance criteria are read from the section's list items, scenario "Lines that are not criteria" (table row) and "The forms of a criterion" | covered (the new test pins the numbered and indented shapes the requirement's `- `/`* ` line start excludes, and the table row of the scenario; `deliver-check.mjs` untouched) |
| roadmap-coordination: Changes outside the roadmap are left alone (unreadable action stays outside the roadmap) | covered (same four assertions, now independent of uid) |

### Findings
- [nit] `proof/root-run.txt` does not name the two docker commands or how the base version of the test reached the container, and holds a `fatal: not a git repository: (null)` line before the runs. The outcome lines (`id -u: 0`, base `not ok`, edited `ok`) carry AC-2, but the run cannot be replayed from the file. The change's evidence.md already lists this as an open item for the owner.
- [nit] The numbered and indented shapes are not stated in the canonical spec's scenarios (only the table row and the prose line are); the test pins them from the requirement's "starts with `- ` or `* `" wording. No spec ambiguity is resolved silently, so no action is needed; a later spec edit could add them to "Lines that are not criteria".

No scope creep: the diff touches two test files and the change's own folder; `deliver-check.mjs`, the board code and `scripts/test-map.json` are unchanged, as requirements.md "Out of scope" asks.

### Summary
- 2 findings (0 scope creep, 0 gaps), both nits
