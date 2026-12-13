Verdict: rejected
Commit: 2b54a1f4488f1fe0a62913cb1a7773ce70421488

## Spec review — load-and-machines-stale-texts

### Findings
- [blocking] openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md:5-10,40-42 — Two specs disagree: this delta of "The run's session orders each item once, when it is ready" still says at most once ("Ordered once" unconditional), while unsent-order-redo (in train 141, not archived; its delta of the same requirement and the code at HEAD) gives an untaken order again after 30 minutes; on a scratch copy, archiving it first and this change second drops that exception from the canonical spec, and the reverse order restores "the owner may say to start anyway" (undoes AC-5); the plan does not mention it, so this delta must carry the other's text and be archived after it, unless the owner decides otherwise.
- [nit] openspec/changes/load-and-machines-stale-texts/evidence.md (AC-2 row); plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:945-950 — The AC-2 row says `sessions T-19` proves the `conduct` line at the limit, but that test runs load 95 with limit 80; no test of this change pins the new line at load equal to the limit, which AC-2 ("at or above") names (the code does hold there: `orderReady` needs load < limit).
- [nit] openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md:7-8,26; openspec/specs/roadmap-coordination/spec.md ("The owner can start held changes anyway") — The kept wording ("or the owner said to start anyway", "the owner did not say to start anyway", "the changes held at that moment") reads as if start anyway could order a not-yet-ordered item, which `recordStartAnyway` never does and the new troubleshooting row denies; pre-existing and declared out of scope, a follow-up at most.

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/specs/roadmap-coordination/spec.md, and the change delta openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md. The two canonical files were not read end to end: the passages on ordering, the load hold, start anyway, the CompozyOS run and the machines setting were read, and the rest was searched for load, start-anyway and machines wording.

### Coverage
| Requirement | Status |
|-------------|--------|
| roadmap-conductor: The run's session orders each item once, when it is ready (scenario "The machine loaded") | partial (scenario delivered and tested; the delta's requirement text is stale against unsent-order-redo, F1) |
| roadmap-coordination: Starts are held while the machine is loaded ("Loaded with nothing open") | covered (unchanged: the `next` decision keeps `roadmap-held`) |
| roadmap-coordination: The owner can start held changes anyway | covered (unchanged; wording note F3) |
| roadmap-coordination: On the CompozyOS driver the roadmap runs in CompozyOS ("A loaded machine") | covered (condition unchanged; new line text) |
| roadmap-coordination: The person's machines setting | covered (description only) |
| AC-1 machines description | covered |
| AC-2 held line with no offer, `conduct` and `compozy-tick` | covered (F2 on the at-limit proof) |
| AC-3 `next` line unchanged | covered |
| AC-4 troubleshooting row | covered |
| AC-5 scenario no longer requires the offer | covered in the delta; at risk at archive (F1) |

### Scope
No scope creep found: the product diff is two message lines, two caller lines, one setting description and one docs row, plus their tests, each traced to an acceptance criterion. No ADR contradiction was found.

### Summary
- 3 findings (1 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
