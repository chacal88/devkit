<!-- devkit-stage retro result=passed attempt=1 commit=d3323c45c7ab6eaddc6ee912f85b0d9986c45cbe -->
## Retro: tick-leftover-code-removal

1. Went wrong: round 1 of the review failed on seven canonical requirements that still described the deleted tick (its stop, its fetch, its delegated-gate hand-off, its task fields), because the plan listed the requirements by the code it deleted and read the others under a "reading rule" instead of sweeping every canonical spec for the removed words. Two plan claims also moved under the change: the base merged twice while the change was in review (trains 141 and 142), each time moving the digest or a pinned text, and a test that read a document the map had listed as slow-only went red only in the evidence gate (test-map-document-keys).
2. Better next time: before the first review round, a removal change greps every canonical spec for the removed names and words and puts each hit in a delta (MODIFIED, or REMOVED plus ADDED under a new name) or lists it as kept, with the reason, in a proof file; and a new test that reads a repository document runs the map's document test alone before the gate.
3. Remember: a deletion's spec work is a sweep of the whole canonical tree by the removed words, not the list of requirements the deleted code served.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The canonical specs are swept mechanically for the removed words before the first review, so requirements outside the deleted code's list are found by the author, not the spec reviewer | process-friction | rule | project |

## Proposed updates

### `CONTRIBUTING.md` (process-friction)
A removal change sweeps the whole canonical spec tree for the removed names and words before its first review round, and each hit goes into a delta or into a list of kept wording with its reason.
- before: A change that deletes a test file lists, for every kept symbol the file covered, the test that covers it afterwards, or the invariant it drops and why. A removal change merges the base before its first review round, because the removed names can return from it.
+ after: A change that deletes a test file lists, for every kept symbol the file covered, the test that covers it afterwards, or the invariant it drops and why. A removal change merges the base before its first review round, because the removed names can return from it, and greps every canonical spec under `openspec/specs/` for the removed names and words before that round: each hit is in a delta (MODIFIED, or REMOVED and ADDED under a new name) or in a proof file that lists the kept wording and why.
- Answer: approved
- Applied: yes
