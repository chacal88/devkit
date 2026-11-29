<!-- devkit-stage readiness result=failed attempt=6 commit=42be93b19a1027d2fc321d707ecee4e21684dfb5 -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, for phase 4's remaining tasks (4.6 to 4.10) until one plan record is fixed

Round 6 re-reads the plan after phase 3's gate, tasks 4.1 to 4.5 and the merge of `1ec70d1e` (train 30). `openspec validate git-seam-tests --type change --strict --no-interactive` reports the change valid. I ran no test file. One blocker, narrow and fixable without changing scope.

Blockers:
1. Medium, Mandatory before implementation: `design.md` D-11 (lines 602 to 672) omits test M-1 and a third pin edit that task 4.3 made. See section 4.

## 2. Scope validation
Classification: correct. The merge brought one test file (`roadmap-named.test.mjs`) and the plan converts it by the same rules as its siblings. No behaviour is added beyond the proposal.

## 3. Proposal review
`proposal.md` lines 13, 106: "71 test files under the four folders" and the roadmap-named conversion agree with design.md's counts (52 + 13 + 6 = 71). No finding.

## 4. Design review
Claims re-derived on the merged tree:
- D-3 and D-11 line numbers at `1ec70d1e`: confirmed with `git show 1ec70d1e:plugins/openspec/hooks/test-suite.test.mjs`. The T-30 test starts at 1618, the train assertion is at 1627, the scanners test at 1970 with its `deepEqual` at 1975, and the direct-entry test at 2142. Each is labelled "at `1ec70d1e`", so it is correct. (In HEAD they sit one line lower; the plan says which tree it means.)
- The D-7 roadmap-named row (design.md:479): `roadmap-named.test.mjs` has exactly three `realGit(t)` calls (lines 1355, 1361, 1367), on the three `AC-12 the train check ...` tests. The file calls `fakeGitFile()` (line 26). Confirmed.
- D-13's map claim for `status-line.mjs`, and `ciIn` moved into `delivery-train-fixtures.mjs` and started through `spawnNodeSync`: consistent with the merge message and the D-8 row 0 text.
- Train line: `openspec/config.yaml` and the pinned T-30 assertion (HEAD line 1628) both carry `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`. This matches D-10 and D-11.
- Low, Fix during implementation: design.md:26 says `roadmap-named.test.mjs` has "193 `test(` calls". `grep -o "\btest("` finds 195 occurrences and `^test(` finds 179. The three figures measure different things, and the plan does not say which it counts. Smallest correction: state the counting rule or use the `^test(` figure. It changes no behaviour.

Finding 1 (Medium, Mandatory before implementation). D-11 does not name what task 4.3 added. Question asked: does D-11 have to name them? Yes.
- Test M-1 exists: `plugins/openspec/hooks/git-seam.test.mjs:479`, `git-seam-tests M-1 the map links git-seam.test.mjs from every production script the scan reads and the review-change copy lists review-round.test.mjs too`. It guards D-13's rule that `git-seam.test.mjs` is linked from every production script, and it also checks that the fake files list `git-fake.test.mjs`. D-11 lists every other new test by code (S, C, H, F, P, X, W) under "One test per guard". M-1 is in no plan file (`grep M-1` over the change's `*.md` finds nothing), so the plan's test list is incomplete. It also has no invariant, layer or suite line in the plan, which the repository rule "name its invariant, the layer that owns it and the suite it lives in" asks for. The test does carry them in a comment in the file.
- The pin edit exists: `plugins/openspec/hooks/test-suite.test.mjs` adds `'git-seam'` to `KEPT_HUB_READERS` for the `change-loop.mjs` hub (line 1163) and the `deliver-check.mjs` hub (line 1176), and rewrites the comment at 1153. D-11 says "The map's two pins in `test-suite.test.mjs`" and its table has two rows (the scanners test and the direct-entry test). The hub-readers test (`hubLinkProblems` at line 1215) is a third pin of the map, and it would fail without the edit because D-13 links `git-seam.test.mjs` from every production script, hubs included. A plan that adds a key to the map has to name every test that pins it, and "two" is now wrong.
- Why it matters: the review reads D-11 as a claim about what changed. A third pin and an unplanned test read as drift, and an implementer of the later map edits (4.6 onwards, and any later merge that touches the map) would not know the hub pin exists.
- Smallest correction: in D-11, add `M-1` with its invariant, layer and suite to the `git-seam.test.mjs` list; change "two pins" to "three" and add a table row for `KEPT_HUB_READERS` (test: the hub-readers test at line 1215; invariant: each hub's linked readers are exactly the kept ones plus `git-seam`; layer: the data of `scripts/test-map.json`; edit: `'git-seam'` added for the `change-loop.mjs` and `deliver-check.mjs` hubs); and add one sentence to D-13's closing line ("The two pins of the map") so it counts three. Task 4.3's check can then name `test-suite.test.mjs` as already does.

## 5. Specs review
`specs/test-suite/spec.md` is unchanged by the merge. The new roadmap-named real-layer tests fit its "among them" list (R-train, R-external). No finding.

## 6. Tasks review
- 4.1 to 4.5 are ticked and the commits exist (`5d2e6279..a9eb991c`). 4.5 states that its proof is redone on `1ec70d1e`. The task says the record was taken on `3fd7c900`, so the plan itself says the proof is still owed on the new base. That is not a finding, but 4.5 stays ticked while its check is stale; the redo must land before the review round.
- 4.6 to 4.10 are conductor tasks with measurable checks (`tests with real calls and no D-7 rule: 0`, `defects: 0`, both diffs empty). The base is named once as `1ec70d1e`. Task 4.10 still cites line numbers "at `51ae6d1a`" for `CLAUDE.md`, and it says to re-grep. This is fine.
- No `release.md` problem: the file exists.

## 7. Omissions
No findings beyond section 4. Rollback is a revert of the change's commits; the switch and CI are covered by D-10.

## 8. Execution-readiness
One doubt (the D-11 record). Fewer than three, so the plan is otherwise ready.

## 9. Top production failures
1. A later merge of main edits the map and `KEPT_HUB_READERS`, and nobody knows `git-seam` is meant to be in it (finding 1).
2. Hook-diff proof (4.5) left on the old base: `defects: 0` would describe `3fd7c900`, not `1ec70d1e`. Prevention: redo it, as the task says.
3. Time figures taken while another suite runs (4.7). The task says one run at a time.
4. A merge of main during 4.7 stales the proofs. The task asks the coordinator to hold merges.
5. The count 193 or 195 copied into the proof as a fact (the Low finding).

## 10. Mandatory questions
1. Problem defined: yes. 2. Measurable: yes, by the counts and the AC lines. 3. Error behaviours: yes (D-5 refusals). 4. Edge cases: yes. 5. Dependencies: yes. 6. Contracts: yes. 7. Two readings: only for the map pins (finding 1). 8. Implicit decisions: the third pin and M-1. 9. Tasks deliver the outcome: yes. 10. Discovered late: a missed map pin at the next merge of main.

## 11. Fix list
| # | Severity | Fix class | Artifact | Correction |
|---|---|---|---|---|
| 1 | Medium | Mandatory before implementation | `design.md` D-11 (lines 602 to 672) and D-13 (line 735) | Add M-1 and the `KEPT_HUB_READERS` pin; "two pins" becomes three |
| 2 | Low | Fix during implementation | `design.md:26` | State what "193 `test(` calls" counts (195 occurrences, 179 at line start) |
