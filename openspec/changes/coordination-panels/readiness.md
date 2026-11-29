<!-- devkit-stage readiness result=failed attempt=30 commit=971482c8eaea86dd70d8c24571ec676d5ecdd0b8 -->
# Readiness review: coordination-panels

Round 30, on HEAD `971482c8`. Since round 29 (`befcf66a`), one commit landed: the plan revision, attempt 25. It
states each 5.9c case's run mode and exact record, rewrites D-22's cost and measured differences, says what
`archived` each caller passes, adds two test files to 5.9c's Done command and deletes the ADR's leftover line.

What I read:
- `git diff befcf66a HEAD -- openspec/changes/coordination-panels docs/adr`.
- `tasks.md:511-544` (5.9c to 5.9e) and `design.md:614-640` (D-22).
- `plugins/openspec/hooks/change-loop.mjs`: `render` `:855-859`, `runFactsOf` `:936-948`, `blockedReason` `:952`,
  `declaredEnd` `:964-971`, `changeState` `:984-1018`, the `blocked-why.*` texts `:410-425`, `mainRoot`
  `:1526-1529`, `locate` `:1552-1562`, `stateEntryOf` `:2124-2126`, `stateEntries` `:2130-2161`.
- `plugins/openspec/hooks/run-file.mjs:13-90` (`emptyRun`, `runFilePath`, `runFiles`, `runFileOfChange`, `readRun`).
- `plugins/openspec/hooks/guard.mjs:1825-1831` (`mainCheckout`).
- `plugins/openspec/hooks/roadmap-loop.mjs:2000-2022` (`replyCmd`, which writes a declared end).
- `docs/adr/0042-coordination-panels.md:5-9`, and `openspec/config.yaml`, including `rules.readiness`, which I applied.

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- A pure call of `stateEntryOf(action, runFactsOf(record, 'a', { onRoadmap: true }))` with 5.9c's four records,
  against the board's empty run (`emptyRun()`, `changeSessions: false`, which is what `alpha` reads with no run
  file). Results are under M-5.
- `python3 scripts/check.py`: exit 0.
- No test, as the caller asked.

The caller gave facts and suggested no verdict. The working tree has no edits under the change folder, only the
two untracked proof files. I judged HEAD.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, for one narrow reason. Task 5.9c's case (3) record has no `params`, and with it the
  state command throws instead of printing an entry (M-5).
- What checks out:
  - M-3 is closed for cases (1), (2) and (4): their modes and fields match the pure call exactly.
  - M-4 is closed: D-22's cost now names the git calls, each anchor checks out, and 5.9e's re-measure is the check.
  - L-3, L-4 and L-5 are closed.

## 2. Scope validation
Classification: correct. No scope moved in this revision.

## 3. Proposal review
No findings. Only the stage header changed. The written conflict with the release-note rule (ADR 0042 numbered
by hand) stays visible for the owner at re-approval; it is not a finding.

## 4. Design review
- D-22's measured differences (`design.md:623-627`) match the pure call against the board's empty plain run:
  - ticket only, session mode: `reason`;
  - queued, session mode: `reason`, `stateIcon`, `title`; plain mode: nothing;
  - declared blocked, either mode: `state`, `reason`, `stateIcon`, `title` (once the record carries its `params`);
  - in-flight wait, plain mode: all four; session mode: `reason` only.
- The cost sentence (`design.md:628-633`): each anchor checks out. `run-file.mjs:25` (`runFilePath`'s `git
  rev-parse`), `:35` and `:39` (`runFiles`), `guard.mjs:1827` (`mainCheckout`), `change-loop.mjs:1527`
  (`mainRoot`) and `:1553-1561` (`locate`). M-4 is closed.
- `archived` (`design.md:634-636`): the state command passes its `archived ??= archivedOnDefault(...)` getter
  (`change-loop.mjs:2139`, `:2151`, `:2157`), and the board passes the dates it already holds. L-3 is closed.

## 5. Specs review
No findings.

## 6. Tasks review
- 5.9c: M-5 on case (3)'s record. Cases (1), (2) and (4), the two guards and the Done command are executable.
  L-5 is closed: `roadmap-named` and `change-loop-release-note` are in the Done command, in both git modes.
- 5.9d and 5.9e: unchanged, and executable.
- ADR 0042: line 8 is gone, and the `Number:` item is one sentence. L-4 is closed.

## 7. Omission detection
No omission beyond M-5.

## 8. Execution risks (top 5 failures)
1. Cause: 5.9c case (3) writes `declared: { a: { state: 'blocked', why: 'no-progress' } }` with no `params`.
   Impact: the state command throws `reply blocked-why.no-progress needs the parameter stage`. After the fix,
   the board throws the same way through `stateFactsOf`. The case can never pass, and the implementer guesses a
   record. Prevention: M-5.
2. Cause: the board's per-row git calls on six boards. Impact: AC-13's 15 s bound slips. Prevention: 5.9e's
   re-measure, which D-22 names as the check.
3. Cause: the board's empty run is plain (`emptyRun().changeSessions` is `false`). Impact: if a test gives
   `alpha` a session-mode run file, cases (1) and (4) stop failing first. Prevention: 5.9c already says
   `alpha` has no run file. Keep it so.
4. Cause: another change takes 0042 on main first. Prevention: the Workflow follow-up's L-2 line covers it.
5. Cause: none further grounded in this package.

## 9. Mandatory fixes before implementation
- [ ] **M-5**: Medium, Mandatory before implementation.
  - Where: `tasks.md:521` (5.9c, case (3)'s record).
  - The problem: `declaredEnd` renders a blocked end with `blockedReason(lang, declared.why, declared.params,
    id)` (`change-loop.mjs:970`, `:952`). `blocked-why.no-progress` is `'{stage} came back with nothing
    changed'` (`:411`), and `render` throws when a parameter is missing (`:855`). `readRun` keeps `declared` as
    written (`run-file.mjs:86`). So the record as the task writes it makes `change-loop.mjs state --change a`
    exit with `reply blocked-why.no-progress needs the parameter stage`. The real writer always stores
    `params` (`roadmap-loop.mjs:2021`, `{ state, why, params: rest }`). With
    `params: { stage: 'implementation' }` added, the pure call gives the stated red: `state`, `reason`,
    `stateIcon` and `title` differ.
  - Correction: write the record as
    `declared: { a: { state: 'blocked', why: 'no-progress', params: { stage: '<a stage id>' } } }`, or use a
    `why` whose text takes no parameter (for example `not-opened`, `:418`).

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- [ ] Changing the train's join so that its citation rewrite reaches test files. This is the retro proposal in
  the Workflow follow-up.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes. A row with no action or on another machine has `state: null`.
4. Are edge cases covered? Yes. One test record is malformed (M-5).
5. Are dependencies clear? Yes. The order is 5.9c and 5.9d, then 5.9e when the train frees the lock, then the
   re-run of 6.1 and 6.2, 6.9, the evidence and the bench, then pull request 204 and a merge of main.
6. Are contracts defined? Yes. `stateFactsOf`'s inputs, `archived` included, are written.
7. Can two developers interpret this differently? Yes, only on what `params` case (3) carries (M-5).
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? That case (3) throws on both sides and
    never reaches the deep-equal.

## 13. Final conclusion
- Can we start? 5.9d can go ahead. 5.9c needs M-5's one-line record fix.
- What must be fixed? M-5: give case (3)'s declared record the `params` its text needs.
- Main risk if ignored: a test-first case that cannot pass, so the implementer invents a record the plan does
  not state.
