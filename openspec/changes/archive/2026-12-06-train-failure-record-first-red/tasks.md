<!-- devkit-stage tasks result=passed attempt=1 commit=none -->
# Tasks

## 1. Read the record

- [x] 1.1 Read `openspec/trains/67.md` (its `Failure of kit-manifest-stale-digest` and `Failing tests` sections) and `openspec/trains/67/*.tap` without checking out head `6e804501` or rerunning; write `proof/first-red-reading.md` with, per failing test, the file, the test name, the first error line, the matching `not ok` line of the TAP, and found or not found; then the verdict and any gap with the record line it concerns (AC-1, AC-2). Check: `grep -c "^not ok" openspec/trains/67/*.tap` equals the proof's count.

## 2. Close the line

- [x] 2.1 Tick `train-failure-record-first-red` in `openspec/roadmaps/train.md` with the verdict; add a line there for each gap the reading found (AC-3). Check: `python3 scripts/check.py`.
