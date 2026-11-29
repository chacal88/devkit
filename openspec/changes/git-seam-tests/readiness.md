<!-- devkit-stage readiness result=passed attempt=9 commit=2de5201c47f7170944e74ca466bee4e3144115b0 -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: medium-high
- Ready to implement: yes, for phase 4's remaining tasks (4.6 to 4.10)

Round 9 judges the plan as changed since round 8 (`d8f25bc9`): plan commit `2de5201c` (design.md D-7 and D-8, proposal.md Impact), after the conversion commits `8d448cda`, `de37d7e5` and `eafff46f`. tasks.md and the spec delta are unchanged since round 8. `openspec validate git-seam-tests --type change --strict --no-interactive` reports the change valid. I ran no test file and no suite. No blocker is open. Two Medium findings are fixed in task 4.6's own commit; neither changes a requirement's behaviour.

Blockers: none.

## 2. Scope validation
Classification: correct. The new rows classify tests that already exist and already make real git calls; they add no behaviour and no scope. They widen D-7 (the real layer) from the designed rules to R-external for 34 more tests in 11 files, install-schemas.sh, `check.py`, `git diff --no-index`, and R-differential.

## 3. Proposal review
No finding. Impact says 53 converted files. I counted `fakeGitFile()` in 55 test files under `plugins/` and `scripts/`; two of them are `git-seam.test.mjs` and `git-fake.test.mjs`, which name it only in scratch child files, so 53 converted. This matches D-8's 53 + 11 + 8 = 72. I did not re-derive the 11 and the 8.

## 4. Design review
Claims re-derived against the code:
- `install-schemas.sh:30` is `root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"`, in the branch with no path argument, as the row says.
- `scripts/check.py`: `git_out()` (line 326) runs `git -C ROOT`; `rev-parse --show-toplevel` is at 353, `symbolic-ref` in `default_branch()`, `merge-base --is-ancestor` at 365. `validate-type.test.mjs:208` is the test the row names and runs `python3 CHECK_PY` with `cwd: REPO`, a program outside the test's process.
- `install-kit.mjs:114` runs `spawnSync('git', ['diff', '--no-index', ...])`, as the row says; it reads no repository.
- `merge-setup.mjs:37` runs `spawnSync('gh', ...)` and reports `missing: r.error?.code === 'ENOENT'`, which supports the row's "no `gh`, the hook takes its no-gh path". `gh` is installed here (`/opt/homebrew/bin/gh`), so the row's count is this machine's.
- `setup-block.test.mjs` calls `fakeGitFile()` at line 15 (commit `8d448cda`).

Fit with the spec and the ACs:
- "The real layer stays on real git" and AC-7. The requirement's list is open ("among them"). The installed `gh` reading the fixture repository fits "a repository another program reads"; `install-schemas.sh` and `check.py` on the suite's checkout fit the same phrase and "a read of the suite's own checkout". The outcome ("SHALL use real git with or without the switch") is true of the unmarked tests: the calls fall outside the test's process, so the fake never sees them. Two classes sit outside the requirement's lead sentence ("what reads or changes a repository for real"): `git diff --no-index`, which D-7 itself says reads no repository, and R-differential, which runs real git to compare against the fake. They fit only through "a git state or form the fake does not hold", read loosely. See finding M-1.
- AC-3. "The real calls fall to those of the real-layer tests" holds by definition once these rows are in the real layer, and the "No switch" scenario's "counted calls come only from the real-layer tests" stays true. The check direction is safe: D-12 fails a test that made a real call and has no D-7 rule, never a D-7 row that made none, so a machine without `gh` passes.
- AC-7 asks that the plan list the real tests by file and test. It does, by name, with "no mark" stated per row and in the paragraph "Calls a test does not make itself".
- D-9's floor and share were derived from the pre-4.6 sample, where the `gh` tests were counted as convertible. The 34 `gh` tests keep a few real calls each, so the converted share is somewhat lower than D-9 states. Task 4.7 measures each figure "as measured" against the target, so this is not a blocker (finding M-2).

## 5. Spec review
No new finding beyond M-1. The six requirements and their scenarios are unchanged and each outcome row of D-7 maps to the requirement "The real layer stays on real git".

## 6. Task review
No finding. Task 4.6's check (`tests with real calls and no D-7 rule: 0`) is the one the new rows serve; it is one-directional, as above. Every phase-4 task path is under a real directory. `release.md` exists and no task bumps a version or numbers an ADR. Gate commands were not re-run (they are long; the caller owns them).

## 7. Omissions
- Machine dependence of the count: see M-2.
- No other omission.

## 8. Execution-readiness test
Doubts for the next phase: 0 major. A developer finishing 4.6 knows which tests are real, which carry no mark and why, and what a test with real calls and no rule means.

## 9. Findings
- **M-1. Medium, Fix during implementation.** `specs/test-suite/spec.md`, requirement "The real layer stays on real git", names no class for a git tool use that reads no repository (`git diff --no-index`) or for a test that compares the fake with real git (R-differential); D-7 adds both. Two developers would still classify them the same way (D-7 names the tests), so no behaviour is at risk. Smallest correction: add to the requirement's parenthetical "git used as a diff tool, and a test of the fake or the seam that compares against real git". This is a spec edit, so the owner's approval of the plan is renewed after it.
- **M-2. Medium, Fix during implementation.** `design.md` D-7 first R-external row says the `gh` count is lower, never higher, on a machine with no `gh`. `design.md` D-12, `requirements.md` AC-3 and task 4.6 do not say it, so a reader of `proof/fake-count.txt` could take the figure for a property of the suite. Smallest correction: one sentence in D-12 (and a line at the head of `proof/fake-count.txt`) that the head's real-call count includes the installed `gh`'s `git remote -v` on this machine, CI's runners have `gh`, and the check is the one-directional "no rule" test, not the count. The plan must say so only where the count is quoted; the AC's pass condition does not depend on it.
- **L-1. Low, Fix during implementation.** D-9's converted share predates the 52-test growth of the real layer; 4.7's measured figures replace it. State in `proof/times.txt` that D-9's share is an estimate from the pre-4.6 sample.

## 10. Simulation and likely failures
1. A machine without `gh` records a lower count; mitigated by the one-directional check (M-2).
2. A future merge adds a test through `gh` with no row; 4.6's check, rerun after the last merge, catches it.
3. A reader marks a "no mark" test with `realGit(t)`; harmless, but the paragraph says it is a defect only for other reasons.
4. D-9's 15% gain is lower than estimated; 4.7 reports it as measured.
5. Approval staleness: `approval.md` records plan hash `a7b97e14f03f`; the plan has changed since, so the owner's approval is renewed for this round.

## 11. False-completeness check
D-7's "34 tests in 11 files" is a count I did not re-derive; the rule names the tests, and 4.6's measured run is the check.

## 12. Mandatory questions
1. Problem defined: yes. 2. Result measurable: yes (4.6, 4.7 checks). 3. Error behaviour: yes (fake refusal, switch usage error). 4. Edge cases: yes, including no `gh`. 5. Dependencies: clear. 6. Contracts: yes. 7. Two readings: only the M-1 classes, both named by test. 8. Implicit decisions: the machine dependence (M-2). 9. Tasks deliver the outcome: yes. 10. Found too late: the size of the D-9 share (L-1).
