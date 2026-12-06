<!-- devkit-stage evidence result=passed attempt=2 commit=be12e2fa71a6fad50faa71c3fea1f780284e494b -->
Commit: be12e2fa71a6fad50faa71c3fea1f780284e494b

# Evidence: train-head-doc-nits

## Verification

No real `claude -p` run was made: the change alters an instruction on how the verifier runs a step
(one sentence about running the `trainHead` command through the test slot in a conducted run), not
what the verifier writes. It is a documentation sentence pinned by T14 in three copies, so a text
pin is the proof. No `train head` row is needed: no hand-off named `trainHead`.

The owner allowed the edit of ADR 0046 (words `Pode editar a 0046`, typed in the coordinator session
on 2026-12-06 and relayed). Decisions 5 and 6 of `docs/adr/0046-train-head-gate.md` now name the set-aside
rule and the base merge of a red run the base caused; C-4 pins both. `origin/main` was merged twice into the branch;
the own-files gate reran on the merged head. No gate suite was rerun in this verification; only the cheap checks below.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| `node scripts/test-suite.mjs --own-files --direct` | `node scripts/test-suite.mjs --own-files --direct` | pass: run saved at `openspec/changes/train-head-doc-nits/proof/phase-1-gate-2.txt` (not rerun here; run before the last base merge); 35 `selected` lines (`grep -c '^selected'`), from `plugins/compozy/kit/scripts/adoption.test.mjs` to `plugins/openspec/skills/devkit/scripts/setup-block.test.mjs`; `suite: 35 files, 2249 tests, 2245 pass, 0 fail, 563.6s, concurrency 3`, `exit 0` |
| `node scripts/test-suite.mjs --own-files` | `node scripts/test-suite.mjs --own-files` | pass: run saved at `openspec/changes/train-head-doc-nits/proof/evidence-gate-2.txt` (not rerun here; run at the merged head, committed in be12e2fa); 37 `selected` lines (`grep -c '^selected'`), from `plugins/compozy/kit/scripts/adoption.test.mjs`; `suite: 37 files, 2249 tests, 2245 pass, 0 fail, 534.8s, concurrency 3`, `exit 0`, then `all checks passed`, `catalog exit 0`, `agents exit 0` recorded in the file |
| `python3 scripts/check.py` | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (run at this commit) |
| `python3 scripts/gen-catalog.py --check` | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output (run at this commit) |
| `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`; `.compozy/: 28 files match kit-manifest.json and 21 agents match their templates`, exit 0 (run at this commit) |
| `openspec validate train-head-doc-nits --type change --strict` | `openspec validate train-head-doc-nits --type change --strict` | pass: `Change 'train-head-doc-nits' is valid`, exit 0 (run at this commit) |
| `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | pass: exit 0, `suite: 1 files, 74 tests, 74 pass, 0 fail, 2.8s, concurrency 6` (run at this commit; holds C-1 to C-4 and J8; not a gate part, recorded as the proof of AC-1 to AC-3) |

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | each of the three copies of the verifier's bullet says that in a conducted run the whole `trainHead` step runs through `roadmap-loop.mjs test-run --kind gate`; a T14 case pins the sentence in all three | A `grep -c` for `In a conducted run.*roadmap-loop.mjs test-run --change <id> --kind gate -- <trainHead.command>.*the test slot of ADR 0044 decision 13` on one line gave 1 in each of `plugins/core/agents/pr-verifier.md`, `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md` and `.compozy/agents/pr-verifier/AGENT.md`. The test run printed `✔ train-head-gate T14 pr-verifier and its copies run the step through the test slot in a conducted run` (C-1); `gen-agents.mjs --check` passes. | pass |
| AC-2 | ADR 0046 decision 5 names the rule that sets a failing `train head` row aside once the branch merged its base, and decision 6 names the base merge of a red run whose failure the base brought; the record stays `accepted`, no other line changes; a T14 case pins both | `git diff --stat $(git merge-base origin/main HEAD) -- docs/adr` (merge base `cdf89ab9`) lists one file, `docs/adr/0046-train-head-gate.md` with 12 changed lines (9 insertions, 3 deletions). The diff has a single hunk at line 52: decision 5 gains the paragraph "A failing row is the one exception to \"follows the evidence\": a `fail:` or `conflict:` row is set aside ... once the branch holds the base commit the run was joined onto and not the branch head it recorded ..."; decision 6 gains "or, when the output shows the failure comes from what the base brought, by merging the base into the branch" (its other lines only re-wrapped). No line before decision 5 changed, so the status line is unchanged. The test run printed `✔ train-head-gate T14 ADR 0046 names the set-aside rule and the base merge of a red run the base caused` (C-4). | pass |
| AC-3 | the delta of `delivery-train` states that a held change that needs the row and lacks it is handed `verify` and waits only once the row is current; `openspec validate --strict` passes; a test pins the scenario text | `openspec validate train-head-doc-nits --type change --strict` printed `Change 'train-head-doc-nits' is valid`. The test run printed `✔ train-head-gate T14 the delivery-train spec says a held change without its simulated-head row is handed verify first` (C-2) and `✔ train-head-gate J8 nextStep: a change the owner held off a train whose pull request is open or closed, that needs the row and has none, is verify carrying the step` (J8, the nextStep case C-3 maps to). | pass |
| AC-4 | `python3 scripts/check.py`, `gen-agents.mjs --check` and `gen-catalog.py --check` pass; the change's own-files gate passes | The three commands exited 0 at this commit (rows above); the own-files gate is the saved `evidence-gate-2.txt` run: `suite: 37 files, 2249 tests, 2245 pass, 0 fail`, exit 0; the direct gate `phase-1-gate-2.txt` passed with 0 fail (run before the last base merge). | pass |
