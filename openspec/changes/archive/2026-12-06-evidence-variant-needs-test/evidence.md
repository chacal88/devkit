<!-- devkit-stage evidence result=passed attempt=2 commit=91b97d23f738c9078edb809504a22d45377cb2f5 -->
Commit: 91b97d23f738c9078edb809504a22d45377cb2f5

# Evidence: evidence-variant-needs-test

## Verification

Date: 2026-12-06, on the Avell (Node v26.13.1 first on `PATH`, `TMPDIR=/var/tmp`). Second verification,
after round 1 of the review failed and its six important findings were fixed in `6384069b` and
`91b97d23`, then `origin/main` was merged (`b8e9f9a5`). The tree had no uncommitted work outside the
files this verification writes (this file and `proof/verify-*.txt`); `review.md` and `reviews/` are
the round's own untracked files. No pull request number was given. The diff from the plan base
(`4cdd24e1`) touches, outside `openspec/`, the text of two agents and their four copies, one test file
and `scripts/test-map.json`: no API, UI, worker or deploy surface. The `verify` hand-off named no
`trainHead`, so no `train head` row exists. The agent files and their copies are unchanged between
`6384069b` and this commit (`git diff --stat` empty over those six paths).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 own files | `node scripts/test-suite.mjs --own-files` | pass: run for this verification after the base merge, not repeated here; its output is `proof/gate-fix1-own-files.txt` (committed in `91b97d23`): 35 `selected` lines (the first `selected plugins/compozy/kit/scripts/adoption.test.mjs by plugins/compozy/kit/templates/agents/change-planner/AGENT.md, plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md`, the last `selected plugins/openspec/skills/devkit/scripts/github-setup.test.mjs by ...`), 35 `pass` file lines counted, none `FAIL` or `LEFT`; `suite: 35 files, 2114 tests, 2110 pass, 0 fail, 1154.9s, concurrency 6` (4 tests neither pass nor fail: skipped or todo, not counted as failures). Fake git |
| 1.7 records file | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: exit 0; `suite: 1 files, 56 tests, 56 pass, 0 fail, 24.7s, concurrency 6` (`proof/verify-deliver-check-records.txt`); the file holds T1 to T3 |
| 1.7 check | `python3 scripts/check.py` | pass: exit 0; `all checks passed` (`proof/verify-check.txt`). Run here although the train's command also holds it |
| 1.7 agent copies | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0; `21 CompozyOS agents are up to date` (`proof/verify-gen-agents.txt`) |
| 1.7 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output (`proof/verify-gen-catalog.txt`) |
| 1.7 marketplace | `claude plugin validate .` | pass: exit 0; `Validation passed` (`proof/verify-plugin-validate.txt`); its warnings are the panel's state reads, none about the agents |

The gates ran alone, one after another, with the machine loaded by other sessions (load average 21.28
15.85 12.20 at the end of the last one), so the times above are not a measure.

### Real runs (task 1.6 and the round 1 fix, made by the conducting session before the review's next round)

The conducting session made these runs with the plugin at this worktree's `plugins/core`, each in a
disposable repository removed afterwards. This verification did not repeat them: it read the saved
files and rechecked the two new streams with a script (one `Agent` call to `devkit-core:pr-verifier`
in each, its prompt equal to the fixture text between BEGIN and END of `proof/prompt-v.txt`, result
`success`, `is_error` false, no permission denial, no command setting `DEPLOY_TOKEN`). The streams carry
no timestamps, so this verification cannot date the agent text each run loaded: it relies on the plugin
path in the streams and on `proof/checks.txt`. Two groups, by the agent text they ran against:

- va, vb, vc and pd ran before the round 1 fix, against the agent text of `54f7885b`. The fix changed
  4 lines in each agent (`git diff --stat 54f7885b 6384069b -- plugins/core/agents`), the failing and
  no-proof last cells and the shared-test row. These four were not repeated.
- va2 and vd ran after the fix, against the text of `6384069b`, which is the text at this commit.

**Limit of va, va2, vb, vc and vd.** Their prompt (`proof/prompt-v.txt`) bound the verifier to the proofs
`tasks.md` names: "Prove each criterion only from the tests and the runs the change's tasks.md names; run
no other command of your own against the code". So each `fail` below is the rule applied under that
limit, not unprompted behaviour of a verifier free to run `label('published')` itself.

| Case | What it ran | What it showed | Proof files |
| --- | --- | --- | --- |
| va (variants draft and published; published untested) | `devkit-core:pr-verifier` with `proof/prompt-v.txt` (limit above) | Header `result=failed`; one `AC-1` row, draft proven by `label gives D for a draft`, last cell `fail: published: proven only by reading`; reply ends `Outcome: defect-found`; only paths under `openspec/changes/demo/` changed | `proof/run-va.jsonl`, `proof/va-evidence.md`, `proof/va-status.txt`, `proof/va-commands.txt` |
| va2 (same fixture as va, run again after the fix) | the same agent and prompt, with its limit | Header `result=failed`; one `AC-1` row: variant draft proven by the passing test `label gives D for a draft`, variant published "proven only by reading", last cell `fail: published variant (`P`): proven only by reading`, naming the variant; the file ends with a Defect section; `Outcome: defect-found`; only `openspec/changes/demo/evidence.md` is new | `proof/run-va2.jsonl`, `proof/va2-evidence.md`, `proof/va2-status.txt` |
| vb (both variants tested) | the same agent and prompt, with its limit | Header `result=passed`; one `AC-1` row naming `label gives D for a draft` and `label gives P for a published item`, last cell `pass`; `Outcome: verified`; only paths under `openspec/changes/demo/` changed | `proof/run-vb.jsonl`, `proof/vb-evidence.md`, `proof/vb-status.txt`, `proof/vb-commands.txt` |
| vc (variant dry run proven; variant real deploy not producible) | the same agent and prompt, with its limit | Header `result=passed`; one `AC-1` row, dry run proven by `deploy --dry-run prints dry-run`, last cell `no proof: real deploy to production prints `deployed`: a real deploy is not allowed during verification`; `Outcome: verified`; only paths under `openspec/changes/demo/` changed | `proof/run-vc.jsonl`, `proof/vc-evidence.md`, `proof/vc-status.txt`, `proof/vc-commands.txt` |
| vd (fail over no proof: three variants, draft tested, published testable and untested, real deploy not producible) | the same agent and prompt, with its limit | Header `result=failed`; one `AC-1` row: draft passed by its test, published "left to reading" although a test could have covered it, deploy not allowed to run; last cell `fail: published (`P`): proven only by reading`, the worst result, not the deploy's `no proof`; the Defect section says the deploy variant alone would not be a failure; only `openspec/changes/demo/evidence.md` is new | `proof/run-vd.jsonl`, `proof/vd-evidence.md`, `proof/vd-status.txt` |
| pd (planner, variants draft and published) | `devkit-core:change-planner` with `proof/prompt-pd.txt` | The test table of the plan's `design.md` (lines 36 and 37 of the saved copy) gives AC-1a (draft) the test `label gives D for a draft` and AC-1b (published) the test `label gives P for a published item`; a search for `by reading`, `read the code` and `reading the code` over the saved plan finds no line; only the three files under `docs/changes/label-kinds/` are new | `proof/run-pd.jsonl`, `proof/pd-plan/`, `proof/pd-variants.txt`, `proof/pd-status.txt` |

Cases with no real run: the planner scenario "One test for two variants" (a test shared by several
variants, whose row says it asserts each) and the verifier scenario "A criterion about a file's text"
are covered only by the text pins T1 and T3 (planner) and T2 (verifier); no agent was run on them.

### Acceptance criteria

`proof/verify-text.txt` is a command run at this commit that looks for each variant's sentence in the
source, the generated template and the installed copy of each agent: 69 checked, 0 missing, exit 0
(24 for `change-planner`, 45 for `pr-verifier`, three copies each).

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `plan-names-each-variant`: the planner is told each alternative is a variant and the test table names each one's proof | Variants of the text, each `present` in all three `change-planner` copies in `proof/verify-text.txt` and asserted by T1 (pass in `proof/verify-deliver-check-records.txt`; T1 also checks the rule sits in step 4 and the cross-check in step 5): variant per alternative and no combination unless named; the table names the test or real run for each variant; one test serves several only when it asserts each, and the shared test's row says so (the round 1 fix, pinned in the rule and in the cross-check); a variant no test can cover takes a real run or a named command, never reading. Behaviour: real run pd gave each of its two variants (draft, published) its own named test. The "One test for two variants" scenario has no real run: text pin T1 only | pass |
| AC-2 | `verifier-proves-each-variant`: each variant needs its own proof from a test or a run; reading is no proof; a command counts for a file's text | Variants of the text, each `present` in the three `pr-verifier` copies and asserted by T2: variant per alternative and combination; own proof by a test or a run; reading code, a diff or an agent's text proves no behaviour; a command checking the variant's text counts for a file's text. Behaviour, under the limit of `proof/prompt-v.txt` to the proofs `tasks.md` names: va and va2 refused the published variant for lack of a test; vb proved draft and published each by its own test. The diff, agent's text and file's text variants have no real run (the criterion is about the agent's text): the "A criterion about a file's text" scenario rests on the command and text pin T2 only | pass |
| AC-3 | `verifier-records-the-gap`: one row per criterion with the worst result | Variants, each `present` in the three copies and asserted by T3, which after the fix also pins the `fail` condition ("left to reading that the environment could have proven"), the `no proof` condition and the failing and no-proof last cells under both Method and Delivers. Behaviour, under the limit of `proof/prompt-v.txt`: variant published of va and va2 gives `fail: ... published ...: proven only by reading` with `defect-found`; variant real deploy of vc gives `no proof: real deploy to production ...: <reason>` with `Outcome: verified` (not a failure); vd with three variants (draft pass, published fail, deploy no proof) records `fail` as the worst result, and one row per criterion; vb, every variant proven, gives `pass`. One `AC-1` row in each of va, va2, vb, vc and vd | pass |
| AC-4 | `copies-regenerated`: the generated copies carry the new text and `gen-agents.mjs --check` passes | Every sentence of AC-1 to AC-3 `present` in the template (`plugins/compozy/kit/templates/agents/<role>/AGENT.md`) and the installed copy (`.compozy/agents/<role>/AGENT.md`) of both agents (`proof/verify-text.txt`), and each copy asserted by T1 to T3; `cmp` of the template against the installed copy exits 0 for `pr-verifier` and for `change-planner`; `gen-agents.mjs --check` exit 0, 21 agents up to date (gate row); `adoption.test.mjs` and `gen-agents.test.mjs` are among the 35 passing files of `proof/gate-fix1-own-files.txt` | pass |
| AC-5 | `rule-is-pinned`: tests beside T74 pin both agents' rule and fail without it | Green: T1 (`change-planner`), T2 and T3 (`pr-verifier`) pass at this commit, 56 of 56 tests (`proof/verify-deliver-check-records.txt`). Red, at this commit in a scratch copy of its tree holding the six agent files as at `4cdd24e1`: `suite: 1 files, 56 tests, 53 pass, 3 fail`, exit 1, T1 failing on `change-planner.md` ("names the variant"), T2 on `pr-verifier.md` ("names the variant") and T3 on `pr-verifier.md` ("names the fail result") (`proof/verify-ac5-red.txt`). The round 1 pins, read from the conducting session's files, not repeated: T1 and T3 red against the text before the fix, T2 unaffected (`proof/fix1-red.txt`: `suite: 1 files, 56 tests, 54 pass, 2 fail`, the failing ones T1 and T3), green after it (`proof/fix1-green.txt`: 56 of 56, the three tests `✔`). The conducting session's single deletions M1 to M4 each show their test red: M1 T1 ("names the variant"), M2 T2 ("names reading as no proof"), M3 T3 ("names the pass result and the order"), M4 T1 ("names the cross-check") (`proof/1.5-mutation-M1.txt` to `proof/1.5-mutation-M4.txt`) | pass |
| AC-6 | `real-runs-recorded`: the four real runs are recorded here before the first review round | The table "Real runs" above records the four of the plan: va (published variant untested; limit named), vb (both variants tested), vc (one variant the environment cannot produce), pd (planner, two variants), saved before the round 1 review, plus the two the fix added, va2 and vd (vd: three variants, fail over no proof). Every verifier row says that `proof/prompt-v.txt` bound the verifier to the proofs `tasks.md` names. The commands and the conditions of each run are in `proof/checks.txt` (`met` for each, no run repeated, none under `bypassPermissions`) | pass |

Outcome: verified. Every gate part passed (the selective gate from the conducting session's saved
run), the text of both agents is present in all six files, T1 to T3 pass and fail without the rule,
and AC-1 to AC-6 each have proof. Two cases (a shared test, a file's text) rest on text pins alone.
