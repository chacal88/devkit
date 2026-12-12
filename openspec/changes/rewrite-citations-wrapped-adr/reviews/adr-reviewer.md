Verdict: approved
Commit: 59a14e97ff3f3840991f133cf967c302650261e9

## ADR review — rewrite-citations-wrapped-adr

### Findings
- [nit] openspec/changes/rewrite-citations-wrapped-adr/release.md:13-16; specs/change-delivery/spec.md, scenario 'A wrapped citation of which the branch adds one line' — The declared limit says a half-added wrapped citation of another change's ADR is neither refused nor numbered, but `numberRelease` (release-merge.mjs) rewrites whole files for every counted slug, so once that ADR has landed it is numbered too if the branch cites the same slug in full elsewhere (the behaviour follows ADR 0034 decision 3, `docs/adr/0034-release-at-merge.md`; only the wording is too wide) - fix: say it holds when the branch adds no other citation of that ADR, if the plan is revised for another reason.

ADRs reviewed: ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`).

Round 1 of this reviewer had no finding, so there is none to re-list.

### Declared limit (a wrapped citation of which the branch adds one line)
- Against the code: `citationsOf` matches only inside the added lines of each hunk (`addedLinesOf`, with an empty line at each hunk header) and in the note's title and body, so a half-added wrapped citation does not make its slug count. The change's own ADR is numbered either way, because `numberRelease` rewrites whole files. F1 is the one case the wording does not cover.
- Against ADR 0034 decision 3: not a violation. The record fixes the citation form and the refusal of an ADR not landed, not how the branch's citations are found. Before this change no wrapped citation was read at all, so the change narrows the gap and opens none. The limit is stated in the spec delta, `proposal.md`, `requirements.md` and `release.md`, and a test pins it.

### Conformance of the round 1 fix
- The note's title and body joined with a blank line: keeps ADR 0034 decision 3's refusal from firing on two texts that are not one citation; no record says how the two are joined.
- The pin-test reader finding documents through `adrCitationRe`: the same citation form, now also wrapped.
- ADR 0041: the new tests that run the release's merges use real git (`realGit`), as decision 5 keeps them; `citedAt` reaches git through the seam.
- ADR 0025, ADR 0035 and ADR 0040: no code under them changed since round 1 beyond the merge of the base.
- The range since round 1 changes no file under `docs/adr/`. No open-decisions log exists in the repository, and no new ADR is needed.

No test was run in this round; the runs saved in `proof/` and `evidence.md` were read.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
