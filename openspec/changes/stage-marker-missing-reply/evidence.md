<!-- devkit-stage evidence result=passed attempt=2 commit=bc8369f6ac1262a2421a3ea7eaee145930e31344 -->
Commit: bc8369f6ac1262a2421a3ea7eaee145930e31344
# Evidence

## Verification

The gate ran at `25b1c480` (the review round 1 fixes). Between that commit and the verified one only `proof/own-files.txt` changed
(`git diff 25b1c480 HEAD --stat`). origin/main is still `719ab3d5`, already merged into the branch; `merge-check.json` is unchanged
and records `green` for the merge `f34d9832`. No test file or suite was run while this file was written.

The product code is byte-identical to the one of the real run. `git diff f34d9832 HEAD --stat -- plugins` lists only three test files
(`change-loop-compozy.test.mjs`, `flow-check.test.mjs`, `version-pin.test.mjs`); outside `openspec/` the only other file changed is
`docs/openspec-flow.md`. So `proof/real-run.txt` (product code at `695e3897`) still stands for AC-1 to AC-4 and was not run again.

### Gates

| Gate | Command | Result |
|---|---|---|
| own-files | `node scripts/test-suite.mjs --own-files` | pass: run with `--concurrency=3` at `25b1c480`, exit 0; `suite: 66 files, 4303 tests, 4303 pass, 0 fail, 1416.7s, concurrency 3`; its 66 `selected` lines are in `proof/own-files.txt`, which also records that another gate ran on the machine (load at end 7.03 7.26 6.85). This is the selection of the change's own files, not the whole suite |

`python3 scripts/check.py` was also run at the verified commit: `all checks passed`.

### Acceptance criteria

The real run used a new scratch repository under `/var/tmp` with the devkit schemas installed by `install-schemas.sh`, and this
worktree's `change-loop.mjs` and `flow-check.mjs`. Its full output is in `proof/real-run.txt`. The change `feat` was made by `open`
(`x-devkit-flow: 3`), then its `requirements.md` was filled with a passed header and committed.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | On a pinned change whose earliest stage file has no marker, `flow-check` reports the current script and a blocked end `marker-missing` that names the file's path and the marker to restore, in en and pt-BR; not the previous script | First line of `feat`'s `requirements.md` removed. **en**: `flow-check.mjs feat --lang en` exit 2, `End: blocked`, names `openspec/changes/feat/requirements.md`, says to restore its first line, the devkit-stage comment, from the last commit that has it. **pt-BR**: `--lang pt-BR` exit 2, `Fim: bloqueada`, same file and `comentário devkit-stage`. `--json`: `script: current`, `previous: null`, `end.state: blocked`, `end.reasonCode: marker-missing`, `end.params.file` is that path, `flow.pinned: true` | pass |
| AC-2 | `change-loop.mjs next` on that change ends `blocked` with why `marker-missing`, its reply names the file, and no agent is dispatched; after the line is restored `next` goes on | Before the removal `next` answered `kind: agent` (proposal, change-planner). With the line removed, `next --lang pt-BR` and `--lang en` exit 2: `kind: end`, `end.why: marker-missing`, the reply names `openspec/changes/feat/requirements.md`, and the answer has no `agent` and no `brief`. Line restored from `git show HEAD:<file>` (`git diff --stat` empty): `next --lang pt-BR` exit 0, `kind: agent`, stage `proposal`, `devkit-core:change-planner` | pass |
| AC-3 | A change without `x-devkit-flow` whose earliest stage file has no header still reads and ends as `previous-script` | Change `old`: no `x-devkit-flow`, headerless `requirements.md` and `proposal.md`, committed. `flow-check` exit 0 in en and pt-BR with the previous-script paragraph; `--json`: `script: previous`, `reasonCode: previous-script`, `stages: []`, `next: null`, `end: null`. `next` in pt-BR and en exit 2: `end.why: previous-script`, reply says to finish it with `/ship-change old` | pass |
| AC-4 | `change-loop.mjs flow <id>` does not pin an unpinned change that began under the previous script, so it keeps reading as one | Installed flow 3. `flow old` in en and pt-BR exit 2, reply is the previous-script phrase. The sha256 of every file of the folder is the same before and after (`cmp` exit 0, `diff -r` against a copy exit 0, `git status` empty); `flow-check old` still reports the previous script. Boundary: pinned changes on the kept flow 2 still move to 3 (exit 0, `x-devkit-flow: 3` written), both a headed one (`pinhead`) and one that lost its marker (`pinlost`), which then still reads `marker-missing` | pass |

Every case asked for was produced; none is left as "no proof".

### Review round 1 fixes (tasks 2.1 to 2.3)

- 2.1: `docs/openspec-flow.md` limits the previous-script sentence to a change with no `x-devkit-flow`, states the `marker-missing`
  end of a pinned one and that `flow <id>` does not pin a previous-script change, and names `marker-missing` in the sentence on
  `stages` being `null` (both sentences read; `check.py` passed, above).
- 2.2: one new test in `version-pin.test.mjs`, `flow <id>` on an unpinned change with stage headers moves and pins it. Mutation M5
  in `proof/mutations.txt` (the guard reduced to the unpinned side) turns it red: 75 tests, 74 pass, 1 fail.
- 2.3: assertions added for the `null` `stages` and `stageResults` of the `state` entry (`change-loop-compozy.test.mjs`) and for the
  empty `stages` list and `null` `next` of the report (`flow-check.test.mjs`).

### Tests first and mutations

`proof/red.txt` (the new and changed tests before the product code), `proof/green.txt` (the touched files after it, and the three
touched test files and `check.py` after the review fixes: 235, 153 and 75 tests, 0 fail) and `proof/mutations.txt` (M1 to M5, each
failing its test file) are the implementation's own runs, read and not run again here.
