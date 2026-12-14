Verdict: rejected
Commit: 35ba5682d5de713d40d6704a012c7a45dd7af411

## Spec review — guard-other-modes-crash

### Findings
- [important] plugins/openspec/hooks/guard.mjs:913-921 — Partial: delta change-delivery, "Words that merge nothing are not judged as a merge" (a merge after `;` or a backtick SHALL still be judged): `withoutComments` takes a `#` inside backticks or `${ }` for a comment to the end of the line, so ``echo `date # now`; gh pr merge 7``, ``x=`a # b` && gh pr merge 7`` and `echo ${x:- #}; gh pr merge 7` yield no merge call (probed), while bash runs what follows; the base had no comment removal and judged them. The requirement's "to the end of its line" does not say what a `#` inside a substitution or an expansion does, and the change settled it silently (the destination rule does treat those groups).
- [important] plugins/openspec/hooks/guard.mjs:1336-1355 — Partial: delta change-delivery, "The release rule reads the repository wherever the merge command names it" (inline `GH_REPO=` before `gh` in the same simple command) and "Words that merge nothing" (a simple command that starts with `echo`/`printf`): `commandBefore` takes a shell keyword or `{` as the command's first word, so after `then` or `{` the `GH_REPO` is not read (`if true; then GH_REPO=o/r gh pr merge 7; fi` gives repo null, probed) and `then echo gh pr merge 7` is still judged.
- [nit] plugins/openspec/hooks/guard.mjs:1355 — Partial: delta change-delivery, "Words that merge nothing": `echo >&2 gh pr merge 7` and `echo 2>&1 gh pr merge 7` are still judged, because the `&` of the redirection is read as a command separator (probed); it errs towards refusal.
- [nit] plugins/openspec/hooks/guard.mjs:924 — Ambiguity: delta shell-writes, "The destination of a copy, move or in-place edit" ("A line ending in `\` SHALL be one line with the next"): `joinContinued` also joins a line ending in an escaped `\\`, which the shell does not continue, so for `printf a\\` followed by the line `cp c src/d.js` no destination is judged (probed; `cp c src/d.js` alone is).
- [nit] openspec/changes/guard-other-modes-crash/specs/change-stages/spec.md:6-31 — The MODIFIED "The product-code gate looks at the sibling worktrees" (and its scenario "A sibling's change before its plan approval") refuses unconditionally, while the ADDED "A checkout on its own archive branch is not held by a sibling's change" says SHALL NOT refuse; the modified text does not name the exception, so the merged canonical spec holds two SHALLs that read as opposed.
- [nit] openspec/changes/guard-other-modes-crash/release.md:25 — The note says `docs/openspec-flow.md` had two links to ADR 0058 repaired (proposal.md says the same), but the base had one broken one (`ADR 0058(adr/...)` in "Where the hooks act"); the Troubleshooting row's link was already well formed. The sentence goes into the changelog as written.

In-scope specs: openspec/changes/guard-other-modes-crash/specs/{change-delivery,change-stages,coordination-locks,shell-writes}/spec.md; canonical openspec/specs/{change-delivery,change-stages,coordination-locks,shell-writes}/spec.md. Cross-checked: ADR `guard-edit-agent-crash-fails-closed` (on the branch), proposal.md, requirements.md (AC-1 to AC-11), tasks.md, docs/openspec-flow.md, evidence.md and proof/.

### Coverage
| Requirement | Status |
|-------------|--------|
| The release rule reads the repository wherever the merge command names it (AC-4) | partial (F2) |
| Words that merge nothing are not judged as a merge (AC-5) | partial (F1, F2, F3); the listed inputs of its scenarios are tested |
| A remote in the short SSH form or with a trailing slash names its repository (AC-6) | covered |
| All pull request views of one command share one bound (AC-7) | covered |
| The product-code gate looks at the sibling worktrees, modified (AC-2) | covered |
| A checkout on its own archive branch is not held by a sibling's change (AC-3) | covered |
| A crash of the edit hook blocks the write where devkit is adopted or adoption cannot be told (AC-8) | covered |
| A crash of the hand-off hook blocks the hand-off where devkit is adopted or adoption cannot be told (AC-9) | covered |
| A failure of the ask hook lets the question through (AC-10) | covered |
| The destination of a copy, move or in-place edit is the last of the command's own words (AC-1) | covered (edge in F4) |
| The decision record (AC-11) | covered: accepted, one `Accepted by:` line, rule for `edit` and `agent`, `ask` open, ADR 0011 reads kept |
| Canonical release-rule requirements (words of the merge command, merges left alone, other repository, unreadable input) | preserved |
| Canonical shell-writes crash and patch requirements | preserved |

### Notes
- Scope creep: none found. The export of `boundedGhRunner` and its injected `spawn`/`now` are a test seam for AC-7; `guard.mjs` is the only product code file in the diff.
- Recorded decisions: ADR 0004, 0011 and 0058 are applied, not contradicted. coordination-locks "A lock never traps a session" enumerates the failed reads that allow the action; the new hand-off crash rule is outside that list, and the ADR states the trade-off.
- Proof: read from proof/ and evidence.md; no test or suite was run. The gate ran with `TMPDIR=/var/tmp/d` instead of the literal of task 1.9, which evidence.md states. The behaviours of F1 to F4 were probed by calling the guard's functions, from a copy or an import, with scripts in the session scratchpad.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
