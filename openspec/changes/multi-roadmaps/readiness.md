<!-- devkit-stage readiness result=failed attempt=1 commit=d3c10c3d67a1fe3725c4b7275eab3b1f1bfa2ed6 -->
# Readiness review: multi-roadmaps

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

`openspec validate multi-roadmaps --strict` passes. The base is current (`git merge-base --is-ancestor origin/main HEAD` exits 0). On the base, `python3 scripts/check.py`, `gen-catalog.py --check` and `gen-agents.mjs --check` pass, and `--own-files` selects no test file (12 own files). I did not run the whole suite. The `claude plugin validate .` gate was not run either.

## 2. Scope validation
Classification: correct. The proposal, the four spec deltas, the design and the tasks agree. The non-goals (no board per roadmap, no train tick resolution for named roadmaps, CompozyOS stays on the default roadmap) are explicit.

## 3. Proposal review
No findings. `release.md` is present and well formed (`packs:` with `devkit-openspec: minor`, a `##` title and a body). No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers the record. `decisions.md` lists `docs/adr/multi-roadmaps.md` unnumbered.

## 4. Design review
Claims re-derived against the code at the plan base. Every anchor I opened is true:
- `readRoadmap` (`guard.mjs:1496`) and `parseRoadmap` (`:1506`), and the `after:` filter at `:1517`, which drops `alpha/x` as stated.
- `roadmapRunOf` (`guard.mjs:1302`) and its marker regex (`(\d{1,2}|stop)`).
- `runFilePath` (`run-file.mjs:23`) and the lock at `roadmap-loop.mjs:687`.
- The 14 `runFilePath(` callers in `roadmap-loop.mjs`, plus `change-loop.mjs:1700,2097,2575` and `status-line.mjs:139`. This is the complete set of non-test callers.
- `parseWord` and `parseRunInput` (`:83`, `:93`).
- `isArchiveRecord` (`deliver-check.mjs:1646`), `roadmapFacts` (`:1756`) and the train's `allowed` (`:3648`).
- `tickedAt` and the round mode (`conduct-check.mjs:40-43`, `:748-755`).
- The `argument-hint` pin (`guard.test.mjs:2034`), `SAMPLE` (`change-loop.test.mjs:74`) and the guidance line (`openspec/config.yaml:75`, `templates/config.yaml:69`).
- The `test-map.json` keys the design names exist (`guard.mjs`, `run-file.mjs`, `status-line.mjs`, `roadmap-loop-fixtures.mjs`, `ship-change/SKILL.md`).

Failed or weak:
- Round label charset (see finding 1).
- Wrong task references (see finding 3).

## 5. Specs review
All scenarios use WHEN/THEN, and the four capabilities are covered. Every reply row of D-4 and every `unresolved` reason of D-8 has a scenario, except the one in finding 2.

## 6. Tasks review
Ordered by dependency. Each phase has a test task before its code tasks, and each ends with a gate that names `--own-files` and `check.py`. AC to task mapping is complete (AC-1 to AC-14). Test-map edits are in task 2.1. The only fault is the stale cross-references in the design's test table (finding 3).

## 7. Omission detection
- Parsers: the edge input (unclosed `after:`, empty file, unreadable file) is decided in D-2.
- Rollback: decided (Migration Plan).
- The mismatch between the two label grammars (finding 1) is the one undecided parser edge.

## 8. Execution risks (top 5 failures)
1. A round whose label has a character outside `[\w.-]`, such as `Round 2/3:`. Cause: finding 1. Impact: the run line is not read, so the session is not locked. Prevention: one shared charset.
2. A forgotten `--roadmap` on `next`. Cause: R-3. Impact: wrong run. Prevention: D-6 refusal, which needs its scenario (finding 2).
3. A run-file reader missed in D-3. Prevention: the grep in 3.4. This plan covers it.
4. Drift of a default-run output. Prevention: the byte-for-byte test in 4.1.
5. Test-map conflict with the sibling `test-map-hub-links`. Prevention: 1.1.

## 9. Mandatory fixes before implementation
- [ ] High — `design.md` D-1 `roundLabelOf` (`/^Round\s+([^\s:]+)\s*:/i`) against D-5 (`round ([a-z0-9][\w.-]*)`) and D-4 rule 3 — any non-space non-colon label is accepted, but the run line only carries `[a-z0-9][\w.-]*`. For `## Round 2/3: x` or `Round é:`, the printed line `devkit-roadmap: alpha round 2/3 1` does not match `roadmapRunOf`, so the session is not recorded as a run and the stop lock is silently off. Smallest correction: give D-1 and D-5 one charset (for example `[a-z0-9][\w.-]*` in `roundLabelOf`; a round title outside it has no label and `round <k>` answers `roadmap-round-unknown`). Add one case to task 2.1 for `Round 2/3: x` (null label).
- [ ] Medium — `design.md` D-6, `specs/roadmap-coordination/spec.md` — the refusal when `--roadmap` is absent and the session's record names a named run (usage error, exit 3), and the usage error for an unknown roadmap or label on `next`, `check` and `hold`, are outcomes with no spec scenario. The task 4.1 tests need a requirement to trace to. Smallest correction: add a scenario to "Each roadmap's run keeps its own bookkeeping" or the command requirement: WHEN `next` runs without `--roadmap` in a session recorded on `alpha`, THEN it exits 3 naming the flag and writes nothing. Add the scenario for the unknown name or label too.
- [ ] Medium — `design.md:302` ("changed by task 6.1") and `design.md:317` ("read by task 5.4") — `tasks.md` has no task 5.4, and the `guard.test.mjs:2034` pin is edited by 7.1 (6.1 is the delivery tests). The 6.4 reads of the template assertions are the task that greps those files. Smallest correction: change these to 7.1 and 6.4, as the plan's own CLAUDE.md rule asks for claims true at the commit that ships them.

## 10. Optional improvements (within scope)
- [ ] The D-9 text could name the test that proves that the places of a `places: run` claim are per run (the `placeChange` `total` at `change-loop.mjs:2575`). AC-6 is worded for a `machines` setting, so a `run` claim is not in conflict.

## 11. Explicitly out of scope
- [ ] Train tick resolution for named roadmaps and `split-roadmaps` ids across roadmaps (proposal Non-goals, R-4, R-6).

## 12. Mandatory review questions
1. Objectively defined: yes. The requirements and 14 ACs are clear.
2. Measurable: yes. Each AC has a task and a test or real-run case.
3. Error behaviors: defined except the D-6 refusal scenario (finding 2).
4. Edge cases: covered, except the label charset (finding 1).
5. Dependencies: clear (ADRs, sibling `test-map-hub-links`).
6. Contracts: defined in D-1 to D-13.
7. Two developers differ: only on the label charset.
8. Implicit decisions: the label grammar.
9. Tasks deliver the outcome: yes.
10. Discovered too late: a locked-out session on an unusual round label (finding 1).

## 13. Final conclusion
- Can we start? Not yet. Three narrow plan edits are needed, with no scope change.
- What must be fixed? The findings in section 9.
- Main risk if ignored? A named or round run whose lock silently does not hold.
