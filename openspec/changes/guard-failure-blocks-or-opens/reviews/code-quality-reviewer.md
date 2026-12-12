Verdict: approved
Commit: de3a1b746d341535a16cbd346553e0df7d3d1d77

## Quality review — guard-failure-blocks-or-opens (round 1)

### Findings
- [nit] plugins/openspec/hooks/guard.test.mjs:3306 — The comment cites `ADR guard-bash-crash-fails-closed` without brackets, and rewriteCitations (deliver-check.mjs:2597) rewrites only `ADR [slug]` and `slug.md`, so it keeps the slug after the ADR is numbered (ADR 0034 decision 3 form); fix: write `ADR [guard-bash-crash-fails-closed]`.
- [nit] docs/openspec-flow.md:820 — The Troubleshooting symptom says `Every shell command refused`, but a defect that throws only on some command shapes refuses only those, so that reader may not match the row; fix: `A shell command (or every one) refused with ...`.
- [nit] openspec/changes/guard-failure-blocks-or-opens/approval.md:8 — `Owner's words` holds the session's truncated re-record note instead of the owner's `aceito`, although the ADR points to this file for the acceptance; requirements.md (Plan approval, in full) keeps the words, so only the record is misleading.
- [praise] plugins/openspec/hooks/guard.mjs:2480-2487 — bashCrashExit reuses findRoot and optedIn, the same adoption test guardBash makes, treats a throw as untold, and `input?.cwd` covers a `null` payload; reading stdin once before the chain lets the catch judge the same payload.
- [praise] openspec/changes/guard-failure-blocks-or-opens/proof/mutation-m1.txt — Eight mutations pin both directions of the verdict (block and let run), each with the named tests that turn red and a restore checksum.

### Justification
The code change is small and correct for the paths the spec names: a synchronous throw and an awaited rejection both reach the one catch, a normal refusal still exits inside the chain through `block`, and `bashCrashExit` cannot throw. Nothing found changes behaviour or contradicts the plan; the open items are wording and record nits.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F1, F2, F3; fixed: none; refuted: none
