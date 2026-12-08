<!-- devkit-stage readiness result=passed attempt=1 commit=90d84b85ea9761b44b499345a6100fe1ad84edad -->
# Readiness review: flow-readout-loose-ends

## Decision

- Status: APPROVED

Blockers: 0. Scale: a tests-and-comment change on one file, so the report is short.

## Blockers

No findings.

## Checks run

- `openspec validate flow-readout-loose-ends --type change --strict --no-interactive`: valid (`skip_specs: true`, zero deltas accepted).
- Claims about the code, checked by reading:
  - `plugins/openspec/hooks/flow-check.mjs:248` returns `not-pushed` before anything asks for files; `:263` is the only place `openspecOnly?.(pr)` is called, so the order the plan relies on holds. The mutation in task 1.2 (compute `only` before line 248, use `train && !only` at 263) uses `train` and `pr`, both in scope there, so it compiles and makes the file-list request happen on an unpushed head.
  - `flow-check.test.mjs`: `conduct` (1580), `trainChange` (1640, returns `{ p, wt, number, read, short }`), `makeGh` (imported at 13), `realGit` (20), the two neighbour cases (1733 and 1752) and the `Invariant (T1 to T8)` comment (1596) all exist as described. `head is not pushed` matches no existing test name, so the `--test-name-pattern` in 1.1 selects exactly the new case.
  - `scripts/test-map.json` lists `flow-check.test.mjs` already, so no map edit is needed; no test file is added or moved.
- `release.md`: `packs: []`, a `##` title and a body, no fence left open. No task bumps a version, edits a CHANGELOG or a CI pin, or numbers an ADR.
- Project rules (CLAUDE.md): the new case names its invariant, layer and suite (task 1.1); the pin search for `T1 to T8` and `Invariant (` is stated; gate rows 1.4 and 2.1 each get their own `pass` row with `selected` and `suite:` lines, commands copied literally; the last-phase evidence gate comes after the last base merge; the lock check and `TMPDIR` are named; no checkbox example in tasks.md.

## Scope

correct. Two nits from the review of `flow-readout-openspec-only`, nothing else. Non-goals exclude `flow-check.mjs`, the sibling roadmap line and the other `Invariant (T-<n>` comments.

## Findings by section

- Proposal, tasks, test strategy: no findings. Each of AC-1 to AC-4 has a task and a way to verify it (the test, the mutation recorded in `evidence.md`, the `grep -c`, the two `git diff` commands). One case per guard: the case covers both the `not-pushed` side and the pushed control, and the mutation proves it is not vacuous.
- Design and specs: none by design (devkit-lite, no spec delta, no ADR). Fine.
- Omissions: no findings.

## Risks to watch during implementation (not blockers)

- Task 1.1 relies on a local empty commit leaving every earlier stage current, so the walk reaches `delivery`. `staleness` (`deliver-check.mjs:543` onward) judges the commits since the recorded sha by the files they touch, so an empty commit should not stale evidence. The 1.1 check run will show it at once; if a stage turns stale, the fix is in the test's setup, with no scope change.
- The 1.2 mutation must be undone before the gate; task 2.2 already checks `git diff origin/main -- plugins/openspec/hooks/flow-check.mjs` prints nothing.

## Mandatory questions

1. Objective problem: yes. 2. Measurable: yes, AC-1 to AC-4. 3. Error behaviours: not applicable beyond the `not-pushed` readout, which is the subject. 4. Edge cases: the pushed control is covered. 5. Dependencies: the merged `flow-readout-openspec-only`, present on the base. 6. Contracts: unchanged. 7. Two developers differing: little room, since the case is specified step by step. 8. Implicit decisions: none found. 9. Tasks deliver the outcome: yes. 10. Discovered late: only the empty-commit staleness point above.

## Top production failures

Not applicable: no production code changes. The one realistic failure is a vacuous test, which the mutation in 1.2 and the control half of the case rule out.
