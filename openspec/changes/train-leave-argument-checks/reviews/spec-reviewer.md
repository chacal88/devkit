Verdict: approved
Commit: b55309e670f19d3014490a4a087944cd20d29da2

## Spec review — train-leave-argument-checks

In-scope specs: openspec/specs/delivery-train/spec.md (Requirement "A bad request to take a pull request off is refused before anything is built", and its neighbour "A departure takes a boarded pull request off on the owner's request"); docs/adr/0045 decision 3 (the flags' contract). The change sets `skip_specs: true`; no spec delta.

Reviewed: `git diff origin/main...HEAD -- plugins` (plugins/openspec/hooks/train-loop.mjs `parseDepart`, `leaveProblem`; plugins/openspec/hooks/delivery-train-after.test.mjs T22 edit, T22a, T22b) against proposal.md, requirements.md, tasks.md, release.md. The base merge d4d3ed27 touches neither code file.

### Coverage
| Requirement | Status |
|-------------|--------|
| A bad request to take a pull request off is refused before anything is built — "A number given twice" | covered (command line already; exported `depart()` now refuses with the same text via `leaveProblem`, T22b) |
| A bad request ... — "A reason that would break the record" (empty reason) | covered (a `--why` followed by `--update`/`--lang`/`--leave`/`--why` is refused naming the pull request, never read as the reason, T22a) |
| A bad request ... — "An unpaired flag" (`--why` with no `--leave` before it) | covered (`--why --update` keeps `--why has no --leave before it`, T22a) |
| A bad request ... — "A number outside the boarded set", "A value that is not a pull request number", "Taking off an open train" | covered, unchanged (T22, T23) |
| A departure takes a boarded pull request off on the owner's request | covered, unchanged; a free reason starting with `--` (`--force-it`) still reaches the lock (T22a) |

### Findings
- [nit] Spec ambiguity left as is, stated in tasks.md 1.1: `--leave 12 --why` at the end of the arguments stays a usage error (exit 3, `request-unreadable`, "--why needs a value", not naming 12), while `--leave 12 --why --lang en` is now a `train-refused` (exit 2) naming `--leave 12`; T22's loop was reordered (`['--lang', 'en', ...args]`) to keep the first. Requirement "A bad request to take a pull request off is refused before anything is built", scenario "A reason that would break the record" says the refusal names the pull request; the trailing case does not. Out of this change's declared scope (non-goal "any other option check of depart"); a possible roadmap follow-up.

No scope creep: the new error text, the option list (`--update`, `--lang`, `--leave`, `--why`) and the "free `--` reason stays valid" rule are each in requirements.md's owner-confirmed assumptions and derive from the spec's "empty reason" / ADR 0045 decision 3. No open decision or ADR is contradicted.

### Summary
- 1 finding (0 scope creep, 0 gaps; 1 nit)
