Verdict: approved
Commit: 858b698c617207ee87bb4034206442319d441ba9

## ADR review — rewrite-citations-wrapped-adr

### Findings

ADR review — pass. No finding.

ADRs reviewed: ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`).

### Conformance
- ADR 0034: the citation form and the set of files rewritten are unchanged; the same citation is now also read when a line break follows the word. The number takes the slug's place only, a citation of an ADR not landed is still refused, and the release is stated in `release.md` with no version or ADR number written by hand.
- ADR 0040: in the delivered change's own folder the `- ADR:` lines are still put back as written, `release.md` stays outside the own-folder pathspec, only the change's own records are numbered there, and the number mask gives the wrapped form back with its break.
- ADR 0035: the span-by-span give-back writes back the recorded separator; the step record is unchanged.
- ADR 0025: the widened mask applies to both sides of a comparison; no rule on own files changes.
- ADR 0041: the new read in the still-cited check goes through `spawnGit` and `repoReader`; no production script spawns git outside the seam.
- No new ADR is needed: no record limits a citation to one line. No open-decisions log exists in the repository.

No test was run in this round; the runs saved in `proof/` and `evidence.md` were read.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
