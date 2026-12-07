<!-- devkit-stage readiness result=passed attempt=2 commit=4f0c38c9e62287e6704248d219b33a0979c1445b -->
# Readiness review: change-state-other-machine

Round 2 (head `4f0c38c9`). Round 1 was NEEDS-REVISION with F-1 to F-5. No test file or suite was run.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. One edit outside the probe and the board is new in this revision: the `ids`
option of `stateEntries` in `change-loop.mjs`. It is named in proposal.md (What Changes, Impact), in
design.md D-1, in the file table (line 456) and in `release.md`. It is limited to that function.

## 3. Proposal review
AC-1 reads word for word as ADR [change-state-other-machine] decision 1 (`docs/adr/change-state-other-machine.md`
lines 45 to 50):
- the entry for each change the machine claims on `origin` or holds a place for;
- `root` null;
- every other change `null`;
- when the states cannot be read, every `state` `null` and the other keys unchanged.

proposal.md lines 29 to 36 and 71 say the same. The ADR's second consequence (lines 72 to 74: one
unreadable change nulls every state of the answer for that read) matches D-1 lines 149 to 153 and risk
row 598. proposal.md line 16 and tasks.md lines 251 to 254 name per-change isolation only as a
candidate follow-up that would amend the ADR.

## 4. Design review
Claims re-derived on the code (all hold):
- `stateEntries` is at `change-loop.mjs:2324` and is exported. Its list line is `const ids = id !== null ?
  [id] : listingIds(...)` (2332). It takes no list of ids today. It reads `runIndexOf` once (2328), and
  an unknown id throws `no change named` (2347). So the `ids` option, the one read and the whole-call
  throw (D-1, Assumptions) are real.
- Callers of `stateEntries(` are the `state` command (3747), `change-loop-release-note.test.mjs:266` and
  `roadmap-named.test.mjs:495` and `1515`. None passes `ids`, so a default of `null` leaves them alone.
  The only other call is the first-rule `probeStates` (`roadmap-loop.mjs:2824`), which task 1.4 replaces.
- `runIndexOf` is exported from `run-file.mjs:94`. `occupied` is at `run-file.mjs:135` to `140`.
  `remoteClaims` is at `change-loop.mjs:2537` and `thisMachine` at `2509`.
- `contextOf` (`roadmap-loop.mjs:3203` now; D-1 cites the merged head's 3167, and the plan says to
  re-locate by name) has no `runIndex` yet. The seam for J8 is a real, small edit.
- `scripts/test-map.json` has the key `change-loop.mjs` in `direct` (line 2009 on) and in `files`
  (692 on). The edit selects those tests at both gates and no map edit is needed, as proposal.md and
  the Estimate say. The estimate counts the longer gate (1 h, plus 0.75 h).
- `openspec validate change-state-other-machine --type change --strict`: valid. The two INFO lines are the
  known sibling-archive notes (D-7, Workflow follow-up).

No stale per-change-isolation wording. Grep of `isolat|its own try|only that change|per-change|per
selected|each in its own|keeps the other|null only`: every hit is one of these:
- a Rejected-alternatives entry (design.md 183 to 186);
- the revision history (design.md 12, 22);
- the candidate follow-up (tasks.md 251, proposal.md 16, risk row 598);
- the per-change cost in seconds (tasks.md 159, design.md 156, 388, 399);
- the `where`/`icon`/`waitsForPlace` `try` blocks (design.md 155), which stay per change and are
  correct.

`release.md` and the spec delta already say "every `state` null" and "`ids` option, the entries in one read".

## 5. Specs review
The ADDED requirement carries one scenario per side and guard: claimed, placed here, no claim, claimed
by another machine, claim read with no machine name, run files unreadable, and a change that cannot be
read (every state null, the other change's included). Each of J1 to J8 maps to one of them.
The board's MODIFIED blocks are unchanged by this revision.

## 6. Tasks review
- Test table, one test per side or guard:

| Test | Covers |
|---|---|
| J1 | claimed by this machine |
| J2 | placed here, claimed by another machine |
| J3 | no claim, no run |
| J4 | claimed by another machine |
| J5 | one unreadable selected change nulls every state, exit 0, other keys pinned against a first run |
| J6 | through the injected ssh |
| J7 | claim read with no machine name |
| J8 | run files unreadable, through the `runIndex` seam |
| N1 | the `ids` option: order, one read per run file, empty list, an unknown id throws, `id` wins |

  Before and after columns are given for each.
- The `grep -c "^test('change-state-other-machine AC-1"` check prints 8: the base file already holds 3
  such titles (lines 341, 354, 369) and J2, J3, J4, J7, J8 add 5.
- Reopened tasks are consistent with the design:
  - 1.2 (J1, J5, J6 edited; J2 to J4, J7, J8 and N1 added; C1 and C4 take `thisMachine()`; B1 to B9, O1, E1 to E3, C2 and C3 stand).
  - 1.3 (the red run lists J1 to J8 and N1).
  - 1.4 (`probeStates` with `ids`, the `ids` option, the `runIndex` seam, the greps).
  - 1.5 (D-9's sentence of line 328).
  - 1.6 and 1.7 (the one-read expectations: run (4) every state null).
  - 2.6 (the scope check on `stateEntries` only).
- Gate cost: the phase gate selects `change-loop.mjs`' `direct` tests. The gate rows are literal, with
  `selected` and `suite:` lines. The real-git rows cover only the three touched files, which is
  consistent with CLAUDE.md.
- No task bumps a version, edits a CHANGELOG line or a pin, or numbers an ADR. `release.md` is readable.

## 7. Omission detection
No findings, except the Low item in section 10.

## 8. Execution risks (top 5 failures)
1. The probe passes the 15 s limit on a loaded machine. Impact: a machine reads as not answering.
   Prevention: D-10 and task 1.6 time it, and the coordinator approves the bound before 1.9.
2. One unreadable change blanks every state of an answer. This is accepted by the ADR and pinned by J5
   and run (4).
3. A placed-here change whose claim names another machine is paid for with no reader. Bounded by the
   places a run holds, counted in `n`.
4. J7's setup (`update-ref` to `~1`) may not read as `machine: null`. The test asserts the setup first
   and the implementer stops and reports.
5. The `ids` edit changes a function with other callers. The default is `null`, R1 and the `state`
   command's tests stay unedited and run at the gates.

## 9. Mandatory fixes before implementation
None open.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: tasks.md task 1.4's check says the `change-loop.mjs` diff "changes only
  `stateEntries`' signature, its list-of-ids line and its header comment". Design D-1 (line 129) names
  the destructured option `ids` and the new local `list`, and says to name it as the implementer finds
  clearest. The existing local `const ids` (`change-loop.mjs:2332`) cannot coexist with a parameter
  `ids`, and renaming it to `list` also changes the `return ids.map` line (2343). So a faithful
  implementation touches a fourth line and fails the literal check. Smallest correction: write `ids:
  only = null` in the signature and `const ids = id !== null ? [id] : only !== null ? only :
  listingIds(...)` in D-1, or add the `return` line to the check.

## 11. Explicitly out of scope
- [ ] Per-change isolation of an unreadable state: candidate follow-up, opened only on a measured reason.
- [ ] The base's 81.8 s `status --json` (a defect of `main`; Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: AC-1 to AC-6, J1 to J8, N1 and the real runs.
3. Are error behaviors defined? Yes: every state null on a failed read, exit 0, and the other keys unchanged.
4. Are edge cases covered? Yes: J3, J4, J7 and J8, and the no-machine claim (B9).
5. Are dependencies clear? Yes: the sibling is merged and its archive is first.
6. Are contracts defined? Yes, in the ADR, the spec delta and D-1/D-2.
7. Can two developers interpret this differently? Only the local name in section 10.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? The real time against 15 s, which task 1.6 measures before the gate.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing mandatory; the section 10 naming line is optional.
- Main risk if ignored? The probe's time on a loaded machine, and a literal-check mismatch on the `ids` edit.
