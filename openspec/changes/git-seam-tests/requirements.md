<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> The suite's tests stop depending on real git by default. Today `gh` is injectable (`makeGh`) but each hook module has its own local `git(root, args)` that spawns git (`plugins/openspec/hooks/change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`, `conduct-check.mjs`, `flow-check.mjs`, `roadmap-loop.mjs`, `train-loop.mjs`, `release-merge.mjs`, `status-line.mjs`, `project-loop.mjs`), and the tests build a real repository per test and often run the script as a process; fast-suite measured 5,705 to 26,249 git calls per slow test file, a whole suite of 720 s and a hook-script change's gate of 17 to 22 minutes (`origin/fast-suite`: `openspec/changes/fast-suite/proof/profile.txt`, `levers.txt`, `gate-pair.txt`). Wanted: one shared, injectable git seam; tests of decisions take facts and need no git; a fake git by default in the tests, and an environment variable that runs the same tests against real git (the train's and CI's whole-suite run set it, so a fake that drifts from real git is caught before main); a thin layer that always uses real git for what reads or changes a repository for real (the collectors' contract, the guard, the train's and release's merges). First task, before any design is final: classify the suite (about 3,900 tests in 68 files after fast-suite's splits): how many tests are pure decision, how many need a real repository, per file, and what share of the git calls each group makes; the plan's time targets come from that measurement, not from a guess. No behaviour of the hooks changes.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
