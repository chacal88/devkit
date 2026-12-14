<!-- devkit-stage evidence result=passed attempt=1 commit=dee6ac5f5c3b136c95e42fceeba205bc16d01a46 -->
Commit: dee6ac5f5c3b136c95e42fceeba205bc16d01a46

# Evidence

## Verification

The last base merge is `e5bf279e` (the merge base with `origin/main` is `b95450bf`). No product or test file of the
branch changed after it. The test runs below were made by the conducting session and their extracted lines are under
`proof/`; the verifier read those files and ran no test file and no suite. The verifier ran the static commands,
`python3 scripts/check.py`, the catalog check and the strict validation itself at `dee6ac5f`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.12 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/su` and `--concurrency=3` at `4b5e999e` (the commits after it touch `openspec/` only); 79 `selected` lines in `proof/own-files.txt`; `suite: 79 files, 5268 tests, 5268 pass, 0 fail, 1318.6s, concurrency 3`; exit 0 |
| 1.13 content check | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names this command as a part and the change does not edit that key); the verifier also ran it at `dee6ac5f`: exit 0, `all checks passed` |
| 1.14 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0 at `dee6ac5f` |
| 1.15 strict validation | `openspec validate slice-unreadable-commands --type change --strict` | pass: exit 0 at `dee6ac5f`, `Change 'slice-unreadable-commands' is valid` |
| 1.3 red run | `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="^(slice-unreadable\|null-stages AC-2\|project-loop start: every new message key)"` | pass: red on the base as the plan expects, at the tests-only commit `3d961ce2`: `suite: 1 files, 12 tests, 2 pass, 10 fail, 8.4s, concurrency 3`; exit 1; the failing names are T-1 to T-7, the two `null-stages AC-2 archive` tests and the new message keys test (`proof/red.txt`) |
| 1.7 changed test files | `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs` | pass: at `e5bf279e`, `suite: 2 files, 174 tests, 174 pass, 0 fail, 55.7s, concurrency 3`; exit 0 (`proof/green.txt`) |
| 1.8 mutation M-1 | `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="^slice-unreadable"` | pass: red under the mutation as the plan expects (the `marker-missing` branch of `unreadableOf` skipped): 9 tests, 5 pass, 4 fail, exit 1; T-1 and T-4 among the failing names (`proof/mutations.txt`) |
| 1.8 mutation M-2 | `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="^slice-unreadable"` | pass: red under the mutation as the plan expects (`null` for every report that is not `marker-missing`): 9 tests, 6 pass, 3 fail, exit 1; T-2 and T-5 among the failing names (`proof/mutations.txt`) |
| 1.8 mutation M-3 | `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="^slice-unreadable"` | pass: red under the mutation as the plan expects (a readable report treated as previous): 9 tests, 8 pass, 1 fail, exit 1; T-9 is the failing name (`proof/mutations.txt`) |

After the last mutation was undone, `git diff origin/main -- plugins/openspec/hooks/project-loop.mjs` has the sha256
`74e89d054e0e18809d5bece25b788b316fc475e6908a0beecb2c0faecc390052`, recomputed by the verifier at `dee6ac5f` and equal
to the value saved before the mutations.

### Acceptance criteria

T-1 to T-9 are the `slice-unreadable AC-` tests of `plugins/openspec/hooks/project-loop-rounds.test.mjs`, green in
the 1.7 run and the 1.12 gate. The real runs are the command line on scratch projects with real git, recorded in
`proof/real-runs.txt`, with the same commands before the change in `proof/real-runs-base.txt`.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `status` of a slice that ends `marker-missing` or reads the previous script exits 0 with the title, the machine line if any and one reason line, no stage line | Lost marker: T-1 (en and pt-BR) and the real runs `status billing`, lost marker, en and pt-BR: exit 0, three lines, the third naming `openspec/changes/billing/business.md`. Previous script: T-2 and the real runs of the previous-script project, en and pt-BR: the same three lines. No machine line: T-3 (en and pt-BR): the title and the reason line only. Before the change the four real `status` runs exited 3 with a `reading 'id'` error | pass |
| AC-2 | `next --slice` on the two slices exits 2 with a blocked end that gives the reason, neither failing nor `unknown-step`; `wait --slice` follows it | Lost marker: T-4 and the real `next` runs: exit 2, `end` blocked `slice-marker-missing`, stage `business` (before: `unknown-step`). Previous script: T-5 and the real `next` runs: the same end (before: exit 3, `reading 'state'`). `wait` on each of the two: T-6 and the real runs `wait --slice billing --lang en --interval 5`: exit 2, the same end and reply as `next` | pass |
| AC-3 | The `next` and `archive` replies, en and pt-BR, name the file, say to restore its first line from the last commit that has it and then type `/devkit project <slice>`; no git recipe, no `/ship-change` | `next`, both reasons, both languages: T-4, T-5 and the real runs. `archive`, both reasons, both languages: the two `null-stages AC-2 archive` tests and the real runs `archive billing`: exit 2, `archive-refused`, the reply of `next` in that language (before: it named `/ship-change`). The words: T-7 checks both new keys in both languages for the file, `devkit-stage`, `/devkit project billing`, no `/ship-change` and no `git`; the no-internal-term test of `change-loop-next.test.mjs` is green | pass |
| AC-4 | No behaviour changes for a change: readout, `next`, `open` and replies | Texts: T-8 compares a change's two `blocked-why` texts in both languages with literals of the plan base. `next`: the unedited `version-pin AC-6 flow` unpinned-change test, `stage-marker-missing change-loop` and `stage-marker-missing flow-check` tests. Readout and `open`: the unedited `change-loop-*.test.mjs` files and `change-loop-open.test.mjs`, selected in `proof/own-files.txt` and green in the 1.12 gate. The diff of `change-loop.mjs` against `origin/main` is four added lines (the two new keys per language) and no removed line | pass |
| AC-5 | On a readable slice `status`, `next` and `archive` behave as before | `status`: T-9 and the real run: five stages passed and `next: the pull request`. `next`: T-9 and the real run: exit 0, step `archive`. `archive`: T-9 and the real run: exit 0, `archived`. The real readable runs print the same before and after the change; mutation M-3 turns T-9 red; the unedited `project-loop` status, archive and next tests are green in the 1.12 gate | pass |
| AC-6 | `marker-missing`, previous-script and the readable slice each have a test; `status`, `next` and `archive` on an unreadable slice each have a recorded real run | Tests: lost marker T-1 and T-4; previous script T-2 and T-5; readable T-9; each reason's tests go red under its mutation (M-1, M-2, M-3). Real runs in `proof/real-runs.txt`: `status`, `next` and `archive` on both unreadable slices, in en and pt-BR, plus `wait` in en | pass |

### Other plan checks, run by the verifier at `dee6ac5f`

- Test counts: 9 `slice-unreadable AC-` tests and 41 tests in `project-loop-rounds.test.mjs` (32 on `origin/main`);
  `change-loop-next.test.mjs` holds 128 tests, the same as on `origin/main`, with 2 lines added and 2 removed. Task
  1.2 names 127, the count at the plan base, before the last base merge.
- `git diff --name-only origin/main` names the four planned files and files of this change folder; `flow-check.mjs`,
  `guard.mjs`, `roadmap-loop.mjs`, `deliver-check.mjs` and `scripts/test-map.json` have no diff.
- `release.md` holds `- devkit-openspec: patch`; no manifest, `CHANGELOG.md` or ADR file is changed.
- The path search of task 1.9 over `proof/` finds nothing.
