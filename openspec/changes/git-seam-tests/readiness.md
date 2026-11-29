<!-- devkit-stage readiness result=passed attempt=8 commit=d8f25bc9d4d7648964afc36ade23a18bed4b93ea -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, for phase 4's remaining tasks (4.6 to 4.10)

Round 8 judges the plan as restated in merge `8bf3d836` (main `f334fca0`, train 31), then merge `6e7ee0a1` (main `e1a8a7b7`, `openspec/` files only) and the hook-diff redo `d8f25bc9`. `openspec validate git-seam-tests --type change --strict --no-interactive` reports the change valid. I ran no test file and no suite. No blocker is open.

Blockers: none.

## 2. Scope validation
Classification: correct. The merge restatement records what main moved (one git site, one hook script and its test, tests on real git in three converted files, a recount). It adds no behaviour beyond the new rule R-unreadable, which is a classification of one existing test.

## 3. Proposal review
No finding. `proposal.md` states 72 test files under the four folders, and the tree holds 72 at `e1a8a7b7` (`git ls-tree`), 71 at `1ec70d1e`, 74 on the branch (the 72 plus `git-seam.test.mjs` and `git-fake.test.mjs`, as design.md says).

## 4. Design review
Claims of the restatement, re-derived on the merged tree:
- D-3, `release-merge.mjs`: six git sites. On the branch they are lines 139, 212, 222, 234, 619 and 637, all through `spawnGit` (import at line 23), one more than the lines the plan gives (138, 211, 221, 233, 618, 636) because the branch adds the import. On `e1a8a7b7` the six `spawnSync('git'` calls are at exactly the plan's lines. The plan states it gives the base's lines, so it is consistent. Line 636 is the `git grep` of `ownCitationPathspec(id)`.
- `deliver-check.mjs` local arrows at 2904 and 2919: on `e1a8a7b7` both are `execFileSync('git'` arrows, as stated.
- `test-suite.test.mjs`: on `e1a8a7b7` the `fast-suite AC-8 ... each hook script its direct entry` test is at line 2143 and `DIRECT_ENTRIES` at 2111, as tasks.md says.
- `archive-links.mjs` spawns nothing (no `child_process` import, no `git` in it). Its test `archive-links.test.mjs` imports `spawnSync` only to start `node` (line 33) and calls no git. `scripts/test-map.json` links the script to its test (lines 493 and 1592); the plan says it is also linked to `git-seam.test.mjs` in `files` (M-1) by the merge commit, which I did not re-derive past the map's presence of the entry.
- `roadmap-named.test.mjs`: `grep -cE '^\s*test\('` gives 202 and the top-level `^test\(` gives 188, as stated. The `round-29 AC-4 an alpha change whose action cannot be read` test (line 1371) opens with `realGit(t)` and the R-unreadable comment; the D-7 row names it, its title and its cause.
- `release-note AC-5 renumber:` is one test template run for `merging` true and false (two tests, `realGit(t)` at its first line, `release-note.test.mjs:518`). `delivery-train-boarding.test.mjs` holds four `release-note AC-3 join:` tests (lines 512, 545, 575, 591), each with `realGit(t)`. The D-7 rows (R-release, R-train) match.
- ADR 0040 exists (`docs/adr/0040-round-29-link-and-criteria-fixes.md`); the plan says no decision rests on it and the record takes the next free number at the merge.

## 5. Specs review
No finding. `specs/test-suite/spec.md` is unchanged and the restatement adds no outcome row.

## 6. Tasks review
No finding. Tasks 4.1 to 4.5 are ticked; 4.6 to 4.10 are open and name `e1a8a7b7` as the base of the proofs still to run, which is the head of main the tree is merged with. `release.md` is present and readable (`packs:` with two lines, a title, a body); no task bumps a version or numbers an ADR.

## 7. Omissions
No finding.

## 8. Execution-readiness test
No missing decision, no undefined behaviour, no open question that blocks the next phase. Major doubts: 0.

## 9. Simulated implementation and top risks
No finding that changes the verdict. The residual risk is a later merge of the base moving a git site or adding a test that calls git; D-3's rescan in task 1.4's check and the `git diff f334fca0..HEAD` wording cover it.

## 10. False-completeness check
No finding. The recounted D-7 and D-8 figures (52 + 14 + 6 = 72) agree with the tree.

## 11. Mandatory questions
1. Problem objectively defined: yes.
2. Result measurable: yes, by the checks in each task.
3. Error behaviours defined: yes (D-5, D-7).
4. Edge cases covered: yes.
5. Dependencies clear: yes.
6. Contracts defined: yes.
7. Two developers interpreting this differently: no material divergence found.
8. Implicit decisions: none found.
9. Tasks fully deliver the outcome: yes.
10. Discovered too late: nothing new.

## 12. Findings table
| # | Severity | Fix class | Artifact | Note |
|---|---|---|---|---|
| 1 | Low | Nice to have | `docs/adr/git-seam-tests.md:13` | Cites `docs/adr/fast-suite.md`, now `docs/adr/0037-fast-suite.md` on the base. The coordinator decided it is fixed when the record is numbered at the delivery merge. Not a blocker: the record is the adr-author's draft and no task depends on the path. |
| 2 | Low | Nice to have | `tasks.md:68` | Done task 1.2 says "two pins", true at its own commit. No action. |
