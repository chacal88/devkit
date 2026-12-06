<!-- devkit-stage evidence result=passed attempt=1 commit=85dae1f653715a8a63770ef548020927b98ccabd -->
Commit: 85dae1f653715a8a63770ef548020927b98ccabd
# Evidence

Change: `flow-readout-openspec-only`. No pull request existed at verification. The saved gate runs were made at `af0e0752195aece3cc808e23b8d9dc8f6eb9b42f` (after the merge of `origin/main` at `d6be9451`); `git diff --stat af0e0752 85dae1f6` lists only files of this change folder (the four proof files and `tasks.md`), so they ran on the same product code and tests. The two narrow pattern runs were made at `85dae1f6`.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| Evidence gate, own files (selective, not a whole-suite run) | `node scripts/test-suite.mjs --own-files` | pass: exit 0; the 62 `selected` lines are in `proof/own-files.txt`; `suite: 62 files, 4205 tests, 4205 pass, 0 fail, 1294.7s, concurrency 6` (at `af0e0752`, load 9.25 8.63 8.59 at start) |
| Names, descriptions, links, language | `python3 scripts/check.py` | train: proven by the train record |
| Touched test file alone | `node scripts/test-suite.mjs plugins/openspec/hooks/flow-check.test.mjs` | pass: exit 0; `suite: 1 files, 224 tests, 224 pass, 0 fail, 109.5s, concurrency 6` (at `af0e0752`, load 5.80 8.10 8.43 at start; `proof/flow-check-alone.txt`, trimmed to the predicate tests, the AC-3 test and the `suite:` line) |
| Strict validation of the change | `openspec validate flow-readout-openspec-only --type change --strict` | pass: exit 0; "Change 'flow-readout-openspec-only' is valid", with the INFO line that `skip_specs` is set and zero deltas are accepted (at `af0e0752`; `proof/validate.txt`) |
| Narrow run, the predicate tests | `node scripts/test-suite.mjs --test-name-pattern="^flow-check openspec-only predicate:" plugins/openspec/hooks/flow-check.test.mjs` | pass: exit 0; `suite: 1 files, 8 tests, 8 pass, 0 fail, 11.5s, concurrency 6` (at `85dae1f6`, run with `TMPDIR=/var/tmp timeout 600`; `proof/flow-check-criteria.txt`) |
| Narrow run, the delivery train readout tests | `node scripts/test-suite.mjs --test-name-pattern="^flow-check delivery train:" plugins/openspec/hooks/flow-check.test.mjs` | pass: exit 0; `suite: 1 files, 7 tests, 7 pass, 0 fail, 34.1s, concurrency 6` (at `85dae1f6`, run with `TMPDIR=/var/tmp timeout 600`; `proof/flow-check-criteria.txt`) |

`python3 scripts/check.py` is a part of the project's `devkit.delivery.train` command on `origin/main`, and this change does not edit that key, so the train proves it. The output of a branch run at `af0e0752` is kept in `proof/check.txt` ("all checks passed", exit 0). The verifier did not rerun the `--own-files` gate, the whole test file, `check.py` or the validation.

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | For an open pull request whose every file is under `openspec/`, of a change in a conducted run of a project with a delivery train, `flow-check` reads none of `draft-pr`, `boarded`, `on-train` and `left-train`; it reads the path of a project with no train (`check-failing`, `checks-pending`, and by ship mode `owner-merges`, `enable-auto-merge` or `auto-merge-on`), draft or not | Ran the two narrow runs (`proof/flow-check-criteria.txt`). Passed: "an openspec/-only pull request of a conducted run reads the path of a project with no train, draft or not", which asserts the same readout for draft and not draft of `enable-auto-merge`, `auto-merge-on`, `checks-pending` and `check-failing`, and `enable-auto-merge` with an open train carrying the pull request and with a closed train listing it as left (the control, the same trains in a run no longer conducted, reads `left-train`); "under trunk an openspec/-only pull request of a conducted run reads owner-merges, draft or not"; and the positive predicate test "an open pull request of openspec/ files only, in a conducted run of a train project, is openspec-only and its files are asked once". The diff against `origin/main` shows `openspecOnlyOf` exported from `deliver-check.mjs`, called by `collectState`, and imported by `flow-check.mjs`, whose `readDelivery` reads no train facts when it answers true | pass |
| AC-2 | Outside a conducted run, or for a pull request with a file outside `openspec/`, an empty file list or an unreadable one, `flow-check` keeps the train readout of today | Same runs. Passed readout tests: "outside a conducted run an openspec/-only pull request keeps the train readout", "in a conducted run a pull request with a file outside openspec/ keeps the train readout", "in a conducted run an empty or unreadable file list keeps the train readout", and the neighbour "a draft change waits for the owner, and a draft carried by an open train reads on that train". Passed predicate tests, one per false condition: no delivery train, outside a conducted run, pull request not open, no number, a file outside `openspec/`, an empty file list, an unreadable file list | pass |
| AC-3 | A `flow-check` test pins that a train project's draft pull request with auto-merge on reads `disable-auto-merge` first (test only; the behaviour is already right) | "flow-check delivery train: a draft with auto-merge on reads disable-auto-merge first" passed in the delivery train narrow run (`proof/flow-check-criteria.txt`) and in the run of the whole file (`proof/flow-check-alone.txt`). Its body asserts `delivery` / `disable-auto-merge` with the pull request number, both not draft and draft, for a pull request with a file outside `openspec/` and auto-merge on | pass |

The change alters no agent's written output, so the plan declares no real run of agent writing. It touches no endpoint, screen or deploy script; the proof is the test runs above.

Outcome: verified. No defect found.
