Verdict: approved
Commit: cdf2a445e08e86a84c0078a8b1a6e33fa2395a6f

## Quality review — criteria-reader-shapes-and-root-fixture (round 1)

### Findings
- [praise] plugins/openspec/hooks/deliver-check-items.test.mjs:734 — the new test asserts each of the three ignored shapes alone, the real item alone and all four together, so a reader that loosens one pattern branch fails on a named line. The mutation proofs show each loosening fails it (`proof/mutation-criteria-ids.txt`). `deliver-check.mjs` has no diff against the base.
- [praise] plugins/openspec/hooks/roadmap-named.test.mjs:1294 — a directory named `.openspec.yaml` replaces `chmod 000`. The read then fails with EISDIR for every uid, root included, and the failure is not "missing". The unused `chmodSync` import is dropped (0 occurrences left) and `unlinkSync` is added.
- [nit] plugins/openspec/hooks/roadmap-named.test.mjs:1295 — the comment says the fake git was run once without `realGit(t)` and gave the same result. That is a one-time probe (`proof/fake-git-probe.txt`), and the comment cannot say whether the line is still needed. This is acceptable as written.
- [nit] openspec/changes/criteria-reader-shapes-and-root-fixture/evidence.md:AC-2 — `proof/root-run.txt` does not record the docker commands or how the base version of the test reached the container. It also holds a stray `fatal: not a git repository` line. The evidence already lists this as an open item. The outcome lines (`id -u: 0`, base fails, edited passes) are consistent with the mutation proofs, so it does not block.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise
- Justification: the diff touches two test files and the change folder, which matches the scope in requirements.md and tasks.md. `criteriaIds` is exported and unchanged, and its pattern `^[-*][ \t]+(?:\*\*)?AC-n` matches what the test pins. I ran both new or edited tests by name with `TMPDIR=/var/tmp`: each ran 1 test and passed, 0 failed. AC-1 and AC-2 each have real output in evidence.md: mutation runs that fail and a root-uid run. No variant is missing, and no ADR or contract is touched.
