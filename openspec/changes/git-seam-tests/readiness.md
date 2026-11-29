<!-- devkit-stage readiness result=passed attempt=1 commit=fa7235057959c0e708f18b060f5f3a28d5653717 -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes (task 1.1 first: implementation waits for `fast-suite` to merge, as the plan says)

## 2. Scope validation
Classification: correct. One seam in `guard.mjs`, a fake in `scripts/git-fake.mjs`, a real-git switch,
the conversion of the suite by batch, and the documents. Non-goals are explicit (the `gh` seam, shared
repositories, consumer tests, the 5-minute target). `openspec validate git-seam-tests --strict`: valid.

## 3. Proposal review
Problem and measurable goal are stated (21,620 git calls, 36 to 42% of the sampled time). AC-1 to AC-10
each map to tasks (the table in `tasks.md`). `release.md` reads: `packs:` lists devkit-openspec and
devkit-core as patch, with a `##` title and a body. No task bumps a version or numbers an ADR, and
`decisions.md` lists `docs/adr/git-seam-tests.md` unnumbered. No findings.

## 4. Design review
Claims re-derived against live code:
- `guard.mjs` already imports `child_process` and has four git spawn sites (confirmed by grep).
- The `cpSync` and `copyFileSync` copies of hook files exist at `deliver-check-archive.test.mjs:1223` and
  `merge-setup.test.mjs:207,223`. The plan also names line 190, which is the test header whose copy sits
  on line 193. This is cosmetic, and task 1.1 re-checks every line after the merge.
- `change-loop.mjs:3203` is the `/bin/sh` spawn the plan lists as a non-literal program. Confirmed.
- `project-settings.mjs` is at `plugins/openspec/skills/devkit/scripts/`, so `../../../hooks/guard.mjs`
  resolves to `plugins/openspec/hooks/guard.mjs`. Confirmed.
- The test named `selective-tests-by-map-2 AC-5 T-30 ...` exists at `test-suite.test.mjs:1519`.
- The base is `origin/main` at `e0d0fc00`, as the plan states.
- Gate commands run on the base: `check.py`, `gen-catalog.py --check` and `gen-agents.mjs --check` are
  green. The suite and `claude plugin validate .` were not run here (the suite is long, and the
  caller runs it).

Alternatives (a new module, `PATH` fake, env switch) are weighed and the lone-guard and CI-download
constraints are respected. The real layer is enumerated by file and test (D-7).

## 5. Specs review
`specs/test-suite/spec.md` has 6 requirements with 10 scenarios (switch on and off, a bad value, train
and change PRs, the fake's refusal, the real layer, the seam check). Normative language is used.

## 6. Tasks review
Phases 1 to 4 are ordered by dependency, each with a check and a gate. The test-first rule, the map
edit (D-13) and the commit-message invariant rule are stated. The CI-only proof goes under `Workflow
follow-up`. The selective gate is its own row. Task 1.1 handles the `fast-suite` merge: it re-derives
every path and rewrites `proposal.md`, `tasks.md` and the config rows in the same commit.

## 7. Omission detection
No findings that block. Rollback is a revert of the branch (no data migration). The child-process path
(AC-6) has no scenario of its own in the spec delta: the first requirement's text covers it, and
D-11's tests P-1 to P-6 verify it.

## 8. Execution risks (top 5 failures)
1. `fast-suite` splits and rewrites the files the plan converts. Impact: stale paths, names and lines.
   Prevention: task 1.1 re-derives them first, as the plan states.
2. Child Node processes miss the fake (the `NODE_OPTIONS` preload is lost to a cleaned environment).
   Prevention: the preload refuses every call when it has no state file, and the C-11 scan covers the
   fixtures.
3. The fake drifts from real git. Prevention: the real-git switch on the train, on CI after a push to
   `main`, and the F-1 cases.
4. A test that needs real git is marked fake. Prevention: the D-7 table and `proof/fake-count.txt`.
5. Timing proof taken under load. Prevention: D-12's lock and the coordinator's merge pause.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: `design.md` line 108 cites `merge-setup.test.mjs` line 190. Use 193,
  207 and 223, or let 1.1 re-derive them.
- [ ] Medium, fix during implementation: add a scenario to the spec delta for a child Node process that
  defaults to the fake and honours the switch (AC-6), so the requirement has a named WHEN/THEN.
- [ ] Medium: after `fast-suite` merges, the config rule on revised plans applies. Re-read
  `openspec/config.yaml` rules and re-run readiness if 1.1 changes the plan beyond paths.

## 11. Explicitly out of scope
- [ ] The `gh` seam, shared repositories, consumer-declared tests, and the compozy tests outside the four folders.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (AC-1's counts).
2. Is the result measurable? Yes (AC-3 counting shim, AC-8 times against targets).
3. Are error behaviors defined? Yes (the fake refuses with a message, a bad switch exits 2).
4. Are edge cases covered? Yes (child of a child, two writers, module-level fixtures).
5. Are dependencies clear? Yes (`fast-suite` before task 1.1).
6. Are contracts defined? Yes (D-1 and D-5 to D-6 signatures).
7. Can two developers interpret this differently? Little: the design names the forms, messages and tests.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes, apart from the 5-minute target, which is declared a non-goal.
10. What will be discovered too late? A fake form that real git answers differently, found by the first
    whole run under the switch (phase 4).

## 13. Final conclusion
- Can we start? Yes, at task 1.1, after `fast-suite` merges.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Stale paths after the `fast-suite` merge.
