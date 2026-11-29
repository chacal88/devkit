<!-- devkit-stage readiness result=failed attempt=29 commit=befcf66abfa205b1c1e89d53840267cc856b9b30 -->
# Readiness review: coordination-panels

Round 29, on HEAD `befcf66a`. Since round 28 (`57b0104d`), one commit landed: the plan revision, attempt 24. It
replaces M-2's conditional equality with a code change. The board builds each in-progress row's entry from the
run file that records the change, through a `stateFactsOf` extracted from `stateEntries`. It also rewrites
task 5.9c, extends 5.9e, corrects the numbering reason (L-1) and adds the taken-number rule (L-2).

What I read:
- `git diff 57b0104d HEAD -- openspec/changes/coordination-panels docs/adr`.
- `plugins/openspec/hooks/change-loop.mjs`: `runFactsOf` `:936-948`, `changeState` `:984-1018`, `mainRoot`
  `:1526-1529`, `locate` `:1552-1562`, `isPlanStage` `:1603-1606`, `archivedDates` `:2001-2025`,
  `stateEntryOf` `:2124-2126`, `stateEntries` `:2130-2161`.
- `plugins/openspec/hooks/run-file.mjs`: `runFilePath` `:22-28`, `runFiles` `:34-40`, `runFileOfChange` `:46-52`.
- `plugins/openspec/hooks/guard.mjs:1825-1831` (`mainCheckout`).
- `plugins/openspec/hooks/roadmap-loop.mjs`: `boardJsonOf` `:693-700`, `sharedReads` `:902-911`,
  `collectRoadmap` `:917-1050`, `statusBoard` `:1821-1835`.
- `plugins/panel/hooks/roadmap-panel.ts:46-57` and `:89-128`, and `plugins/panel/hooks/model.ts:151-152` and `:176`.
- `specs/devkit-panel/spec.md:111` and `:123`, and `openspec/config.yaml`, including `rules.readiness`, which I applied.

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- A pure call that compares `stateEntryOf(action, runFactsOf(run, 'a', { onRoadmap: true }))` for the board's
  empty run with four run records, each in session mode (`changeSessions: true`) and in plain mode. Results
  are under M-3.
- `python3 scripts/check.py`: exit 0.
- No test, as the caller asked.

The caller gave facts and suggested no verdict. The working tree has no edits under the change folder, only the
two untracked proof files. I judged HEAD.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, for two narrow reasons.
  - Task 5.9c does not say which run mode cases (2) to (4) use, and the red run it promises depends on it (M-3).
  - D-22's cost claim, "no extra process", is false: the lookup starts `git` processes per row (M-4).
- What checks out:
  - The extraction can be done as described.
  - `collectRoadmap` can return the facts with no GitHub call.
  - The pane's drawing of a `blocked` entry on an in-progress row is defined.
  - M-2 is closed.

## 2. Scope validation
Classification: correct. The new code (`stateFactsOf`, `stateFacts` on `collectRoadmap`'s result) serves AC-4 and
AC-12. The text board, `phases` and the groups stay unchanged (D-22, task 5.9c).

## 3. Proposal review
- `proposal.md:33-35` now states the equality without a condition. That matches the spec and D-22.
- L-1 is closed. The numbering reason now names the test files outside the rewrite (`deliver-check.mjs:30-45`)
  and T-21's pin, and says that the `devkit-reviews` check accepts the numbering edits.
- The conflict with the release-note rule is still written down, not silent. I name it again so the owner sees
  it at re-approval. It is not a finding.

## 4. Design review
- **Is the extraction possible as said?** Yes.
  - The lookup is inline at `change-loop.mjs:2154-2158`, as D-22 says:
    - `runOfId` (`:2135`);
    - in session mode, the line from `listRoadmaps(mainRoot(start))`;
    - the first `after:` that is not archived, gated by `isPlanStage(start, cid, action)`;
    - then `runFactsOf(..., { onRoadmap: roadmapIds.has(cid) })`.
  - Every input is in the signature `stateFactsOf(start, id, action, { roadmapIds, archived })`.
  - `collectRoadmap` holds `all` (`roadmap-loop.mjs:927`), from which it builds `roadmapIds`. It also holds
    `archived` (`:951`) and `actions` (`:992`).
- **No GitHub call?** Yes, on the board path. `statusBoard` passes `withDates: true` and `shared`
  (`roadmap-loop.mjs:1831`), so `archived` comes from `sharedReads`' single `archivedDates` (`:904`). The lookup
  itself reads files and git only. On the state command's side, `archived` is lazy today (`:2139`, `:2151`,
  `:2157`); see L-3.
- **No extra process?** No. See M-4.
- **The pane's drawing of a `blocked` entry on an in-progress row.** Defined, and the code handles it today.
  - `inProgressRows` takes who acts from the entry: `whoActs` reads `blocked` as the owner
    (`model.ts:151-152`). The row is drawn in the accent colour with `tint` (`roadmap-panel.ts:111-127`).
  - The Now box counts that row (`model.ts:176`). If it is the first owner row, the box names it with
    `state.reason.text` (`roadmap-panel.ts:49-51`). A `blocked` entry always carries a reason
    (`change-loop.mjs` `blockedReason`, `declaredEnd`).
  - `specs/devkit-panel/spec.md:111` ("`blocked` SHALL read "you act"") and the scenario at `:123` cover it.
  - D-22's sentence "the pane draws the entry (who acts, dots, stage) on the row where the board placed it" is
    consistent with all of this.
- **D-16 and the numbering.** These are unchanged and still true (`deliver-check.mjs:2345`, `decisions.md:4`).

## 5. Specs review
No findings. `specs/roadmap-coordination/spec.md:27` and the new scenario `:29-31` state the equality without a
condition. After the extraction that is true in either run mode, because both sides call the same lookup and
the same `stateEntryOf`.

## 6. Tasks review
- 5.9c: M-3. Its Done command also leaves out two test files that call `stateEntries`; see L-5.
- 5.9d: unchanged, and executable.
- 5.9e: the re-run of 6.1 and 6.2 on the final head is consistent with the rule on real-run proof, and it
  re-measures AC-13 after M-4's added git calls.
- The AC table now maps AC-12 to 5.9c. Correct.
- The Workflow follow-up's L-2 line names the files to renumber, T-21's pins included. L-2 is closed.

## 7. Omission detection
No omission beyond M-3 and M-4.

## 8. Execution risks (top 5 failures)
1. Cause: 5.9c's cases (2) to (4) are written in one run mode. Impact: case (2) passes before the fix in plain
   mode, so there is no red run. In session mode, case (4) fails in `reason` only, not in `state` as the task
   says. The implementer then bends the test or the proof. Prevention: M-3.
2. Cause: D-22 says "no extra process". Impact: the bench reads it as a claim and finds per-row `git
   rev-parse`. Or the AC-13 bound slips and nobody looks at the lookup. Prevention: M-4. 5.9e re-measures the
   bound.
3. Cause: `stateEntries` passes a null `archived` and `stateFactsOf` lists the archive itself. Impact: the
   state command asks GitHub for the archive listing once per id instead of at most once per command.
   Prevention: L-3.
4. Cause: ADR 0042's `Number:` item keeps a stray continuation line. Impact: the record reads as two
   sentences, one of them broken. Prevention: L-4.
5. Cause: another change takes 0042 on main first. Prevention: the L-2 line in the Workflow follow-up already
   covers it.

## 9. Mandatory fixes before implementation
- [ ] **M-3**: Medium, Mandatory before implementation.
  - Where: `tasks.md:516-520` (5.9c, cases (2) to (4)).
  - The problem: case (1) says "a session-mode default run". Cases (2) to (4) do not say a mode. The task
    states the expected red as "`state`, `reason`, `stateIcon` and `title` differ, `state` too in (3) and (4)".
    The pure call against the board's empty run gives:
    - session mode, queued: `reason`, `stateIcon`, `title`;
    - session mode, declared blocked: `state`, `reason`, `stateIcon`, `title`;
    - session mode, in-flight GitHub wait: `reason` only (`ready`, rule S3 before S4 in `changeState`,
      `change-loop.mjs:990-995`);
    - plain mode, queued: no difference (`queued` is read only by `heldReason` under session mode,
      `:976-979`, `:1005-1008`);
    - plain mode, declared blocked: `state`, `reason`, `stateIcon`, `title`;
    - plain mode, in-flight GitHub wait: `state` (`waiting-on-github`), `reason`, `stateIcon`, `title`.

    So the stated red holds only with case (2) in session mode and case (4) in plain mode. The task's own
    wording also reads as if `state` differs in (2).
  - Correction: name the mode of each case:
    - (2) session mode, queued for a place: `reason`, `stateIcon` and `title` differ;
    - (3) either mode;
    - (4) plain mode, in-flight wait: `state`, `reason`, `stateIcon` and `title` differ.

    Reword the parenthesis to match.
- [ ] **M-4**: Medium, Mandatory before implementation.
  - Where:
    - `design.md:626-628` ("local reads of the run files ... per in-progress row; no GitHub call and no extra
      process");
    - the caller's facts repeat it, and `release.md` and the ADR do not.
  - The problem: the lookup starts processes.
    - `runFileOfChange` calls `runFiles`. That calls `runFilePath` once for the default and once per named run
      file, and each call runs `git rev-parse --git-common-dir` (`run-file.mjs:25`, `:35`, `:39`).
    - For a change no run records, `mainCheckout` runs one more (`guard.mjs:1827`).
    - In session mode, `mainRoot` runs one (`change-loop.mjs:1527`).
    - When the line has an `after:`, `isPlanStage` calls `locate`, which lists the worktrees and reads the
      branch (`:1553-1561`).

    On this repository (one run file) that is one to about four git processes per in-progress row, on each of
    the six boards whose rows are open. "No GitHub call" holds.
  - Correction: replace "no extra process" with the real cost. That is no GitHub call and no node process, plus
    per row one `git rev-parse` per run file, one more for an unrecorded change, and in session mode the main
    checkout's and, for a line with `after:`, `locate`'s git calls. 5.9e's re-measure of the 15 s bound is the
    check. Optional within scope: hand `stateFactsOf` the run files that `collectRoadmap` reads once, but that
    is the planner's call.

## 10. Optional improvements (within scope)
- [ ] **L-3**: Low, Fix during implementation.
  - Where: `design.md:614` (`stateFactsOf(start, id, action, { roadmapIds, archived })`).
  - The problem: `stateEntries` computes `archived` lazily and shares it across ids (`change-loop.mjs:2139`,
    `:2151`, `:2157`). The design does not say what `stateEntries` passes. If it passes `null` and
    `stateFactsOf` lists the archive itself, the state command asks GitHub once per id.
  - Correction: say that `archived` is the caller's value, either a Set or a getter that the caller memoizes,
    so the state command keeps at most one archive listing.
- [ ] **L-4**: Low, Fix during implementation.
  - Where: `docs/adr/0042-coordination-panels.md:8`.
  - The problem: the revision rewrote line 7 but left the old continuation ("cannot renumber a record (ADR 0034
    ...), so the delivery numbers nothing for this change"). It now follows a complete sentence.
  - Correction: delete line 8.
- [ ] **L-5**: Low, Nice to have.
  - Where: 5.9c's Done command (`tasks.md:528-530`).
  - The problem: `roadmap-named.test.mjs:522` and `change-loop-release-note.test.mjs:266` also call
    `stateEntries`, and the Done command does not run them. 5.9e's evidence gate covers them.
  - Correction: add them to the Done command so that the extraction is checked where it lands.

## 11. Explicitly out of scope
- [ ] Changing the train's join so that its citation rewrite reaches test files. This is the retro proposal in
  the Workflow follow-up.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes. A row with no action or on another machine has `state: null`, and a
   `blocked` entry on an in-progress row is drawn as the owner's.
4. Are edge cases covered? Yes, in the spec. 5.9c's world is not pinned (M-3).
5. Are dependencies clear? Yes. The order is:
   1. 5.9c and 5.9d;
   2. 5.9e when the train frees the lock;
   3. the re-run of 6.1 and 6.2;
   4. 6.9, the evidence and the bench;
   5. pull request 204 on main, then a merge of main and the pull request.
6. Are contracts defined? Yes. `stateFactsOf`'s `archived` input needs a sentence (L-3).
7. Can two developers interpret this differently? Yes, on the run mode of 5.9c's cases (M-3).
8. Are any decisions implicit instead of written? No. One written claim is false (M-4).
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? That case (2) or case (4) of 5.9c does not
    fail first as the task says. Also, that the lookup's cost statement is wrong.

## 13. Final conclusion
- Can we start? 5.9d can go ahead. 5.9c should wait for M-3's wording.
- What must be fixed?
  - M-3: name each 5.9c case's run mode and its failing fields.
  - M-4: replace "no extra process" in D-22 with the git calls the lookup makes.
- Main risk if ignored: a test-first task whose red run cannot be produced as written, and a design cost claim
  that the bench will refute.
