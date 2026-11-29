<!-- devkit-stage readiness result=passed attempt=11 commit=d88c4f96140bd4873e69bf53aafd65d1a9360a9e -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phase 4 is ticked through 4.10; this round judges the plan after the CI fix)

Round 11 judges the plan as changed since round 10 (`47710e8e`): the fix commit `d08285d4` (code and tests) and the plan commit `d88c4f96` (one D-5 bullet and one word-list edit in `design.md`). `openspec validate git-seam-tests --type change --strict` reports the change valid. No test or gate was run (the whole-suite lock is held).

Blockers: none.

## 2. Scope validation
Classification: correct. The edit states a behaviour of the fake the plan already required (commits made by the fake carry git's identity, D-5 "identity" row) and adds one allowed variable. No task, target or acceptance criterion is added.

## 3. Proposal review
No finding. `proposal.md` is unchanged since round 10.

## 4. Design review
Claims of the new D-5 bullet (`design.md:335-342`) re-derived in `scripts/git-fake.mjs`:
- "reads the identity keys (`user.*`, `author.*`, `committer.*`)": `IDENTITY_KEY` at `:521` is `^(user|author|committer)\.(name|email)$`. Matches.
- "from the system file, the global files and the repository's config, in git's order": `config()` at `:483-489` takes the repository's in-memory value first and falls back to the files only when it has none, which is git's last-wins order. `identity()` at `:496-502` asks the role key before `user.*` across all sources, as git does. Matches.
- "with `GIT_CONFIG_SYSTEM`, `GIT_CONFIG_GLOBAL` and `GIT_CONFIG_NOSYSTEM`": `configFiles()` at `:525-535` skips the system file under `GIT_CONFIG_NOSYSTEM`, else uses `GIT_CONFIG_SYSTEM` or `/etc/gitconfig`; `GIT_CONFIG_GLOBAL` alone replaces the XDG and `$HOME/.gitconfig` files. Matches. The bullet does not name the XDG and `$HOME` files; the code comment at `:517-520` does, and a test (`git-fake.test.mjs`, "GIT_CONFIG_GLOBAL, $HOME/.gitconfig and the XDG file") pins them. Not a blocker: the bullet's "global files" is plural and the test is the contract.
- "does not read `include` or `includeIf`": the comment at `:517` says so and `parseConfigFile` has no include handling. Matches.
- "`gitRepo()` sets `user.name` and `user.email` in each test repository's own config": `test-fixtures.mjs` `setIdentity` is called after the real `git init` and on the template in the fake branch. Matches.
- "`worktree list` padding, the `origin/HEAD` pointer a `fetch` writes from git 2.48 on": the F-1 test compares `worktree list` with runs of spaces collapsed, `branch --list --all` and `branch -a` with the `/HEAD ->` lines removed, and a separate test pins the fake's choice. Matches.
- Allowed variables: the list at `design.md:345-348` and `ALLOWED_GIT_ENV` at `git-fake.mjs:24` hold the same set, with `GIT_CONFIG_NOSYSTEM` in both. `GIT_CEILING_DIRECTORIES` is in the regex and not in the design list; this predates the fix and round 10 approved it, so it is not a finding of this round (Low, Nice to have: add it to the list the next time D-5 is edited).

## 5. Spec review
No finding. No spec delta changes; the identity is an implementation fact of D-5, covered by the F-1 cases (D-11).

## 6. Task review
No finding. `tasks.md` is unchanged since round 10 apart from ticks. `release.md` exists; no task bumps a version or numbers an ADR.

## 7. Omissions
No findings. The failure the CI run showed (host name with no dot, so no `login@host` fallback) is now stated: the repository identity makes a test independent of the machine, and the fake reads the files git reads.

## 8. Execution-readiness test
Doubts: 0 major.

## 9. Findings
None open that block. One Low, Nice to have: `GIT_CEILING_DIRECTORIES` missing from the D-5 list (above).

Not a plan finding, for the conductor: the evidence in `evidence.md` and `proof/` (times, same-tests, gate-4.9) predates `d08285d4`, and `design.md` changed, so the plan hash in `approval.md` and the evidence and review rounds are stale until renewed and rerun after the last merge of the base.

## 10. Simulation and likely failures
1. Another runner has a global file with an `include` that brings the identity: the fake misses it; the repository identity set by `gitRepo()` covers every test that uses the fixture.
2. A test builds a repository without `gitRepo()` and commits with no identity: it fails on a runner with no dotted host name; D-5 now says why.
3. A git build reads its system file elsewhere than `/etc/gitconfig`: noted in the code comment; `GIT_CONFIG_SYSTEM` and the repository identity bound the effect.
4. A later git version changes more text F-1 compares: the version-stable comparison plus the pinned-choice case localise it.
5. Evidence rerun after the fix differs from the recorded figures: the conductor reruns 4.7 figures where the plan requires.

## 11. False-completeness check
The D-5 bullet names no test ids; the F-1 identity and fake-choice cases are in `git-fake.test.mjs` and were read, not run.

## 12. Mandatory questions
1. Problem defined: yes. 2. Result measurable: yes. 3. Error behaviour: yes (no identity gives git's fatal). 4. Edge cases: yes (no system file, `include` named as not read). 5. Dependencies: clear. 6. Contracts: yes. 7. Two readings: no. 8. Implicit decisions: none. 9. Tasks deliver the outcome: yes. 10. Discovered too late: stale evidence, above.
