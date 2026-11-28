Verdict: approved
Commit: 3687007fb2c8d40f423ef5277c9dc73a73e57aa0

## Coverage analysis: blocked-why-held

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop-upfront.test.mjs:1758 — AC-5 contrasts hold vs no declared end only; no case with another declared blocked reason, so it cannot tell whether the wake block keys on why=held or on any declared blocked end (existing behavior, spec only requires the hold case).
- [nit] plugins/openspec/hooks/change-loop-declared.test.mjs (AC-6) — Skill-wording assertions pin literal substrings; a legitimate rewording turns them red. Matches the file's existing pattern.
- [praise] plugins/openspec/hooks/change-loop-declared.test.mjs (AC-1, AC-3, AC-4) — The seams from reply output to stop hook to run file to changeState title are asserted on real command output, in both languages, and the test asserts the absent ⏳.

In-scope surfaces: plugins/openspec/hooks (change-loop and roadmap-loop CLIs, message tables, changeState, decideRoadmap), plugins/openspec/skills (devkit, devkit-session), scripts/test-map.json.
Blocking gaps (8-10 without a plan): 0
Seams checked: reply CLI -> AC-1; message tables -> AC-2; stop hook -> AC-3; roadmap run record and changeState -> AC-4; freed place wakes no held change -> AC-5; skill wording -> AC-6; test map -> existing --own-files gate, green per proof/gate-1.6.txt (not re-run). Mutation runs: 0.
Test run: change-loop-declared.test.mjs, 70 tests, 70 pass, 0 fail.

### Well covered
- Reply contract in both languages with the end line first and exit 0 (AC-1, AC-2).
- Stop-hook path end to end from the real reply output (AC-3).
- Run file, derived state, icon and title, with the ⏳ asserted absent (AC-4).
- Freed-place wake as a contrast between a hold and no hold (AC-5).
