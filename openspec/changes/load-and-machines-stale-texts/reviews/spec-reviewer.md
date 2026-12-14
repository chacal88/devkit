Verdict: approved
Commit: 735b00e7c793759d25f6192b978615fb8addf25c

## Spec review — load-and-machines-stale-texts

### Findings
- [blocking] openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md:5-10,40-42 — Two specs disagree: this delta of "The run's session orders each item once, when it is ready" still said at most once, while unsent-order-redo (then not archived) and the code give an untaken order again after 30 minutes, so archiving would drop that exception or restore the offer to start anyway. · fixed in c164a2a367e405f2b34a33718e5df077d6cd47f9
- [nit] openspec/changes/load-and-machines-stale-texts/evidence.md (AC-2 row); plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:939-949 — The AC-2 row said `sessions T-19` proves the `conduct` line at the limit, but that test ran load 95 with limit 80, so no test pinned the new line at load equal to the limit. · fixed in d45d1228b6d539b228fd10c761929e8b99939fdf
- [nit] openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md (requirement text and scenario "The machine loaded", WHEN); openspec/specs/roadmap-coordination/spec.md ("The owner can… — The kept wording ("or the owner said to start anyway", "the owner did not say to start anyway", "the changes held at that moment") reads as if start anyway could order a not-yet-ordered item, which the troubleshooting row now denies; pre-existing and declared out of scope, a follow-up at most.

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/specs/roadmap-coordination/spec.md (both read end to end), and the change delta openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md.

### Coverage
| Requirement | Status |
|-------------|--------|
| roadmap-conductor: The run's session orders each item once, when it is ready (scenario "The machine loaded") | covered (the delta differs from the canonical requirement only in that THEN; code and tests match it) |
| roadmap-conductor: An order no session took up is given again after 30 minutes | covered (unchanged; the delta keeps the exception) |
| roadmap-coordination: Starts are held while the machine is loaded ("Loaded with nothing open") | covered (unchanged: the `next` decision keeps `roadmap-held`) |
| roadmap-coordination: The owner can start held changes anyway | covered (unchanged; wording note F3) |
| roadmap-coordination: On the CompozyOS driver the roadmap runs in CompozyOS ("A loaded machine") | covered (condition unchanged; new line text) |
| roadmap-coordination: The person's machines setting | covered (description only) |
| AC-1 machines description | covered |
| AC-2 held line with no offer, `conduct` and `compozy-tick`, en and pt-BR | covered (`conduct` at the limit now tested) |
| AC-3 `next` line unchanged | covered |
| AC-4 troubleshooting row | covered |
| AC-5 scenario no longer requires the offer | covered |

### Scope
No scope creep found: the product diff is two message lines, two caller lines, one setting description and one docs row, plus their tests, each traced to an acceptance criterion. The reworded line promises a start only on a later look with the load below the limit, which agrees with the delta's THEN and with "The load." of docs/openspec-flow.md. No recorded decision is bypassed.

### Summary
- 3 findings (1 blocking, 0 important, 2 nit) + 0 praise; open: F3; fixed: F1, F2; refuted: none
