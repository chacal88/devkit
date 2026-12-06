<!-- devkit-stage evidence result=passed attempt=1 commit=6692cfb36b7cde59d802e12b7fbc48fcf2400fb4 -->
Commit: 6692cfb36b7cde59d802e12b7fbc48fcf2400fb4

# Evidence: train-head-doc-nits

## Verification

No real `claude -p` run was made: the change alters an instruction on how the verifier runs a step
(one sentence about running the `trainHead` command through the test slot in a conducted run), not
what the verifier writes. It is a documentation sentence pinned by T14 in three copies, so a text
pin is the proof. No ADR is added, so no `train head` row is needed.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| `node scripts/test-suite.mjs --own-files --direct` | `node scripts/test-suite.mjs --own-files --direct` | pass: run saved at `openspec/changes/train-head-doc-nits/proof/phase-1-gate.txt` (not rerun here); 35 `selected` lines, from `plugins/compozy/kit/scripts/adoption.test.mjs` to `plugins/openspec/skills/devkit/scripts/setup-block.test.mjs`, among them `selected plugins/openspec/hooks/train-head-gate.test.mjs by plugins/core/agents/pr-verifier.md, plugins/openspec/hooks/train-head-gate.test.mjs`; no `refused:` line; `suite: 35 files, 2226 tests, 2222 pass, 0 fail, 627.4s, concurrency 3` |
| `node scripts/test-suite.mjs --own-files` | `node scripts/test-suite.mjs --own-files` | pass: run saved at `openspec/changes/train-head-doc-nits/proof/evidence-gate.txt` (not rerun here); the same 35 `selected` lines (`grep -c '^selected'` gives 35), no `refused:` line; `suite: 35 files, 2226 tests, 2222 pass, 0 fail, 748.2s, concurrency 3` |
| `python3 scripts/check.py` | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (run at this commit) |
| `python3 scripts/gen-catalog.py --check` | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output (run at this commit) |
| `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`; `.compozy/: 28 files match kit-manifest.json and 21 agents match their templates`, exit 0 (run at this commit) |
| `openspec validate train-head-doc-nits --type change --strict` | `openspec validate train-head-doc-nits --type change --strict` | pass: `Change 'train-head-doc-nits' is valid`, exit 0 (run at this commit) |
| `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | pass: exit 0, `suite: 1 files, 73 tests, 73 pass, 0 fail, 4.1s, concurrency 6` (run at this commit; the file holding C-1, C-2 and C-3; not a gate part, recorded as the proof of AC-1 and AC-3) |

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | each of the three copies of the verifier's bullet says that in a conducted run the whole `trainHead` step runs through `roadmap-loop.mjs test-run --kind gate`; a T14 case pins the sentence in all three | A `grep -c` for `In a conducted run (a roadmap tick ... roadmap-loop.mjs test-run --change <id> --kind gate -- <trainHead.command> ... the test slot of ADR 0044 decision 13` on one line gave 1 in each of `plugins/core/agents/pr-verifier.md`, `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md` and `.compozy/agents/pr-verifier/AGENT.md`. The run of `train-head-gate.test.mjs` printed `✔ train-head-gate T14 pr-verifier and its copies run the step through the test slot in a conducted run` (C-1), and `gen-agents.mjs --check` passes, so the template and the installed copy match the source. | pass |
| AC-2 | `docs/adr/0046-train-head-gate.md` is untouched; nit 2 stays open as its own roadmap line | `git diff --name-only origin/main -- docs/adr` against the local `origin/main` (`31ca6385`, which has moved past the branch's base `d644faa0`, no fetch made) lists `docs/adr/0016-stage-roles-write-their-own-files.md` and `docs/adr/0052-lite-plan-approval.md`: those are changes of the base that the branch lacks. Against the merge base, `git diff --name-only $(git merge-base HEAD origin/main) HEAD -- docs/adr` prints nothing, so the branch touches no ADR, and `docs/adr/0046-train-head-gate.md` last changed in `ca8390e2`, a commit older than the branch. The roadmap line for nit 2 was not read in this verification. | pass: the branch changes no ADR (diff to its own merge base is empty); a plain diff to the moved `origin/main` is not empty for the reason above |
| AC-3 | the delta of `delivery-train` states that a held change that needs the row and lacks it is handed `verify` and waits only once the row is current; `openspec validate --strict` passes; a test pins the scenario text | `openspec validate train-head-doc-nits --type change --strict` printed `Change 'train-head-doc-nits' is valid`. The run of `train-head-gate.test.mjs` printed `✔ train-head-gate T14 the delivery-train spec says a held change without its simulated-head row is handed verify first` (C-2, the spec text pin) and `✔ train-head-gate J8 nextStep: a change the owner held off a train whose pull request is open or closed, that needs the row and has none, is verify carrying the step` (C-3, the `nextStep` unit for `OPEN` and `CLOSED`). | pass |
| AC-4 | `python3 scripts/check.py`, `gen-agents.mjs --check` and `gen-catalog.py --check` pass; the change's own-files gate passes | See the Gates table: the three checks exit 0 at this commit; the direct gate and the own-files gate each ran 35 selected files and ended `2226 tests, 2222 pass, 0 fail`. `git diff --quiet origin/main -- scripts/test-map.json` exits 0, so the map is unedited. | pass |
