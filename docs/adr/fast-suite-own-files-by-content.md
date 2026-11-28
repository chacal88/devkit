# ADR [fast-suite-own-files-by-content]: A merge of the base stales a change only when it changes the text the change itself wrote

- Status: accepted
- Accepted by: the owner, on 2026-11-28, in the approval of the plan of change fast-suite (openspec/changes/fast-suite/approval.md)
- Date: 2026-11-28
- Change: fast-suite
- Number: none; this record follows the release-note rule (ADR 0034
  (0034-release-at-merge.md), decision 3), so the delivery of its change gives it the next free number
  on the base and rewrites its citations outside `openspec/changes/`
- Relies on: ADR 0025 (0025-a-base-merge-stales-only-on-the-changes-own-files.md), decision 1, the
  change's own files, and decision 4, the fail-safe rule; ADR 0036
  (0036-a-change-runs-only-the-tests-its-files-map-to.md), decision 5, the train's whole-suite `check`
  as the backstop
- Amends: ADR 0025 (0025-a-base-merge-stales-only-on-the-changes-own-files.md), decision 2's sentence
  "One own path in it is enough to stale them": an own path in a merge's first-parent diff stales the
  evidence and the reviews only when the merge changed the text the branch itself changed in that path
  (decision 1 here). Decisions 1, 3, 4, 5 and 7 of ADR 0025 are unchanged; decision 6 stays as ADR 0036
  amended it

## Context

ADR 0025 lets a merge of the base leave the evidence and the reviews current when its first-parent
diff holds none of the change's own files, and stales them on a single own path. The roadmap item
`own-files-by-content` (stale-only-on-own-files retro, learning 1) records two cases where that one
path restarts the suite, the evidence and the review for nothing: a base that re-brings text already
on the branch (a stack's merge commit), and a base edit to another part of a shared document (an
archive commit on `CONTRIBUTING.md` or `docs/openspec-flow.md`, which nearly every change edits). The
`staleness` function of `plugins/openspec/hooks/deliver-check.mjs` (`touchedPaths` and `own.isOwn`)
still stales on any own path the merge's first-parent diff lists, so the item is not done. The
requirements of `fast-suite` fold it in for what the code still lacks.

## Decision

1. For a merge of the base that ADR 0025 decision 2 judges, an own path in its first-parent diff stales
   the evidence and the reviews only when the merge changed the branch's own change to that path: the
   lines the branch changed against the merge base, as they stand at the merge's first parent, are not
   all present and unchanged at the merge. A merge that leaves those lines as they were, and only adds,
   removes or edits other lines of the path, or re-brings text equal to the branch's, leaves the path
   counted as not touched. How the comparison is computed (hunks, line sets, blobs) is the plan's.
2. The rule fails safe, as ADR 0025 decision 4 does: a path the comparison cannot judge (a rename, a
   binary file, a deleted file, a merge whose result for that path differs from both parents in the
   branch's lines, a missing `origin/<base>`) stales, and the reason names the merge commit and the path,
   as ADR 0025 decision 2 asks.
3. The same rule holds locally and in `deliver-check --ci` (ADR 0025 decision 5), and the selection of
   `--own-files` (ADR 0036 decision 2) keeps reading the own paths as ADR 0025 decision 1 defines them:
   a path this rule leaves current is still an own file whose tests a gate selects.

## Consequences

- Positive: an archive commit on a shared document, or a stack's merge, no longer restarts the suite,
  the evidence and the review of every change that edited another part of that document.
- Negative: a base edit to other lines of a code file the change edited no longer stales the reviews,
  so its interplay with the change is reviewed by no one before the train (Accepted: the train's
  whole-suite `check` and its bisection, ADR 0036 decisions 5 and 6, are the backstop for behaviour;
  the selective gate after the merge still runs the file's mapped tests).
- Negative: the rule reads file contents, not only path lists, so a stale check costs more Git reads
  per merge (Mitigated: only own paths in a merge of the base are compared).
- Neutral: plain commits on the branch and the per-reviewer allowances are judged as before (ADR 0025
  decision 3).

### Review trigger

A train goes red, or a review after the train finds a defect, from a base edit this rule left current;
a reviewer asks to see a base change to a file it approved.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep ADR 0025 decision 2 as it is (one own path stales) | Simplest; every base edit to an own file is reviewed | The restarts the roadmap item records, on the documents every change edits | low |
| Apply the content rule only to documentation, keep code paths as they are | Code interplay stays reviewed | Two rules for one check; a stack's merge on code still restarts everything | low |
| Exempt the shared documents by name | Fixes the archive case | A hand list to keep, and misses the stack case and any new shared file | low |
| Compare whole blobs only (stale unless the merged file equals the branch's) | Cheapest | Fixes only the re-brought-text case, not a base edit elsewhere in the file | low |
