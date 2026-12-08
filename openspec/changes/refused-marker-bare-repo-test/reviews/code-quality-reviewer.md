Verdict: approved
Commit: 0366265c0d194b4def6903e54035ad2df2facd5d

## Quality review — refused-marker-bare-repo-test (round 1)

Range reviewed: merge-base ee5eec8f..HEAD (against the moved origin/main the two-dot diff shows unrelated base deletions; ignored).

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs:382-383 — a non-bare repository queried from inside its `.git` directory now also reads the common directory marker where it used to return `[]` (`--show-toplevel` fails there). This matches the intent (the common marker holds) and is harmless; one clause in the comment would record it. · fix: optional.
- [nit] plugins/openspec/hooks/refused-commit.test.mjs:406-407 — T2 relies on the temp folder sitting in no repository; the guarding `assert.throws` makes it fail loudly rather than pass falsely if TMPDIR ever moves inside one, which is the right behaviour. No change needed.
- [praise] plugins/openspec/hooks/deliver-check.mjs:377-385 — the split keeps each failure's meaning separate: no common dir returns `[]`, no toplevel only skips the fallback folder. The working-tree path is unchanged and the comment is updated.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs:394-409 — T1 asserts the precondition (the bare repository has no working tree) before the behaviour, so it cannot go green for the wrong reason. Evidence shows it red at the base and red when the shared call is put back, on fake and real git (proof/red-at-base.txt, red-shared-call*.txt), and green after (refused-commit-green*.txt).

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise
- Justification: the product diff is one function and matches proposal and release.md (patch for devkit-openspec). The scope is limited to the two code files plus the change folder (proof/scope.txt). Both variants (bare, not a repository) have tests, and the working-tree path stays covered by the existing T1-T11. I ran no tests, as instructed, and relied on the recorded real outputs in evidence.md and proof/.
