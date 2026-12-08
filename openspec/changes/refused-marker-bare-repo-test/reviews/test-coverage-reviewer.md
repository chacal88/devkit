Verdict: approved
Commit: 0366265c0d194b4def6903e54035ad2df2facd5d

## Coverage analysis — refused-marker-bare-repo-test (origin/main...HEAD, round 1)

In-scope surfaces: plugins/openspec/hooks (deliver-check.mjs `refusedCommits`, refused-commit.test.mjs).
Blocking gaps (8-10 without a plan): 0
Seams checked: `git rev-parse --git-common-dir` split from `--show-toplevel` (bare repo keeps the common marker) → caught by T1 (refused-commit.test.mjs:394), red on the shared call per proof/red-shared-call.txt and red-shared-call-real.txt; not-a-repository guard `if (!common) return []` → caught by T2 (:405); `if (toplevel)` guard on the working-tree fallback → T1 (bare, no toplevel) and the existing T1-T8 of refused-marker-unwritable (toplevel present, fallback read) (mutation runs: 0, read-only review; the author's scratch revert is in proof/).

### Findings
- [nit] plugins/openspec/hooks/refused-commit.test.mjs:405 — T2 passes for any implementation that returns `[]` outside a repository, including one that dropped the `!common` guard if `join('', ...)` happens to list nothing; its value is the AC-2 pin, not a mutation killer of that line. The `assert.throws` precondition keeps it honest if the temp folder sits inside a repository. No action needed.
- [nit] plugins/openspec/hooks/refused-commit.test.mjs:394 — T1 pins the bare repository with a marker only in the common directory; the case "bare repository, nothing marked" (expect `[]`) is not asserted. Low risk: the `!markers.size` return is shared with the covered non-bare path.

### Well covered
- Bare repository keeps the common directory's marker with its lines — T1 asserts the exact `{ sha, lines }`, and the author showed it red with the shared call restored on fake and real git.
- Non-bare fallback reading (working tree marker, sha in both folders) — untouched, still pinned by the refused-marker-unwritable T1-T8 in the same file.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: both nits; fixed: none; refuted: none
