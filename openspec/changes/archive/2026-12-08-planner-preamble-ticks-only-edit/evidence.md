<!-- devkit-stage evidence result=passed attempt=1 commit=8f9b2a0482d2529b73a5130523787c358fe50a7f -->
Commit: 8f9b2a0482d2529b73a5130523787c358fe50a7f

# Evidence

Change: `planner-preamble-ticks-only-edit`. The test runs were made by the conducting session under the
machine slot (the verifier ran no test); their output is under `proof/`, extracted lines only. The base
`origin/main` had not moved: the merge was "Already up to date" at this commit.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.2 red | `node scripts/test-suite.mjs --test-name-pattern="^planner-preamble-ticks-only-edit" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: red before the sentence as the plan expects. A scratch-edit red: the sentence was written first and reverted in the three files for the run, then restored. T1 is the only test and fails (`suite: 1 files, 1 tests, 0 pass, 1 fail`, exit 1), in `proof/1.2-red.txt` |
| 1.4 green | `node scripts/test-suite.mjs --test-name-pattern="^planner-preamble-ticks-only-edit" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: T1 passes with the sentence restored (`suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 10`, exit 0), in `proof/1.4-green.txt` |
| evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`; 35 `selected` lines (35 selected files, hooks' tests included) and `suite: 35 files, 2193 tests, 2189 pass, 0 fail, 177.7s, concurrency 10`, exit 0, in `proof/gate-evidence.txt` |
| scope | `git diff --name-only origin/main` | pass: lists only the three generated or edited agent files (`.compozy/agents/change-planner/AGENT.md`, `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `plugins/core/agents/change-planner.md`), `.compozy/kit-manifest.json`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and files under `openspec/changes/planner-preamble-ticks-only-edit/`; no hook, schema or loop file, in `proof/1.6-scope.txt` |
| cheap check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |
| cheap check | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 CompozyOS agents up to date; 28 `.compozy/` files match `kit-manifest.json`; exit 0 |
| cheap check | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no diff |
| cheap check | `openspec validate planner-preamble-ticks-only-edit --type change --strict` | pass: `Change 'planner-preamble-ticks-only-edit' is valid`, exit 0 |

### Real run R1 (AC-2)

Files: `proof/real-run-probe.txt`, `proof/real-run-preamble.txt`, `proof/real-run-status.txt`,
`proof/real-run-reply.txt`, `proof/real-run-checks.txt`.

- Probe: the `devkit-core` plugin path was the worktree's `plugins/core` (version 0.20.15), the planner
  agent was listed, the probe result was ok (`is_error=False`).
- The first fixture request added behaviour and the planner escalated (devkit-lite wants a new capability
  for it); the fixture request became a no-behaviour refactor (`skip_specs`) and the run was repeated. The
  planner ran in the background; its reply is the last result event.
- Reply: starts `Outcome: planned`.
- Status: only paths under `openspec/changes/label-kinds/` (`.openspec.yaml` modified, `proposal.md` and
  `tasks.md` new).
- Preamble written by the planner in `tasks.md`: "After the plan approval the plan files, this `tasks.md`
  included, are not edited except for ticks: each task's box is ticked here when the task is done, and the
  loop reads the ticks from this file. A tick does not make the approval stale; any other edit of a plan
  file does."
- Checks (`real-run-checks.txt`): preamble not empty True; approval/tick window match True; the window also
  matches the not-edited/only/except wording True; status lists only the fixture change True; no permission
  denial noted.

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The change-planner's tasks guidance says the plan files, `tasks.md` included, are not edited after the plan approval but for ticks, and tells the planner to write that in the `tasks.md` preamble. | Variant source agent and variants template and installed copies: test T1 in `plugins/openspec/hooks/deliver-check-records.test.mjs` asserts each of the three parts and the place of the sentence in the source agent and in each generated copy. Red before the sentence (`proof/1.2-red.txt`, 1 fail), green after (`proof/1.4-green.txt`, 1 pass); `gen-agents.mjs --check` exits 0 (21 agents up to date); the evidence gate's 35 files pass (`proof/gate-evidence.txt`). | pass |
| AC-2 | A planner run on a sample change writes a `tasks.md` preamble that says ticks are the only edit allowed after the approval. | Variant an OpenSpec change on `devkit-lite`: the real run R1 above. The planner wrote the preamble sentence quoted above in `proof/real-run-preamble.txt`; every check in `proof/real-run-checks.txt` is True. The fixture was a no-behaviour refactor after the first request made the planner escalate. | pass |
| AC-3 | No behaviour changes: the loop, the hooks and `deliver-check` behave as before. | Scope (`proof/1.6-scope.txt`): no hook, schema or loop file in the diff, only the agent sentence, its generated copies, the manifest and one test. The evidence gate's `--own-files` run over 35 selected files (hooks' tests included) passes: 2193 tests, 2189 pass, 0 fail (`proof/gate-evidence.txt`). The cheap checks above pass. | pass |
