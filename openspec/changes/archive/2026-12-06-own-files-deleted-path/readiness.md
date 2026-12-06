<!-- devkit-stage readiness result=passed attempt=2 commit=5292b090dcff077f393848517ff376f8790cb3c4 -->
# Readiness review: own-files-deleted-path

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Reviewed at `5292b090` plus the uncommitted plan files (second round, after the revision for B-1 to B-5). `openspec validate own-files-deleted-path --type change --strict`: valid. `python3 scripts/check.py`: all checks passed. Both gate commands were run on the base with `env TMPDIR=/var/tmp/devkit-suite`: `node scripts/test-suite.mjs --own-files --direct` and `--own-files` each printed `selected no test file: 3 own files, none maps to a test` and exited 0. Neither started a test file; `/var/tmp/devkit-suite/whole-suite.lock` exists, and no test file was run.

The caller reported that `docs/adr/0050-own-files-deleted-path.md` line 25 still cites the old proof path and can only be corrected after approval. That did not hold at the end of this review. An early read showed the old path; the file was then modified during the review (mtime 2026-12-05 23:29:41, not by this reviewer), and line 25 now cites `openspec/changes/archive/2026-11-30-helper-conductor/proof/gate-final-fake.txt` (sha1 of the file reviewed: `c8828c805e3e44f9fe51302438e86db3267fdda1`). The verdict rests on that content. Whether the guard keeps `docs/` closed before approval was therefore not needed for the verdict and was not established.

Previous blockers:

| Blocker | State | Evidence |
|---|---|---|
| B-1 the map file is itself an own path | resolved | `design.md` D-8 (the paragraph "The map file is an own path"), DP-18, DP-19, DP-23, D-9 P-1 to P-13; the spec scenario "The base map's exact key"; `tasks.md` 1.3 and 2.2. Expected lines re-derived against S4, S7 and D-R2 (`scripts/test-suite.mjs:132-166`) |
| B-2 `git grep` on an unreadable object | resolved | `design.md` D-3 classification and probe table; DP-17, DP-22, P-9. Re-run here on git 2.50.1 in the scratchpad: status 1 with `error:` lines and no other hit, status 0 with `error:` lines beside a hit; `git diff --name-only` and `git status` are unaffected by the removed blob, so DP-22 still computes its own paths |
| B-3 P-13 base name | resolved | D-9 P-13 and `tasks.md` 2.2 set `origin/HEAD` to `origin/main` (`plugins/openspec/hooks/deliver-check.mjs:339-346`) |
| B-4 two outcomes without a scenario | resolved | spec scenarios "The direct tier with a base direct entry whose tests are all gone" and "Deleted paths after a failed search" |
| B-5 proof path | resolved | `proposal.md:17` and `docs/adr/0050-own-files-deleted-path.md:25` cite the archived path; line 5 of that file holds the quoted whole-suite line. The verbatim request quote in `requirements.md` keeps the old path |

## 2. Scope validation
Classification: correct. Proposal, spec delta, design, tasks, release note and ADR describe the same rule, with explicit non-goals.

## 3. Proposal review
No findings. Problem, goal, capability, impact, non-goals and acceptance criteria are clear.

## 4. Design review
Claims re-derived against code and confirmed:
- `selectTests` signature, S1 to S8, D-R2 and the S4 empty-list branch: `scripts/test-suite.mjs:132-166`. `coveringKey`: `:115-122`.
- `selectOwn` loads only `deliver-check.mjs`, and `selectionLines` renders the tier, whole, none and files lines: `scripts/test-suite.mjs` (functions of those names). `readTestMap` reads then parses, as D-4 says.
- Map checks M1 (a key or a listed test must exist), M5 (module coverage), M6 (every suite test linked) and M8 (`direct`): `mapProblems`. The trees of DP-18, DP-19 and DP-23 satisfy them.
- `branchOwnPaths` returns `paths` only with an existing `origin/<base>`, and the diff is `--no-renames`: `deliver-check.mjs:354-381`.
- The fake `grep` accepts `-I -l -z -F -e` with one revision and exits 1 with empty stderr on no hit (`cmdGrep`); `show` takes `<rev>:<path>` and fails with the real message for a missing path (`cmdShow`).
- `tree()` links the real `deliver-check.mjs`, sets `origin/main` and `origin/HEAD`, and holds no `guard.mjs`; `eMap` and `eFiles` are as D-8 uses them.
- `test-suite.test.mjs` does not turn the fake on, so its direct git spawns are outside the scan of `scanFakeAware` in `git-seam.test.mjs`.
- P-13 on the repository's map: the `standing-answers.mjs` entry names `git-seam`, `roadmap-loop-conductor` and `standing-answers` tests; no other key names the last; the scanners are `git-seam`, `guard`, `test-suite`, `test-tmp`; no folder key covers the deleted module.
- `helper-conductor`'s proof file holds the quoted line and a `suite: 80 files` line.

No failed re-derivation. Metadata, roadmap and current-state artifacts: only `.openspec.yaml` applies; no finding.

## 5. Specs review
No findings that block. Normative language and scenarios are present; the outcomes of D-1 and D-2 have scenarios; the git-failure rows of D-3 fall under "Git fails in the name search" (see section 10 for the wording on a non-error stderr line).

## 6. Tasks review
No findings that block. Ordered by dependency, each with a check, each phase ending in a gate; AC-1 to AC-5 each have a task and a way to be verified before the merge. No task bumps a version or numbers the ADR. `release.md` reads (`packs: []`, title, body); `decisions.md` lists the record unnumbered.

## 7. Omission detection
- D-3 classification rows 1 (spawn error) and 5 (anything else, `git grep exited <status>`) have no case in D-8. They are defensive rows of an injected reader; AC-3's git failure is proved by DP-11, DP-17, DP-22 and P-9.
- Note, no action required: the base map's `shared` section is not read for a deleted shared helper (D-1 reads `files` only).

## 8. Execution risks (top 5 failures)
1. Cause: a stale local `origin/<base>`. Impact: selection from an old map. Prevention: accepted in the ADR; the train runs the whole suite.
2. Cause: the name search misses a test that joins the path from parts or reaches it through a fixtures module. Impact: a miss found only on the train. Prevention: the base entry is read first; accepted in the ADR.
3. Cause: git writes a warning on stderr during a good search. Impact: the whole suite runs, with the warning as the reason. Prevention: a safe superset; the printed reason names the line.
4. Cause: a probe or test tree whose map misses a key M5 or M6 asks for. Impact: the run is refused instead of selecting. Prevention: build on `eMap` as D-8 says; the refusal names the entry.
5. Cause: the fake answers the `-l -z` revision form unlike real git. Impact: a fake-only failure. Prevention: DP-24 and task 1.2.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have — `design.md` D-3 and D-8: a stub-seam case each for the spawn error and the "anything else" row.
- [ ] Low, Nice to have — `specs/test-suite/spec.md`, scenario "Git fails in the name search": it says "an error line", D-3 rule 2 treats any non-empty stderr line as a failure; aligning the wording would remove the difference.

## 11. Explicitly out of scope
- [ ] The `ADRs:` list of `openspec/config.yaml`.
- [ ] The map entry asked for by `test-map-named-roadmaps`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by printed lines and start lists.
3. Are error behaviors defined? Yes: unreadable or invalid base map, git failure, failed search followed by more deleted paths.
4. Are edge cases covered? Yes: renames, empty keys, direct tier, gone tests, train branch, excluded path classes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: the reader `{ ref, map(), named(path) }`, the result fields and the line texts.
7. Can two developers interpret this differently? Not in behaviour.
8. Are any decisions implicit instead of written? None that changes behaviour; the unrelated keys of the probe trees follow `tree()` and the map checks.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing identified beyond the accepted name-search miss.

## 13. Final conclusion
- Can we start? Yes, once the owner's plan gate is passed.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? Not applicable; the optional items only tighten test coverage and wording.
