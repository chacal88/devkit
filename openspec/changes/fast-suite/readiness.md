<!-- devkit-stage readiness result=passed attempt=9 commit=a731b2180f3921d679769578660251d026dd8b2b -->
# Readiness review: fast-suite (round 9)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 8 approved the plan at `171d5cec`. Since then tasks 3.4 to 3.8 were implemented and `design.md` was
edited in three places, all of which the plan's tasks 3.7 and 3.8 instruct: the `T-24` row of the D-9
pinned-rules table, the `change-loop.mjs` row of the D-15 table (it gains `change-state-listing`), and the
D-15 note on `delivery-train-boarding` and `validate-type.test.mjs`. `tasks.md` changed only by ticking
3.6 to 3.8. `openspec validate fast-suite --strict` passes and `python3 scripts/check.py` passes. No test
file was run. Judged: whether the plan is still ready, not whether the implementation is right.

## 2. Scope validation
Classification: correct. No edit adds behaviour or scope: the three design edits record a test pin and two
test files found by the greps the tasks ask for, and the specs, proposal and `release.md` are unchanged
since round 8 (the release note still reads).

## 3. Proposal review
No finding. The hub counts and AC-8 wording are untouched.

## 4. Design review
Claims re-derived against the code:
- D-9 `T-24` row: `scripts/test-suite.mjs:41` has `USAGE` ending `[--own-files [--direct]]`, and
  `plugins/openspec/hooks/test-suite.test.mjs:1502` carries the regex the row says task 3.7 makes. Matches D-14.
- D-15 `change-loop.mjs` row: `change-state-listing.test.mjs` exists, is under `change-loop.mjs`'s key in
  `scripts/test-map.json` (lines 508 and 1547) and in `proof/direct-entries.txt:23`, and is in the
  `change-loop.mjs` entry the proof lists.
- The `delivery-train-boarding` note: the `train-loop.mjs` `direct` entry in the map holds exactly the four
  tests the note names (after, archives, depart, next); boarding stays in the key's `files`-style links
  elsewhere in the map, so M6 (a test nothing links to) is not tripped. The note follows from M8 (a `direct`
  entry is a subset of its key's list).
- The hub counts of round 8 are not edited.

## 5. Specs review
No finding. The deltas are unchanged; the table edits add no outcome row without a scenario (the T-24 row
sits under T-24 of D-9, which adds the `--direct` cases).

## 6. Tasks review
No finding. Only checkboxes of 3.6 to 3.8 changed; order and the gate commands are as approved. 3.9 onward are
open and still reference the same decisions.

## 7. Omission detection
No open gap.

## 8. Execution risks (top 5 failures)
1. The change-loop direct gate may exceed 120 s; 3.9 records it and stops above 300 s (unchanged).
2. A new topic test brought by a later base merge is left out of an entry; the note on `direct` subsets and
   the train's whole run are the backstop.
3. Reading AC-8 as "at most half"; the plan says plainly it is not.
4. Line numbers in design tables drift (`:1502`); the tests are also named.
5. The whole-suite floor stays above 300 s (decision 7).

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- F-1. Low, Nice to have. Line numbers cited in design tables drift as tasks edit those files.

## 11. Explicitly out of scope
The implementation's correctness, the CI runner's speed, and running the gate parts.

## 12. Mandatory review questions
1. Objectively defined problem? Yes.
2. Measurable result? Yes.
3. Error behaviours defined? Yes.
4. Edge cases covered? Yes.
5. Dependencies clear? Yes.
6. Contracts defined? Yes.
7. Can two developers interpret this differently? Not on a material point.
8. Implicit decisions? None found.
9. Do the tasks deliver the outcome? Yes.
10. Discovered too late? Direct-tier timing, found at 3.9 with a stop.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? A direct entry missing a later reader; the train runs the whole suite.
