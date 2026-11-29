<!-- devkit-stage readiness result=passed attempt=2 commit=e063d22e45db87d74956ff033bc4970f4fa4acbc -->
# Readiness review: git-seam-tests (round 2)

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes, at task 1.1, after `fast-suite` merges (as the plan states).

## 2. What changed since round 1
Commit `e063d22e` keeps `CLAUDE.md` out of the change's edits: `design.md` D-13, `proposal.md` and
`tasks.md` 4.4, 4.8 and the new 4.10 (which writes `proof/claude-md-stale.txt`). The rest of the
package is as round 1 reviewed it. Round 1's findings stand; none was mandatory.

## 3. Claims re-derived against live code
- Only `plugins/openspec/hooks/test-suite.test.mjs` reads `CLAUDE.md` (grep of `'CLAUDE.md'` over
  `plugins`, `scripts`, `.github`). Confirmed.
- `suite-speed AC-8 ...` (line 533) checks `CLAUDE.md` for the old figures and the form
  `about <n> minutes on an idle 8-core machine` on the row holding `ONE_COMMAND`. The current row
  reads `about 10 minutes on an idle 8-core machine; 9:36 observed on a9babd2`, so it passes with
  `CLAUDE.md` unedited. The `CONTRIBUTING.md` half needs the `MEASURED_AT` form, and task 4.8 keeps it.
- `selective-tests-by-map-2 AC-5 T-30 ...` (line 1535) checks the order of the Commands rows. The
  change moves neither row. Confirmed.
- `openspec validate git-seam-tests --strict`: valid. `python3 scripts/check.py`: all checks passed.
- `release.md` reads (`packs:` with two patch lines, a `##` title, a body); no task bumps a version
  or numbers an ADR; `decisions.md` lists `docs/adr/git-seam-tests.md` unnumbered, and the file exists.

## 4. Findings
Mandatory before implementation: none.

- Low, fix during implementation: after this round `CLAUDE.md` still says the suite takes about 10
  minutes and has no real-git Commands row until the owner applies the `retro` proposals. The plan
  declares this (proposal non-goals, D-13, task 4.10) and a check enforces `git diff --quiet <base> --
  CLAUDE.md`; the owner has accepted the gap.
- Medium, fix during implementation (from round 1, still open): add a spec scenario for a child Node
  process that defaults to the fake and honours the switch (AC-6). D-11 tests P-1 to P-6 cover it.
- Medium: if task 1.1 changes the plan beyond paths after the `fast-suite` merge, re-read
  `openspec/config.yaml` rules and run readiness again.

## 5. Mandatory questions
1. Problem defined: yes. 2. Measurable: yes (D-9 targets, D-12 proofs). 3. Error behaviors: yes.
4. Edge cases: yes. 5. Dependencies: yes (`fast-suite` first). 6. Contracts: yes (D-1, D-5, D-6).
7. Divergent readings: little. 8. Implicit decisions: none found. 9. Tasks deliver the outcome: yes,
apart from the declared non-goal (5-minute target). 10. Found too late: a fake form real git answers
differently, caught by the first whole run under the switch (phase 4).

## 6. Final conclusion
- Can we start? Yes, at task 1.1.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Stale paths after the `fast-suite` merge.
