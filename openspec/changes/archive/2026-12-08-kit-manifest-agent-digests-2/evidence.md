<!-- devkit-stage evidence result=passed attempt=1 commit=2429d912551c804eed44471676950e0cb8b7ad3e -->
Commit: 2429d912551c804eed44471676950e0cb8b7ad3e

# Evidence

Change: `kit-manifest-agent-digests-2` · Date: 2026-12-08 · Head verified: `2429d912` (after the merge of `origin/main`, merge `2a94cbf8`).

The runs were made by the conducting session under its suite slot; the verifier ran no suite and no test file and read the lines below from the files under `proof/`. Home paths are written `$HOME`.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.5 | `node scripts/test-suite.mjs --own-files --direct` | pass: 6 `selected` lines (`plugins/compozy/kit/scripts/gen-agents.test.mjs`, `plugins/openspec/hooks/git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs`), kept in `proof/gate-direct.txt`; `suite: 6 files, 498 tests, 498 pass, 0 fail, 66.9s, concurrency 10` |
| 2.6 | `node scripts/test-suite.mjs --own-files` | pass: the same 6 `selected` lines, kept in `proof/gate-own-files.txt`, run after the last merge of `origin/main`; `suite: 6 files, 498 tests, 498 pass, 0 fail, 64.6s, concurrency 10` |

### Other proofs

| Step | Command | Result |
|---|---|---|
| Red run (1.1) | `node scripts/test-suite.mjs --test-name-pattern="^kit-manifest-agent-digests-2" plugins/compozy/kit/scripts/gen-agents.test.mjs` before the edit | pass: `proof/red.txt`: `suite: 1 files, 6 tests, 2 pass, 4 fail`; T1 to T4 (AC-1 x3, AC-2) fail, T5 (AC-3) and T6 (AC-4) pass, as planned |
| Green run (1.2) | the same command after the edit | pass: `proof/green.txt`: `suite: 1 files, 6 tests, 6 pass, 0 fail`; the whole `gen-agents.test.mjs` file: `suite: 1 files, 40 tests, 40 pass, 0 fail` |
| M1 | drop the digest refresh | pass: red as planned, `proof/mutations.txt`: 2 AC-1 tests fail (`copied by hand`, `unedited ... refreshed`), `suite: 1 files, 6 tests, 4 pass, 2 fail` |
| M2 | drop the copy write of B3 | pass: red, the AC-1 `unedited ... refreshed` test fails, 5 pass 1 fail |
| M3 | drop B2 | pass: red, 5 tests fail (AC-1 x3, AC-2, AC-3), 1 pass |
| M4 | drop the unedited condition of B3 | pass: red, the AC-2 `edited ... left with its digest and named` test fails, 5 pass 1 fail |
| M5 | drop B1 | pass: red, the AC-1 `missing installed agent is written` test fails, 5 pass 1 fail |
| M6 | drop the `changed` condition | pass: red, the AC-3 test fails, 5 pass 1 fail |
| M7 | let a `JSON.parse` error propagate | pass: red, the AC-3 test fails, 5 pass 1 fail |
| Real run (2.2) | H-6 steps 1 to 5 | pass: `proof/real-run.txt`; step 1 on this worktree: write mode prints `21 CompozyOS agents written`, `git status --short -- .compozy plugins/compozy/kit/templates` prints nothing, `--check` exits 0; step 2 on a scratch copy with a line added to a source agent: the run prints `.compozy/agents/spec-reviewer/AGENT.md: refreshed from its template, kit-manifest.json records its digest`, `--check` exits 0, `install-kit.mjs . --json` counts 28 `same`, no `edited`; step 3 with the installed copy edited too: the run prints `edited by the project, left in place with its kit-manifest.json digest`, the copy's and the manifest's sha-256 are equal before and after, `install-kit.mjs` counts 1 `edited` (spec-reviewer), 27 `same`; step 4 on a scratch with only `plugins`: exit 0 and `ls .compozy` fails (`No such file or directory`); step 5 scratch folders removed |
| `openspec validate kit-manifest-agent-digests-2 --type change --strict` | same | pass: `Change 'kit-manifest-agent-digests-2' is valid` (`proof/checks.txt`) |
| `python3 scripts/check.py` | same | pass: `all checks passed` (`proof/checks.txt`) |
| `python3 scripts/gen-catalog.py --check` | same | pass: exit 0, no difference reported (`proof/checks.txt`) |
| `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | same | pass: `21 CompozyOS agents are up to date`, `.compozy/: 28 files match kit-manifest.json and 21 agents match their templates`, exit 0 (`proof/gen-agents-check.txt`) |
| Files the plan leaves alone | `git status --short -- .compozy scripts/test-map.json plugins/compozy/kit/templates plugins/compozy/kit/scripts/install-kit.mjs` | pass: prints nothing (`proof/checks.txt`) |
| Merge check | `merge-check.json` | pass: `result: green`, merge `2a94cbf8` of `origin/main` |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | After a source agent is edited, `gen-agents.mjs` (no flag) on a root whose `.compozy/` matches its manifest rewrites that agent's installed copy and its manifest digest; `--check` then exits 0 and `install-kit.mjs` reports no agent `edited` | `proof/real-run.txt` step 2: after one line was added to a source agent, the run refreshed `.compozy/agents/spec-reviewer/AGENT.md` and its digest, `--check` exit 0, `install-kit.mjs` 28 `same`, no `edited`. Three AC-1 tests (unedited copy refreshed, missing copy written, hand-copied agent gets its template's digest) are red in `proof/red.txt`, green in `proof/green.txt`, and M1, M2, M3, M5 turn them red; both gates 498 of 498 | pass |
| AC-2 | An installed agent the project edited is not overwritten and its manifest digest is not changed; the run names it | `proof/real-run.txt` step 3: the run named the copy as `edited by the project, left in place`, the sha-256 of the copy and of `kit-manifest.json` were equal before and after, and `install-kit.mjs` still counted 1 `edited`. The AC-2 test is red in `proof/red.txt`, green in `proof/green.txt`, and M3 and M4 turn it red | pass |
| AC-3 | A root with no `.compozy/` gets no `.compozy/`, and a run on this repository's own root leaves `--check` green | `proof/real-run.txt` step 4: scratch with only `plugins`, exit 0, no `.compozy/` created; step 1 and `proof/gen-agents-check.txt`: on this root `--check` exits 0 (28 files match, 21 agents match) and `git status --short -- .compozy` prints nothing. The AC-3 test (no `.compozy/`, no manifest, unreadable manifest, nothing to refresh) is green, and M3, M6 and M7 turn it red | pass |
| AC-4 | `--check` still writes nothing under `.compozy/` | The AC-4 test (`--check` after a source change writes nothing under `.compozy/` or the templates) passes in `proof/red.txt` before the edit and in `proof/green.txt` after it; `--check` ran on this root in `proof/real-run.txt` steps 1 and 2 and `proof/gen-agents-check.txt` with exit 0; `git status --short -- .compozy plugins/compozy/kit/templates` printed nothing | pass |

No defect found. Outcome: verified.
