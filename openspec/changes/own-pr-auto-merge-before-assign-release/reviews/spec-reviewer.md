Verdict: rejected
Commit: 9a858b9254aec6f892d693695043ada72b1b2328

## Spec review — own-pr-auto-merge-before-assign-release

### Findings
- [important] plugins/openspec/hooks/guard.mjs:1320 — Gap between spec and code: a head with no merge base with origin/<base> (a shallow clone) is refused before the guard knows whether it holds any release.md, with a reason that names no change; only tasks.md H-2 step 7 states it, while the spec says the reason SHALL name the change, lists four unreadable inputs, and says a head with no noted change is not refused. Add the case to the spec delta or drop it.
- [important] plugins/openspec/hooks/guard.mjs:1243 — Partial coverage of 'reads only the words of the merge command': attached or clustered short options are misread (confirmed with prMergeCall: '-R=o/r' and '-Ro/r' give repo null, so the local repository's pull request is judged; '--auto -dR o/r' gives selector 'o/r'; '--auto -st ""' gives selector '""', which refuses even an assigned and current release as unreadable).
- [nit] plugins/openspec/hooks/guard.mjs:1327 — The 'load' refusal (deliver-check.mjs cannot be loaded) is in tasks.md H-2 but not among the spec's four unreadable inputs; it fails closed like the train-record check, so the spec list could name it.
- [nit] plugins/openspec/hooks/guard.mjs:1206 — 'gh pr -R o/r merge 7' is not recognised (prMergeCall returns null), so that spelling of the merge is not judged and the spec's declared limits do not mention it.
- [nit] plugins/openspec/hooks/guard.mjs:1261 — Each segment is cut before every 'gh pr merge', so one written inside a comment ('git status # then gh pr merge 8') is judged as a merge call and can refuse a command that runs no merge.
- [nit] plugins/openspec/hooks/guard-pr-merge.test.mjs:343 — Scenario 'The pull request view failed' includes a variable or quoted selector exiting 2, but it is proven only on prMergeCall's 'unreadable' field; no test reaches the refusal in releaseMergeProblem or the hook with such a selector.

In-scope specs: openspec/changes/own-pr-auto-merge-before-assign-release/specs/change-delivery/spec.md, openspec/specs/change-delivery/spec.md (release note, release step and assign-release requirements), openspec/specs/delivery-train/spec.md (auto-merge off and direct merge requirements), openspec/specs/shell-writes/spec.md (crash of the shell hook). The canonical specs were read in the sections named, not end to end. Paired tech spec: none (devkit-lite; the how is tasks.md H-1 to H-8).

### Coverage
| Requirement | Status |
|-------------|--------|
| A change's pull request merges through the shell only with its release assigned and current | covered |
| The merges the release rule leaves alone | covered (see F1 for the no-merge-base edge) |
| The release rule reads only the words of the merge command | partial (F2, F5) |
| A merge named from any checkout is judged by the pull request's head | covered |
| An input the release rule cannot read refuses the merge, naming the input | covered (F6: one variant proven only at unit level) |

### Cross-checks
- No disagreement found between the delta and the canonical specs read. In a train project the loop never answers enable-auto-merge for a change's own pull request (it answers boarded), and the train's own merge commands pass the rule.
- ADR 0018 and ADR 0058 are cited consistently with their decision text; no open decision is presupposed.
- No file outside the plan's list changed; the release note declares devkit-openspec: patch with no version or CHANGELOG edit.
- No test or suite was run by this review; test results are read from proof/.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
