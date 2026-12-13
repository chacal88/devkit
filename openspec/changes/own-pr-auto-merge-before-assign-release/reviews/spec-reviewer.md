Verdict: approved
Commit: 393015f831d2b0a07593f7d2e96f9e54f68a674f

## Spec review — own-pr-auto-merge-before-assign-release

### Findings
- [important] plugins/openspec/hooks/guard.mjs:1351 — Gap between spec and code: a head with no merge base with origin/<base> (a shallow clone) is refused before the guard knows whether it holds any release.md, with a reason that names no change; only tasks.md H-2 step 7 states it, while the spec says the reason SHALL name the change, lists four unreadable inputs, and says a head with no noted change is not refused. Add the case to the spec delta or drop it. · fixed in 36655cdb
- [important] plugins/openspec/hooks/guard.mjs:1235 — Partial coverage of 'reads only the words of the merge command': attached or clustered short options are misread ('-R=o/r' and '-Ro/r' give repo null, '--auto -dR o/r' gives selector 'o/r', '--auto -st ""' gives selector '""'). · fixed in 8c251284
- [nit] plugins/openspec/hooks/guard.mjs:1360 — The 'load' refusal (deliver-check.mjs cannot be loaded) is in tasks.md H-2 but not among the spec's unreadable inputs; it fails closed like the train-record check, so the spec list could name it.
- [nit] plugins/openspec/hooks/guard.mjs:1206 — 'gh pr -R o/r merge 7' is not recognised (prMergeCall returns null), so that spelling of the merge is not judged and the spec's declared limits do not mention it.
- [nit] plugins/openspec/hooks/guard.mjs:1273 — Each segment is cut before every 'gh pr merge', so one written inside a comment ('git status # then gh pr merge 8') is judged as a merge call and can refuse a command that runs no merge.
- [nit] plugins/openspec/hooks/guard-pr-merge.test.mjs:678 — Scenario 'The pull request view failed' includes a variable or quoted selector exiting 2, but it was proven only on prMergeCall's 'unreadable' field, with no test reaching the refusal through the hook. · fixed in 005bbdee
- [nit] plugins/openspec/hooks/guard.mjs, REMOTE_URL and namesAnotherRepository — The spec skips only a URL whose owner and name no remote names, but REMOTE_URL reads just 'git@', ssh:// and https:// forms (stated in tasks.md H-2 only): a remote such as 'org-123@github.com:o/r' beside another readable remote is not counted, so that repository's own pull request is left unjudged.

In-scope specs: openspec/changes/own-pr-auto-merge-before-assign-release/specs/change-delivery/spec.md (read in full), openspec/specs/change-delivery/spec.md, openspec/specs/delivery-train/spec.md, openspec/specs/shell-writes/spec.md. In this round the three canonical specs were only searched for the merge, delivery and boarding terms; they were not re-read. Paired tech spec: none (devkit-lite; the how is tasks.md H-1 to H-8).

### Coverage
| Requirement | Status |
|-------------|--------|
| A change's pull request merges through the shell only with its release assigned and current | covered |
| The merges the release rule leaves alone | covered |
| A delivered change and another repository's pull request are not judged | covered (F7: remote forms) |
| The release rule reads only the words of the merge command | covered (F4, F5) |
| A merge named from any checkout is judged by the pull request's head | covered |
| An input the release rule cannot read refuses the merge, naming the input | covered (F3) |

### Scope of this round
- Re-checked: the six findings of round 1 (Commit 9a858b92) and the change's own lines since then. What the merge of origin/main brought was not reviewed.
- The revised behaviour (delivered changes and other repositories not judged, owner and name compared without the host, short options, the train reason, no merge base) has a requirement or scenario in the spec delta, code and a test. No scope creep found.
- No disagreement found between the delta and the canonical lines searched. No open decision is presupposed.
- No test or suite was run by this review; test results are read from proof/ and evidence.md.

### Summary
- 7 findings (0 blocking, 2 important, 5 nit) + 0 praise; open: F3, F4, F5, F7; fixed: F1, F2, F6; refuted: none
