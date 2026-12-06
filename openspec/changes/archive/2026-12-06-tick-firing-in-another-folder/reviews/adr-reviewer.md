Verdict: approved
Commit: 8ff108a502ce79353a63d24a9e990e23683faa2c

## ADR review — tick-firing-in-another-folder

### Findings
- [nit] docs/adr/0051-tick-firing-in-another-folder.md:106 — Last section is titled `## Alternatives`; accepted ADRs 0034 and 0044 use `## Alternatives considered`. Align the heading (still open from the prior round).
- [nit] openspec/changes/tick-firing-in-another-folder/design.md:84 (D-8) and proposal.md:39 — Both say the new ADR has status `proposed`; the record is now `accepted` (73f80ad7). The review reads these as claims about the code, so update them.

ADRs reviewed: ADR 0004 (`docs/adr/0004-devkit-per-project.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), and the accepted, unnumbered record `docs/adr/0051-tick-firing-in-another-folder.md`.

### Conformance
- The earlier unrecorded F1 (blocking, contradiction of ADR 0004's 2026-11-23 note) and F2 (important, contradiction of ADR 0044 decision 2) are answered by the new record. Its Amends lines name both passages and the premise of ADR 0044's Amends line that it records as disproved. The owner's acceptance is recorded in the Accepted-by line and judged as accepted.
- Decisions 1 to 3 of the record match `plugins/openspec/hooks/tick-gate.mjs` (`gate`). The mismatch check sits after the unread-task-id branch and before the run-file read. A root that did not choose devkit stays silent from any folder. The block logs `folder-mismatch`. The unread-task-id branch is unchanged.
- ADR 0004 and ADR 0044 are not edited, as the record says. The `Alternatives` table lists the rejected options, including keeping the silence, which satisfies the config rule on rejected alternatives.
- The unnumbered form is valid under ADR 0034 decisions 1 and 3: the change carries `release.md`, the file is `docs/adr/<slug>.md`, and the title is `# ADR [<slug>]`. The missing number is not reported.
- The sentences in `docs/openspec-flow.md` and `plugins/openspec/README.md` match the record. The suite was not run, as instructed. The results in `evidence.md` were not judged here.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
