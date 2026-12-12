Verdict: approved
Commit: 12bc99d50d0acad29bf6c2ae3afdd2a88c8dec71

## Coverage analysis — overlap-mediator-adr (origin/main..HEAD)

### Findings
- [praise] plugins/openspec/hooks/roadmap-overlaps.test.mjs:270 — The main facts the record states are already pinned by existing assertions on unchanged code (closed run-file fields, file name and no run listing, own lock path, pruning that keeps the file, advice-only siblings line), which the train's whole-suite command runs.

In-scope surfaces: documentation only (`docs/adr/`, the change folder). No file under `plugins/`, `scripts/`, `openspec/specs/` or `.compozy/` is in the range.
Blocking gaps (8-10 without a plan): 0
Seams checked: none introduced; the diff adds no route, callsite, field or branch (mutation runs: 0).

No test is owed: the change introduces no behaviour that a test could protect. No test file and no runner was run in this review, as instructed; the gate rows are read from `evidence.md` and `proof/`, where both `--own-files` runs select no test file. The tests named below were read, not executed.

### Well covered
- Decision 1 (file names, folder, never listed as a run) — `overlap AC-4 overlaps file: overlapFilePath puts ... and runFiles and localRunFiles list neither as a run`.
- Decision 2 (own lock, whole entry, 4000-character map) — `overlap AC-4 overlaps file: a held lock makes updateOverlaps fail as busy ...`, `... readOverlaps drops an entry, one case each`, `overlap AC-4 overlap-record: a file of exactly 4000 characters is taken` and its refusals test.
- Decision 3 (no overlap field in the run file) — `overlap AC-4 run file: emptyRun and a run read from a file holding overlaps carry the closed field list and no overlaps`.
- Decision 4 (advice only, one reader) — `overlap AC-6 siblings: a recorded overlap entry whose map says b first changes neither the output nor the line`, `overlap AC-6 record-delegated: ... the same with and without a recorded overlap entry`, `overlap AC-4 one writer: ...`, `overlap AC-4 overlaps: a member whose plan gained a shared function is moved, with the recorded map as prior`.
- Decision 5 (pruning) — `overlap AC-4 overlaps: a member whose hold is archived leaves, and the two-member entry is deleted and listed` reads the file after the prune, so deleting the file there would turn it red.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none
