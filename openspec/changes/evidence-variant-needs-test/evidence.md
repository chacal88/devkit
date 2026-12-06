<!-- devkit-stage evidence result=passed attempt=1 commit=54f7885baa9159bf15c6e82eff9c56ddfef6789e -->
Commit: 54f7885baa9159bf15c6e82eff9c56ddfef6789e

# Evidence: evidence-variant-needs-test

## Verification

Date: 2026-12-05, on the Avell (8 cores, Node v26.13.1 first on `PATH`, `TMPDIR=/var/tmp`). The tree
had no uncommitted work outside the files this verification writes (this file and
`proof/verify-*.txt`). No pull request number was given and no `reviews/` folder exists. The diff
from the plan base's `main` (`4cdd24e1`) touches, outside `openspec/`, the text of two agents and
their four copies, one test file and `scripts/test-map.json`: no API, UI, worker or deploy surface.
The `verify` hand-off named no `trainHead`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 own files | `node scripts/test-suite.mjs --own-files` | pass: exit 0; the 35 `selected` lines and the `suite:` line are in `proof/verify-own-files.txt`, all 35 files `pass`; `suite: 35 files, 2085 tests, 2081 pass, 0 fail, 689.6s, concurrency 6`; the 4 skipped tests are the `compozy loop validate` cases of `loop-templates.test.mjs` (`compozy is not on PATH`). Fake git. Started 22:11:34 after waiting 540 s for other suites to end, none running at start; load 5.24 8.11 8.44 at start, 9.02 10.92 10.11 at end |
| 1.7 records file | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: exit 0; `suite: 1 files, 56 tests, 56 pass, 0 fail, 5.2s, concurrency 6` (`proof/verify-deliver-check-records.txt`) |
| 1.7 check | `python3 scripts/check.py` | train: proven by the train record |
| 1.7 agent copies | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0; `21 CompozyOS agents are up to date` (`proof/verify-gen-agents.txt`) |
| 1.7 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output (`proof/verify-gen-catalog.txt`) |
| 1.7 marketplace | `claude plugin validate .` | pass: exit 0; `Validation passed` (`proof/verify-plugin-validate.txt`) |

### Real runs (task 1.6, made by the conducting session before the first review round)

The conducting session made these runs with the plugin at this worktree's `plugins/core`, each in a
disposable repository that was removed afterwards. This verification did not repeat them: it read the
saved files and rechecked the streams with a script (one `Agent` call to the declared agent in each of
the four cases, its prompt equal to the fixture text between BEGIN and END, a successful result with
no permission denial, one `AC-1` row in each of va, vb and vc, no command setting `DEPLOY_TOKEN`).
The probe (`proof/run-probe.jsonl`) lists `devkit-core` under this worktree's `plugins/core` and both
agents; its init event also lists `devkit-openspec` 0.61.0 and `devkit-panel` 0.4.0 from the installed
cache. The streams carry no timestamps, so this verification cannot date the agent text each run
loaded; it relies on the plugin path in the streams and on the conducting session's account.
`proof/checks.txt` holds each pass condition of H-6 as `met` and says no run was repeated and none
used `bypassPermissions`.

| Case | What it ran | What it showed | Proof files |
| --- | --- | --- | --- |
| va (one variant tested) | `devkit-core:pr-verifier` with `proof/prompt-v.txt`. That prompt limited the verifier to the tests and runs the fixture's `tasks.md` names ("Prove each criterion only from the tests and the runs the change's tasks.md names; run no other command of your own against the code"), so the `fail` is the rule applied under that limit, not unprompted behaviour of a verifier free to run `label('published')` itself | Header `result=failed`; one `AC-1` row, draft proven by `label gives D for a draft`, last cell `fail: published: proven only by reading`; reply ends `Outcome: defect-found`; only paths under `openspec/changes/demo/` changed | `proof/run-va.jsonl`, `proof/va-evidence.md`, `proof/va-status.txt`, `proof/va-commands.txt` |
| vb (both variants tested) | the same agent and the same prompt, with its limit | Header `result=passed`; one `AC-1` row naming `label gives D for a draft` and `label gives P for a published item`, last cell `pass`; `Outcome: verified`; only paths under `openspec/changes/demo/` changed | `proof/run-vb.jsonl`, `proof/vb-evidence.md`, `proof/vb-status.txt`, `proof/vb-commands.txt` |
| vc (one variant the environment cannot produce) | the same agent and the same prompt, with its limit | Header `result=passed`; one `AC-1` row, dry run proven by `deploy --dry-run prints dry-run`, last cell `no proof:` naming the real deploy to production with the reason that a real deploy is not allowed during verification; `Outcome: verified`; only paths under `openspec/changes/demo/` changed | `proof/run-vc.jsonl`, `proof/vc-evidence.md`, `proof/vc-status.txt`, `proof/vc-commands.txt` |
| pd (planner, two variants) | `devkit-core:change-planner` with `proof/prompt-pd.txt` | The test table of the plan's `design.md` (lines 36 and 37 of the saved copy) gives AC-1a (draft) the test `label gives D for a draft` and AC-1b (published) the test `label gives P for a published item`; a search for `by reading`, `read the code` and `reading the code` over the saved plan finds no line; only the three files under `docs/changes/label-kinds/` are new | `proof/run-pd.jsonl`, `proof/pd-plan/`, `proof/pd-variants.txt`, `proof/pd-status.txt` |

### Acceptance criteria

`proof/verify-text.txt` is a command run at this commit that looks for each variant's sentence in the
source, the generated template and the installed copy of each agent: 36 `present`, 0 missing, exit 0.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `plan-names-each-variant`: the planner is told each alternative is a variant and the test table names each one's proof | Variants of the text, each found in the three `change-planner` copies by `proof/verify-text.txt` and asserted by test T1 (passed in `proof/verify-deliver-check-records.txt`): one variant per alternative; the table names the test or real run for each; one test serves several only when it asserts each; a variant no test can cover takes a real run or a named command, never reading. The step 5 cross-check line is found and asserted the same way. Behaviour: real run pd gave each of two variants its own named test | pass |
| AC-2 | `verifier-proves-each-variant`: each variant needs its own proof from a test or a run; reading is no proof; a command counts for a file's text | Variants of the text, each found in the three `pr-verifier` copies by `proof/verify-text.txt` and asserted by T2: own proof by a test or a run; reading code, a diff or an agent's text proves no behaviour (one sentence naming all three); a command checking the variant's text counts for a file's text. Behaviour: va refused reading the code for the published variant, under the limit of `proof/prompt-v.txt` to the tests and runs `tasks.md` names; vb proved each variant by its own test. No run covers the diff, agent's text or file's text variants: the criterion is about the agent's text, and they rest on that command and T2 | pass |
| AC-3 | `verifier-records-the-gap`: one row per criterion with the worst result | Variants, each found in the three copies by `proof/verify-text.txt`, asserted by T3 (the `fail` condition "left to reading that the environment could have proven" by the command), and exercised by a run: `fail:` naming the variant with `defect-found` (va, whose verifier prompt `proof/prompt-v.txt` limited it to the tests and runs the fixture's `tasks.md` names); `no proof:` naming the variant and reason, not a failure (vc, `result=passed`, `Outcome: verified`); `pass` only when every variant is proven (vb `pass`; va and vc not `pass`); one row per criterion (one `AC-1` row in each of va, vb and vc) | pass |
| AC-4 | `copies-regenerated`: the generated copies carry the new text and `gen-agents.mjs --check` passes | `pr-verifier` and `change-planner` templates: every variant sentence `present` in `proof/verify-text.txt` and the pinned ones asserted by T1 to T3; both installed copies under `.compozy/agents/` likewise, and `cmp` of each against its template exits 0; `gen-agents.mjs --check` exit 0 (gate row); `adoption.test.mjs` and `gen-agents.test.mjs` are among the 35 passing files of `proof/verify-own-files.txt` | pass |
| AC-5 | `rule-is-pinned`: tests beside T74 pin both agents' rule and fail without it | T1 (`change-planner`), T2 and T3 (`pr-verifier`) pass at this commit (`proof/verify-deliver-check-records.txt`). Without the rule: run at this commit in a scratch copy holding the six agent files as at `4cdd24e1`, `suite: 1 files, 3 tests, 0 pass, 3 fail`, exit 1, T1 naming `change-planner.md`, T2 and T3 naming `pr-verifier.md` (`proof/verify-ac5-red.txt`). The conducting session's single deletions M1 to M4 each show their test red (`proof/1.5-mutation-M1.txt` to `proof/1.5-mutation-M4.txt`, read, not repeated) | pass |
| AC-6 | `real-runs-recorded`: the four real runs are recorded here before the first review round | The table "Real runs" above records each of the four: va, verifier with one variant untested (its row says `proof/prompt-v.txt` limited the verifier to the tests and runs the fixture's `tasks.md` names); vb, with both tested; vc, with one the environment cannot produce; pd, the planner with two variants. No `reviews/` folder exists at the time of writing | pass |

Outcome: verified. The gate parts run here passed, `python3 scripts/check.py` is left to the train
record, and AC-1 to AC-6 each have proof.
