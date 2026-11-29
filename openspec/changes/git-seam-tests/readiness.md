<!-- devkit-stage readiness result=passed attempt=3 commit=3ebe3be065c4aaf9903128af7765aafff279c335 -->
# Readiness review: git-seam-tests (round 3)

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes, at task 1.1 (the merge of the base it describes is already in the branch).

## 2. What changed since round 2
Commit `51ae6d1a` merged `origin/main` (`fast-suite`, ADR 0037), and `3ebe3be0` restated
`proposal.md`, `design.md`, `tasks.md` and the spec delta on the merged tree: 70 test files, the
`scanners` and `direct` map keys, `--own-files --direct` phase gates and the full `--own-files`
evidence gate.

## 3. Claims re-derived against live code
- 70 test files under the four folders: 56 + 8 + 1 + 5 (`find` per folder). Confirmed.
- `scripts/test-map.json` keys are `slow, shared, files, scanners, direct`; `direct` holds 14 entries
  for `change-loop.mjs`. Confirmed.
- `test-suite.test.mjs:1968` is the `fast-suite AC-8 ... scanners` test; `scripts/test-suite.mjs`
  has `trackedSuitePaths` at 226 and its call at 298, `runFile` at 446 with the `TMPDIR` env at 449.
  Confirmed.
- `gitRepo()` copies a repository template (`test-fixtures.mjs:37-43`). Confirmed.
- `openspec/config.yaml` `Gates:` line 43 and `Base renames` line 44 match what the plan quotes.
- `openspec validate git-seam-tests --strict`: valid. `python3 scripts/check.py`: all checks passed.
- `release.md` reads (two patch packs, a `##` title, a body); no task bumps a version, edits a
  CHANGELOG line or a CI pin, or numbers an ADR; `decisions.md` lists `docs/adr/git-seam-tests.md`
  unnumbered and the file exists.
- Coordinator constraint: `git diff origin/main...HEAD` touches neither `CLAUDE.md` nor
  `openspec/config.yaml`; tasks 4.4, 4.8 and 4.10 keep `CLAUDE.md` unedited and check
  `git diff --quiet <base> -- CLAUDE.md`. Design/tasks mentions of `CLAUDE.md` in task 1.1 are
  reads of its rules, not edits. Confirmed.

## 4. Findings
Mandatory before implementation: none.

- Low, Nice to have: `docs/adr/git-seam-tests.md` line 13 ("Relies on") cites
  `docs/adr/fast-suite.md`, "not yet on the base"; the record is now
  `docs/adr/0037-fast-suite.md`. It does not matter for implementation: the citation is a
  bracketed name plus a backticked path (not a link), `check.py` passes, no task or test reads it,
  and the plan edits none of the record's decisions. The delivery that numbers the ADR at the merge
  is the place to correct the path; it is not a blocker.
- Medium, Fix during implementation (carried from round 1): the spec delta has no scenario for a
  child Node process that defaults to the fake and honours the switch; D-11 tests P-1 to P-6 cover it.
- Low: `CLAUDE.md` keeps the old suite figures and has no real-git Commands row until the owner
  applies the `retro` proposals from task 4.10; the plan declares this and a check enforces it.

## 5. Mandatory questions
1. Problem defined: yes. 2. Measurable: yes (D-9 targets, D-12 proofs). 3. Error behaviors: yes
(refusal scenarios in the spec). 4. Edge cases: yes, except the child-process scenario above.
5. Dependencies clear: yes, `fast-suite` is merged. 6. Contracts defined: yes (D-1 to D-6).
7. Two developers diverging: unlikely, D-1 to D-13 carry names and forms. 8. Implicit decisions:
none found. 9. Tasks deliver the outcome: yes. 10. Discovered too late: a fake-git gap in the
batch files of task 3.x, caught by the per-file refusal and the real-git switch proof (4.9).
