Verdict: approved
Commit: 8ff108a502ce79353a63d24a9e990e23683faa2c

## Spec review — tick-firing-in-another-folder

### Findings
- [nit] openspec/changes/tick-firing-in-another-folder/specs/roadmap-conductor/spec.md:6-11 vs openspec/specs/roadmap-conductor/spec.md:56-62 — The delta ADDS a requirement that overrides the last sentence of the baseline requirement 'An empty tick is refused before the model' ('Every other prompt, and any error, SHALL pass with no output') by a precedence clause, instead of MODIFYING that requirement; the baseline text stays contradictory after archive.
- [praise] plugins/openspec/hooks/tick-gate.mjs:112-119 — The code delivers exactly the delta: block only for an opted-in root outside its project (other project or no project), silent for a non-opted-in root, the D-33 and own-folder branches unchanged, log reason folder-mismatch; no behaviour beyond the spec.

In-scope specs: openspec/changes/tick-firing-in-another-folder/specs/roadmap-conductor/spec.md (delta), openspec/specs/roadmap-conductor/spec.md (baseline), docs/adr/0051-tick-firing-in-another-folder.md (accepted; amends ADR 0004 and 0044 decision 2), ADR 0004, ADR 0044.

### Coverage
| Requirement | Status |
|-------------|--------|
| A firing in another folder is refused naming both folders: Fired in another project's folder | covered (AC-1 tests; reason names cwd, root, /devkit roadmap, delete in the app) |
| ... Fired in a folder in no project | covered (AC-2, found null path, cwd from payload or process) |
| ... The envelope and the bare prompt | covered (AC-3 test over envelope, real firing, stored prompt) |
| ... A root that did not choose devkit | covered (AC-4; optedIn checked first, no log) |
| ... The block is logged | covered (AC-5; logDecision block / folder-mismatch) |
| ... The project's own folder and an unread task id | covered (AC-6 test; D-33 branch untouched) |
| An empty tick is refused before the model (baseline) | covered, its last sentence is superseded for this firing by the delta's precedence clause (see F1) |

Scope creep: none. The one-sentence doc edits in docs/openspec-flow.md and plugins/openspec/README.md are named in the requirements assumptions. The new ADR answers the earlier adr-reviewer finding (code contradicting ADRs 0004 and 0044 decision 2 without a record); it is accepted, so no recorded decision is bypassed. The unnumbered ADR is the release-note rule of ADR 0034. Two specs disagreeing: only the F1 wording, which the delta resolves explicitly.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
