Verdict: approved
Commit: 0366265c0d194b4def6903e54035ad2df2facd5d

## Spec review — refused-marker-bare-repo-test

In-scope specs: openspec/specs/change-delivery/spec.md (requirements "A commit the commit agent refused holds the delivery checker", "A stale refusal marker holds nothing"). Cross-cutting specs: none touched (no error contract, envelope or budget changes).

### Coverage
| Requirement | Status |
|-------------|--------|
| A commit the commit agent refused holds the delivery checker (marker in `<git common dir>/devkit-refused/` or `<git toplevel>/.claude/devkit-refused/`) | covered (a bare repo, which has no toplevel, now reads the common directory's folder; the `or` in the requirement allows it) |
| Scenario: A marker folder that cannot be listed | covered (unchanged: `refusalMarkers` still throws for either folder; the toplevel read is only skipped when there is no toplevel) |
| Scenario: No marker / An empty marker still holds / A refusal with no marker | covered (unchanged paths) |
| A stale refusal marker holds nothing | covered (tip and remote-ref logic untouched) |

### Findings
- [nit] The requirement text never says what a repository with no working tree does (the only text is "of the checkout judged"). The change resolves that silently in code in favour of the common directory marker, and T1/T2 pin it. The claim "no requirement text changes" holds: the behaviour fits the existing `or` wording, so skip_specs is defensible. A later spec pass could add a one-line bare-repository scenario; it is not needed to approve this change.

No scope creep: the code diff is limited to `refusedCommits` in deliver-check.mjs (two rev-parse calls, same outputs on a normal checkout) and tests T1/T2. No gap found.

### Summary
- 1 finding (0 scope creep, 0 gaps)
